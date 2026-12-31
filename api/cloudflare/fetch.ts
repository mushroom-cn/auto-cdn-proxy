/**
 * Cloudflare 官方 SDK 专用的 fetch 适配器
 *
 * 基于项目公共 axios 模块（`@api/http`）实现 SDK 要求的 Web `Fetch` 签名，
 * 将 `RequestInit` 转为 axios 配置并把 axios 响应转回标准 `Response`。
 * 仅服务于 Cloudflare SDK，不放在公共 axios 模块中。
 */

import type { AxiosInstance, AxiosRequestConfig } from 'axios';
import type { Logger } from 'pino';
import { createApiAxios } from '@api/http';
import { logger as defaultLogger } from '@api/logger';

/** `createAxiosFetch` 可选配置。 */
export interface AxiosFetchOptions {
  /** 自定义 axios 实例；默认值：通过 `createApiAxios` 新建 */
  axiosInstance?: AxiosInstance;
  /** 项目 pino 日志器；默认值：`@api/logger` 导出的全局 `logger` */
  logger?: Logger;
  /** 日志中的 provider 标识；默认值：`'cloudflare'` */
  provider?: string;
}

/** 创建符合 cloudflare SDK `Fetch` 签名的 axios 适配函数。 */
export function createAxiosFetch(
  options: AxiosFetchOptions = {},
): (input: string | URL | Request, init?: RequestInit) => Promise<Response> {
  const log = options.logger ?? defaultLogger;
  const provider = options.provider ?? 'cloudflare';
  const http = options.axiosInstance ?? createApiAxios({ provider, logger: log });

  return async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = input instanceof Request ? input.url : String(input);
    const headers = init?.headers instanceof Headers
      ? Object.fromEntries(init.headers.entries())
      : (init?.headers as Record<string, string> | undefined);

    const config: AxiosRequestConfig = {
      url,
      method: (init?.method ?? 'GET') as NonNullable<AxiosRequestConfig['method']>,
      ...(headers === undefined ? {} : { headers }),
      ...(init?.body === undefined ? {} : { data: init.body as AxiosRequestConfig['data'] }),
      ...(init?.signal == null ? {} : { signal: init.signal }),
      responseType: 'text',
      validateStatus: () => true,
    };

    const response = await http.request<string>(config);
    const responseHeaders = new Headers();
    for (const [name, value] of Object.entries(response.headers)) {
      if (typeof value === 'string') responseHeaders.set(name, value);
    }
    const result = new Response(response.data ?? '', {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
    // Web Response 构造函数不会填充 url，显式补上，避免 Cloudflare SDK 的 response 日志中 url 为空
    Object.defineProperty(result, 'url', { value: response.config?.url ?? url, configurable: true });
    return result;
  };
}
