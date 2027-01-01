import { serviceCatalog, type ServiceOperation } from '@api/catalog';

/** 获取 Cloudflare service 名称，供 CLI 与外部展示使用。 */
export function getServiceName(): 'Cloudflare' {
  return 'Cloudflare';
}

/** 获取 Cloudflare 官方 SDK 全部接口的目录描述（描述、入参描述、出参描述），供 CLI 搜索选择使用。 */
export function getServiceOperations(): ServiceOperation[] {
  return serviceCatalog.cloudflare;
}
