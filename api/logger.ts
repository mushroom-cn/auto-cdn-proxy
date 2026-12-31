/**
 * pino JSON 日志与 axios 请求/响应日志拦截器
 *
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

import type { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import pino, { type Logger } from 'pino';
import { resolve } from 'node:path';
import process from 'node:process';
import { getEnv } from '@api/env';

const REDACTED = '[REDACTED]';

/** 创建 JSON 日志器的配置。 */
export interface ApiLoggerOptions {
  /** 日志级别；默认值：`LOG_LEVEL` 环境变量，未设置时为 `'debug'`（包含 info 与 debug） */
  level?: string;
  /** 本地日志目录；默认值：`LOG_DIR` 环境变量，未设置时为 `logs`（相对 cwd） */
  dir?: string;
  /** 基础文件名（不含扩展名）；默认值：`LOG_FILE_NAME` 或 `'api'`，滚动后形如 `api.2026-12-31.1.log` */
  fileName?: string;
  /** 滚动频率；默认值：`'daily'`（按日期滚动） */
  frequency?: 'daily' | 'hourly';
  /** 单文件大小上限（可选，如 `'50m'`），可与按日期滚动叠加 */
  size?: string | number;
  /** 是否创建指向当前日志文件的 `current.log` 软链接；默认值：`false` */
  symlink?: boolean;
  /** 是否同时打印到标准输出（stdout）；默认值：`false`（仅写文件） */
  console?: boolean;
}

/** 需要按字段名脱敏的敏感字段（统一转小写匹配）。 */
const SECRET_FIELDS = new Set([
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
function collectLocalSecretValues(): string[] {
  const values = new Set<string>();
  for (const [name, value] of Object.entries(process.env)) {
    if (value !== undefined && value.length >= 4 && (SECRET_ENV_NAME.test(name) || SENSITIVE_ENV_IDS.includes(name as (typeof SENSITIVE_ENV_IDS)[number]))) {
      values.add(value);
    }
  }
  return [...values].sort((a, b) => b.length - a.length);
}

/** 对字符串执行按值脱敏：任何本地密钥值出现即替换为 `[REDACTED]`。 */
function scrubString(text: string, secrets: readonly string[]): string {
  let result = text;
  for (const secret of secrets) {
    if (result.includes(secret)) result = result.split(secret).join(REDACTED);
  }
  return result;
}

/** 递归脱敏任意值：按字段名脱敏密钥字段、按值脱敏本地密钥，并安全处理循环引用。 */
function scrub(value: unknown, secrets: readonly string[], seen = new WeakSet<object>()): unknown {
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

/** 剥除 URL 中的认证信息与查询串密钥，并做按值脱敏。 */
function sanitizeUrl(url: string | undefined, secrets: readonly string[]): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url, 'http://localhost');
    parsed.username = '';
    parsed.password = '';
    for (const [name, value] of [...parsed.searchParams.entries()]) {
      if (SECRET_FIELDS.has(name.toLowerCase()) || secrets.includes(value)) {
        parsed.searchParams.set(name, REDACTED);
      }
    }
    return scrubString(`${parsed.pathname}${parsed.search}`, secrets);
  } catch {
    return '[unparseable-url]';
  }
}

/** 脱敏 axios 请求体：支持 application/x-www-form-urlencoded 表单、JSON 字符串与普通文本。 */
function sanitizeBody(data: unknown, contentType: string | undefined, secrets: readonly string[]): unknown {
  if (typeof data === 'string') {
    const isForm = contentType?.includes('application/x-www-form-urlencoded')
      || (/^[\w.[\]%-]+=/.test(data) && !data.trimStart().startsWith('{'));
    if (isForm) {
      return scrub(new URLSearchParams(data), secrets);
    }
    if (data.trimStart().startsWith('{') || data.trimStart().startsWith('[')) {
      try {
        return scrub(JSON.parse(data), secrets);
      } catch {
        return scrubString(data, secrets);
      }
    }
    return scrubString(data, secrets);
  }
  return scrub(data, secrets);
}

/** 获取 axios 请求头中的 Content-Type（兼容 AxiosHeaders 与普通对象）。 */
function getContentType(config: InternalAxiosRequestConfig): string | undefined {
  const headers = config.headers as Record<string, unknown> | undefined;
  const value = headers?.['Content-Type'] ?? headers?.['content-type'];
  return typeof value === 'string' ? value : undefined;
}

/** 将 axios 错误转换为可安全 JSON 序列化的摘要（不含原始配置与请求体）。 */
function summarizeAxiosError(error: unknown, secrets: readonly string[]): Record<string, unknown> {
  const err = error as Partial<AxiosError>;
  return {
    message: scrubString(err.message ?? String(error), secrets),
    code: err.code,
    status: err.response?.status,
    statusText: scrubString(err.response?.statusText ?? '', secrets),
    url: sanitizeUrl(err.config?.url, secrets),
  } as Record<string, unknown>;
}

/**
 * 创建按日期滚动的 pino JSON 日志器（底层使用 `pino-roll` transport）。
 * 日志目录不存在时自动创建；返回值为 pino `Logger` 实例。
 */
export function createApiLogger(options: ApiLoggerOptions = {}): Logger {
  const level = options.level ?? getEnv('LOG_LEVEL') ?? 'debug';
  const logDir = resolve(options.dir ?? getEnv('LOG_DIR') ?? 'logs');
  const file = resolve(logDir, options.fileName ?? getEnv('LOG_FILE_NAME') ?? 'api');
  const frequency = options.frequency ?? 'daily';

  const transport = pino.transport({
    target: 'pino-roll',
    options: {
      file,
      frequency,
      // 按日期命名滚动文件，例如 api.2026-12-31.1.log
      dateFormat: frequency === 'hourly' ? 'yyyy-MM-dd-HH' : 'yyyy-MM-dd',
      mkdir: true,
      extension: '.log',
      ...(options.size === undefined ? {} : { size: options.size }),
      ...(options.symlink === undefined ? {} : { symlink: options.symlink }),
    },
  });

  // 可选同时输出到 stdout，便于脚本运行时直接观察 debug 日志
  const stream = options.console === true
    ? pino.multistream([
        { level, stream: process.stdout },
        { level, stream: transport },
      ])
    : transport;

  return pino(
    {
      level,
      base: {
        service: 'auto-cdn-proxy',
      },
      timestamp: pino.stdTimeFunctions.isoTime,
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
    },
    stream,
  );
}

/** 全局共享的 JSON 日志器实例（模块加载时初始化，自动创建日志目录）。 */
export const logger = createApiLogger();

/** 记录 `info` 级别的通用业务日志（客户端初始化、接口调用完成等），输出前统一脱敏。 */
export function logInfo(event: string, fields: Record<string, unknown> = {}, log: Logger = logger): void {
  log.info(scrub({ ...fields, event }, collectLocalSecretValues()) as Record<string, unknown>, event);
}

/** 记录 `debug` 级别的日志（非 axios 请求/响应详情，如官方 SDK 的请求/响应），输出前统一脱敏。 */
export function logDebug(event: string, fields: Record<string, unknown> = {}, log: Logger = logger): void {
  log.debug(scrub({ ...fields, event }, collectLocalSecretValues()) as Record<string, unknown>, event);
}

/**
 * 为 axios 实例挂载请求/响应日志拦截器。
 * 请求配置与响应内容以 `debug` 级别输出，异常摘要以 `info` 级别输出；
 * 所有输出均经过字段名 + 本地密钥值双重脱敏，密钥不会打印到日志。
 */
export function attachAxiosLogging(http: AxiosInstance, provider: string, log: Logger = logger): AxiosInstance {
  http.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const secrets = collectLocalSecretValues();
      log.debug(
        scrub(
          {
            provider,
            event: 'axios.request',
            request: {
              method: config.method?.toUpperCase(),
              baseURL: config.baseURL,
              url: sanitizeUrl(config.url, secrets),
              params: config.params,
              data: sanitizeBody(config.data, getContentType(config), secrets),
            },
          },
          secrets,
        ) as Record<string, unknown>,
        'axios request',
      );
      return config;
    },
    (error: unknown): Promise<never> => {
      const secrets = collectLocalSecretValues();
      log.info({ provider, event: 'axios.request_error', error: summarizeAxiosError(error, secrets) }, 'axios request error');
      return Promise.reject(error);
    },
  );

  http.interceptors.response.use(
    (response: AxiosResponse): AxiosResponse => {
      const secrets = collectLocalSecretValues();
      log.debug(
        scrub(
          {
            provider,
            event: 'axios.response',
            response: {
              status: response.status,
              statusText: response.statusText,
              url: sanitizeUrl(response.config?.url, secrets),
              data: response.data,
            },
          },
          secrets,
        ) as Record<string, unknown>,
        'axios response',
      );
      return response;
    },
    (error: unknown): Promise<never> => {
      const secrets = collectLocalSecretValues();
      log.info({ provider, event: 'axios.response_error', error: summarizeAxiosError(error, secrets) }, 'axios response error');
      return Promise.reject(error);
    },
  );

  return http;
}
