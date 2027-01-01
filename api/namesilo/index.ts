/** NameSilo Domain API 模块统一出口：类型声明（interface.ts）、接口声明（api.ts）与 service 名称（service.ts）。 */
export * from './interface';
export * from './api';
export { getServiceName, getServiceOperations } from './service';
