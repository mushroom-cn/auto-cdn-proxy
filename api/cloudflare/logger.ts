/**
 * Cloudflare 官方 SDK 专用的 Logger 适配
 *
 * 将项目 pino 日志器适配为 SDK 的 `Logger` 接口，并将项目日志级别映射为 SDK `LogLevel`；
 * 所有输出均带显式 `provider` 并复用项目脱敏原语。
 */

import type { Logger } from 'pino';
import { collectLocalSecretValues, logDebug, logInfo, scrub } from '@api/logger';

/** 官方 Cloudflare SDK 的日志级别。 */
export type CloudflareSdkLogLevel = 'off' | 'error' | 'warn' | 'info' | 'debug';

/** 官方 Cloudflare SDK 的 Logger 接口。 */
export interface CloudflareSdkLogger {
  error: (message: string, ...rest: unknown[]) => void;
  warn: (message: string, ...rest: unknown[]) => void;
  info: (message: string, ...rest: unknown[]) => void;
  debug: (message: string, ...rest: unknown[]) => void;
}

/** 将项目 pino 日志级别映射为官方 Cloudflare SDK 的 `LogLevel`，使 SDK 日志级别跟随项目配置。 */
export function toSdkLogLevel(level: string): CloudflareSdkLogLevel {
  switch (level.toLowerCase()) {
    case 'trace':
    case 'debug':
      return 'debug';
    case 'info':
      return 'info';
    case 'warn':
      return 'warn';
    case 'error':
    case 'fatal':
      return 'error';
    case 'silent':
      return 'off';
    default:
      return 'debug';
  }
}

/** 将项目 pino 日志器适配为官方 SDK 的 `Logger` 接口：debug 保持 debug，其余统一 info，全部经过脱敏。 */
export function createSdkLogger(log: Logger, provider: string): CloudflareSdkLogger {
  const fields = (message: string, rest: unknown[]): Record<string, unknown> =>
    scrub({ provider, message, rest }, collectLocalSecretValues()) as Record<string, unknown>;
  return {
    error: (message, ...rest) => logInfo('cloudflare.sdk.error', fields(message, rest), log),
    warn: (message, ...rest) => logInfo('cloudflare.sdk.warn', fields(message, rest), log),
    info: (message, ...rest) => logInfo('cloudflare.sdk.info', fields(message, rest), log),
    debug: (message, ...rest) => logDebug('cloudflare.sdk.debug', fields(message, rest), log),
  };
}
