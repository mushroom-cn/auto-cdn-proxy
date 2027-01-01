# auto-cdn-proxy

基于 TypeScript + axios 的域名与 VPS API 声明及客户端封装，所有密钥均从本地环境变量加载（dotenv），不入库。

## 目录结构

```text
api/
  env.ts                  # dotenv 环境变量加载器（ApiEnvKey / loadLocalEnv / getEnv / getEnvPositiveNumber / requireEnv）
  logger.ts               # pino JSON 日志与脱敏原语（按日期滚动、密钥脱敏）
  http.ts                 # 公共 axios 模块（createApiAxios 与内部日志拦截器），供三个 API 共用
  catalog.ts              # 接口目录类型与全量数据（ServiceOperation / serviceCatalog）
  catalog.json            # 由脚本生成的全部接口描述、入参描述与出参描述
  namesilo/
    interface.ts          # NameSilo 全部入参、出参、枚举、默认值类型声明
    api.ts                # NamesiloApi 契约与 createNamesiloClient（axios）工厂
    service.ts            # getServiceName() / getServiceOperations()
    index.ts              # 统一导出
  64clouds/
    interface.ts          # 64clouds / KiwiVM 全部入参、出参、枚举、默认值类型声明
    api.ts                # SixtyFourCloudsApi 契约与 createSixtyFourCloudsClient（axios）工厂
    service.ts            # getServiceName() / getServiceOperations()
    index.ts              # 统一导出
  cloudflare/
    fetch.ts              # Cloudflare SDK 专用 Web Fetch 适配器（基于 @api/http）
    logger.ts             # Cloudflare SDK 专用 Logger 适配与日志级别映射
    api.ts                # createCloudflareClient 工厂（Token 从环境变量加载，无默认实例）
    service.ts            # getServiceName() / getServiceOperations()
    index.ts              # 导出官方 SDK 全部类型与 createCloudflareClient 工厂
src/
  cli.ts                  # 基于 commander + @clack/prompts 的交互式 CLI 入口
  test-api-keys.ts        # 本地密钥有效性验证脚本（JSON 日志，级别跟随 LOG_LEVEL）
scripts/
  generate-catalog.mjs    # 从接口 JSDoc 与 Cloudflare SDK 声明生成 api/catalog.json
  translate-catalog.mjs   # Cloudflare 官方 SDK 英文 JSDoc 的中文词典批量翻译器
tsdown.config.ts          # tsdown 打包配置（输出 dist/acp.mjs）
.env.example              # 环境变量模板（入库跟踪，复制为 .env.local 后填入真实密钥）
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
| `pino` | `^10.4.0` | JSON 结构化日志 |
| `pino-roll` | `^4.0.0` | 按日期滚动日志文件（pino transport） |
| `dayjs` | `^1.11.23` | 按本机时区格式化日志时间戳 |
| `cloudflare` | `^7.5.0` | Cloudflare 官方 TypeScript API 客户端（由 `api/cloudflare` 统一封装） |
| `@clack/prompts` | `^1.9.1` | 交互式 CLI 提示与 spinner |
| `commander` | `^15.1.0` | CLI 命令与参数解析（`Command`） |
| `tsdown` | `^0.23.13` | 基于 Rolldown 的 CLI 打包（devDependency） |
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
| `NAMESILO_BASE_URL` | NameSilo API 根地址，默认 `https://www.namesilo.com`（代码兜底） |
| `NAMESILO_TIMEOUT_MS` | NameSilo 请求超时（毫秒），默认 `30000`（代码兜底） |
| `SIXTYFOURCLOUDS_API_KEY` | 64clouds / KiwiVM API Key（账单后台 CSV 导出） |
| `SIXTYFOURCLOUDS_VEID` | 64clouds VPS 实例 ID（VEID） |
| `SIXTYFOURCLOUDS_BASE_URL` | 64clouds API 根地址，默认 `https://api.64clouds.com/v1`（代码兜底） |
| `SIXTYFOURCLOUDS_TIMEOUT_MS` | 64clouds 请求超时（毫秒），默认 `30000`（代码兜底） |
| `SIXTYFOURCLOUDS_HTTP_METHOD` | 64clouds 传参方式 `GET` / `POST`，默认 `GET`（构造选项 `method` 优先） |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token（推荐认证方式；官方 SDK 自动读取） |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID（账户级 API 的 `account_id` 参数，`cloudflare.accounts.tokens.verify` 必填；SDK 本身不读取） |
| `CLOUDFLARE_API_KEY` | Cloudflare 旧版 Global API Key（官方 SDK 可选，与 `CLOUDFLARE_EMAIL` 配合使用） |
| `CLOUDFLARE_EMAIL` | Cloudflare 账户邮箱（官方 SDK 可选，Global API Key 认证） |
| `CLOUDFLARE_API_USER_SERVICE_KEY` | Cloudflare Origin CA 证书 API 的 UserServiceKey（官方 SDK 可选） |
| `CLOUDFLARE_BASE_URL` | 官方 SDK API 基础地址，默认 `https://api.cloudflare.com/client/v4` |
| `CLOUDFLARE_TIMEOUT_MS` | Cloudflare 请求超时（毫秒），默认 `60000`（代码兜底，与官方 SDK 默认一致） |
| `CLOUDFLARE_CUSTOM_HEADERS` | 官方 SDK 默认请求头，每行一条 `Header: Value` |
| `LOG_LEVEL` | 项目唯一日志级别，默认 `debug`（pino、axios 请求/响应详情、Cloudflare SDK 均跟随；可设为 `info` / `warn` / `error` / `silent` 关闭 debug） |
| `LOG_DIR` | 日志输出目录，默认 `logs`（相对当前工作目录，已由 `.gitignore` 忽略） |
| `LOG_FILE_NAME` | 日志基础文件名，默认 `api` |
| `LOG_REDACTED_PLACEHOLDER` | 日志脱敏占位符，默认 `[REDACTED]` |

加载优先级：`进程已有环境变量 > .env.local > .env`，由 `api/env.ts` 在模块加载时通过 `dotenv.config` 自动执行，也可通过 `loadLocalEnv({ cwd, files, override })` 手动重新加载。缺失必填密钥时 `requireEnv` 会抛出明确提示。`.env` / `.env.*`（含 `.env.local`、`.env.production` 等本地实际配置）均在 `.gitignore` 中忽略、不入库；仅 `.env.example` 模板通过 `!.env.example` 例外规则自动跟踪并提交。

## NameSilo Domain API

从官方 [Domain API Reference](https://www.namesilo.com/api-reference#domains/register-domain) 抽取 68 个唯一操作（文档侧边栏 9 个别名已在 JSDoc 中标注）。所有操作按文档通过 HTTPS GET 调用（`bidAuctions` 例外，为 POST CSV）；`version` 默认 `'1'`，`type` 默认 `'json'`（可设为 `'xml'` 返回原始 XML 字符串）。

每个操作均提供 `XxxParams`（入参）、`XxxReply`（出参）、`XxxResponse`（完整返回值，含 `request` 回显与 `reply` 主体）。字段 JSDoc 标注必填/可选、参数名、类型、枚举、默认值与文档说明；`NameSiloResponseCode` 收录全部 42 个标准响应码。

```ts
import { createNamesiloClient } from '@api/namesilo';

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
import { createSixtyFourCloudsClient } from '@api/64clouds';

// key 与 veid 不传时自动读取 SIXTYFOURCLOUDS_API_KEY / SIXTYFOURCLOUDS_VEID
const kiwivm = createSixtyFourCloudsClient();

const info = await kiwivm.getServiceInfo({});
console.log(info.hostname, info.plan, info.ip_addresses);

await kiwivm.snapshotCreate({ description: 'Automatic_Snapshot' });
```

## Cloudflare API

`api/cloudflare` 导出 `createCloudflareClient()` 工厂方法，调用方按需创建官方 `cloudflare` npm 包 SDK 实例（无默认单例），不做二次接口封装。Token 从 `CLOUDFLARE_API_TOKEN` 加载，Account ID 从 `CLOUDFLARE_ACCOUNT_ID` 加载；项目统一从 `@api/cloudflare` 导入，接口清单与调用方式见 [Cloudflare 官方 api.md](https://github.com/cloudflare/cloudflare-typescript/blob/HEAD/api.md)。SDK 的 `fetch` 由 `@api/cloudflare/fetch` 的 `createAxiosFetch` 提供（基于公共 axios 模块 `@api/http`，复用 debug 日志拦截器），`logger` 由 `@api/cloudflare/logger` 的 `createSdkLogger` 提供（显式传 `provider`、统一脱敏与 info/debug 分级），`logLevel` 由 `toSdkLogLevel` 跟随项目唯一日志级别 `LOG_LEVEL`（不再单独使用 SDK 的 `CLOUDFLARE_LOG`）；工厂选项支持 `pinoLogger` 与官方 SDK 的 `ClientOptions`。

```ts
import { createCloudflareClient } from '@api/cloudflare';
import { ApiEnvKey, getEnv } from '@api/env';

const cloudflare = createCloudflareClient();
const accountId = getEnv(ApiEnvKey.CloudflareAccountId)!;
// GET /accounts/{account_id}/tokens/verify
const verification = await cloudflare.accounts.tokens.verify({ account_id: accountId });
console.log(verification.status === 'active');

// 其他官方 SDK 资源（如 accounts.get / zones.list / dns.records.list）直接按 api.md 调用
const account = await cloudflare.accounts.get({ account_id: accountId });
console.log(account.name, account.type);
```

## JSON 日志（pino）

`api/logger.ts` 基于 pino + pino-roll 输出每行一条 JSON 日志到本地目录，按日期自动滚动，文件名形如 `logs/api.2026-12-31.1.log`；`time` 字段为带本机时区偏移的 ISO-8601 字符串（如 `2026-12-31T19:06:22.504+08:00`，由 `dayjs` 格式化并通过 pino 官方 `timestamp` 回调输出；内置的 `isoTime` 固定为 UTC）；日志级别由 `LOG_LEVEL` 控制（默认 `debug`），Cloudflare SDK 的 `logLevel` 也跟随该配置：

- **debug（level 20）**：axios 请求与响应详情（method、url、params、data、status、响应体、`durationMs` 耗时），由 `@api/http` 的 `attachAxiosLogging` 拦截器挂载到 NameSilo、64clouds 客户端以及 Cloudflare SDK 的 `fetch`；
- **info（level 30）**：客户端初始化、接口调用完成（含 `operation`、`status`、`durationMs`）、请求/响应异常摘要（含 `durationMs`）等其他日志；
- 密钥防泄漏：按字段名（`key`、`api_key`、`veid`、`account_id`、`token`、`password`、`auth`、`ssh_keys` 等）与本地环境变量密钥值/Account ID/VEID 双重脱敏，覆盖 URL、GET 参数、POST 表单体、JSON 响应和错误摘要，统一替换为脱敏占位符（默认 `[REDACTED]`，可由 `LOG_REDACTED_PLACEHOLDER` 配置），本地密钥与敏感标识不会打印到日志。

项目全局共享同一个 `logger` 实例（`@api/logger` 导出），默认仅写本地文件；调用 `setConsoleOutput(true)` 可让它同时输出到 stdout，无需重建实例。目录/文件名/级别由 `LOG_DIR`、`LOG_FILE_NAME`、`LOG_LEVEL` 配置；NameSilo / 64clouds 客户端支持构造选项 `logger` 注入自定义 pino 实例，`createCloudflareClient({ pinoLogger })` 同样支持注入自定义 pino 实例（默认使用全局 `logger`）。

## 本地密钥验证脚本

```bash
pnpm run test:keys
```

该脚本输出 JSON 日志（同时写 stdout 与本地 `logs/` 目录），日志级别跟随 `LOG_LEVEL`（默认 `debug`），依次验证：

1. NameSilo `getAccountBalance`（`NAMESILO_API_KEY`）
2. 64clouds / KiwiVM `getServiceInfo`（`SIXTYFOURCLOUDS_API_KEY` + `SIXTYFOURCLOUDS_VEID`）
3. Cloudflare 官方 SDK `cloudflare.accounts.tokens.verify({ account_id })`，对应 `GET /client/v4/accounts/{account_id}/tokens/verify`（`CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`，未配置则跳过）

任一密钥无效时退出码为 1；所有密钥值均脱敏，不出现在日志与控制台输出中。

## 交互式 CLI 与打包

`src/cli.ts` 使用 `commander`（`Command`）做命令与参数解析，并用 `@clack/prompts` 提供选择菜单、可搜索列表（`autocomplete`）、确认与 spinner 进度。交互流程：

1. 先列出 service（名称来自各 API 模块独立的 `getServiceName()` 方法）；
2. 列出该 service 下的**全部接口**，仅以接口描述作为列表文案（不展示入参/出参说明），支持输入关键字实时搜索；
3. 搜索范围覆盖**接口描述、入参描述、出参描述**（含字段名与注释），多关键字空格分隔按 AND 匹配，命中的关键字在描述中高亮显示；
4. 选中后仅展示接口说明，随后进入参数表单：列出该接口的**全部必选与可选参数**（标注 `[必填]` / `[可选]`、类型、当前值），聚焦项展示参数说明与文档默认值；使用 `↑/↓` 导航到对应入参并直接输入编辑，`←/→` 移动光标，`Enter` 提交（缺失必填项时定位到第一个未填项并提示），`Esc` 返回上一层；
5. 确认后执行（Cloudflare 账户级接口默认预填 `CLOUDFLARE_ACCOUNT_ID`）；任意步骤按 `Esc` 返回上一层，执行完成后回到当前 service 的接口列表（不回退到 service 列表），只有 `Ctrl/Cmd + C` 才会退出。

| service | 方法来源 | 接口数量 | 描述来源 |
| --- | --- | --- | --- |
| `namesilo` | `@api/namesilo` | 68 | `NamesiloApi` / `interface.ts` 的 JSDoc |
| `cloudflare` | `@api/cloudflare` | 2881 | 官方 SDK `resources/**/*.d.ts` 的方法与 Params/Response JSDoc（经中文词典批量翻译，未命中的专业表述保留英文原文） |
| `64clouds` | `@api/64clouds` | 45 | `SixtyFourCloudsApi` / `interface.ts` 的 JSDoc |

每个 API 模块都提供独立方法，外部可直接获取名称与接口目录，无需硬编码：

```ts
import { getServiceName as getNamesiloServiceName, getServiceOperations as getNamesiloOperations } from '@api/namesilo';
import { getServiceName as getCloudflareServiceName, getServiceOperations as getCloudflareOperations } from '@api/cloudflare';
import { getServiceName as getSixtyFourCloudsServiceName, getServiceOperations as getSixtyFourCloudsOperations } from '@api/64clouds';

console.log(getNamesiloServiceName(), getCloudflareServiceName(), getSixtyFourCloudsServiceName());
// NameSilo Cloudflare 64clouds
console.log(getNamesiloOperations().length, getCloudflareOperations().length, getSixtyFourCloudsOperations().length);
// 68 2881 45
```

`api/catalog.json` 由 `pnpm run generate:catalog` 从上述 JSDoc 生成，包含每个接口的完整描述及结构化 `params`（名称、必填/可选、类型、说明、默认值），供参数表单逐项渲染；其中 Cloudflare 英文 JSDoc 经 `scripts/translate-catalog.mjs` 的整句短语词典、句式规则与术语表批量转为中文（保护 URL 与字段名，未命中短语保留英文）；升级 `cloudflare` 依赖或修改接口声明后重新执行即可同步目录。

```bash
acp                         # 交互式：先选 service，再搜索并选择全部接口
acp check                   # 非交互入口，依次执行各 service 的默认只读检查
acp check namesilo          # 仅检查指定 service（namesilo | cloudflare | 64clouds | all）
acp check all --yes         # 跳过交互确认
acp --help / --version      # 帮助与版本
```

开发运行：`pnpm run cli`；打包：`pnpm run build` 生成 `dist/acp.mjs`（`bin: acp`）。密钥仅从本地环境变量读取，详细请求日志仍写入 `logs/`，CLI 界面不输出密钥；`tsdown.config.ts` 配置 ESM + Node 22 目标、自动读取 `tsconfig.json` 的 `@api/*` 别名，`dist/` 已由 `.gitignore` 忽略。

## 类型检查

```bash
pnpm exec tsc --noEmit
```

项目统一通过 `@api/*` 路径别名导入 `api/` 下模块（如 `import { createNamesiloClient } from '@api/namesilo'`），不使用相对路径。`tsconfig.json` 配置 `"paths": { "@api/*": ["./api/*"] }`，并使用 `module: "esnext"` + `moduleResolution: "bundler"` + `verbatimModuleSyntax` + `exactOptionalPropertyTypes`；类型-only 导入统一使用 `import type`。`tsx` 运行脚本时自动读取该别名配置。
