/**
 * 64clouds / KiwiVM REST API —— 接口声明与基于 axios 的客户端实现
 *
 * 与 `interface.ts`（全部类型 / 枚举 / 默认值 / 嵌套结构）分离。
 * 文档约定：所有参数（包括公共参数 veid、api_key）均可通过 GET 查询串或 POST 表单传递；
 * 客户端通过 `method` 选项（或 `SIXTYFOURCLOUDS_HTTP_METHOD` 环境变量）在 GET / POST 间切换，默认 GET。
 * 密钥与 VEID 默认从本地环境变量加载（`@api/env`），显式传入构造选项时优先。
 */

import axios, { type AxiosInstance } from 'axios';
import { ApiEnvKey, getEnv, requireEnv } from '@api/env';
import type { Logger } from 'pino';
import { attachAxiosLogging, logger as defaultLogger, logInfo } from '@api/logger';
import { SixtyFourCloudsHttpMethod } from '@api/64clouds/interface';
import type {
  SixtyFourCloudsOperationName,
  SixtyFourCloudsResponseBase,
  StartParams,
  StartResponse,
  StopParams,
  StopResponse,
  RestartParams,
  RestartResponse,
  KillParams,
  KillResponse,
  GetServiceInfoParams,
  GetServiceInfoResponse,
  GetLiveServiceInfoParams,
  GetLiveServiceInfoResponse,
  GetAvailableOSParams,
  GetAvailableOSResponse,
  ReinstallOSParams,
  ReinstallOSResponse,
  UpdateSshKeysParams,
  UpdateSshKeysResponse,
  GetSshKeysParams,
  GetSshKeysResponse,
  ResetRootPasswordParams,
  ResetRootPasswordResponse,
  GetUsageGraphsParams,
  GetUsageGraphsResponse,
  GetRawUsageStatsParams,
  GetRawUsageStatsResponse,
  GetAuditLogParams,
  GetAuditLogResponse,
  SetHostnameParams,
  SetHostnameResponse,
  SetPTRParams,
  SetPTRResponse,
  IsoMountParams,
  IsoMountResponse,
  IsoUnmountParams,
  IsoUnmountResponse,
  BasicShellCdParams,
  BasicShellCdResponse,
  BasicShellExecParams,
  BasicShellExecResponse,
  ShellScriptExecParams,
  ShellScriptExecResponse,
  SnapshotCreateParams,
  SnapshotCreateResponse,
  SnapshotListParams,
  SnapshotListResponse,
  SnapshotDeleteParams,
  SnapshotDeleteResponse,
  SnapshotRestoreParams,
  SnapshotRestoreResponse,
  SnapshotToggleStickyParams,
  SnapshotToggleStickyResponse,
  SnapshotExportParams,
  SnapshotExportResponse,
  SnapshotImportParams,
  SnapshotImportResponse,
  BackupListParams,
  BackupListResponse,
  BackupCopyToSnapshotParams,
  BackupCopyToSnapshotResponse,
  Ipv6AddParams,
  Ipv6AddResponse,
  Ipv6DeleteParams,
  Ipv6DeleteResponse,
  MigrateGetLocationsParams,
  MigrateGetLocationsResponse,
  MigrateStartParams,
  MigrateStartResponse,
  CloneFromExternalServerParams,
  CloneFromExternalServerResponse,
  GetSuspensionDetailsParams,
  GetSuspensionDetailsResponse,
  GetPolicyViolationsParams,
  GetPolicyViolationsResponse,
  UnsuspendParams,
  UnsuspendResponse,
  ResolvePolicyViolationParams,
  ResolvePolicyViolationResponse,
  GetRateLimitStatusParams,
  GetRateLimitStatusResponse,
  PrivateIpGetAvailableIpsParams,
  PrivateIpGetAvailableIpsResponse,
  PrivateIpAssignParams,
  PrivateIpAssignResponse,
  PrivateIpDeleteParams,
  PrivateIpDeleteResponse,
  KiwivmGetNotificationPreferencesParams,
  KiwivmGetNotificationPreferencesResponse,
  KiwivmSetNotificationPreferencesParams,
  KiwivmSetNotificationPreferencesResponse,
} from '@api/64clouds/interface';

/** 默认 API 根地址（含版本前缀 `/v1`）。 */
export const SIXTYFOURCLOUDS_DEFAULT_BASE_URL = 'https://api.64clouds.com/v1';

/** 默认请求超时（毫秒）。 */
export const SIXTYFOURCLOUDS_DEFAULT_TIMEOUT_MS = 30_000;

/**
 * `SixtyFourCloudsClient` 构造选项。
 * `key` / `veid` 均可选：默认从 `@api/env` 加载本地环境变量，显式传入时优先。
 */
export interface SixtyFourCloudsClientOptions {
  /**
   * [可选] API Key（对应公共参数 `api_key`）。
   * 类型：`string`；枚举：无；默认值：`requireEnv(ApiEnvKey.SixtyFourCloudsApiKey)`（`SIXTYFOURCLOUDS_API_KEY`）
   */
  key?: string;
  /**
   * [可选] VPS 实例 ID（对应公共参数 `veid`，文档示例 123456）。
   * 类型：`string | number`；枚举：无；默认值：`requireEnv(ApiEnvKey.SixtyFourCloudsVeid)`（`SIXTYFOURCLOUDS_VEID`）
   */
  veid?: string | number;
  /**
   * [可选] 请求方式；文档允许所有参数经 GET 查询串或 POST 表单传递。
   * 类型：`SixtyFourCloudsHttpMethod`（'GET' | 'POST'）；枚举：见 `SixtyFourCloudsHttpMethod`；
   * 默认值：`GET`，可由环境变量 `SIXTYFOURCLOUDS_HTTP_METHOD` 覆盖
   */
  method?: SixtyFourCloudsHttpMethod;
  /**
   * [可选] API 根地址（含版本前缀）。
   * 类型：`string`；枚举：无；默认值：`SIXTYFOURCLOUDS_DEFAULT_BASE_URL`，可由 `SIXTYFOURCLOUDS_BASE_URL` 覆盖
   */
  baseUrl?: string;
  /**
   * [可选] 请求超时（毫秒）；仅在未传 `axiosInstance` 时用于创建默认 axios 实例。
   * 类型：`number`；枚举：无；默认值：`SIXTYFOURCLOUDS_DEFAULT_TIMEOUT_MS`（30000），可由 `SIXTYFOURCLOUDS_TIMEOUT_MS` 覆盖
   */
  timeout?: number;
  /**
   * [可选] 自定义 axios 实例（用于代理、拦截器、重试等）；传入时请求 URL 仍按 `baseUrl` 拼接。
   * 类型：`AxiosInstance`；枚举：无；默认值：新建 `axios.create({ timeout })`
   */
  axiosInstance?: AxiosInstance;
  /** [可选] 自定义 pino 日志器；类型：`Logger`；默认值：全局 `logger`（仅写文件） */
  logger?: Logger;
}

/**
 * 64clouds / KiwiVM REST API 接口契约（共 45 个接口，逐一对应 `km.md` Available calls）。
 * 每个方法入参为对应 `XxxParams`（公共参数 veid / api_key 由客户端注入），
 * 返回 `Promise<XxxResponse>`；字段类型、枚举、默认值与注释见 `interface.ts`。
 * 所有方法均可通过 GET 或 POST 调用，由客户端构造选项的 `method` 决定。
 */
export interface SixtyFourCloudsApi {
  /** `start`：启动 VPS；路径 `/v1/start`；入参 `StartParams`，出参 `Promise<StartResponse>`（公共 `error`）。 */
  start(params: StartParams): Promise<StartResponse>;

  /** `stop`：停止 VPS；路径 `/v1/stop`；入参 `StopParams`，出参 `Promise<StopResponse>`（公共 `error`）。 */
  stop(params: StopParams): Promise<StopResponse>;

  /** `restart`：重启 VPS；路径 `/v1/restart`；入参 `RestartParams`，出参 `Promise<RestartResponse>`（公共 `error`）。 */
  restart(params: RestartParams): Promise<RestartResponse>;

  /** `kill`：强制停止卡住的 VPS（未保存数据将丢失）；路径 `/v1/kill`；入参 `KillParams`，出参 `Promise<KillResponse>`（公共 `error`）。 */
  kill(params: KillParams): Promise<KillResponse>;

  /** `getServiceInfo`：获取 VPS 与账户静态/计费信息；路径 `/v1/getServiceInfo`；入参 `GetServiceInfoParams`，出参 `Promise<GetServiceInfoResponse>`。 */
  getServiceInfo(params: GetServiceInfoParams): Promise<GetServiceInfoResponse>;

  /** `getLiveServiceInfo`：获取 getServiceInfo 全部字段及 VPS 实时详细状态（最长约 15 秒）；路径 `/v1/getLiveServiceInfo`；入参 `GetLiveServiceInfoParams`，出参 `Promise<GetLiveServiceInfoResponse>`。 */
  getLiveServiceInfo(params: GetLiveServiceInfoParams): Promise<GetLiveServiceInfoResponse>;

  /** `getAvailableOS`：获取当前系统与可用模板；路径 `/v1/getAvailableOS`；入参 `GetAvailableOSParams`，出参 `Promise<GetAvailableOSResponse>`。 */
  getAvailableOS(params: GetAvailableOSParams): Promise<GetAvailableOSResponse>;

  /** `reinstallOS`：重装操作系统；路径 `/v1/reinstallOS`；入参 `ReinstallOSParams`（`os`），出参 `Promise<ReinstallOSResponse>`（rootPassword / sshPort / sshKeys / sshKeysBrief / notificationEmail）。 */
  reinstallOS(params: ReinstallOSParams): Promise<ReinstallOSResponse>;

  /** `updateSshKeys`：更新 Hypervisor Vault 的 VM 级 SSH 公钥；路径 `/v1/updateSshKeys`；入参 `UpdateSshKeysParams`（`ssh_keys`），出参 `Promise<UpdateSshKeysResponse>`（公共 `error`）。 */
  updateSshKeys(params: UpdateSshKeysParams): Promise<UpdateSshKeysResponse>;

  /** `getSshKeys`：获取 VM 级与账户级 SSH 公钥及实际生效密钥；路径 `/v1/getSshKeys`；入参 `GetSshKeysParams`，出参 `Promise<GetSshKeysResponse>`。 */
  getSshKeys(params: GetSshKeysParams): Promise<GetSshKeysResponse>;

  /** `resetRootPassword`：生成并设置新 root 密码；路径 `/v1/resetRootPassword`；入参 `ResetRootPasswordParams`，出参 `Promise<ResetRootPasswordResponse>`（`password`）。 */
  resetRootPassword(params: ResetRootPasswordParams): Promise<ResetRootPasswordResponse>;

  /** `getUsageGraphs`：已废弃，请改用 `getRawUsageStats`；路径 `/v1/getUsageGraphs`；入参 `GetUsageGraphsParams`，出参 `Promise<GetUsageGraphsResponse>`。 */
  getUsageGraphs(params: GetUsageGraphsParams): Promise<GetUsageGraphsResponse>;

  /** `getRawUsageStats`：获取详细使用统计二维数组；路径 `/v1/getRawUsageStats`；入参 `GetRawUsageStatsParams`，出参 `Promise<GetRawUsageStatsResponse>`。 */
  getRawUsageStats(params: GetRawUsageStatsParams): Promise<GetRawUsageStatsResponse>;

  /** `getAuditLog`：获取详细审计日志数组；路径 `/v1/getAuditLog`；入参 `GetAuditLogParams`，出参 `Promise<GetAuditLogResponse>`。 */
  getAuditLog(params: GetAuditLogParams): Promise<GetAuditLogResponse>;

  /** `setHostname`：设置主机名；路径 `/v1/setHostname`；入参 `SetHostnameParams`（`newHostname`），出参 `Promise<SetHostnameResponse>`（公共 `error`）。 */
  setHostname(params: SetHostnameParams): Promise<SetHostnameResponse>;

  /** `setPTR`：设置 IP 的 PTR（rDNS）记录；路径 `/v1/setPTR`；入参 `SetPTRParams`（`ip`、`ptr`），出参 `Promise<SetPTRResponse>`（公共 `error`）。 */
  setPTR(params: SetPTRParams): Promise<SetPTRResponse>;

  /** `iso/mount`：挂载 ISO 并设为启动镜像（需关机重启生效）；路径 `/v1/iso/mount`；入参 `IsoMountParams`（`iso`），出参 `Promise<IsoMountResponse>`（公共 `error`）。 */
  isoMount(params: IsoMountParams): Promise<IsoMountResponse>;

  /** `iso/unmount`：卸载 ISO 恢复主存储启动（需关机重启生效）；路径 `/v1/iso/unmount`；入参 `IsoUnmountParams`，出参 `Promise<IsoUnmountResponse>`（公共 `error`）。 */
  isoUnmount(params: IsoUnmountParams): Promise<IsoUnmountResponse>;

  /** `basicShell/cd`：模拟在 VPS 内切换目录；路径 `/v1/basicShell/cd`；入参 `BasicShellCdParams`（`currentDir`、`newDir`），出参 `Promise<BasicShellCdResponse>`（`pwd`）。 */
  basicShellCd(params: BasicShellCdParams): Promise<BasicShellCdResponse>;

  /** `basicShell/exec`：同步执行 shell 命令；路径 `/v1/basicShell/exec`；入参 `BasicShellExecParams`（`command`），出参 `Promise<BasicShellExecResponse>`（命令退出码 `error` 与输出 `message`）。 */
  basicShellExec(params: BasicShellExecParams): Promise<BasicShellExecResponse>;

  /** `shellScript/exec`：异步执行 shell 脚本；路径 `/v1/shellScript/exec`；入参 `ShellScriptExecParams`（`script`），出参 `Promise<ShellScriptExecResponse>`（`log`）。 */
  shellScriptExec(params: ShellScriptExecParams): Promise<ShellScriptExecResponse>;

  /** `snapshot/create`：创建快照；路径 `/v1/snapshot/create`；入参 `SnapshotCreateParams`（`description` 可选），出参 `Promise<SnapshotCreateResponse>`（`notificationEmail`）。 */
  snapshotCreate(params: SnapshotCreateParams): Promise<SnapshotCreateResponse>;

  /** `snapshot/list`：获取快照列表；路径 `/v1/snapshot/list`；入参 `SnapshotListParams`，出参 `Promise<SnapshotListResponse>`（`snapshots`）。 */
  snapshotList(params: SnapshotListParams): Promise<SnapshotListResponse>;

  /** `snapshot/delete`：按 `fileName` 删除快照；路径 `/v1/snapshot/delete`；入参 `SnapshotDeleteParams`（`snapshot`），出参 `Promise<SnapshotDeleteResponse>`（公共 `error`）。 */
  snapshotDelete(params: SnapshotDeleteParams): Promise<SnapshotDeleteResponse>;

  /** `snapshot/restore`：按 `fileName` 恢复快照（覆盖全部数据）；路径 `/v1/snapshot/restore`；入参 `SnapshotRestoreParams`（`snapshot`），出参 `Promise<SnapshotRestoreResponse>`（公共 `error`）。 */
  snapshotRestore(params: SnapshotRestoreParams): Promise<SnapshotRestoreResponse>;

  /** `snapshot/toggleSticky`：设置/移除快照 sticky 属性；路径 `/v1/snapshot/toggleSticky`；入参 `SnapshotToggleStickyParams`（`snapshot`、`sticky`），出参 `Promise<SnapshotToggleStickyResponse>`（公共 `error`）。 */
  snapshotToggleSticky(params: SnapshotToggleStickyParams): Promise<SnapshotToggleStickyResponse>;

  /** `snapshot/export`：生成快照转移令牌；路径 `/v1/snapshot/export`；入参 `SnapshotExportParams`（`snapshot`），出参 `Promise<SnapshotExportResponse>`（`token`）。 */
  snapshotExport(params: SnapshotExportParams): Promise<SnapshotExportResponse>;

  /** `snapshot/import`：从其他实例导入快照；路径 `/v1/snapshot/import`；入参 `SnapshotImportParams`（`sourceVeid`、`sourceToken`），出参 `Promise<SnapshotImportResponse>`（公共 `error`）。 */
  snapshotImport(params: SnapshotImportParams): Promise<SnapshotImportResponse>;

  /** `backup/list`：获取自动备份列表；路径 `/v1/backup/list`；入参 `BackupListParams`，出参 `Promise<BackupListResponse>`（`backups`）。 */
  backupList(params: BackupListParams): Promise<BackupListResponse>;

  /** `backup/copyToSnapshot`：将备份复制为可恢复快照；路径 `/v1/backup/copyToSnapshot`；入参 `BackupCopyToSnapshotParams`（`backupToken`），出参 `Promise<BackupCopyToSnapshotResponse>`（公共 `error`）。 */
  backupCopyToSnapshot(params: BackupCopyToSnapshotParams): Promise<BackupCopyToSnapshotResponse>;

  /** `ipv6/add`：分配新 IPv6 /64 子网；路径 `/v1/ipv6/add`；入参 `Ipv6AddParams`，出参 `Promise<Ipv6AddResponse>`（`assigned_subnet`）。 */
  ipv6Add(params: Ipv6AddParams): Promise<Ipv6AddResponse>;

  /** `ipv6/delete`：释放指定 IPv6 /64 子网；路径 `/v1/ipv6/delete`；入参 `Ipv6DeleteParams`（`ip`），出参 `Promise<Ipv6DeleteResponse>`（公共 `error`）。 */
  ipv6Delete(params: Ipv6DeleteParams): Promise<Ipv6DeleteResponse>;

  /** `migrate/getLocations`：获取可迁移机房列表；路径 `/v1/migrate/getLocations`；入参 `MigrateGetLocationsParams`，出参 `Promise<MigrateGetLocationsResponse>`。 */
  migrateGetLocations(params: MigrateGetLocationsParams): Promise<MigrateGetLocationsResponse>;

  /** `migrate/start`：启动机房迁移（所有 IPv4 将被替换）；路径 `/v1/migrate/start`；入参 `MigrateStartParams`（`location`），出参 `Promise<MigrateStartResponse>`（`notificationEmail`、`newIps`）。 */
  migrateStart(params: MigrateStartParams): Promise<MigrateStartResponse>;

  /** `cloneFromExternalServer`：（仅 OVZ）从外部服务器克隆；路径 `/v1/cloneFromExternalServer`；入参 `CloneFromExternalServerParams`，出参 `Promise<CloneFromExternalServerResponse>`（公共 `error`）。 */
  cloneFromExternalServer(params: CloneFromExternalServerParams): Promise<CloneFromExternalServerResponse>;

  /** `getSuspensionDetails`：获取暂停与滥用证据详情；路径 `/v1/getSuspensionDetails`；入参 `GetSuspensionDetailsParams`，出参 `Promise<GetSuspensionDetailsResponse>`。 */
  getSuspensionDetails(params: GetSuspensionDetailsParams): Promise<GetSuspensionDetailsResponse>;

  /** `getPolicyViolations`：获取有效策略违规详情；路径 `/v1/getPolicyViolations`；入参 `GetPolicyViolationsParams`，出参 `Promise<GetPolicyViolationsResponse>`。 */
  getPolicyViolations(params: GetPolicyViolationsParams): Promise<GetPolicyViolationsResponse>;

  /** `unsuspend`：清除违规并解封 VPS；路径 `/v1/unsuspend`；入参 `UnsuspendParams`（`record_id`），出参 `Promise<UnsuspendResponse>`（公共 `error`）。 */
  unsuspend(params: UnsuspendParams): Promise<UnsuspendResponse>;

  /** `resolvePolicyViolation`：标记违规已解决；路径 `/v1/resolvePolicyViolation`；入参 `ResolvePolicyViolationParams`（`record_id`），出参 `Promise<ResolvePolicyViolationResponse>`（公共 `error`）。 */
  resolvePolicyViolation(params: ResolvePolicyViolationParams): Promise<ResolvePolicyViolationResponse>;

  /** `getRateLimitStatus`：查看 API 限流剩余点数；路径 `/v1/getRateLimitStatus`；入参 `GetRateLimitStatusParams`，出参 `Promise<GetRateLimitStatusResponse>`。 */
  getRateLimitStatus(params: GetRateLimitStatusParams): Promise<GetRateLimitStatusResponse>;

  /** `privateIp/getAvailableIps`：获取可激活的私有 IPv4 列表；路径 `/v1/privateIp/getAvailableIps`；入参 `PrivateIpGetAvailableIpsParams`，出参 `Promise<PrivateIpGetAvailableIpsResponse>`（`available_ips`）。 */
  privateIpGetAvailableIps(params: PrivateIpGetAvailableIpsParams): Promise<PrivateIpGetAvailableIpsResponse>;

  /** `privateIp/assign`：分配私有 IP（不指定则随机）；路径 `/v1/privateIp/assign`；入参 `PrivateIpAssignParams`（`ip` 可选），出参 `Promise<PrivateIpAssignResponse>`（`assigned_ips`）。 */
  privateIpAssign(params: PrivateIpAssignParams): Promise<PrivateIpAssignResponse>;

  /** `privateIp/delete`：删除私有 IP；路径 `/v1/privateIp/delete`；入参 `PrivateIpDeleteParams`（`ip`），出参 `Promise<PrivateIpDeleteResponse>`（公共 `error`）。 */
  privateIpDelete(params: PrivateIpDeleteParams): Promise<PrivateIpDeleteResponse>;

  /** `kiwivm/getNotificationPreferences`：获取通知偏好与通知邮箱；路径 `/v1/kiwivm/getNotificationPreferences`；入参 `KiwivmGetNotificationPreferencesParams`，出参 `Promise<KiwivmGetNotificationPreferencesResponse>`。 */
  kiwivmGetNotificationPreferences(params: KiwivmGetNotificationPreferencesParams): Promise<KiwivmGetNotificationPreferencesResponse>;

  /** `kiwivm/setNotificationPreferences`：修改通知偏好；路径 `/v1/kiwivm/setNotificationPreferences`；入参 `KiwivmSetNotificationPreferencesParams`（`json_notification_preferences`），出参 `Promise<KiwivmSetNotificationPreferencesResponse>`。 */
  kiwivmSetNotificationPreferences(params: KiwivmSetNotificationPreferencesParams): Promise<KiwivmSetNotificationPreferencesResponse>;
}

/** 解析凭证：显式构造选项优先，缺省/空值时由 `requireEnv` 从本地环境变量读取并校验。 */
function resolveCredential(explicit: string | number | undefined, envKey: ApiEnvKey): string {
  if (explicit !== undefined && String(explicit).trim() !== '') return String(explicit);
  return requireEnv(envKey);
}

/**
 * 基于 axios 的 64clouds / KiwiVM API 客户端，实现 `SixtyFourCloudsApi` 全部 45 个接口。
 * 公共参数 `veid` 与 `api_key` 由构造选项或本地环境变量统一注入；
 * 根据 `method` 选择 axios GET `params` 或 POST 表单（`application/x-www-form-urlencoded`）。
 */
export class SixtyFourCloudsClient implements SixtyFourCloudsApi {
  private readonly key: string;
  private readonly veid: string;
  private readonly method: SixtyFourCloudsHttpMethod;
  private readonly baseUrl: string;
  private readonly http: AxiosInstance;
  private readonly log: Logger;

  constructor(options: SixtyFourCloudsClientOptions = {}) {
    this.log = options.logger ?? defaultLogger;
    this.key = resolveCredential(options.key, ApiEnvKey.SixtyFourCloudsApiKey);
    this.veid = resolveCredential(options.veid, ApiEnvKey.SixtyFourCloudsVeid);

    const envMethod = getEnv('SIXTYFOURCLOUDS_HTTP_METHOD')?.trim().toUpperCase();
    this.method = options.method
      ?? (envMethod === SixtyFourCloudsHttpMethod.Post ? SixtyFourCloudsHttpMethod.Post : SixtyFourCloudsHttpMethod.Get);

    this.baseUrl = (options.baseUrl ?? getEnv('SIXTYFOURCLOUDS_BASE_URL') ?? SIXTYFOURCLOUDS_DEFAULT_BASE_URL)
      .replace(/\/+$/, '');

    const envTimeout = getEnv('SIXTYFOURCLOUDS_TIMEOUT_MS');
    const parsedTimeout = envTimeout !== undefined && envTimeout.trim() !== '' ? Number(envTimeout) : undefined;
    const timeout = options.timeout
      ?? (parsedTimeout !== undefined && Number.isFinite(parsedTimeout) && parsedTimeout > 0
        ? parsedTimeout
        : SIXTYFOURCLOUDS_DEFAULT_TIMEOUT_MS);

    this.http = options.axiosInstance ?? axios.create({ timeout });
    // 请求与响应详情以 debug 级别记录 JSON 日志；密钥字段自动脱敏
    attachAxiosLogging(this.http, '64clouds', this.log);
    logInfo('client.initialized', {
      provider: '64clouds',
      baseUrl: this.baseUrl,
      method: this.method,
      veid: this.veid,
    }, this.log);
  }

  /** 统一请求：注入公共参数，按配置的 GET / POST 方式发送并返回扁平 JSON 响应。 */
  private async request<TResponse extends SixtyFourCloudsResponseBase>(
    path: SixtyFourCloudsOperationName,
    params: Record<string, unknown> = {},
  ): Promise<TResponse> {
    const payload: Record<string, string> = {
      veid: this.veid,
      api_key: this.key,
    };
    for (const [name, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      payload[name] = typeof value === 'string' ? value : String(value);
    }
    const url = `${this.baseUrl}/${path}`;
    if (this.method === SixtyFourCloudsHttpMethod.Post) {
      const response = await this.http.post<TResponse>(url, new URLSearchParams(payload).toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      logInfo('api.request_completed', {
        provider: '64clouds',
        operation: path,
        status: response.status,
      }, this.log);
      return response.data;
    }
    const response = await this.http.get<TResponse>(url, { params: payload });
    logInfo('api.request_completed', {
      provider: '64clouds',
      operation: path,
      status: response.status,
    }, this.log);
    return response.data;
  }

  /** `start`（`/v1/start`）；入参 `StartParams`，出参 `StartResponse`。 */
  start(params: StartParams = {}): Promise<StartResponse> {
    return this.request('start', params as unknown as Record<string, unknown>);
  }

  /** `stop`（`/v1/stop`）；入参 `StopParams`，出参 `StopResponse`。 */
  stop(params: StopParams = {}): Promise<StopResponse> {
    return this.request('stop', params as unknown as Record<string, unknown>);
  }

  /** `restart`（`/v1/restart`）；入参 `RestartParams`，出参 `RestartResponse`。 */
  restart(params: RestartParams = {}): Promise<RestartResponse> {
    return this.request('restart', params as unknown as Record<string, unknown>);
  }

  /** `kill`（`/v1/kill`）；入参 `KillParams`，出参 `KillResponse`。 */
  kill(params: KillParams = {}): Promise<KillResponse> {
    return this.request('kill', params as unknown as Record<string, unknown>);
  }

  /** `getServiceInfo`（`/v1/getServiceInfo`）；入参 `GetServiceInfoParams`，出参 `GetServiceInfoResponse`。 */
  getServiceInfo(params: GetServiceInfoParams = {}): Promise<GetServiceInfoResponse> {
    return this.request('getServiceInfo', params as unknown as Record<string, unknown>);
  }

  /** `getLiveServiceInfo`（`/v1/getLiveServiceInfo`）；入参 `GetLiveServiceInfoParams`，出参 `GetLiveServiceInfoResponse`。 */
  getLiveServiceInfo(params: GetLiveServiceInfoParams = {}): Promise<GetLiveServiceInfoResponse> {
    return this.request('getLiveServiceInfo', params as unknown as Record<string, unknown>);
  }

  /** `getAvailableOS`（`/v1/getAvailableOS`）；入参 `GetAvailableOSParams`，出参 `GetAvailableOSResponse`。 */
  getAvailableOS(params: GetAvailableOSParams = {}): Promise<GetAvailableOSResponse> {
    return this.request('getAvailableOS', params as unknown as Record<string, unknown>);
  }

  /** `reinstallOS`（`/v1/reinstallOS`）；入参 `ReinstallOSParams`，出参 `ReinstallOSResponse`。 */
  reinstallOS(params: ReinstallOSParams): Promise<ReinstallOSResponse> {
    return this.request('reinstallOS', params as unknown as Record<string, unknown>);
  }

  /** `updateSshKeys`（`/v1/updateSshKeys`）；入参 `UpdateSshKeysParams`，出参 `UpdateSshKeysResponse`。 */
  updateSshKeys(params: UpdateSshKeysParams): Promise<UpdateSshKeysResponse> {
    return this.request('updateSshKeys', params as unknown as Record<string, unknown>);
  }

  /** `getSshKeys`（`/v1/getSshKeys`）；入参 `GetSshKeysParams`，出参 `GetSshKeysResponse`。 */
  getSshKeys(params: GetSshKeysParams = {}): Promise<GetSshKeysResponse> {
    return this.request('getSshKeys', params as unknown as Record<string, unknown>);
  }

  /** `resetRootPassword`（`/v1/resetRootPassword`）；入参 `ResetRootPasswordParams`，出参 `ResetRootPasswordResponse`。 */
  resetRootPassword(params: ResetRootPasswordParams = {}): Promise<ResetRootPasswordResponse> {
    return this.request('resetRootPassword', params as unknown as Record<string, unknown>);
  }

  /** `getUsageGraphs`（`/v1/getUsageGraphs`，已废弃）；入参 `GetUsageGraphsParams`，出参 `GetUsageGraphsResponse`。 */
  getUsageGraphs(params: GetUsageGraphsParams = {}): Promise<GetUsageGraphsResponse> {
    return this.request('getUsageGraphs', params as unknown as Record<string, unknown>);
  }

  /** `getRawUsageStats`（`/v1/getRawUsageStats`）；入参 `GetRawUsageStatsParams`，出参 `GetRawUsageStatsResponse`。 */
  getRawUsageStats(params: GetRawUsageStatsParams = {}): Promise<GetRawUsageStatsResponse> {
    return this.request('getRawUsageStats', params as unknown as Record<string, unknown>);
  }

  /** `getAuditLog`（`/v1/getAuditLog`）；入参 `GetAuditLogParams`，出参 `GetAuditLogResponse`。 */
  getAuditLog(params: GetAuditLogParams = {}): Promise<GetAuditLogResponse> {
    return this.request('getAuditLog', params as unknown as Record<string, unknown>);
  }

  /** `setHostname`（`/v1/setHostname`）；入参 `SetHostnameParams`，出参 `SetHostnameResponse`。 */
  setHostname(params: SetHostnameParams): Promise<SetHostnameResponse> {
    return this.request('setHostname', params as unknown as Record<string, unknown>);
  }

  /** `setPTR`（`/v1/setPTR`）；入参 `SetPTRParams`，出参 `SetPTRResponse`。 */
  setPTR(params: SetPTRParams): Promise<SetPTRResponse> {
    return this.request('setPTR', params as unknown as Record<string, unknown>);
  }

  /** `iso/mount`（`/v1/iso/mount`）；入参 `IsoMountParams`，出参 `IsoMountResponse`。 */
  isoMount(params: IsoMountParams): Promise<IsoMountResponse> {
    return this.request('iso/mount', params as unknown as Record<string, unknown>);
  }

  /** `iso/unmount`（`/v1/iso/unmount`）；入参 `IsoUnmountParams`，出参 `IsoUnmountResponse`。 */
  isoUnmount(params: IsoUnmountParams = {}): Promise<IsoUnmountResponse> {
    return this.request('iso/unmount', params as unknown as Record<string, unknown>);
  }

  /** `basicShell/cd`（`/v1/basicShell/cd`）；入参 `BasicShellCdParams`，出参 `BasicShellCdResponse`。 */
  basicShellCd(params: BasicShellCdParams): Promise<BasicShellCdResponse> {
    return this.request('basicShell/cd', params as unknown as Record<string, unknown>);
  }

  /** `basicShell/exec`（`/v1/basicShell/exec`）；入参 `BasicShellExecParams`，出参 `BasicShellExecResponse`。 */
  basicShellExec(params: BasicShellExecParams): Promise<BasicShellExecResponse> {
    return this.request('basicShell/exec', params as unknown as Record<string, unknown>);
  }

  /** `shellScript/exec`（`/v1/shellScript/exec`）；入参 `ShellScriptExecParams`，出参 `ShellScriptExecResponse`。 */
  shellScriptExec(params: ShellScriptExecParams): Promise<ShellScriptExecResponse> {
    return this.request('shellScript/exec', params as unknown as Record<string, unknown>);
  }

  /** `snapshot/create`（`/v1/snapshot/create`）；入参 `SnapshotCreateParams`，出参 `SnapshotCreateResponse`。 */
  snapshotCreate(params: SnapshotCreateParams = {}): Promise<SnapshotCreateResponse> {
    return this.request('snapshot/create', params as unknown as Record<string, unknown>);
  }

  /** `snapshot/list`（`/v1/snapshot/list`）；入参 `SnapshotListParams`，出参 `SnapshotListResponse`。 */
  snapshotList(params: SnapshotListParams = {}): Promise<SnapshotListResponse> {
    return this.request('snapshot/list', params as unknown as Record<string, unknown>);
  }

  /** `snapshot/delete`（`/v1/snapshot/delete`）；入参 `SnapshotDeleteParams`，出参 `SnapshotDeleteResponse`。 */
  snapshotDelete(params: SnapshotDeleteParams): Promise<SnapshotDeleteResponse> {
    return this.request('snapshot/delete', params as unknown as Record<string, unknown>);
  }

  /** `snapshot/restore`（`/v1/snapshot/restore`）；入参 `SnapshotRestoreParams`，出参 `SnapshotRestoreResponse`。 */
  snapshotRestore(params: SnapshotRestoreParams): Promise<SnapshotRestoreResponse> {
    return this.request('snapshot/restore', params as unknown as Record<string, unknown>);
  }

  /** `snapshot/toggleSticky`（`/v1/snapshot/toggleSticky`）；入参 `SnapshotToggleStickyParams`，出参 `SnapshotToggleStickyResponse`。 */
  snapshotToggleSticky(params: SnapshotToggleStickyParams): Promise<SnapshotToggleStickyResponse> {
    return this.request('snapshot/toggleSticky', params as unknown as Record<string, unknown>);
  }

  /** `snapshot/export`（`/v1/snapshot/export`）；入参 `SnapshotExportParams`，出参 `SnapshotExportResponse`。 */
  snapshotExport(params: SnapshotExportParams): Promise<SnapshotExportResponse> {
    return this.request('snapshot/export', params as unknown as Record<string, unknown>);
  }

  /** `snapshot/import`（`/v1/snapshot/import`）；入参 `SnapshotImportParams`，出参 `SnapshotImportResponse`。 */
  snapshotImport(params: SnapshotImportParams): Promise<SnapshotImportResponse> {
    return this.request('snapshot/import', params as unknown as Record<string, unknown>);
  }

  /** `backup/list`（`/v1/backup/list`）；入参 `BackupListParams`，出参 `BackupListResponse`。 */
  backupList(params: BackupListParams = {}): Promise<BackupListResponse> {
    return this.request('backup/list', params as unknown as Record<string, unknown>);
  }

  /** `backup/copyToSnapshot`（`/v1/backup/copyToSnapshot`）；入参 `BackupCopyToSnapshotParams`，出参 `BackupCopyToSnapshotResponse`。 */
  backupCopyToSnapshot(params: BackupCopyToSnapshotParams): Promise<BackupCopyToSnapshotResponse> {
    return this.request('backup/copyToSnapshot', params as unknown as Record<string, unknown>);
  }

  /** `ipv6/add`（`/v1/ipv6/add`）；入参 `Ipv6AddParams`，出参 `Ipv6AddResponse`。 */
  ipv6Add(params: Ipv6AddParams = {}): Promise<Ipv6AddResponse> {
    return this.request('ipv6/add', params as unknown as Record<string, unknown>);
  }

  /** `ipv6/delete`（`/v1/ipv6/delete`）；入参 `Ipv6DeleteParams`，出参 `Ipv6DeleteResponse`。 */
  ipv6Delete(params: Ipv6DeleteParams): Promise<Ipv6DeleteResponse> {
    return this.request('ipv6/delete', params as unknown as Record<string, unknown>);
  }

  /** `migrate/getLocations`（`/v1/migrate/getLocations`）；入参 `MigrateGetLocationsParams`，出参 `MigrateGetLocationsResponse`。 */
  migrateGetLocations(params: MigrateGetLocationsParams = {}): Promise<MigrateGetLocationsResponse> {
    return this.request('migrate/getLocations', params as unknown as Record<string, unknown>);
  }

  /** `migrate/start`（`/v1/migrate/start`）；入参 `MigrateStartParams`，出参 `MigrateStartResponse`。 */
  migrateStart(params: MigrateStartParams): Promise<MigrateStartResponse> {
    return this.request('migrate/start', params as unknown as Record<string, unknown>);
  }

  /** `cloneFromExternalServer`（`/v1/cloneFromExternalServer`）；入参 `CloneFromExternalServerParams`，出参 `CloneFromExternalServerResponse`。 */
  cloneFromExternalServer(params: CloneFromExternalServerParams): Promise<CloneFromExternalServerResponse> {
    return this.request('cloneFromExternalServer', params as unknown as Record<string, unknown>);
  }

  /** `getSuspensionDetails`（`/v1/getSuspensionDetails`）；入参 `GetSuspensionDetailsParams`，出参 `GetSuspensionDetailsResponse`。 */
  getSuspensionDetails(params: GetSuspensionDetailsParams = {}): Promise<GetSuspensionDetailsResponse> {
    return this.request('getSuspensionDetails', params as unknown as Record<string, unknown>);
  }

  /** `getPolicyViolations`（`/v1/getPolicyViolations`）；入参 `GetPolicyViolationsParams`，出参 `GetPolicyViolationsResponse`。 */
  getPolicyViolations(params: GetPolicyViolationsParams = {}): Promise<GetPolicyViolationsResponse> {
    return this.request('getPolicyViolations', params as unknown as Record<string, unknown>);
  }

  /** `unsuspend`（`/v1/unsuspend`）；入参 `UnsuspendParams`，出参 `UnsuspendResponse`。 */
  unsuspend(params: UnsuspendParams): Promise<UnsuspendResponse> {
    return this.request('unsuspend', params as unknown as Record<string, unknown>);
  }

  /** `resolvePolicyViolation`（`/v1/resolvePolicyViolation`）；入参 `ResolvePolicyViolationParams`，出参 `ResolvePolicyViolationResponse`。 */
  resolvePolicyViolation(params: ResolvePolicyViolationParams): Promise<ResolvePolicyViolationResponse> {
    return this.request('resolvePolicyViolation', params as unknown as Record<string, unknown>);
  }

  /** `getRateLimitStatus`（`/v1/getRateLimitStatus`）；入参 `GetRateLimitStatusParams`，出参 `GetRateLimitStatusResponse`。 */
  getRateLimitStatus(params: GetRateLimitStatusParams = {}): Promise<GetRateLimitStatusResponse> {
    return this.request('getRateLimitStatus', params as unknown as Record<string, unknown>);
  }

  /** `privateIp/getAvailableIps`（`/v1/privateIp/getAvailableIps`）；入参 `PrivateIpGetAvailableIpsParams`，出参 `PrivateIpGetAvailableIpsResponse`。 */
  privateIpGetAvailableIps(params: PrivateIpGetAvailableIpsParams = {}): Promise<PrivateIpGetAvailableIpsResponse> {
    return this.request('privateIp/getAvailableIps', params as unknown as Record<string, unknown>);
  }

  /** `privateIp/assign`（`/v1/privateIp/assign`）；入参 `PrivateIpAssignParams`，出参 `PrivateIpAssignResponse`。 */
  privateIpAssign(params: PrivateIpAssignParams = {}): Promise<PrivateIpAssignResponse> {
    return this.request('privateIp/assign', params as unknown as Record<string, unknown>);
  }

  /** `privateIp/delete`（`/v1/privateIp/delete`）；入参 `PrivateIpDeleteParams`，出参 `PrivateIpDeleteResponse`。 */
  privateIpDelete(params: PrivateIpDeleteParams): Promise<PrivateIpDeleteResponse> {
    return this.request('privateIp/delete', params as unknown as Record<string, unknown>);
  }

  /** `kiwivm/getNotificationPreferences`（`/v1/kiwivm/getNotificationPreferences`）；入参 `KiwivmGetNotificationPreferencesParams`，出参 `KiwivmGetNotificationPreferencesResponse`。 */
  kiwivmGetNotificationPreferences(params: KiwivmGetNotificationPreferencesParams = {}): Promise<KiwivmGetNotificationPreferencesResponse> {
    return this.request('kiwivm/getNotificationPreferences', params as unknown as Record<string, unknown>);
  }

  /** `kiwivm/setNotificationPreferences`（`/v1/kiwivm/setNotificationPreferences`）；自动将非字符串偏好序列化为 JSON；入参 `KiwivmSetNotificationPreferencesParams`，出参 `KiwivmSetNotificationPreferencesResponse`。 */
  kiwivmSetNotificationPreferences(params: KiwivmSetNotificationPreferencesParams): Promise<KiwivmSetNotificationPreferencesResponse> {
    const preferences = typeof params.json_notification_preferences === 'string'
      ? params.json_notification_preferences
      : JSON.stringify(params.json_notification_preferences);
    return this.request('kiwivm/setNotificationPreferences', { json_notification_preferences: preferences });
  }
}

/** 创建 64clouds / KiwiVM API 客户端实例的便捷函数；`options` 可省略，此时全部凭证取自本地环境变量。 */
export function createSixtyFourCloudsClient(options: SixtyFourCloudsClientOptions = {}): SixtyFourCloudsClient {
  return new SixtyFourCloudsClient(options);
}
