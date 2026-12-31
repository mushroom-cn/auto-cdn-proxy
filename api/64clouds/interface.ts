/**
 * 64clouds / KiwiVM REST API —— 类型声明（入参 / 出参 / 枚举 / 默认值 / 嵌套结构）
 *
 * 数据来源：仓库根目录 `km.md`（64clouds KiwiVM REST API 文档，https://api.64clouds.com/v1/）。
 * 官方文档约定：
 *   1. 所有接口以 `GET` 或 `POST` 方式调用：
 *      GET  `https://api.64clouds.com/v1/<call>?veid=<VEID>&api_key=<API_KEY>[&...]`
 *      POST `https://api.64clouds.com/v1/<call>`，表单字段同上（application/x-www-form-urlencoded）；
 *   2. 所有参数（含公共参数 veid / api_key 与各接口业务参数）均可通过 GET 查询串或 POST 表单传递；
 *   3. 每个 API 调用均返回 `error`；`error` 非 0 时参考 `message` 获取详细原因；
 *      唯一例外：`basicShell/exec` 的 `error` 为所执行命令的退出状态码，`message` 为命令控制台输出；
 *   4. 响应为扁平 JSON 对象（无外层 request/reply 包络），`error` 与业务字段位于同一层级。
 *
 * 说明：
 *   - 每个参数 / 返回字段的 JSDoc 均标注：[必填|可选]、查询/表单参数名、类型、枚举、默认值、文档说明；
 *   - 文档未标注默认值的字段统一记为「无」；文档仅给出示例取值的枚举同时允许其他字符串（枚举 | (string & {})）；
 *   - 与接口契约分离：本文件仅声明类型、枚举、公共结构与路径常量，接口与客户端见 `api.ts`。
 */

/** 客户端发起请求所使用的 HTTP 方法（文档允许 GET 或 POST）。默认值：`GET`。 */
export enum SixtyFourCloudsHttpMethod {
  /** GET：参数放在 URL 查询串中（文档默认方式，示例 PHP / wget / curl 均给出 GET 形式） */
  Get = 'GET',
  /** POST：参数放在 application/x-www-form-urlencoded 表单中（文档 curl 示例说明支持 POST 传递全部变量） */
  Post = 'POST',
}

/**
 * 公共响应错误码（来源：Available calls —— "Every API call returns an error variable.
 * If error is non-zero, refer to the message variable for detailed information about the issue"）。
 * 文档仅明确定义 0（成功），非 0 的具体码值文档未逐一列出，故额外提供 `SixtyFourCloudsError` 兼容联合类型。
 */
export enum SixtyFourCloudsErrorCode {
  /** 0：调用成功 */
  Success = 0,
}

/**
 * 兼容联合类型：既提供 `SixtyFourCloudsErrorCode` 的自动补全，又允许文档未列出的非零错误码。
 * 类型：`SixtyFourCloudsErrorCode | number`；默认值：无（服务端返回）。
 */
export type SixtyFourCloudsError = SixtyFourCloudsErrorCode | (number & {});

/**
 * 文档中 0 / 1 形式的开关标志（如 rdns_api_available、is_cpu_throttled、is_disk_throttled、
 * suspended、policy_violation、location_ipv6_ready、plan_private_network_available 等）。
 * 类型：number 枚举（0 | 1）；默认值：视具体字段而定。
 */
export enum SixtyFourCloudsBoolFlag {
  /** 0：否 / 未开启 / 未限流 / 未暂停 */
  False = 0,
  /** 1：是 / 已开启 / 已限流 / 已暂停 */
  True = 1,
}

/** 输入参数兼容的 0 / 1 开关标志（表单与查询串中数字与字符串等价）。类型：`SixtyFourCloudsBoolFlag | '0' | '1'`；默认值：视具体参数而定。 */
export type SixtyFourCloudsFlagInput = SixtyFourCloudsBoolFlag | '0' | '1';

/** 虚拟化（Hypervisor）类型（getServiceInfo.vm_type）。类型：'ovz' | 'kvm'；默认值：无。 */
export enum SixtyFourCloudsVmType {
  /** OpenVZ 虚拟化（文档示例：ovz；支持 cloneFromExternalServer、vz_status / vz_quota） */
  Ovz = 'ovz',
  /** KVM 虚拟化（文档示例：kvm；支持 ve_status / ve_mac1 / screendump_png_base64） */
  Kvm = 'kvm',
}

/** getLiveServiceInfo.ve_status（KVM 实时 VPS 状态）。类型：'Starting' | 'Running' | 'Stopped'；默认值：无。 */
export enum SixtyFourCloudsVeStatus {
  /** Starting：VPS 正在启动 */
  Starting = 'Starting',
  /** Running：VPS 正在运行（此时才会返回 ssh_port） */
  Running = 'Running',
  /** Stopped：VPS 已停止 */
  Stopped = 'Stopped',
}

/**
 * 套餐名称（getServiceInfo.plan / getAvailableOS 等相关字段）。
 * 文档示例取值 `micro128`，实际套餐名由账户决定，故同时允许其他字符串。
 * 类型：`SixtyFourCloudsPlan | (string & {})`；默认值：无。
 */
export enum SixtyFourCloudsPlan {
  /** micro128：文档示例套餐（plan_disk=4294967296、plan_ram=155189248、plan_swap=37748736） */
  Micro128 = 'micro128',
}

/**
 * 操作系统模板标识（getServiceInfo.os、getAvailableOS.installed / templates、reinstallOS.os）。
 * 文档示例取值 `centos-6-x86_64`，可用值须通过 getAvailableOS 获取，故同时允许其他字符串。
 * 类型：`SixtyFourCloudsOs | (string & {})`；默认值：无。
 */
export enum SixtyFourCloudsOs {
  /** centos-6-x86_64：文档示例中的 CentOS 6 64 位模板 */
  CentOS6X8664 = 'centos-6-x86_64',
}

/**
 * 快照 sticky 状态（snapshot/list 返回的 `sticky` 字段及 snapshot/toggleSticky 的 `sticky` 参数）。
 * 类型：number 枚举（0 | 1）；默认值：0（未设置 sticky 属性时）。
 */
export enum SixtyFourCloudsSnapshotStickyStatus {
  /** 0：普通快照（到期自动清除，可在 purgesIn 中查看剩余天数），toggleSticky 传 0 移除 sticky 属性 */
  Purgeable = 0,
  /** 1：sticky 快照（永不被自动清除），toggleSticky 传 1 设置 sticky 属性 */
  Sticky = 1,
}

/**
 * 滥用/违规记录 is_soft 标志（getSuspensionDetails.suspensions[].is_soft、
 * getPolicyViolations.policy_violations[].is_soft）。
 * 类型：number 枚举（0 | 1）；默认值：无。
 */
export enum SixtyFourCloudsIsSoft {
  /** 0：必须联系客服才能解封 / 处理 */
  MustContactSupport = 0,
  /** 1：可通过 API 调用（unsuspend / resolvePolicyViolation）自助解封 / 标记已解决 */
  CanResolveViaApi = 1,
}

/**
 * 滥用/违规类型 flag（suspensions[].flag、policy_violations[].flag）。
 * 文档示例取值 `copyright`，实际类型由平台给出，故同时允许其他字符串。
 * 类型：`SixtyFourCloudsAbuseFlag | (string & {})`；默认值：无。
 */
export enum SixtyFourCloudsAbuseFlag {
  /** copyright：文档示例中的版权投诉类型 */
  Copyright = 'copyright',
}

/** 通知偏好开关值（kiwivm/setNotificationPreferences 的 json_notification_preferences 及 getNotificationPreferences 返回项）。类型：0 | 1；默认值：无。 */
export enum SixtyFourCloudsNotificationFlag {
  /** 0：关闭该通知 */
  Disabled = 0,
  /** 1：开启该通知 */
  Enabled = 1,
}

/** 所有 API 路径（共 45 个，逐一取自 `km.md` Available calls 表及示例中出现的 URL）。 */
export type SixtyFourCloudsOperationName =
  | 'start'
  | 'stop'
  | 'restart'
  | 'kill'
  | 'getServiceInfo'
  | 'getLiveServiceInfo'
  | 'getAvailableOS'
  | 'reinstallOS'
  | 'updateSshKeys'
  | 'getSshKeys'
  | 'resetRootPassword'
  | 'getUsageGraphs'
  | 'getRawUsageStats'
  | 'getAuditLog'
  | 'setHostname'
  | 'setPTR'
  | 'iso/mount'
  | 'iso/unmount'
  | 'basicShell/cd'
  | 'basicShell/exec'
  | 'shellScript/exec'
  | 'snapshot/create'
  | 'snapshot/list'
  | 'snapshot/delete'
  | 'snapshot/restore'
  | 'snapshot/toggleSticky'
  | 'snapshot/export'
  | 'snapshot/import'
  | 'backup/list'
  | 'backup/copyToSnapshot'
  | 'ipv6/add'
  | 'ipv6/delete'
  | 'migrate/getLocations'
  | 'migrate/start'
  | 'cloneFromExternalServer'
  | 'getSuspensionDetails'
  | 'getPolicyViolations'
  | 'unsuspend'
  | 'resolvePolicyViolation'
  | 'getRateLimitStatus'
  | 'privateIp/getAvailableIps'
  | 'privateIp/assign'
  | 'privateIp/delete'
  | 'kiwivm/getNotificationPreferences'
  | 'kiwivm/setNotificationPreferences';

/**
 * 所有操作共用的公共必填参数。
 * 由 `SixtyFourCloudsClient` 在构造时统一注入（默认从本地环境变量读取），
 * 若直接拼接原始 URL 则必须携带这两个参数；文档说明二者均可通过 GET 查询串或 POST 表单传递。
 */
export interface SixtyFourCloudsCommonParams {
  /**
   * [必填] VPS 实例 ID（VEID，文档示例 123456；账单后台可查看/CSV 导出）。
   * 查询/表单参数名：`veid`；类型：`string | number`；枚举：无；默认值：无（客户端默认取 `ApiEnvKey.SixtyFourCloudsVeid`）
   */
  veid: string | number;
  /**
   * [必填] 该 VEID 对应的 API Key（账单后台 CSV 导出获取）。
   * 查询/表单参数名：`api_key`；类型：`string`；枚举：无；默认值：无（客户端默认取 `ApiEnvKey.SixtyFourCloudsApiKey`）
   */
  api_key: string;
}

/** 同时包含公共参数（veid / api_key）与业务参数的最完整请求入参类型。 */
export type SixtyFourCloudsFullParams<T> = T & SixtyFourCloudsCommonParams;

/**
 * 所有响应共有的基础字段（扁平 JSON 根节点）。
 * 文档："Every API call returns an error variable. If error is non-zero, refer to the message variable
 * for detailed information about the issue."
 */
export interface SixtyFourCloudsResponseBase {
  /**
   * [必填] 响应错误码；0 表示成功，非 0 表示失败（详见 `message`）。
   * 在 `basicShell/exec` 中该字段另表示所执行命令的退出状态码。
   * 类型：`SixtyFourCloudsError`（`SixtyFourCloudsErrorCode | number`）；枚举：见 `SixtyFourCloudsErrorCode`（成功=0）；默认值：无（服务端返回）
   */
  error: SixtyFourCloudsError;
  /**
   * [可选] 错误详细说明（当 `error` 非 0 时提供）；在 `basicShell/exec` 中为命令控制台输出。
   * 类型：`string`；枚举：无；默认值：无（成功时通常不返回）
   */
  message?: string;
}

/**
 * 完整返回值类型包络：64clouds 响应为扁平 JSON，无外层包装，
 * 因此 `XxxResponse` 等价于对应的 `XxxReply`（均继承 `SixtyFourCloudsResponseBase` 并包含 `error`）。
 */
export type SixtyFourCloudsResponse<TReply extends SixtyFourCloudsResponseBase = SixtyFourCloudsResponseBase> = TReply;

/** getServiceInfo.ip_nullroutes 中单个 IP 的 (D)DoS nullroute 信息。 */
export interface SixtyFourCloudsIpNullroute {
  /** [必填] 攻击开始时间（UNIX 时间戳，文档示例 1556678627）。类型：`number`；枚举：无；默认值：无 */
  nullroute_timestamp: number;
  /** [必填] nullroute 持续时间（秒，文档示例 360）。类型：`number`；单位：秒；枚举：无；默认值：无 */
  nullroute_duration_s: number;
  /** [必填] 攻击的原始日志（"Packet dump data of the attack (multi-line)"，可含多行）。类型：`string`；枚举：无；默认值：无 */
  log: string;
}

/**
 * getServiceInfo 返回的 VPS 静态/账户信息字段集合（不含 `error`）。
 * 注：文档 PHP 示例输出中亦给出了 hostname / node_alias / node_location / plan / plan_monthly_data /
 * plan_disk / plan_ram / plan_swap / os / email / data_counter / data_next_reset / ip_addresses /
 * rdns_api_available / ptr 等核心字段。
 */
export interface SixtyFourCloudsServiceInfo {
  /** [可选] 虚拟化类型（Hypervizor type）。类型：`SixtyFourCloudsVmType`；枚举：'ovz' | 'kvm'；默认值：无 */
  vm_type?: SixtyFourCloudsVmType;
  /** [必填] VPS 主机名（文档示例 "my.server.com"）。类型：`string`；枚举：无；默认值：无 */
  hostname: string;
  /** [必填] 物理节点内部别名（文档示例 "Node32"）。类型：`string`；枚举：无；默认值：无 */
  node_alias: string;
  /** [必填] 物理位置（国家、州，文档示例 "US, Florida"）。类型：`string`；枚举：无；默认值：无 */
  node_location: string;
  /** [可选] 当前机房是否支持 IPv6。类型：`SixtyFourCloudsBoolFlag`（0 | 1）；枚举：0 | 1；默认值：无 */
  location_ipv6_ready?: SixtyFourCloudsBoolFlag;
  /** [必填] 套餐名称（文档示例 "micro128"）。类型：`SixtyFourCloudsPlan | (string & {})`；枚举：见 `SixtyFourCloudsPlan`；默认值：无 */
  plan: SixtyFourCloudsPlan | (string & {});
  /** [必填] 磁盘配额（字节，示例 4294967296）。类型：`number`；单位：字节；枚举：无；默认值：无 */
  plan_disk: number;
  /** [必填] 内存大小（字节，示例 155189248）。类型：`number`；单位：字节；枚举：无；默认值：无 */
  plan_ram: number;
  /** [必填] SWAP 大小（字节，示例 37748736）。类型：`number`；单位：字节；枚举：无；默认值：无 */
  plan_swap: number;
  /** [必填] 当前操作系统（文档示例 "centos-6-x86_64"）。类型：`SixtyFourCloudsOs | (string & {})`；枚举：见 `SixtyFourCloudsOs`，可用模板见 getAvailableOS；默认值：无 */
  os: SixtyFourCloudsOs | (string & {});
  /** [必填] 账户主邮箱地址（文档示例 "customer@example.com"）。类型：`string`；枚举：无；默认值：无 */
  email: string;
  /** [必填] 每月允许流量（字节，示例 322122547200）；实际额度需乘以 `monthly_data_multiplier`。类型：`number`；单位：字节；枚举：无；默认值：无 */
  plan_monthly_data: number;
  /** [必填] 当前计费月已使用流量（字节，示例 569810827）；实际用量需乘以 `monthly_data_multiplier`。类型：`number`；单位：字节；枚举：无；默认值：无 */
  data_counter: number;
  /** [可选] 带宽计费系数（部分机房带宽更贵，流量额度按该系数折算）。类型：`number`；枚举：无；默认值：1（未特意说明时） */
  monthly_data_multiplier?: number;
  /** [必填] 流量计数器重置日期时间（UNIX 时间戳，示例 1430193600）。类型：`number`；单位：秒（UNIX timestamp）；枚举：无；默认值：无 */
  data_next_reset: number;
  /** [必填] 分配给 VPS 的 IPv4 地址与 IPv6 /64 子网数组（示例 ["11.22.33.44", "11.22.33.45"]）。类型：`string[]`；枚举：无；默认值：无 */
  ip_addresses: string[];
  /** [可选] 分配给 VPS 的私有 IPv4 地址数组。类型：`string[]`；枚举：无；默认值：[] */
  private_ip_addresses?: string[];
  /** [可选] (D)DoS 攻击期间 IP nullroute 信息，以 IP 为键的映射；文档示例键 "1.2.3.4" 对应 nullroute_timestamp / nullroute_duration_s / log。类型：`Record<string, SixtyFourCloudsIpNullroute>`；枚举：无；默认值：无（未遭受攻击时不返回） */
  ip_nullroutes?: Record<string, SixtyFourCloudsIpNullroute>;
  /** [可选] 已挂载的镜像 #1（iso1）。类型：`string`；枚举：见 `available_isos`；默认值：无 */
  iso1?: string;
  /** [可选] 已挂载的镜像 #2（iso2，当前不支持）。类型：`string`；枚举：见 `available_isos`；默认值：无 */
  iso2?: string;
  /** [可选] 可用的 ISO 镜像数组（可用于 iso/mount）。类型：`string[]`；枚举：无；默认值：无 */
  available_isos?: string[];
  /** [可选] 套餐允许的最大 IPv6 /64 子网数量。类型：`number`；枚举：无；默认值：无 */
  plan_max_ipv6s?: number;
  /** [必填] 是否可通过 API 设置 rDNS 记录（文档示例 1）。类型：`SixtyFourCloudsBoolFlag`（0 | 1）；枚举：0 | 1；默认值：无 */
  rdns_api_available: SixtyFourCloudsBoolFlag;
  /** [可选] 该套餐是否提供私有网络功能。类型：`SixtyFourCloudsBoolFlag`（0 | 1）；枚举：0 | 1；默认值：无 */
  plan_private_network_available?: SixtyFourCloudsBoolFlag;
  /** [可选] 该机房是否提供私有网络功能。类型：`SixtyFourCloudsBoolFlag`（0 | 1）；枚举：0 | 1；默认值：无 */
  location_private_network_available?: SixtyFourCloudsBoolFlag;
  /** [必填] rDNS（PTR）记录，以 IP 为键、PTR 主机名为值的二维映射（文档示例 {"11.22.33.44": "ns1.my.server.com"}）。类型：`Record<string, string>`；枚举：无；默认值：{} */
  ptr: Record<string, string>;
  /** [可选] VPS 是否被暂停。类型：`SixtyFourCloudsBoolFlag`（0 | 1）；枚举：0 | 1；默认值：0 */
  suspended?: SixtyFourCloudsBoolFlag;
  /** [可选] 是否存在需要处理的有效违规策略（详见 getPolicyViolations）。类型：`SixtyFourCloudsBoolFlag`（0 | 1）；枚举：0 | 1；默认值：0 */
  policy_violation?: SixtyFourCloudsBoolFlag;
  /** [可选] 本自然年内服务被暂停的次数。类型：`number`；枚举：无；默认值：0 */
  suspension_count?: number;
  /** [可选] 本自然年累计的滥用积分。类型：`number`；枚举：无；默认值：0 */
  total_abuse_points?: number;
  /** [可选] 套餐允许的本自然年最大滥用积分。类型：`number`；枚举：无；默认值：无 */
  max_abuse_points?: number;
}

/** snapshot/list 返回的单个快照条目。 */
export interface SixtyFourCloudsSnapshot {
  /** [必填] 快照文件名（snapshot/delete、snapshot/restore、snapshot/toggleSticky、snapshot/export 的参数 `snapshot`）。类型：`string`；枚举：无；默认值：无 */
  fileName: string;
  /** [必填] 创建快照时的操作系统模板。类型：`SixtyFourCloudsOs | (string & {})`；枚举：见 `SixtyFourCloudsOs`；默认值：无 */
  os: SixtyFourCloudsOs | (string & {});
  /** [必填] 快照描述（创建时由 snapshot/create 的 `description` 指定）。类型：`string`；枚举：无；默认值："" */
  description: string;
  /** [必填] 快照大小（字节）。类型：`number`；单位：字节；枚举：无；默认值：无 */
  size: number;
  /** [必填] 快照 MD5 校验值。类型：`string`；枚举：无；默认值：无 */
  md5: string;
  /** [必填] sticky 状态：1 表示 sticky（永不自动清除），0 表示到期清除。类型：`SixtyFourCloudsSnapshotStickyStatus`（0 | 1）；枚举：见 `SixtyFourCloudsSnapshotStickyStatus`；默认值：0 */
  sticky: SixtyFourCloudsSnapshotStickyStatus;
  /** [必填] 距离自动清除的剩余时间/天数（sticky 快照不会被清除）。类型：`number | string`；枚举：无；默认值：无 */
  purgesIn: number | string;
  /** [必填] 快照下载链接（非 SSL）。类型：`string`；枚举：无；默认值：无 */
  downloadLink: string;
  /** [必填] 快照下载链接（SSL/HTTPS）。类型：`string`；枚举：无；默认值：无 */
  downloadLinkSSL: string;
}

/** backup/list 返回的单个自动备份条目。 */
export interface SixtyFourCloudsBackup {
  /** [必填] 备份令牌（backup/copyToSnapshot 的参数 `backupToken`）。类型：`string`；枚举：无；默认值：无 */
  backupToken: string;
  /** [必填] 备份大小（字节）。类型：`number`；单位：字节；枚举：无；默认值：无 */
  size: number;
  /** [必填] 备份对应的操作系统模板。类型：`SixtyFourCloudsOs | (string & {})`；枚举：见 `SixtyFourCloudsOs`；默认值：无 */
  os: SixtyFourCloudsOs | (string & {});
  /** [必填] 备份 MD5 校验值。类型：`string`；枚举：无；默认值：无 */
  md5: string;
  /** [必填] 备份创建时间（UNIX 时间戳）。类型：`number`；单位：秒（UNIX timestamp）；枚举：无；默认值：无 */
  timestamp: number;
}

/** getSuspensionDetails.suspensions 数组元素：一条暂停记录。 */
export interface SixtyFourCloudsSuspension {
  /** [必填] 案件 ID（unsuspend 的参数 `record_id`；文档示例 11851）。类型：`number | string`；枚举：无；默认值：无 */
  record_id: number | string;
  /** [必填] 滥用类型（文档示例 "copyright"）。类型：`SixtyFourCloudsAbuseFlag | (string & {})`；枚举：见 `SixtyFourCloudsAbuseFlag`；默认值：无 */
  flag: SixtyFourCloudsAbuseFlag | (string & {});
  /** [必填] 0 = 必须联系客服解封；1 = 可通过 unsuspend API 自助解封（文档示例 1）。类型：`SixtyFourCloudsIsSoft`（0 | 1）；枚举：见 `SixtyFourCloudsIsSoft`；默认值：无 */
  is_soft: SixtyFourCloudsIsSoft;
  /** [必填] 详细滥用报告 ID（对应 getSuspensionDetails.evidence 的键；文档示例 2207）。类型：`number | string`；枚举：无；默认值：无 */
  evidence_record_id: number | string;
  /** [必填] 本次事件增加的滥用积分（文档示例 100）。类型：`number`；枚举：无；默认值：无 */
  abuse_points: number;
}

/** getPolicyViolations.policy_violations 数组元素：一条有效策略违规记录。 */
export interface SixtyFourCloudsPolicyViolation {
  /** [必填] 案件 ID（resolvePolicyViolation 的参数 `record_id`；文档示例 14）。类型：`number | string`；枚举：无；默认值：无 */
  record_id: number | string;
  /** [必填] 记录创建时间（UNIX 时间戳，文档示例 1571469818）。类型：`number`；单位：秒（UNIX timestamp）；枚举：无；默认值：无 */
  timestamp: number;
  /** [必填] 若在此时间前未处理则服务将被暂停（UNIX 时间戳，文档示例 1571599418）。类型：`number`；单位：秒（UNIX timestamp）；枚举：无；默认值：无 */
  suspend_at: number;
  /** [必填] 滥用类型（文档示例 "copyright"）。类型：`SixtyFourCloudsAbuseFlag | (string & {})`；枚举：见 `SixtyFourCloudsAbuseFlag`；默认值：无 */
  flag: SixtyFourCloudsAbuseFlag | (string & {});
  /** [必填] 0 = 必须联系客服处理；1 = 可通过 resolvePolicyViolation API 自助处理（文档示例 1）。类型：`SixtyFourCloudsIsSoft`（0 | 1）；枚举：见 `SixtyFourCloudsIsSoft`；默认值：无 */
  is_soft: SixtyFourCloudsIsSoft;
  /** [必填] 本次事件增加的滥用积分（文档示例 100）。类型：`number`；枚举：无；默认值：无 */
  abuse_points: number;
  /** [必填] 违规详情文本。类型：`string`；枚举：无；默认值：无 */
  evidence_data: string;
}

/** getRawUsageStats 二维数组中的单个统计单元（文档仅说明为详细使用统计二维数组，未给出单元格具体类型）。 */
export type SixtyFourCloudsRawUsageStatCell = string | number | null;

/** getRawUsageStats 返回的详细使用统计二维数组。 */
export type SixtyFourCloudsRawUsageStats = SixtyFourCloudsRawUsageStatCell[][];

/** getAuditLog 数组元素：一条审计日志（文档未列出固定字段，保留动态键）。 */
export type SixtyFourCloudsAuditLogEntry = Record<string, string | number | boolean | null>;

/** kiwivm/getNotificationPreferences.email_preferences 中的单条通知偏好设置。 */
export interface SixtyFourCloudsNotificationPreference {
  /** [可选] 偏好 ID（用于 kiwivm/setNotificationPreferences 的 json_notification_preferences；文档格式 `preference_id:0/1`）。类型：`string | number`；枚举：无；默认值：无 */
  preference_id?: string | number;
  /** [可选] 当前启用状态：1 开启、0 关闭（可能以 `state` / `enabled` 或 preference_id 键的值形式返回）。类型：`SixtyFourCloudsNotificationFlag`（0 | 1）；枚举：见 `SixtyFourCloudsNotificationFlag`；默认值：无 */
  state?: SixtyFourCloudsNotificationFlag;
  /** [可选] 通知的友好描述。类型：`string`；枚举：无；默认值：无 */
  description?: string;
  /** [可选] 文档未穷举的其他字段。类型：`unknown`；枚举：无；默认值：无 */
  [key: string]: unknown;
}

/** kiwivm/setNotificationPreferences 的 `json_notification_preferences` 中单项格式（preference_id:0/1）。 */
export interface SixtyFourCloudsNotificationPreferenceUpdate {
  /** [必填] 通知偏好 ID。类型：`string | number`；枚举：见 kiwivm/getNotificationPreferences 返回的偏好列表；默认值：无 */
  preference_id: string | number;
  /** [可选] 目标状态：0 关闭，1 开启。类型：`SixtyFourCloudsNotificationFlag`（0 | 1）；枚举：见 `SixtyFourCloudsNotificationFlag`；默认值：无 */
  value?: SixtyFourCloudsNotificationFlag;
  /** [可选] 其他字段（若服务端接受以对象数组形式提交）。类型：`unknown`；枚举：无；默认值：无 */
  [key: string]: unknown;
}

/** 通知偏好映射形式：`{ preference_id: 0 | 1 }`（对应文档 `json formatted array, preference_id:0/1`）。 */
export type SixtyFourCloudsNotificationPreferenceMap = Record<string, SixtyFourCloudsNotificationFlag>;

/**
 * 入参：`start` —— 启动 VPS。
 * 接口路径：`/v1/start`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface StartParams {}

/** 出参：`start` 响应，仅公共字段 `error`（及可能的 `message`）。完整返回值为 `StartResponse`。 */
export interface StartReply extends SixtyFourCloudsResponseBase {}

/** `/v1/start` 的完整返回值类型：`StartReply`（扁平 JSON，含 `error`）。 */
export type StartResponse = SixtyFourCloudsResponse<StartReply>;

/**
 * 入参：`stop` —— 停止 VPS。
 * 接口路径：`/v1/stop`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface StopParams {}

/** 出参：`stop` 响应，仅公共字段 `error`（及可能的 `message`）。完整返回值为 `StopResponse`。 */
export interface StopReply extends SixtyFourCloudsResponseBase {}

/** `/v1/stop` 的完整返回值类型：`StopReply`（扁平 JSON，含 `error`）。 */
export type StopResponse = SixtyFourCloudsResponse<StopReply>;

/**
 * 入参：`restart` —— 重启 VPS（Reboots the VPS）。
 * 接口路径：`/v1/restart`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单；文档 PHP/curl/wget 示例均调用此接口，成功输出 `{"error":0}`）
 */
export interface RestartParams {}

/** 出参：`restart` 响应，仅公共字段 `error`（文档示例 `{"error":0}`）。完整返回值为 `RestartResponse`。 */
export interface RestartReply extends SixtyFourCloudsResponseBase {}

/** `/v1/restart` 的完整返回值类型：`RestartReply`（扁平 JSON，含 `error`）。 */
export type RestartResponse = SixtyFourCloudsResponse<RestartReply>;

/**
 * 入参：`kill` —— 强制停止卡住、无法正常停止的 VPS；务必谨慎使用，未保存数据将丢失。
 * 接口路径：`/v1/kill`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface KillParams {}

/** 出参：`kill` 响应，仅公共字段 `error`（及可能的 `message`）。完整返回值为 `KillResponse`。 */
export interface KillReply extends SixtyFourCloudsResponseBase {}

/** `/v1/kill` 的完整返回值类型：`KillReply`（扁平 JSON，含 `error`）。 */
export type KillResponse = SixtyFourCloudsResponse<KillReply>;

/**
 * 入参：`getServiceInfo` —— 返回 VPS 与账户的静态/计费信息。
 * 接口路径：`/v1/getServiceInfo`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetServiceInfoParams {}

/** 出参：`getServiceInfo` 响应主体，继承 `SixtyFourCloudsServiceInfo` 与公共 `error` / `message`。 */
export interface GetServiceInfoReply extends SixtyFourCloudsServiceInfo, SixtyFourCloudsResponseBase {}

/** `/v1/getServiceInfo` 的完整返回值类型：`GetServiceInfoReply`（扁平 JSON，含 `error`）。 */
export type GetServiceInfoResponse = SixtyFourCloudsResponse<GetServiceInfoReply>;

/**
 * 入参：`getLiveServiceInfo` —— 返回 getServiceInfo 的全部数据，并附加 VPS 实时详细状态；
 * 注意：该调用最长可能需要 15 秒完成。
 * 接口路径：`/v1/getLiveServiceInfo`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetLiveServiceInfoParams {}

/**
 * 出参：`getLiveServiceInfo` 响应主体，覆盖 getServiceInfo 所有字段并附加实时状态。
 * [OVZ hypervisor] `vz_status`、`vz_quota`、`is_cpu_throttled`、`ssh_port`；
 * [KVM hypervisor] `ve_status`、`ve_mac1`、`ve_used_disk_space_b`、`ve_disk_quota_gb`、
 * `is_cpu_throttled`、`is_disk_throttled`、`ssh_port`（仅 VPS 运行时返回）、`live_hostname`、
 * `load_average`、`mem_available_kb`、`swap_total_kb`、`swap_available_kb`、`screendump_png_base64`。
 */
export interface GetLiveServiceInfoReply extends GetServiceInfoReply {
  /** [可选] [OVZ] OpenVZ beancounters、系统平均负载、进程数、打开文件数、socket 数、内存使用等数组。类型：`Record<string, string | number>`；枚举：无；默认值：无 */
  vz_status?: Record<string, string | number>;
  /** [可选] [OVZ] OpenVZ 磁盘大小、inodes 与使用量信息数组。类型：`Record<string, string | number>`；枚举：无；默认值：无 */
  vz_quota?: Record<string, string | number>;
  /** [可选] [OVZ/KVM] CPU 是否因高使用率被限流（0=未限流，1=已限流；每 2 小时自动重置）。类型：`SixtyFourCloudsBoolFlag`（0 | 1）；枚举：见 `SixtyFourCloudsBoolFlag`；默认值：0 */
  is_cpu_throttled?: SixtyFourCloudsBoolFlag;
  /** [可选] [OVZ/KVM] VPS 的 SSH 端口（KVM 仅在 VPS 运行时返回）。类型：`number`；枚举：无；默认值：无 */
  ssh_port?: number;
  /** [可选] [KVM] VPS 实时状态。类型：`SixtyFourCloudsVeStatus`；枚举：'Starting' | 'Running' | 'Stopped'；默认值：无 */
  ve_status?: SixtyFourCloudsVeStatus;
  /** [可选] [KVM] 主网卡 MAC 地址。类型：`string`；枚举：无；默认值：无 */
  ve_mac1?: string;
  /** [可选] [KVM] 已占用（映射）的磁盘空间（字节）。类型：`number`；单位：字节；枚举：无；默认值：无 */
  ve_used_disk_space_b?: number;
  /** [可选] [KVM] 磁盘镜像实际大小（GB）。类型：`number`；单位：GB；枚举：无；默认值：无 */
  ve_disk_quota_gb?: number;
  /** [可选] [KVM] 磁盘 I/O 是否因持续高负载被限流（0=未限流，1=已限流；每 15-180 分钟自动重置）。类型：`SixtyFourCloudsBoolFlag`（0 | 1）；枚举：见 `SixtyFourCloudsBoolFlag`；默认值：0 */
  is_disk_throttled?: SixtyFourCloudsBoolFlag;
  /** [可选] [KVM] 在 VPS 内执行 `hostname` 命令的结果。类型：`string`；枚举：无；默认值：无 */
  live_hostname?: string;
  /** [可选] [KVM] 原始平均负载字符串（load average）。类型：`string`；枚举：无；默认值：无 */
  load_average?: string;
  /** [可选] [KVM] 可用内存（KB）。类型：`number`；单位：KB；枚举：无；默认值：无 */
  mem_available_kb?: number;
  /** [可选] [KVM] Swap 总量（KB）。类型：`number`；单位：KB；枚举：无；默认值：无 */
  swap_total_kb?: number;
  /** [可选] [KVM] 可用 Swap（KB）。类型：`number`；单位：KB；枚举：无；默认值：无 */
  swap_available_kb?: number;
  /** [可选] [KVM] VGA 控制台截屏（base64 编码 PNG）。类型：`string`（base64 PNG）；枚举：无；默认值：无 */
  screendump_png_base64?: string;
}

/** `/v1/getLiveServiceInfo` 的完整返回值类型：`GetLiveServiceInfoReply`（扁平 JSON，含 `error`）。 */
export type GetLiveServiceInfoResponse = SixtyFourCloudsResponse<GetLiveServiceInfoReply>;

/**
 * 入参：`getAvailableOS` —— 获取当前已安装系统与所有可用系统模板（供 reinstallOS 使用）。
 * 接口路径：`/v1/getAvailableOS`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetAvailableOSParams {}

/** 出参：`getAvailableOS` 响应主体。 */
export interface GetAvailableOSReply extends SixtyFourCloudsResponseBase {
  /** [必填] 当前安装的操作系统标识（文档示例 "centos-6-x86_64"）。类型：`SixtyFourCloudsOs | (string & {})`；枚举：见 `SixtyFourCloudsOs`；默认值：无 */
  installed: SixtyFourCloudsOs | (string & {});
  /** [必填] 可用于 reinstallOS 的操作系统模板数组。类型：`(SixtyFourCloudsOs | (string & {}))[]`；枚举：见 `SixtyFourCloudsOs` 及服务端返回；默认值：无 */
  templates: (SixtyFourCloudsOs | (string & {}))[];
}

/** `/v1/getAvailableOS` 的完整返回值类型：`GetAvailableOSReply`（扁平 JSON，含 `error`）。 */
export type GetAvailableOSResponse = SixtyFourCloudsResponse<GetAvailableOSReply>;

/**
 * 入参：`reinstallOS` —— 重装操作系统。
 * 接口路径：`/v1/reinstallOS`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface ReinstallOSParams {
  /**
   * [必填] 目标操作系统标识；须取自 `getAvailableOS` 返回的 `templates`。
   * 查询/表单参数名：`os`；类型：`SixtyFourCloudsOs | (string & {})`；枚举：见 `SixtyFourCloudsOs` 及 getAvailableOS；默认值：无
   */
  os: SixtyFourCloudsOs | (string & {});
}

/** 出参：`reinstallOS` 响应主体。 */
export interface ReinstallOSReply extends SixtyFourCloudsResponseBase {
  /** [必填] 新生成的 root 密码。类型：`string`；枚举：无；默认值：无（重装后自动生成） */
  rootPassword: string;
  /** [必填] SSH 端口。类型：`number`；枚举：无；默认值：无 */
  sshPort: number;
  /** [必填] 已在重装时写入 `/root/.ssh/authorized_keys` 的 SSH 公钥。类型：`string | string[]`；枚举：无；默认值：无 */
  sshKeys: string | string[];
  /** [必填] 用于可视化展示的缩短版 SSH 公钥。类型：`string | string[]`；枚举：无；默认值：无 */
  sshKeysBrief: string | string[];
  /** [必填] 任务完成后发送通知的邮箱地址。类型：`string`；枚举：无；默认值：账户邮箱 */
  notificationEmail: string;
}

/** `/v1/reinstallOS` 的完整返回值类型：`ReinstallOSReply`（扁平 JSON，含 `error`）。 */
export type ReinstallOSResponse = SixtyFourCloudsResponse<ReinstallOSReply>;

/**
 * 入参：`updateSshKeys` —— 更新 Hypervisor Vault 中本机 VM 的 SSH 公钥；
 * 在 `reinstallOS` 调用时写入 `/root/.ssh/authorized_keys`，并覆盖账单后台设置的密钥。
 * 接口路径：`/v1/updateSshKeys`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface UpdateSshKeysParams {
  /**
   * [必填] 要写入的 SSH 公钥内容（多条以换行分隔）。
   * 查询/表单参数名：`ssh_keys`；类型：`string`；枚举：无；默认值：无
   */
  ssh_keys: string;
}

/** 出参：`updateSshKeys` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface UpdateSshKeysReply extends SixtyFourCloudsResponseBase {}

/** `/v1/updateSshKeys` 的完整返回值类型：`UpdateSshKeysReply`（扁平 JSON，含 `error`）。 */
export type UpdateSshKeysResponse = SixtyFourCloudsResponse<UpdateSshKeysReply>;

/**
 * 入参：`getSshKeys` —— 获取 Hypervisor Vault 中本机 SSH 公钥及账单后台保存的账户级 SSH 公钥。
 * 接口路径：`/v1/getSshKeys`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetSshKeysParams {}

/** 出参：`getSshKeys` 响应主体。 */
export interface GetSshKeysReply extends SixtyFourCloudsResponseBase {
  /** [必填] Hypervisor Vault 中保存的本 VM 级 SSH 公钥。类型：`string | string[]`；枚举：无；默认值：无 */
  ssh_keys_veid: string | string[];
  /** [必填] 账单后台保存的本账户级 SSH 公钥。类型：`string | string[]`；枚举：无；默认值：无 */
  ssh_keys_user: string | string[];
  /** [必填] `reinstallOS` 时实际使用的 SSH 公钥（VM 级密钥始终覆盖账户级密钥）。类型：`string | string[]`；枚举：无；默认值：无 */
  ssh_keys_preferred: string | string[];
  /** [必填] 可视化缩短版 `ssh_keys_veid`。类型：`string | string[]`；枚举：无；默认值：无 */
  shortened_ssh_keys_veid: string | string[];
  /** [必填] 可视化缩短版 `ssh_keys_user`。类型：`string | string[]`；枚举：无；默认值：无 */
  shortened_ssh_keys_user: string | string[];
  /** [必填] 可视化缩短版 `ssh_keys_preferred`。类型：`string | string[]`；枚举：无；默认值：无 */
  shortened_ssh_keys_preferred: string | string[];
}

/** `/v1/getSshKeys` 的完整返回值类型：`GetSshKeysReply`（扁平 JSON，含 `error`）。 */
export type GetSshKeysResponse = SixtyFourCloudsResponse<GetSshKeysReply>;

/**
 * 入参：`resetRootPassword` —— 生成并设置新的 root 密码。
 * 接口路径：`/v1/resetRootPassword`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface ResetRootPasswordParams {}

/** 出参：`resetRootPassword` 响应主体。 */
export interface ResetRootPasswordReply extends SixtyFourCloudsResponseBase {
  /** [必填] 新生成的 root 密码。类型：`string`；枚举：无；默认值：无（系统自动生成） */
  password: string;
}

/** `/v1/resetRootPassword` 的完整返回值类型：`ResetRootPasswordReply`（扁平 JSON，含 `error`）。 */
export type ResetRootPasswordResponse = SixtyFourCloudsResponse<ResetRootPasswordReply>;

/**
 * 入参：`getUsageGraphs` —— 已废弃（Obsolete），请改用 `getRawUsageStats`。
 * 接口路径：`/v1/getUsageGraphs`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetUsageGraphsParams {}

/** 出参：`getUsageGraphs` 响应；文档未列明额外字段，仅公共字段 `error`（及可能的 `message`）。 */
export interface GetUsageGraphsReply extends SixtyFourCloudsResponseBase {}

/** `/v1/getUsageGraphs` 的完整返回值类型：`GetUsageGraphsReply`（扁平 JSON，含 `error`）。 */
export type GetUsageGraphsResponse = SixtyFourCloudsResponse<GetUsageGraphsReply>;

/**
 * 入参：`getRawUsageStats` —— 返回 KiwiVM「Detailed Statistics」中展示的详细使用统计二维数组。
 * 接口路径：`/v1/getRawUsageStats`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetRawUsageStatsParams {}

/** 出参：`getRawUsageStats` 响应主体。 */
export interface GetRawUsageStatsReply extends SixtyFourCloudsResponseBase {
  /** [可选] 文档仅说明返回二维数组，未给出顶层字段名；此处以 `stats` 表示该二维数组。类型：`SixtyFourCloudsRawUsageStats`（`(string | number | null)[][]`）；枚举：无；默认值：无 */
  stats?: SixtyFourCloudsRawUsageStats;
  /** [可选] 其他由服务端返回的顶层字段。类型：`unknown`；枚举：无；默认值：无 */
  [key: string]: unknown;
}

/** `/v1/getRawUsageStats` 的完整返回值类型：`GetRawUsageStatsReply`（扁平 JSON，含 `error`）。 */
export type GetRawUsageStatsResponse = SixtyFourCloudsResponse<GetRawUsageStatsReply>;

/**
 * 入参：`getAuditLog` —— 返回 KiwiVM「Audit Log」中展示的详细审计日志数组。
 * 接口路径：`/v1/getAuditLog`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetAuditLogParams {}

/** 出参：`getAuditLog` 响应主体。 */
export interface GetAuditLogReply extends SixtyFourCloudsResponseBase {
  /** [可选] 文档仅说明返回审计日志数组，未给出顶层字段名；此处以 `audit_log` 表示该数组。类型：`SixtyFourCloudsAuditLogEntry[]`；枚举：无；默认值：无 */
  audit_log?: SixtyFourCloudsAuditLogEntry[];
  /** [可选] 其他由服务端返回的顶层字段。类型：`unknown`；枚举：无；默认值：无 */
  [key: string]: unknown;
}

/** `/v1/getAuditLog` 的完整返回值类型：`GetAuditLogReply`（扁平 JSON，含 `error`）。 */
export type GetAuditLogResponse = SixtyFourCloudsResponse<GetAuditLogReply>;

/**
 * 入参：`setHostname` —— 设置新的主机名。
 * 接口路径：`/v1/setHostname`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface SetHostnameParams {
  /**
   * [必填] 新的主机名（如 "my.server.com"）。
   * 查询/表单参数名：`newHostname`；类型：`string`；枚举：无；默认值：无
   */
  newHostname: string;
}

/** 出参：`setHostname` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface SetHostnameReply extends SixtyFourCloudsResponseBase {}

/** `/v1/setHostname` 的完整返回值类型：`SetHostnameReply`（扁平 JSON，含 `error`）。 */
export type SetHostnameResponse = SixtyFourCloudsResponse<SetHostnameReply>;

/**
 * 入参：`setPTR` —— 为指定 IP 设置新的 PTR（rDNS）记录；需 `getServiceInfo.rdns_api_available` 为 1。
 * 接口路径：`/v1/setPTR`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单；文档示例：`ip=11.22.33.44&ptr=ns1.my.server.com`，成功输出 `{"error":0}`）
 */
export interface SetPTRParams {
  /**
   * [必填] 要设置 PTR 记录的 IP 地址（文档示例 "11.22.33.44"，须属于本 VPS）。
   * 查询/表单参数名：`ip`；类型：`string`；枚举：见 `getServiceInfo.ip_addresses`；默认值：无
   */
  ip: string;
  /**
   * [必填] 新的 PTR / rDNS 主机名（文档示例 "ns1.my.server.com"）。
   * 查询/表单参数名：`ptr`；类型：`string`；枚举：无；默认值：无
   */
  ptr: string;
}

/** 出参：`setPTR` 响应，仅公共字段 `error`（文档示例 `{"error":0}`）。 */
export interface SetPTRReply extends SixtyFourCloudsResponseBase {}

/** `/v1/setPTR` 的完整返回值类型：`SetPTRReply`（扁平 JSON，含 `error`）。 */
export type SetPTRResponse = SixtyFourCloudsResponse<SetPTRReply>;

/**
 * 入参：`iso/mount` —— 设置从指定 ISO 镜像启动；调用后 VM 必须完全关机并重启才生效。
 * 接口路径：`/v1/iso/mount`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface IsoMountParams {
  /**
   * [必填] 要挂载的 ISO 镜像名称（见 `getServiceInfo.available_isos`）。
   * 查询/表单参数名：`iso`；类型：`string`；枚举：见 `getServiceInfo.available_isos`；默认值：无
   */
  iso: string;
}

/** 出参：`iso/mount` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface IsoMountReply extends SixtyFourCloudsResponseBase {}

/** `/v1/iso/mount` 的完整返回值类型：`IsoMountReply`（扁平 JSON，含 `error`）。 */
export type IsoMountResponse = SixtyFourCloudsResponse<IsoMountReply>;

/**
 * 入参：`iso/unmount` —— 移除 ISO 镜像并配置 VM 从主存储启动；调用后 VM 必须完全关机并重启才生效。
 * 接口路径：`/v1/iso/unmount`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface IsoUnmountParams {}

/** 出参：`iso/unmount` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface IsoUnmountReply extends SixtyFourCloudsResponseBase {}

/** `/v1/iso/unmount` 的完整返回值类型：`IsoUnmountReply`（扁平 JSON，含 `error`）。 */
export type IsoUnmountResponse = SixtyFourCloudsResponse<IsoUnmountReply>;

/**
 * 入参：`basicShell/cd` —— 模拟在 VPS 内切换目录，可用于构建 Basic shell。
 * 接口路径：`/v1/basicShell/cd`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface BasicShellCdParams {
  /**
   * [必填] 当前所在目录（切换起点）。
   * 查询/表单参数名：`currentDir`；类型：`string`；枚举：无；默认值：无
   */
  currentDir: string;
  /**
   * [必填] 要切换到的目标目录。
   * 查询/表单参数名：`newDir`；类型：`string`；枚举：无；默认值：无
   */
  newDir: string;
}

/** 出参：`basicShell/cd` 响应主体。 */
export interface BasicShellCdReply extends SixtyFourCloudsResponseBase {
  /** [必填] 切换后执行 `pwd` 命令的结果（当前工作目录绝对路径）。类型：`string`；枚举：无；默认值：无 */
  pwd: string;
}

/** `/v1/basicShell/cd` 的完整返回值类型：`BasicShellCdReply`（扁平 JSON，含 `error`）。 */
export type BasicShellCdResponse = SixtyFourCloudsResponse<BasicShellCdReply>;

/**
 * 入参：`basicShell/exec` —— 在 VPS 上同步执行一条 shell 命令。
 * 接口路径：`/v1/basicShell/exec`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface BasicShellExecParams {
  /**
   * [必填] 要执行的 shell 命令字符串。
   * 查询/表单参数名：`command`；类型：`string`；枚举：无；默认值：无
   */
  command: string;
}

/**
 * 出参：`basicShell/exec` 响应主体（注意：`error` 此处为命令退出状态码，`message` 为命令输出，
 * 与公共响应中「error 非 0 表示 API 错误、message 表示错误说明」的通用语义不同）。
 */
export interface BasicShellExecReply extends SixtyFourCloudsResponseBase {
  /**
   * [必填] 所执行命令的退出状态码（exit status code）。
   * 类型：`SixtyFourCloudsError`（`SixtyFourCloudsErrorCode | number`）；枚举：0 = 命令成功，非 0 = 命令退出码；默认值：无
   */
  error: SixtyFourCloudsError;
  /** [必填] 所执行命令的控制台输出（console output）。类型：`string`；枚举：无；默认值：无 */
  message: string;
}

/** `/v1/basicShell/exec` 的完整返回值类型：`BasicShellExecReply`（扁平 JSON，含 `error` 与 `message`）。 */
export type BasicShellExecResponse = SixtyFourCloudsResponse<BasicShellExecReply>;

/**
 * 入参：`shellScript/exec` —— 在 VPS 上异步执行一段 shell 脚本。
 * 接口路径：`/v1/shellScript/exec`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface ShellScriptExecParams {
  /**
   * [必填] 要执行的 shell 脚本文本内容。
   * 查询/表单参数名：`script`；类型：`string`；枚举：无；默认值：无
   */
  script: string;
}

/** 出参：`shellScript/exec` 响应主体。 */
export interface ShellScriptExecReply extends SixtyFourCloudsResponseBase {
  /** [必填] 输出日志文件名（可通过 basicShell 查看执行结果）。类型：`string`；枚举：无；默认值：无 */
  log: string;
}

/** `/v1/shellScript/exec` 的完整返回值类型：`ShellScriptExecReply`（扁平 JSON，含 `error`）。 */
export type ShellScriptExecResponse = SixtyFourCloudsResponse<ShellScriptExecReply>;

/**
 * 入参：`snapshot/create` —— 创建快照。
 * 接口路径：`/v1/snapshot/create`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单；文档示例：`description=Automatic_Snapshot`）
 */
export interface SnapshotCreateParams {
  /**
   * [可选] 快照描述（文档示例 "Automatic_Snapshot"）。
   * 查询/表单参数名：`description`；类型：`string`；枚举：无；默认值：无（不传时由服务端生成默认描述）
   */
  description?: string;
}

/** 出参：`snapshot/create` 响应主体。 */
export interface SnapshotCreateReply extends SixtyFourCloudsResponseBase {
  /** [必填] 任务完成后将收到通知的账户邮箱地址（文档示例 "customer@example.com"）。类型：`string`；枚举：无；默认值：账户邮箱 */
  notificationEmail: string;
}

/** `/v1/snapshot/create` 的完整返回值类型：`SnapshotCreateReply`（扁平 JSON，含 `error`）。 */
export type SnapshotCreateResponse = SixtyFourCloudsResponse<SnapshotCreateReply>;

/**
 * 入参：`snapshot/list` —— 获取快照列表。
 * 接口路径：`/v1/snapshot/list`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface SnapshotListParams {}

/** 出参：`snapshot/list` 响应主体。 */
export interface SnapshotListReply extends SixtyFourCloudsResponseBase {
  /**
   * [必填] 快照数组；每项包含 fileName、os、description、size、md5、sticky、purgesIn、downloadLink、downloadLinkSSL。
   * 类型：`SixtyFourCloudsSnapshot[]`；枚举：无；默认值：[]（无快照时）
   */
  snapshots: SixtyFourCloudsSnapshot[];
}

/** `/v1/snapshot/list` 的完整返回值类型：`SnapshotListReply`（扁平 JSON，含 `error`）。 */
export type SnapshotListResponse = SixtyFourCloudsResponse<SnapshotListReply>;

/**
 * 入参：`snapshot/delete` —— 按 `fileName` 删除快照（文件名由 `snapshot/list` 获取）。
 * 接口路径：`/v1/snapshot/delete`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface SnapshotDeleteParams {
  /**
   * [必填] 要删除的快照文件名（来自 `snapshot/list` 的 `fileName`）。
   * 查询/表单参数名：`snapshot`；类型：`string`；枚举：见 `snapshot/list` 返回的 `fileName`；默认值：无
   */
  snapshot: string;
}

/** 出参：`snapshot/delete` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface SnapshotDeleteReply extends SixtyFourCloudsResponseBase {}

/** `/v1/snapshot/delete` 的完整返回值类型：`SnapshotDeleteReply`（扁平 JSON，含 `error`）。 */
export type SnapshotDeleteResponse = SixtyFourCloudsResponse<SnapshotDeleteReply>;

/**
 * 入参：`snapshot/restore` —— 按 `fileName` 恢复快照（将覆盖 VPS 上全部数据）。
 * 接口路径：`/v1/snapshot/restore`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface SnapshotRestoreParams {
  /**
   * [必填] 要恢复的快照文件名（来自 `snapshot/list` 的 `fileName`）。
   * 查询/表单参数名：`snapshot`；类型：`string`；枚举：见 `snapshot/list` 返回的 `fileName`；默认值：无
   */
  snapshot: string;
}

/** 出参：`snapshot/restore` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface SnapshotRestoreReply extends SixtyFourCloudsResponseBase {}

/** `/v1/snapshot/restore` 的完整返回值类型：`SnapshotRestoreReply`（扁平 JSON，含 `error`）。 */
export type SnapshotRestoreResponse = SixtyFourCloudsResponse<SnapshotRestoreReply>;

/**
 * 入参：`snapshot/toggleSticky` —— 设置或移除快照的 sticky 属性（sticky 快照永不被自动清除）。
 * 接口路径：`/v1/snapshot/toggleSticky`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface SnapshotToggleStickyParams {
  /**
   * [必填] 快照文件名（来自 `snapshot/list` 的 `fileName`）。
   * 查询/表单参数名：`snapshot`；类型：`string`；枚举：见 `snapshot/list` 返回的 `fileName`；默认值：无
   */
  snapshot: string;
  /**
   * [必填] 1 = 设置 sticky 属性；0 = 移除 sticky 属性。
   * 查询/表单参数名：`sticky`；类型：`SixtyFourCloudsSnapshotStickyStatus | '0' | '1'`；枚举：见 `SixtyFourCloudsSnapshotStickyStatus`（0 | 1）；默认值：无
   */
  sticky: SixtyFourCloudsSnapshotStickyStatus | '0' | '1';
}

/** 出参：`snapshot/toggleSticky` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface SnapshotToggleStickyReply extends SixtyFourCloudsResponseBase {}

/** `/v1/snapshot/toggleSticky` 的完整返回值类型：`SnapshotToggleStickyReply`（扁平 JSON，含 `error`）。 */
export type SnapshotToggleStickyResponse = SixtyFourCloudsResponse<SnapshotToggleStickyReply>;

/**
 * 入参：`snapshot/export` —— 生成令牌，以便将该快照转移到另一个 VPS 实例（配合 snapshot/import 使用）。
 * 接口路径：`/v1/snapshot/export`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface SnapshotExportParams {
  /**
   * [必填] 要导出的快照文件名（来自 `snapshot/list` 的 `fileName`）。
   * 查询/表单参数名：`snapshot`；类型：`string`；枚举：见 `snapshot/list` 返回的 `fileName`；默认值：无
   */
  snapshot: string;
}

/** 出参：`snapshot/export` 响应主体。 */
export interface SnapshotExportReply extends SixtyFourCloudsResponseBase {
  /** [必填] 文档仅说明「生成一个可用于转移快照的令牌」，未给出字段名；此处以 `token` 表示，供 `snapshot/import` 的 `sourceToken` 使用。类型：`string`；枚举：无；默认值：无 */
  token?: string;
  /** [可选] 其他由服务端返回的顶层字段。类型：`unknown`；枚举：无；默认值：无 */
  [key: string]: unknown;
}

/** `/v1/snapshot/export` 的完整返回值类型：`SnapshotExportReply`（扁平 JSON，含 `error`）。 */
export type SnapshotExportResponse = SixtyFourCloudsResponse<SnapshotExportReply>;

/**
 * 入参：`snapshot/import` —— 从另一个 VPS 实例导入快照；VEID 与 Token 须先在源实例通过 `snapshot/export` 获取。
 * 接口路径：`/v1/snapshot/import`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface SnapshotImportParams {
  /**
   * [必填] 源 VPS 实例 ID（VEID）。
   * 查询/表单参数名：`sourceVeid`；类型：`string | number`；枚举：无；默认值：无
   */
  sourceVeid: string | number;
  /**
   * [必填] 源实例 `snapshot/export` 生成的转移令牌。
   * 查询/表单参数名：`sourceToken`；类型：`string`；枚举：无；默认值：无
   */
  sourceToken: string;
}

/** 出参：`snapshot/import` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface SnapshotImportReply extends SixtyFourCloudsResponseBase {}

/** `/v1/snapshot/import` 的完整返回值类型：`SnapshotImportReply`（扁平 JSON，含 `error`）。 */
export type SnapshotImportResponse = SixtyFourCloudsResponse<SnapshotImportReply>;

/**
 * 入参：`backup/list` —— 获取自动备份列表。
 * 接口路径：`/v1/backup/list`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface BackupListParams {}

/** 出参：`backup/list` 响应主体。 */
export interface BackupListReply extends SixtyFourCloudsResponseBase {
  /**
   * [必填] 自动备份数组；每项包含 backupToken、size、os、md5、timestamp。
   * 类型：`SixtyFourCloudsBackup[]`；枚举：无；默认值：[]（无备份时）
   */
  backups: SixtyFourCloudsBackup[];
}

/** `/v1/backup/list` 的完整返回值类型：`BackupListReply`（扁平 JSON，含 `error`）。 */
export type BackupListResponse = SixtyFourCloudsResponse<BackupListReply>;

/**
 * 入参：`backup/copyToSnapshot` —— 将 `backupToken` 指定的自动备份复制为可恢复的快照。
 * 接口路径：`/v1/backup/copyToSnapshot`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface BackupCopyToSnapshotParams {
  /**
   * [必填] 备份令牌（来自 `backup/list` 的 `backupToken`）。
   * 查询/表单参数名：`backupToken`；类型：`string`；枚举：见 `backup/list` 返回的 `backupToken`；默认值：无
   */
  backupToken: string;
}

/** 出参：`backup/copyToSnapshot` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface BackupCopyToSnapshotReply extends SixtyFourCloudsResponseBase {}

/** `/v1/backup/copyToSnapshot` 的完整返回值类型：`BackupCopyToSnapshotReply`（扁平 JSON，含 `error`）。 */
export type BackupCopyToSnapshotResponse = SixtyFourCloudsResponse<BackupCopyToSnapshotReply>;

/**
 * 入参：`ipv6/add` —— 分配一个新的 IPv6 /64 子网。
 * 接口路径：`/v1/ipv6/add`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface Ipv6AddParams {}

/** 出参：`ipv6/add` 响应主体。 */
export interface Ipv6AddReply extends SixtyFourCloudsResponseBase {
  /** [必填] 新分配的 IPv6 /64 子网（CIDR 表示）。类型：`string`；枚举：无；默认值：无 */
  assigned_subnet: string;
}

/** `/v1/ipv6/add` 的完整返回值类型：`Ipv6AddReply`（扁平 JSON，含 `error`）。 */
export type Ipv6AddResponse = SixtyFourCloudsResponse<Ipv6AddReply>;

/**
 * 入参：`ipv6/delete` —— 释放指定的 IPv6 /64 子网。
 * 接口路径：`/v1/ipv6/delete`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface Ipv6DeleteParams {
  /**
   * [必填] 要释放的 IPv6 /64 子网（如 `ipv6/add` 返回的 `assigned_subnet` 或 getServiceInfo.ip_addresses 中的 IPv6 子网）。
   * 查询/表单参数名：`ip`；类型：`string`；枚举：见 `getServiceInfo.ip_addresses`；默认值：无
   */
  ip: string;
}

/** 出参：`ipv6/delete` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface Ipv6DeleteReply extends SixtyFourCloudsResponseBase {}

/** `/v1/ipv6/delete` 的完整返回值类型：`Ipv6DeleteReply`（扁平 JSON，含 `error`）。 */
export type Ipv6DeleteResponse = SixtyFourCloudsResponse<Ipv6DeleteReply>;

/**
 * 入参：`migrate/getLocations` —— 返回所有可迁移的目标机房。
 * 接口路径：`/v1/migrate/getLocations`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface MigrateGetLocationsParams {}

/** 出参：`migrate/getLocations` 响应主体。 */
export interface MigrateGetLocationsReply extends SixtyFourCloudsResponseBase {
  /** [必填] 当前所在机房的 ID。类型：`string | number`；枚举：见 `locations` 与服务端返回；默认值：无 */
  currentLocation: string | number;
  /** [必填] 可迁入的机房 ID 数组（供 `migrate/start` 的 `location` 使用）。类型：`(string | number)[]`；枚举：无；默认值：无 */
  locations: (string | number)[];
  /** [必填] 可迁入机房的友好描述（按机房 ID 映射或描述数组，文档未指定具体 JSON 形态）。类型：`Record<string, string> | string[]`；枚举：无；默认值：无 */
  descriptions: Record<string, string> | string[];
  /** [必填] 各机房每月流量额度乘数（部分机房带宽更贵、额度更低），按机房 ID 索引。类型：`Record<string, number>`；枚举：无；默认值：无 */
  dataTransferMultipliers: Record<string, number>;
}

/** `/v1/migrate/getLocations` 的完整返回值类型：`MigrateGetLocationsReply`（扁平 JSON，含 `error`）。 */
export type MigrateGetLocationsResponse = SixtyFourCloudsResponse<MigrateGetLocationsReply>;

/**
 * 入参：`migrate/start` —— 启动 VPS 迁移到新机房；注意：迁移会导致所有 IPv4 地址被替换。
 * 接口路径：`/v1/migrate/start`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface MigrateStartParams {
  /**
   * [必填] 目标机房 ID（来自 `migrate/getLocations` 的 `locations`）。
   * 查询/表单参数名：`location`；类型：`string | number`；枚举：见 `migrate/getLocations`；默认值：无
   */
  location: string | number;
}

/** 出参：`migrate/start` 响应主体。 */
export interface MigrateStartReply extends SixtyFourCloudsResponseBase {
  /** [必填] 迁移完成后将收到通知的账户邮箱地址。类型：`string`；枚举：无；默认值：账户邮箱 */
  notificationEmail: string;
  /** [必填] 分配给 VPS 的新 IP 地址数组（原 IPv4 地址全部替换）。类型：`string[]`；枚举：无；默认值：无 */
  newIps: string[];
}

/** `/v1/migrate/start` 的完整返回值类型：`MigrateStartReply`（扁平 JSON，含 `error`）。 */
export type MigrateStartResponse = SixtyFourCloudsResponse<MigrateStartReply>;

/**
 * 入参：`cloneFromExternalServer` —— （仅 OVZ）从外部服务器或 VPS 克隆。
 * 接口路径：`/v1/cloneFromExternalServer`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface CloneFromExternalServerParams {
  /**
   * [必填] 源服务器公网 IP 地址。
   * 查询/表单参数名：`externalServerIP`；类型：`string`；枚举：无；默认值：无
   */
  externalServerIP: string;
  /**
   * [必填] 源服务器 SSH 端口。
   * 查询/表单参数名：`externalServerSSHport`；类型：`number`；枚举：无；默认值：无（通常为 22）
   */
  externalServerSSHport: number;
  /**
   * [必填] 源服务器 root 密码。
   * 查询/表单参数名：`externalServerRootPassword`；类型：`string`；枚举：无；默认值：无
   */
  externalServerRootPassword: string;
}

/** 出参：`cloneFromExternalServer` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface CloneFromExternalServerReply extends SixtyFourCloudsResponseBase {}

/** `/v1/cloneFromExternalServer` 的完整返回值类型：`CloneFromExternalServerReply`（扁平 JSON，含 `error`）。 */
export type CloneFromExternalServerResponse = SixtyFourCloudsResponse<CloneFromExternalServerReply>;

/**
 * 入参：`getSuspensionDetails` —— 获取与服务暂停相关的信息（含滥用投诉证据）。
 * 接口路径：`/v1/getSuspensionDetails`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetSuspensionDetailsParams {}

/** 出参：`getSuspensionDetails` 响应主体（文档示例：suspension_count=2、total_abuse_points=200、max_abuse_points=1500）。 */
export interface GetSuspensionDetailsReply extends SixtyFourCloudsResponseBase {
  /** [必填] 本自然年内服务被暂停的次数（文档示例 2）。类型：`number`；枚举：无；默认值：0 */
  suspension_count: number;
  /** [必填] 本自然年累计滥用积分（文档示例 200）。类型：`number`；枚举：无；默认值：0 */
  total_abuse_points: number;
  /** [必填] 套餐允许的本自然年最大滥用积分（文档示例 1500）。类型：`number`；枚举：无；默认值：无 */
  max_abuse_points: number;
  /** [必填] 所有未处理暂停记录及滥用证据摘要数组。类型：`SixtyFourCloudsSuspension[]`；枚举：无；默认值：[] */
  suspensions: SixtyFourCloudsSuspension[];
  /** [必填] 证据文本映射：以 `evidence_record_id` 为键，值为投诉全文或问题详情（文档示例 {"2207": "Full text of abuse complaint here"}）。类型：`Record<string, string>`；枚举：无；默认值：{} */
  evidence: Record<string, string>;
}

/** `/v1/getSuspensionDetails` 的完整返回值类型：`GetSuspensionDetailsReply`（扁平 JSON，含 `error`）。 */
export type GetSuspensionDetailsResponse = SixtyFourCloudsResponse<GetSuspensionDetailsReply>;

/**
 * 入参：`getPolicyViolations` —— 获取有效策略违规信息（含滥用证据）。
 * 接口路径：`/v1/getPolicyViolations`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetPolicyViolationsParams {}

/** 出参：`getPolicyViolations` 响应主体（文档示例：total_abuse_points=200、max_abuse_points=1500、error=0）。 */
export interface GetPolicyViolationsReply extends SixtyFourCloudsResponseBase {
  /** [必填] 本自然年累计滥用积分（文档示例 200）。类型：`number`；枚举：无；默认值：0 */
  total_abuse_points: number;
  /** [必填] 套餐允许的本自然年最大滥用积分（文档示例 1500）。类型：`number`；枚举：无；默认值：无 */
  max_abuse_points: number;
  /** [必填] 所有未处理违规记录数组。类型：`SixtyFourCloudsPolicyViolation[]`；枚举：无；默认值：[] */
  policy_violations: SixtyFourCloudsPolicyViolation[];
}

/** `/v1/getPolicyViolations` 的完整返回值类型：`GetPolicyViolationsReply`（扁平 JSON，含 `error`）。 */
export type GetPolicyViolationsResponse = SixtyFourCloudsResponse<GetPolicyViolationsReply>;

/**
 * 入参：`unsuspend` —— 清除 `record_id` 指定的滥用问题并解封 VPS（详见 `getSuspensionDetails`；仅 `is_soft=1` 可自助解封）。
 * 接口路径：`/v1/unsuspend`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface UnsuspendParams {
  /**
   * [必填] 暂停案件 ID（来自 `getSuspensionDetails.suspensions[].record_id`）。
   * 查询/表单参数名：`record_id`；类型：`string | number`；枚举：无；默认值：无
   */
  record_id: string | number;
}

/** 出参：`unsuspend` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface UnsuspendReply extends SixtyFourCloudsResponseBase {}

/** `/v1/unsuspend` 的完整返回值类型：`UnsuspendReply`（扁平 JSON，含 `error`）。 */
export type UnsuspendResponse = SixtyFourCloudsResponse<UnsuspendReply>;

/**
 * 入参：`resolvePolicyViolation` —— 将指定违规标记为已解决，以避免服务被暂停（详见 `getPolicyViolations`）。
 * 接口路径：`/v1/resolvePolicyViolation`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface ResolvePolicyViolationParams {
  /**
   * [必填] 违规案件 ID（来自 `getPolicyViolations.policy_violations[].record_id`）。
   * 查询/表单参数名：`record_id`；类型：`string | number`；枚举：无；默认值：无
   */
  record_id: string | number;
}

/** 出参：`resolvePolicyViolation` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface ResolvePolicyViolationReply extends SixtyFourCloudsResponseBase {}

/** `/v1/resolvePolicyViolation` 的完整返回值类型：`ResolvePolicyViolationReply`（扁平 JSON，含 `error`）。 */
export type ResolvePolicyViolationResponse = SixtyFourCloudsResponse<ResolvePolicyViolationReply>;

/**
 * 入参：`getRateLimitStatus` —— 监控 API 限流状态（短时间内调用过多时 KiwiVM API 可能临时丢弃请求几分钟）。
 * 接口路径：`/v1/getRateLimitStatus`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface GetRateLimitStatusParams {}

/** 出参：`getRateLimitStatus` 响应主体。 */
export interface GetRateLimitStatusReply extends SixtyFourCloudsResponseBase {
  /** [必填] 当前 15 分钟窗口内剩余可用「点数」。类型：`number`；枚举：无；默认值：无 */
  remaining_points_15min: number;
  /** [必填] 当前 24 小时窗口内剩余可用「点数」。类型：`number`；枚举：无；默认值：无 */
  remaining_points_24h: number;
}

/** `/v1/getRateLimitStatus` 的完整返回值类型：`GetRateLimitStatusReply`（扁平 JSON，含 `error`）。 */
export type GetRateLimitStatusResponse = SixtyFourCloudsResponse<GetRateLimitStatusReply>;

/**
 * 入参：`privateIp/getAvailableIps` —— 返回可在本 VM 上激活的全部空闲私有 IPv4 地址。
 * 接口路径：`/v1/privateIp/getAvailableIps`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface PrivateIpGetAvailableIpsParams {}

/** 出参：`privateIp/getAvailableIps` 响应主体。 */
export interface PrivateIpGetAvailableIpsReply extends SixtyFourCloudsResponseBase {
  /** [必填] 可用私有 IPv4 地址数组。类型：`string[]`；枚举：无；默认值：[] */
  available_ips: string[];
}

/** `/v1/privateIp/getAvailableIps` 的完整返回值类型：`PrivateIpGetAvailableIpsReply`（扁平 JSON，含 `error`）。 */
export type PrivateIpGetAvailableIpsResponse = SixtyFourCloudsResponse<PrivateIpGetAvailableIpsReply>;

/**
 * 入参：`privateIp/assign` —— 分配私有 IP 地址；不指定 `ip` 时随机分配一个。
 * 接口路径：`/v1/privateIp/assign`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface PrivateIpAssignParams {
  /**
   * [可选] 指定要分配的私有 IPv4 地址（须来自 `privateIp/getAvailableIps`）；不传则由服务端随机分配。
   * 查询/表单参数名：`ip`；类型：`string`；枚举：见 `privateIp/getAvailableIps`；默认值：无（随机分配）
   */
  ip?: string;
}

/** 出参：`privateIp/assign` 响应主体。 */
export interface PrivateIpAssignReply extends SixtyFourCloudsResponseBase {
  /** [必填] 成功分配的私有 IPv4 地址数组。类型：`string[]`；枚举：无；默认值：无 */
  assigned_ips: string[];
}

/** `/v1/privateIp/assign` 的完整返回值类型：`PrivateIpAssignReply`（扁平 JSON，含 `error`）。 */
export type PrivateIpAssignResponse = SixtyFourCloudsResponse<PrivateIpAssignReply>;

/**
 * 入参：`privateIp/delete` —— 删除指定的私有 IP 地址。
 * 接口路径：`/v1/privateIp/delete`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface PrivateIpDeleteParams {
  /**
   * [必填] 要删除的私有 IPv4 地址（见 `getServiceInfo.private_ip_addresses`）。
   * 查询/表单参数名：`ip`；类型：`string`；枚举：见 `getServiceInfo.private_ip_addresses`；默认值：无
   */
  ip: string;
}

/** 出参：`privateIp/delete` 响应，仅公共字段 `error`（及可能的 `message`）。 */
export interface PrivateIpDeleteReply extends SixtyFourCloudsResponseBase {}

/** `/v1/privateIp/delete` 的完整返回值类型：`PrivateIpDeleteReply`（扁平 JSON，含 `error`）。 */
export type PrivateIpDeleteResponse = SixtyFourCloudsResponse<PrivateIpDeleteReply>;

/**
 * 入参：`kiwivm/getNotificationPreferences` —— 返回所有可用的通知设置及其当前状态。
 * 接口路径：`/v1/kiwivm/getNotificationPreferences`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface KiwivmGetNotificationPreferencesParams {}

/** 出参：`kiwivm/getNotificationPreferences` 响应主体。 */
export interface KiwivmGetNotificationPreferencesReply extends SixtyFourCloudsResponseBase {
  /**
   * [必填] 可用通知及其状态（偏好对象数组或 preference_id => 0/1 映射）。
   * 类型：`SixtyFourCloudsNotificationPreference[] | SixtyFourCloudsNotificationPreferenceMap`；枚举：见 `SixtyFourCloudsNotificationFlag`；默认值：无
   */
  email_preferences: SixtyFourCloudsNotificationPreference[] | SixtyFourCloudsNotificationPreferenceMap;
  /** [必填] 当前接收通知的邮箱地址。类型：`string`；枚举：无；默认值：账户邮箱 */
  notificationEmail: string;
}

/** `/v1/kiwivm/getNotificationPreferences` 的完整返回值类型：`KiwivmGetNotificationPreferencesReply`（扁平 JSON，含 `error`）。 */
export type KiwivmGetNotificationPreferencesResponse = SixtyFourCloudsResponse<KiwivmGetNotificationPreferencesReply>;

/**
 * 入参：`kiwivm/setNotificationPreferences` —— 修改通知偏好设置。
 * 接口路径：`/v1/kiwivm/setNotificationPreferences`（公共参数见 `SixtyFourCloudsCommonParams`；GET 查询串或 POST 表单）
 */
export interface KiwivmSetNotificationPreferencesParams {
  /**
   * [必填] JSON 格式的通知偏好数组/映射，格式 `preference_id:0/1`（0 关闭、1 开启）；
   * 可传已序列化的 JSON 字符串，或传对象/数组由客户端自动 `JSON.stringify`。
   * 查询/表单参数名：`json_notification_preferences`；类型：`string | SixtyFourCloudsNotificationPreferenceMap | SixtyFourCloudsNotificationPreferenceUpdate[]`；
   * 枚举：状态值见 `SixtyFourCloudsNotificationFlag`（0 | 1）；默认值：无
   */
  json_notification_preferences:
    | string
    | SixtyFourCloudsNotificationPreferenceMap
    | SixtyFourCloudsNotificationPreferenceUpdate[];
}

/** 出参：`kiwivm/setNotificationPreferences` 响应主体。 */
export interface KiwivmSetNotificationPreferencesReply extends SixtyFourCloudsResponseBase {
  /**
   * [必填] 本次提交的通知偏好变更（与提交格式对应）。
   * 类型：`SixtyFourCloudsNotificationPreference[] | SixtyFourCloudsNotificationPreferenceMap`；枚举：见 `SixtyFourCloudsNotificationFlag`；默认值：无
   */
  submitted_email_preferences: SixtyFourCloudsNotificationPreference[] | SixtyFourCloudsNotificationPreferenceMap;
  /**
   * [必填] 实际发生变更的通知偏好。
   * 类型：`SixtyFourCloudsNotificationPreference[] | SixtyFourCloudsNotificationPreferenceMap`；枚举：见 `SixtyFourCloudsNotificationFlag`；默认值：无
   */
  updated_email_preferences: SixtyFourCloudsNotificationPreference[] | SixtyFourCloudsNotificationPreferenceMap;
  /** [必填] 所有通知偏好的友好描述（以 preference_id 为键）。类型：`Record<string, string>`；枚举：无；默认值：无 */
  friendly_descriptions: Record<string, string>;
}

/** `/v1/kiwivm/setNotificationPreferences` 的完整返回值类型：`KiwivmSetNotificationPreferencesReply`（扁平 JSON，含 `error`）。 */
export type KiwivmSetNotificationPreferencesResponse = SixtyFourCloudsResponse<KiwivmSetNotificationPreferencesReply>;
