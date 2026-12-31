/**
 * Cloudflare 官方 SDK 客户端实例
 *
 * 直接使用 cloudflare npm 包（官方接口清单：
 * https://github.com/cloudflare/cloudflare-typescript/blob/HEAD/api.md），
 * 不自行封装 HTTP 请求或接口方法。Token 从 `CLOUDFLARE_API_TOKEN` 加载；
 * 账户级接口的 `account_id` 由调用方从 `CLOUDFLARE_ACCOUNT_ID` 读取。
 *
 * SDK 的 `fetch` 与 `logger` 均使用项目实现：`fetch` 走 axios 并复用日志拦截器，
 * `logger` 走项目 pino 并统一脱敏。
 */

import Cloudflare, { type ClientOptions } from 'cloudflare';
import type { Logger as PinoLogger } from 'pino';
import { ApiEnvKey, getEnvPositiveNumber, requireEnv } from '@api/env';
import { createAxiosFetch } from '@api/cloudflare/fetch';
import { createSdkLogger, toSdkLogLevel } from '@api/cloudflare/logger';
import { logger as defaultLogger } from '@api/logger';

/** 默认请求超时（毫秒，环境变量 `CLOUDFLARE_TIMEOUT_MS` 未配置或非法时的兜底，与官方 SDK 默认一致）。 */
const CLOUDFLARE_DEFAULT_TIMEOUT_MS = 60_000;

/** 官方 Cloudflare SDK 实例；项目统一从 `@api/cloudflare` 导入使用。 */
export const cloudflare = new Cloudflare({
  apiToken: requireEnv(ApiEnvKey.CloudflareApiToken),
  fetch: createAxiosFetch({ provider: 'cloudflare' }),
  logger: createSdkLogger(defaultLogger, 'cloudflare'),
  logLevel: toSdkLogLevel(defaultLogger.level),
  timeout: getEnvPositiveNumber(ApiEnvKey.CloudflareTimeoutMs, CLOUDFLARE_DEFAULT_TIMEOUT_MS),
});

/** 自定义官方 SDK 实例选项；`pinoLogger` 用于项目 fetch / logger 适配，其余透传 SDK 自身选项。 */
export interface CloudflareClientOptions extends ClientOptions {
  /** [可选] 项目 pino 日志器；默认值：`@api/logger` 导出的全局 `logger` */
  pinoLogger?: PinoLogger;
}

/** 按自定义选项创建官方 Cloudflare SDK 实例（默认注入项目 fetch / logger 与本地 Token）。 */
export function createCloudflareClient(options: CloudflareClientOptions = {}): Cloudflare {
  const { pinoLogger, ...sdkOptions } = options;
  const log = pinoLogger ?? defaultLogger;
  return new Cloudflare({
    apiToken: requireEnv(ApiEnvKey.CloudflareApiToken),
    fetch: createAxiosFetch({ provider: 'cloudflare', logger: log }),
    logger: createSdkLogger(log, 'cloudflare'),
    logLevel: toSdkLogLevel(log.level),
    timeout: getEnvPositiveNumber(ApiEnvKey.CloudflareTimeoutMs, CLOUDFLARE_DEFAULT_TIMEOUT_MS),
    ...sdkOptions,
  });
}
