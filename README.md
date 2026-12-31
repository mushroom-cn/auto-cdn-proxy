# auto-cdn-proxy

基于 TypeScript + axios 的域名与 VPS API 声明及客户端封装，所有密钥均从本地环境变量加载（dotenv），不入库。

## 目录结构

```text
api/
  env.ts                  # dotenv 环境变量加载器（ApiEnvKey / loadLocalEnv / getEnv / requireEnv）
  namesilo/
    interface.ts          # NameSilo 全部入参、出参、枚举、默认值类型声明
    api.ts                # NamesiloApi 契约与 NamesiloClient（axios）实现
    index.ts              # 统一导出
  64clouds/
    interface.ts          # 64clouds / KiwiVM 全部入参、出参、枚举、默认值类型声明
    api.ts                # SixtyFourCloudsApi 契约与 SixtyFourCloudsClient（axios）实现
    index.ts              # 统一导出
.env.example              # 本地环境变量模板
km.md                     # 64clouds / KiwiVM REST API 原始文档
tsconfig.json             # TS 严格模式配置（esnext + bundler 模块解析）
```

## 安装依赖

使用 pnpm：

```bash
pnpm install
```

主要依赖：

| 包 | 版本 | 用途 |
| --- | --- | --- |
| `axios` | `^1.23.0` | 所有 API 的基础 HTTP 请求框架 |
| `dotenv` | `^18.0.10` | 加载本地 `.env.local` / `.env` 环境变量 |
| `cloudflare` | `^7.5.0` | Cloudflare TypeScript API 客户端（已安装，预留） |
| `typescript` | `^7.1.2` | 类型检查（devDependency） |
| `@types/node` | `^26.6.12` | Node 类型声明（devDependency） |

## 本地环境变量配置

复制 `.env.example` 为 `.env.local`（或 `.env`），填入真实密钥：

```bash
cp .env.example .env.local
```

| 环境变量 | 说明 |
| --- | --- |
| `NAMESILO_API_KEY` | NameSilo Domain API Key（账户 API Manager 获取） |
| `SIXTYFOURCLOUDS_API_KEY` | 64clouds / KiwiVM API Key（账单后台 CSV 导出） |
| `SIXTYFOURCLOUDS_VEID` | 64clouds VPS 实例 ID（VEID） |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token（可选） |

加载优先级：`进程已有环境变量 > .env.local > .env`，由 `api/env.ts` 在模块加载时通过 `dotenv.config` 自动执行，也可通过 `loadLocalEnv({ cwd, files, override })` 手动重新加载。缺失必填密钥时 `requireEnv` 会抛出明确提示。`.env` / `.env.*` 已在 `.gitignore` 中忽略，仅 `.env.example` 入库。

## NameSilo Domain API

从官方 [Domain API Reference](https://www.namesilo.com/api-reference#domains/register-domain) 抽取 68 个唯一操作（文档侧边栏 9 个别名已在 JSDoc 中标注）。所有操作按文档通过 HTTPS GET 调用（`bidAuctions` 例外，为 POST CSV）；`version` 默认 `'1'`，`type` 默认 `'json'`（可设为 `'xml'` 返回原始 XML 字符串）。

每个操作均提供 `XxxParams`（入参）、`XxxReply`（出参）、`XxxResponse`（完整返回值，含 `request` 回显与 `reply` 主体）。字段 JSDoc 标注必填/可选、参数名、类型、枚举、默认值与文档说明；`NameSiloResponseCode` 收录全部 42 个标准响应码。

```ts
import { createNamesiloClient } from './api/namesilo';

// key 不传时自动读取 NAMESILO_API_KEY
const namesilo = createNamesiloClient();

const result = await namesilo.registerDomain({
  domain: 'example.com',
  years: 2,
  private: 1,
  auto_renew: 1,
});
console.log(result.reply.code, result.reply.domain, result.reply.order_amount);
```

## 64clouds / KiwiVM API

从 `km.md` 抽取 45 个 Available calls（覆盖电源管理、服务信息、系统重装与 SSH 密钥、ISO、Basic Shell、快照、自动备份、IPv6、迁移、违规/解封、限流状态、私有 IP、通知偏好等）。文档允许 GET 或 POST 传参，客户端默认 GET，可通过构造选项 `method` 或环境变量 `SIXTYFOURCLOUDS_HTTP_METHOD=POST` 切换；POST 使用 `application/x-www-form-urlencoded` 表单。

响应为扁平 JSON（无外层包络），公共字段 `error` 为 0 表示成功，非 0 时查看 `message`。`basicShell/exec` 的 `error` 为命令退出码、`message` 为控制台输出。

```ts
import { createSixtyFourCloudsClient } from './api/64clouds';

// key 与 veid 不传时自动读取 SIXTYFOURCLOUDS_API_KEY / SIXTYFOURCLOUDS_VEID
const kiwivm = createSixtyFourCloudsClient();

const info = await kiwivm.getServiceInfo({});
console.log(info.hostname, info.plan, info.ip_addresses);

await kiwivm.snapshotCreate({ description: 'Automatic_Snapshot' });
```

## 类型检查

```bash
pnpm exec tsc --noEmit
```

项目采用无扩展名的相对导入（如 `import ... from './interface'`），`tsconfig.json` 使用 `module: "esnext"` + `moduleResolution: "bundler"` + `verbatimModuleSyntax` + `exactOptionalPropertyTypes`；类型-only 导入统一使用 `import type`。
