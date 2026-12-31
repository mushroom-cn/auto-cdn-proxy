/**
 * 本地 API 密钥有效性验证脚本
 *
 * 运行：pnpm run test:keys（或 pnpm exec tsx src/test-api-keys.ts）
 * 日志级别：debug（同时输出到 stdout 与本地 logs/ 目录）；
 * 所有本地密钥值均经过脱敏，不会出现在日志或控制台输出中。
 *
 * 验证项：
 *   1. NameSilo：getAccountBalance（只读接口，校验 NAMESILO_API_KEY）
 *   2. 64clouds / KiwiVM：getServiceInfo（只读接口，校验 SIXTYFOURCLOUDS_API_KEY + SIXTYFOURCLOUDS_VEID）
 *   3. Cloudflare：官方 SDK `cloudflare.accounts.tokens.verify`（校验 CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID）
 */

import { ApiEnvKey, getEnv, loadLocalEnv } from '@api/env';
import { createApiLogger, logDebug, logInfo } from '@api/logger';
import { cloudflare } from '@api/cloudflare';
import { createNamesiloClient, NameSiloResponseCode } from '@api/namesilo';
import { createSixtyFourCloudsClient } from '@api/64clouds';

// 确保读取本地 .env.local / .env（api/env 导入时已自动执行一次）
loadLocalEnv();

const log = createApiLogger({ level: 'debug', console: true });

interface ValidationResult {
  provider: string;
  valid: boolean;
  detail: string;
}

/** 仅输出密钥是否存在与长度，绝不输出密钥值。 */
function reportKeyPresence(envKey: string): void {
  const value = getEnv(envKey);
  log.info({ envKey, configured: Boolean(value && value.trim()), length: value?.length ?? 0 }, 'key.configured');
}

async function testNameSilo(): Promise<ValidationResult> {
  const provider = 'namesilo';
  reportKeyPresence(ApiEnvKey.NameSiloApiKey);
  try {
    const client = createNamesiloClient({ logger: log });
    const result = await client.getAccountBalance({});
    const ok = result.reply.code === NameSiloResponseCode.Success;
    log.info(
      { provider, code: result.reply.code, detail: result.reply.detail, balance: result.reply.balance },
      'namesilo.key.check',
    );
    return { provider, valid: ok, detail: ok ? `有效（余额 ${result.reply.balance ?? '未知'}）` : `响应码 ${result.reply.code}：${result.reply.detail}` };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log.info({ provider, error: message }, 'namesilo.key.check_failed');
    return { provider, valid: false, detail: message };
  }
}

async function testSixtyFourClouds(): Promise<ValidationResult> {
  const provider = '64clouds';
  reportKeyPresence(ApiEnvKey.SixtyFourCloudsApiKey);
  reportKeyPresence(ApiEnvKey.SixtyFourCloudsVeid);
  try {
    const client = createSixtyFourCloudsClient({ logger: log });
    const info = await client.getServiceInfo({});
    const ok = info.error === 0;
    log.info(
      { provider, error: info.error, hostname: info.hostname, plan: info.plan, vm_type: info.vm_type },
      '64clouds.key.check',
    );
    return { provider, valid: ok, detail: ok ? `有效（hostname=${info.hostname ?? '未知'}，plan=${info.plan ?? '未知'}）` : `error=${info.error}：${info.message ?? '未知错误'}` };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log.info({ provider, error: message }, '64clouds.key.check_failed');
    return { provider, valid: false, detail: message };
  }
}

async function testCloudflare(): Promise<ValidationResult | undefined> {
  const token = getEnv(ApiEnvKey.CloudflareApiToken);
  if (!token || !token.trim()) {
    log.info({ provider: 'cloudflare', envKey: ApiEnvKey.CloudflareApiToken, configured: false }, 'key.skipped');
    return undefined;
  }
  reportKeyPresence(ApiEnvKey.CloudflareApiToken);
  const accountId = getEnv(ApiEnvKey.CloudflareAccountId);
  reportKeyPresence(ApiEnvKey.CloudflareAccountId);
  const provider = 'cloudflare';
  if (!accountId || !accountId.trim()) {
    log.info({ provider, envKey: ApiEnvKey.CloudflareAccountId, configured: false }, 'key.skipped');
    return { provider, valid: false, detail: `缺少 ${ApiEnvKey.CloudflareAccountId}` };
  }
  try {
    logDebug('cloudflare.request', {
      provider,
      event: 'cloudflare.request',
      request: { method: 'GET', url: `/accounts/${accountId}/tokens/verify` },
    }, log);
    const verification = await cloudflare.accounts.tokens.verify({ account_id: accountId });
    logDebug('cloudflare.response', { provider, event: 'cloudflare.response', response: verification }, log);
    const ok = verification.status === 'active';
    logInfo('cloudflare.key.check', { provider, status: verification.status, id: verification.id }, log);
    if (!ok) return { provider, valid: false, detail: `status=${verification.status}` };
    try {
      logDebug('cloudflare.request', {
        provider,
        event: 'cloudflare.request',
        request: { method: 'GET', url: `/accounts/${accountId}` },
      }, log);
      const account = await cloudflare.accounts.get({ account_id: accountId });
      logDebug('cloudflare.response', { provider, event: 'cloudflare.response', response: account }, log);
      logInfo('cloudflare.account.check', { provider, accountName: account.name, type: account.type }, log);
      return { provider, valid: true, detail: `有效（account=${account.name}，type=${account.type}）` };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logInfo('cloudflare.account.check_failed', { provider, error: message }, log);
      return { provider, valid: true, detail: `有效（status=${verification.status}，账户详情读取失败：${message}）` };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log.info({ provider, error: message }, 'cloudflare.key.check_failed');
    return { provider, valid: false, detail: message };
  }
}

async function main(): Promise<void> {
  log.info({ logLevel: 'debug' }, 'key.validation.start');
  const results: ValidationResult[] = [];
  for (const run of [testNameSilo, testSixtyFourClouds, testCloudflare]) {
    const result = await run();
    if (result) results.push(result);
  }
  const allValid = results.every((item) => item.valid);
  log.info({ results, allValid }, 'key.validation.summary');
  // 等待 pino-roll 工作线程刷新文件日志
  await new Promise((resolve) => setTimeout(resolve, 500));
  process.exitCode = allValid ? 0 : 1;
}

main().catch((error: unknown) => {
  log.info({ error: error instanceof Error ? error.message : String(error) }, 'key.validation.fatal');
  process.exitCode = 1;
});
