/**
 * 项目公共 axios 模块
 *
 * - `attachAxiosLogging`：为 axios 实例挂载请求/响应日志拦截器，request / response
 *   详情以 `debug` 级别输出，异常摘要以 `info` 级别输出，均经过双重脱敏；
 * - `createApiAxios`：创建挂载项目日志拦截器的 axios 实例，供所有 API 客户端共用；
 * - Cloudflare SDK 专用的 Web `Fetch` 适配器位于 `@api/cloudflare/fetch`；
 * - 所有日志级别跟随项目 `LOG_LEVEL` 配置。
 */

import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { performance } from 'node:perf_hooks';
import type { Logger } from 'pino';
import {
  REDACTED,
  SECRET_FIELDS,
  collectLocalSecretValues,
  logger as defaultLogger,
  scrub,
  scrubString,
} from '@api/logger';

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

/** 由公共拦截器记录的响应耗时（毫秒），按响应对象索引，避免客户端重复计时。 */
const responseDurations = new WeakMap<object, number>();

/**
 * 为 axios 实例挂载请求/响应日志拦截器。
 * 请求配置与响应内容以 `debug` 级别输出，异常摘要以 `info` 级别输出；
 * 所有输出均经过字段名 + 本地密钥值双重脱敏，密钥不会打印到日志。
 */
function attachAxiosLogging(http: AxiosInstance, provider: string, log: Logger = defaultLogger): AxiosInstance {
  const startTimes = new WeakMap<object, number>();
  const getDurationMs = (config: unknown): number | undefined => {
    if (config === null || typeof config !== 'object') return undefined;
    const startedAt = startTimes.get(config);
    return startedAt === undefined ? undefined : Math.round((performance.now() - startedAt) * 100) / 100;
  };

  http.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      startTimes.set(config, performance.now());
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
      const durationMs = getDurationMs(response.config);
      if (durationMs !== undefined) responseDurations.set(response, durationMs);
      log.debug(
        scrub(
          {
            provider,
            event: 'axios.response',
            durationMs,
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
      const err = error as Partial<AxiosError>;
      log.info(
        {
          provider,
          event: 'axios.response_error',
          durationMs: getDurationMs(err.config),
          error: summarizeAxiosError(error, secrets),
        },
        'axios response error',
      );
      return Promise.reject(error);
    },
  );

  return http;
}

/** 读取某次 axios 响应的耗时（毫秒）；未经过公共拦截器时返回 `undefined`。 */
export function getApiDurationMs(response: unknown): number | undefined {
  if (response === null || typeof response !== 'object') return undefined;
  return responseDurations.get(response);
}

/** `createApiAxios` 可选配置。 */
export interface ApiAxiosOptions {
  /** 日志中的 provider 标识（如 `namesilo` / `64clouds` / `cloudflare`） */
  provider: string;
  /** 透传给 `axios.create` 的配置；默认值：无额外配置 */
  config?: AxiosRequestConfig | undefined;
  /** 项目 pino 日志器；默认值：`@api/logger` 导出的全局 `logger` */
  logger?: Logger;
}

/** 创建挂载项目日志拦截器的公共 axios 实例。 */
export function createApiAxios(options: ApiAxiosOptions): AxiosInstance {
  const http = axios.create(options.config);
  attachAxiosLogging(http, options.provider, options.logger ?? defaultLogger);
  return http;
}
