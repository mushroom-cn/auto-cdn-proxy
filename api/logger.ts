/**
 * pino JSON 日志与统一脱敏原语
 *
 * - axios 请求/响应日志拦截器位于 `@api/http`，Cloudflare SDK Logger 适配位于 `@api/cloudflare/logger`；
 * - 本模块提供通用的 pino 日志器与脱敏原语；
 * - 输出格式：JSON（每行一条 ndjson），写入本地目录，按日期自动滚动（pino-roll，frequency: 'daily'）；
 * - 日志级别策略：
 *   - axios 请求（request）与响应（response）详情：`debug`；
 *   - 其他日志（客户端初始化、接口调用完成、请求/响应异常等）：`info`；
 * - 默认日志级别为 `debug`（保证请求/响应详情默认可见），可通过 `LOG_LEVEL` 覆盖；
 * - 目录与文件名可通过 `LOG_DIR`、`LOG_FILE_NAME` 覆盖；默认 `logs/api.YYYY-MM-DD.1.log`；
 * - 密钥防护（双重脱敏）：
 *   1. 按字段名脱敏密钥与实例标识字段（key、api_key、veid、account_id、token、password、auth、ssh_keys 等）；
 *   2. 按值脱敏：本地环境变量中的密钥及 Account ID / VEID 一旦出现在 URL、GET 参数、
 *      POST 表单体、JSON 响应或错误消息中，一律替换为 `[REDACTED]`。
 *      因此本地密钥与敏感标识不会以任何形式打印到日志。
 */

import pino, { type Logger } from 'pino';
import { resolve } from 'node:path';
import { Writable } from 'node:stream';
import process from 'node:process';
import { getEnv } from '@api/env';

/** 脱敏占位符。 */
export const REDACTED = '[REDACTED]';

/** 需要按字段名脱敏的敏感字段（统一转小写匹配）。 */
export const SECRET_FIELDS = new Set([
  'key',
  'api_key',
  'apikey',
  'veid',
  'account_id',
  'accountid',
  'token',
  'access_token',
  'api_token',
  'secret',
  'client_secret',
  'password',
  'rootpassword',
  'passwd',
  'authorization',
  'auth',
  'credential',
  'credentials',
  'ssh_keys',
  'ssh_keys_veid',
  'ssh_keys_user',
  'ssh_keys_preferred',
  'shortened_ssh_keys_veid',
  'shortened_ssh_keys_user',
  'shortened_ssh_keys_preferred',
]);

/** 从本地环境变量名识别密钥变量名。 */
const SECRET_ENV_NAME = /(?:KEY|TOKEN|SECRET|PASSWORD|PASSWD|AUTH|CREDENTIAL)/i;

/** 除密钥外还需要按值脱敏的本地环境标识（避免 Account ID / VEID 出现在 URL 路径或响应中）。 */
const SENSITIVE_ENV_IDS = ['CLOUDFLARE_ACCOUNT_ID', 'SIXTYFOURCLOUDS_VEID'] as const;

/** 收集本地环境变量中所有疑似密钥与敏感标识的值（长度 >= 4，避免误伤短值），按长度降序排列。 */
export function collectLocalSecretValues(): string[] {
  const values = new Set<string>();
  for (const [name, value] of Object.entries(process.env)) {
    if (value !== undefined && value.length >= 4 && (SECRET_ENV_NAME.test(name) || SENSITIVE_ENV_IDS.includes(name as (typeof SENSITIVE_ENV_IDS)[number]))) {
      values.add(value);
    }
  }
  return [...values].sort((a, b) => b.length - a.length);
}

/** 对字符串执行按值脱敏：任何本地密钥值出现即替换为 `[REDACTED]`。 */
export function scrubString(text: string, secrets: readonly string[]): string {
  let result = text;
  for (const secret of secrets) {
    if (result.includes(secret)) result = result.split(secret).join(REDACTED);
  }
  return result;
}

/** 递归脱敏任意值：按字段名脱敏密钥字段、按值脱敏本地密钥，并安全处理循环引用。 */
export function scrub(value: unknown, secrets: readonly string[], seen = new WeakSet<object>()): unknown {
  if (typeof value === 'string') return scrubString(value, secrets);
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return '[Circular]';
  seen.add(value);

  if (value instanceof URLSearchParams) {
    const result: Record<string, unknown> = {};
    for (const [name, item] of value.entries()) {
      result[name] = SECRET_FIELDS.has(name.toLowerCase()) ? REDACTED : scrub(item, secrets, seen);
    }
    return result;
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: scrubString(value.message, secrets),
    };
  }
  if (Array.isArray(value)) {
    return value.map((item) => scrub(item, secrets, seen));
  }
  const result: Record<string, unknown> = {};
  for (const [name, item] of Object.entries(value)) {
    result[name] = SECRET_FIELDS.has(name.toLowerCase()) ? REDACTED : scrub(item, secrets, seen);
  }
  return result;
}

/** 输出本机时区的 ISO-8601 时间戳片段（pino timestamp 回调需返回原始 JSON 片段，含 `,"time":`）。 */
function localIsoTime(): string {
  const date = new Date();
  const pad = (value: number, width = 2): string => String(value).padStart(width, '0');
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMinutes);
  const offset = `${sign}${pad(Math.floor(absOffset / 60))}:${pad(absOffset % 60)}`;
  const iso = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}${offset}`;
  return `,"time":"${iso}"`;
}

/** 构建 pino 配置（兜底脱敏与时间戳等）。 */
function buildPinoOptions(level: string) {
  return {
    level,
    base: {
      service: 'auto-cdn-proxy',
    },
    timestamp: localIsoTime,
    // pino 层兜底脱敏，与 scrub 双重保险
    redact: {
      paths: [
        '**.key',
        '**.api_key',
        '**.apikey',
        '**.veid',
        '**.account_id',
        '**.accountId',
        '**.token',
        '**.secret',
        '**.password',
        '**.authorization',
        '**.auth',
        '**.ssh_keys',
      ],
      censor: REDACTED,
    },
  };
}

/** 全局 logger 是否同时输出到 stdout（默认 false，可通过 `setConsoleOutput` 开启）。 */
let consoleOutputEnabled = false;

/** stdout 代理：仅在开启 console 输出时写入，使全局 logger 无需重建即可切换输出目标。 */
const stdoutProxy = new Writable({
  write(chunk: Buffer, _encoding, callback) {
    if (consoleOutputEnabled) process.stdout.write(chunk);
    callback();
  },
});

/** 开启或关闭全局 logger 的 stdout 输出。 */
export function setConsoleOutput(enabled: boolean): void {
  consoleOutputEnabled = enabled;
}

const level = getEnv('LOG_LEVEL') ?? 'debug';
const transport = pino.transport({
  target: 'pino-roll',
  options: {
    file: resolve(getEnv('LOG_DIR') ?? 'logs', getEnv('LOG_FILE_NAME') ?? 'api'),
    frequency: 'daily',
    // 按日期命名滚动文件，例如 api.2026-12-31.1.log
    dateFormat: 'yyyy-MM-dd',
    mkdir: true,
    extension: '.log',
  },
});

/** 全局共享的 JSON 日志器实例（模块加载时初始化，自动创建日志目录；项目内统一复用此实例）。 */
export const logger = pino(
  buildPinoOptions(level),
  pino.multistream([
    { level, stream: stdoutProxy },
    { level, stream: transport },
  ]),
);

/** 记录 `info` 级别的通用业务日志（客户端初始化、接口调用完成等），输出前统一脱敏。 */
export function logInfo(event: string, fields: Record<string, unknown> = {}, log: Logger = logger): void {
  log.info(scrub({ ...fields, event }, collectLocalSecretValues()) as Record<string, unknown>, event);
}

/** 记录 `debug` 级别的日志，输出前统一脱敏。 */
export function logDebug(event: string, fields: Record<string, unknown> = {}, log: Logger = logger): void {
  log.debug(scrub({ ...fields, event }, collectLocalSecretValues()) as Record<string, unknown>, event);
}
