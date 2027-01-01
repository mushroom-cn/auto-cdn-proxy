#!/usr/bin/env node
/**
 * 交互式 CLI（commander 命令解析 + @clack/prompts 交互）
 *
 * 运行：pnpm run cli（源码）或 node dist/acp.mjs（tsdown 打包产物）
 * 所有密钥均来自本地环境变量，日志仅写入本地 logs/ 目录，CLI 输出不展示密钥。
 */

import { Command } from 'commander';
import { cancel, confirm, intro, isCancel, log, outro, select, spinner } from '@clack/prompts';
import { ApiEnvKey, getEnv } from '@api/env';
import { createCloudflareClient } from '@api/cloudflare';
import { createNamesiloClient, NameSiloResponseCode } from '@api/namesilo';
import { createSixtyFourCloudsClient } from '@api/64clouds';

type Provider = 'namesilo' | '64clouds' | 'cloudflare';
type Target = Provider | 'all';

const PROVIDERS: readonly Provider[] = ['namesilo', '64clouds', 'cloudflare'];

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function checkNamesilo(): Promise<string> {
  const client = createNamesiloClient();
  const result = await client.getAccountBalance({});
  if (result.reply.code !== NameSiloResponseCode.Success) {
    throw new Error(`NameSilo 返回异常：code=${result.reply.code} ${result.reply.detail}`);
  }
  return `余额 ${result.reply.balance}`;
}

async function checkSixtyFourClouds(): Promise<string> {
  const client = createSixtyFourCloudsClient();
  const info = await client.getServiceInfo({});
  if (info.error !== 0) {
    throw new Error(`64clouds 返回异常：error=${info.error} ${info.message ?? ''}`);
  }
  return `hostname=${info.hostname}，plan=${info.plan}，location=${info.node_location}`;
}

async function checkCloudflare(): Promise<string> {
  const accountId = getEnv(ApiEnvKey.CloudflareAccountId);
  if (!accountId?.trim()) {
    throw new Error(`缺少 ${ApiEnvKey.CloudflareAccountId}`);
  }
  const client = createCloudflareClient();
  const verification = await client.accounts.tokens.verify({ account_id: accountId });
  if (verification.status !== 'active') {
    throw new Error(`Cloudflare Token 状态异常：${verification.status}`);
  }
  return `Token 状态 ${verification.status}`;
}

const checks: Record<Provider, () => Promise<string>> = {
  namesilo: checkNamesilo,
  '64clouds': checkSixtyFourClouds,
  cloudflare: checkCloudflare,
};

async function runChecks(targets: readonly Provider[]): Promise<void> {
  const progress = spinner();
  let failed = 0;
  for (const target of targets) {
    progress.start(`${target} · 请求中...`);
    try {
      const detail = await checks[target]();
      progress.stop(`${target} · 完成`);
      log.success(`${target}: ${detail}`);
    } catch (error) {
      failed += 1;
      progress.stop(`${target} · 失败`);
      log.error(`${target}: ${formatError(error)}`);
    }
  }
  const summary = `${targets.length - failed}/${targets.length} 项通过`;
  outro(summary);
  if (failed > 0) process.exitCode = 1;
}

async function confirmTargets(targets: readonly Provider[]): Promise<boolean> {
  const proceed = await confirm({ message: `即将执行 ${targets.length} 项只读检查，继续？` });
  if (isCancel(proceed) || !proceed) {
    cancel('已取消');
    return false;
  }
  return true;
}

async function runInteractive(): Promise<void> {
  intro('auto-cdn-proxy');
  const action = await select<Target>({
    message: '选择要执行的操作',
    options: [
      { value: 'namesilo', label: 'NameSilo · 查询账户余额', hint: '只读' },
      { value: '64clouds', label: '64clouds / KiwiVM · 查询服务信息', hint: '只读' },
      { value: 'cloudflare', label: 'Cloudflare · 验证 API Token', hint: '只读' },
      { value: 'all', label: '验证全部三方 API', hint: '依次执行' },
    ],
  });
  if (isCancel(action)) {
    cancel('已取消');
    process.exit(0);
  }
  const targets = action === 'all' ? PROVIDERS : [action];
  if (!(await confirmTargets(targets))) process.exit(0);
  await runChecks(targets);
}

const program = new Command()
  .name('acp')
  .description('NameSilo / 64clouds / Cloudflare API 交互式 CLI')
  .version('1.0.0', '-v, --version')
  .action(runInteractive);

program
  .command('check [provider]')
  .description(`执行只读检查，provider 可选 ${[...PROVIDERS, 'all'].join(' | ')}，默认 all`)
  .option('-y, --yes', '跳过交互确认')
  .action(async (provider: string = 'all', options: { yes?: boolean }) => {
    const target = provider as Target;
    if (target !== 'all' && !PROVIDERS.includes(target as Provider)) {
      program.error(`无效的 provider：${provider}，可选 ${[...PROVIDERS, 'all'].join(' | ')}`);
    }
    const targets = target === 'all' ? PROVIDERS : [target as Provider];
    if (!options.yes && !(await confirmTargets(targets))) process.exit(0);
    await runChecks(targets);
  });

await program.parseAsync(process.argv);
