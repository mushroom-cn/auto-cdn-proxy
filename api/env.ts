/**
 * 本地环境变量加载器（基于 dotenv，密钥统一从本地环境变量读取，禁止硬编码入库）
 *
 * 加载顺序：进程已有环境变量 > `.env.local` > `.env`
 * （dotenv.config 按 `path` 数组顺序解析，配合 `override: false` 保证先出现/已存在的变量生效）。
 * 在项目根目录 `.env.example` 中列出了全部可用变量名。
 */

import { config as dotenvConfig, type DotenvConfigOptions } from 'dotenv';
import { resolve } from 'node:path';
import process from 'node:process';

/** 各 API 使用的本地环境变量名（使用 const 对象以兼容 Node 原生 TS 类型擦除模式）。 */
export const ApiEnvKey = {
  /** NameSilo Domain API Key（https://www.namesilo.com/account/api-manager） */
  NameSiloApiKey: 'NAMESILO_API_KEY',
  /** NameSilo API 根地址（默认 https://www.namesilo.com） */
  NameSiloBaseUrl: 'NAMESILO_BASE_URL',
  /** NameSilo 请求超时（毫秒，默认 30000） */
  NameSiloTimeoutMs: 'NAMESILO_TIMEOUT_MS',
  /** 64clouds / KiwiVM API Key（账单后台 CSV 导出） */
  SixtyFourCloudsApiKey: 'SIXTYFOURCLOUDS_API_KEY',
  /** 64clouds VPS 实例 ID（VEID，示例 123456） */
  SixtyFourCloudsVeid: 'SIXTYFOURCLOUDS_VEID',
  /** 64clouds API 根地址（默认 https://api.64clouds.com/v1） */
  SixtyFourCloudsBaseUrl: 'SIXTYFOURCLOUDS_BASE_URL',
  /** 64clouds 请求超时（毫秒，默认 30000） */
  SixtyFourCloudsTimeoutMs: 'SIXTYFOURCLOUDS_TIMEOUT_MS',
  /** 64clouds 传参方式 GET / POST（默认 GET） */
  SixtyFourCloudsHttpMethod: 'SIXTYFOURCLOUDS_HTTP_METHOD',
  /** Cloudflare API Token（cloudflare npm 包） */
  CloudflareApiToken: 'CLOUDFLARE_API_TOKEN',
  /** Cloudflare Account ID（账户级 API 的 account_id 路径参数） */
  CloudflareAccountId: 'CLOUDFLARE_ACCOUNT_ID',
  /** Cloudflare 旧版 Global API Key（与 CloudflareEmail 配合，优先使用 CloudflareApiToken） */
  CloudflareApiKey: 'CLOUDFLARE_API_KEY',
  /** Cloudflare 账户邮箱（Global API Key 认证） */
  CloudflareEmail: 'CLOUDFLARE_EMAIL',
  /** Cloudflare Origin CA 证书 API 的 UserServiceKey */
  CloudflareApiUserServiceKey: 'CLOUDFLARE_API_USER_SERVICE_KEY',
  /** Cloudflare API 基础地址（默认 https://api.cloudflare.com/client/v4） */
  CloudflareBaseUrl: 'CLOUDFLARE_BASE_URL',
  /** Cloudflare 请求超时（毫秒，缺省时由官方 SDK 兜底 60000） */
  CloudflareTimeoutMs: 'CLOUDFLARE_TIMEOUT_MS',
  /** Cloudflare 默认请求头（每行 "Header: Value"） */
  CloudflareCustomHeaders: 'CLOUDFLARE_CUSTOM_HEADERS',
  /** 项目统一日志级别（pino / axios / Cloudflare SDK 均跟随此配置，默认 debug） */
  LogLevel: 'LOG_LEVEL',
  /** 日志输出目录（默认 logs） */
  LogDir: 'LOG_DIR',
  /** 日志基础文件名（默认 api） */
  LogFileName: 'LOG_FILE_NAME',
  /** 日志脱敏占位符（默认 [REDACTED]） */
  LogRedactedPlaceholder: 'LOG_REDACTED_PLACEHOLDER',
} as const;

/** 环境变量名联合类型。 */
export type ApiEnvKey = (typeof ApiEnvKey)[keyof typeof ApiEnvKey];

/** `loadLocalEnv` 可选配置（透传至 dotenv.config）。 */
export interface LoadLocalEnvOptions {
  /** 查找 `.env` / `.env.local` 的起始目录；默认值：`process.cwd()` */
  cwd?: string;
  /** 要加载的文件名列表（按优先级从高到低）；默认值：`['.env.local', '.env']` */
  files?: readonly string[];
  /** 是否允许本地文件覆盖已存在的 `process.env`；默认值：`false` */
  override?: boolean;
  /** 文件编码；默认值：`'utf8'` */
  encoding?: string;
  /** 是否静默 dotenv 的注入提示；默认值：`true`（避免干扰 CLI 交互输出） */
  quiet?: boolean;
}

/**
 * 使用 dotenv 从本地 `.env.local` / `.env` 加载环境变量到 `process.env`。
 * 模块加载时自动执行一次；也可在切换工作目录后手动再次调用。
 */
export function loadLocalEnv(options: LoadLocalEnvOptions = {}): void {
  const cwd = options.cwd ?? process.cwd();
  const files = options.files ?? ['.env.local', '.env'];
  const configOptions: DotenvConfigOptions = {
    path: files.map((file) => resolve(cwd, file)),
    override: options.override ?? false,
    quiet: options.quiet ?? true,
    ...(options.encoding === undefined ? {} : { encoding: options.encoding }),
  };
  dotenvConfig(configOptions);
}

/** 读取环境变量；不存在时返回 `defaultValue`（未提供则返回 `undefined`）。 */
export function getEnv(name: string, defaultValue?: string): string | undefined {
  return process.env[name] ?? defaultValue;
}

/** 读取正整数型环境变量（如超时毫秒数）；提供兜底值时始终返回 `number`，否则可能返回 `undefined`。 */
export function getEnvPositiveNumber(name: string, defaultValue: number): number;
export function getEnvPositiveNumber(name: string, defaultValue?: number): number | undefined;
export function getEnvPositiveNumber(name: string, defaultValue?: number): number | undefined {
  const raw = process.env[name];
  if (raw !== undefined && raw.trim() !== '') {
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return defaultValue;
}

/** 读取必填密钥；缺失时抛出带环境变量名与 `.env` 提示的错误。 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') {
    throw new Error(`缺少环境变量 ${name}：请在项目根目录 .env.local 或 .env 中配置，或通过进程环境变量注入。`);
  }
  return value;
}

// 模块导入即通过 dotenv 加载本地环境变量，调用方无需显式初始化。
loadLocalEnv();
