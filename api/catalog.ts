/**
 * 服务接口目录（由 scripts/generate-catalog.mjs 从各 API 声明与 Cloudflare 官方 SDK 类型生成）
 *
 * 每条记录包含接口描述、入参描述与出参描述，供交互式 CLI 展示与关键字搜索。
 */

import catalogData from '@api/catalog.json';

/** 服务标识。 */
export type ServiceKey = 'namesilo' | 'cloudflare' | '64clouds';

/** 单个请求参数的说明。 */
export interface ServiceParameter {
  /** 参数名 */
  name: string;
  /** 是否必填 */
  required: boolean;
  /** 参数说明 */
  description: string;
  /** 参数类型声明 */
  type: string;
  /** 文档标注的默认值（可选） */
  defaultValue?: string;
}

/** 单个接口的目录信息。 */
export interface ServiceOperation {
  /** 唯一标识（本仓库接口为方法名，Cloudflare 为资源路径如 `accounts.tokens.verify`） */
  id: string;
  /** 客户端调用路径 */
  path: string;
  /** 列表展示用简短描述 */
  summary: string;
  /** 接口完整描述 */
  description: string;
  /** 入参及其字段描述 */
  paramsDescription: string;
  /** 结构化参数列表（必填 / 可选 / 类型 / 说明） */
  params: ServiceParameter[];
  /** 出参及其字段描述 */
  outputDescription: string;
}

/** 各服务全部接口的目录。 */
export type ServiceCatalog = Record<ServiceKey, ServiceOperation[]>;

/** 全量接口目录。 */
export const serviceCatalog = catalogData as ServiceCatalog;
