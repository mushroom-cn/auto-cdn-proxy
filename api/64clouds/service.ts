import { serviceCatalog, type ServiceOperation } from '@api/catalog';

/** 获取 64clouds service 名称，供 CLI 与外部展示使用。 */
export function getServiceName(): '64clouds' {
  return '64clouds';
}

/** 获取 64clouds 全部接口的目录描述（描述、入参描述、出参描述），供 CLI 搜索选择使用。 */
export function getServiceOperations(): ServiceOperation[] {
  return serviceCatalog['64clouds'];
}
