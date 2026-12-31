/**
 * Cloudflare 官方 SDK 客户端实例
 *
 * 直接使用 cloudflare npm 包（官方接口清单：
 * https://github.com/cloudflare/cloudflare-typescript/blob/HEAD/api.md），
 * 不自行封装 HTTP 请求或接口方法。Token 从 `CLOUDFLARE_API_TOKEN` 加载；
 * 账户级接口的 `account_id` 由调用方从 `CLOUDFLARE_ACCOUNT_ID` 读取。
 */

import Cloudflare, { type ClientOptions } from 'cloudflare';
import { ApiEnvKey, requireEnv } from '@api/env';

/** 官方 Cloudflare SDK 实例；项目统一从 `@api/cloudflare` 导入使用。 */
export const cloudflare = new Cloudflare({
  apiToken: requireEnv(ApiEnvKey.CloudflareApiToken),
});

/** 按自定义选项创建官方 Cloudflare SDK 实例（默认注入本地 Token）。 */
export function createCloudflareClient(options: ClientOptions = {}): Cloudflare {
  return new Cloudflare({
    apiToken: requireEnv(ApiEnvKey.CloudflareApiToken),
    ...options,
  });
}
