/**
 * NameSilo Domain API —— 类型声明（入参 / 出参 / 枚举 / 默认值）
 *
 * 数据来源：https://www.namesilo.com/api-reference#domains/register-domain
 * 官方文档约定：
 *   1. 所有操作均通过 HTTPS + GET 调用（唯一例外：bidAuctions 为 POST CSV 批量出价）；
 *   2. 标准请求格式：
 *      https://www.namesilo.com/api/OPERATION?version=VERSION&type=TYPE&key=YOURAPIKEY
 *      部分较新的接口使用 /public/api 或 /apibatch 前缀；
 *   3. version 当前固定为 "1"，type 可选 "xml"（默认）或 "json"；
 *   4. 所有响应统一包含 request（请求回显）与 reply（响应主体）两个节点；
 *      本文件以 JSON 响应结构建模，XML 响应标签名与 JSON 字段名一一对应。
 *
 * 说明：
 *   - 每个参数 / 返回字段的 JSDoc 均标注：[必填|可选]、查询参数名、类型、枚举、默认值、文档说明；
 *   - 官方文档中未标注默认值的字段统一记为「无」；
 *   - 文档括号中的字符上限（如 "(32)"）已在说明中注明，所有值须 URL 编码。
 */

/** API 版本号。当前官方文档仅提供 "1"。默认值为 "1"。 */
export enum NameSiloApiVersion {
  /** 当前唯一可用版本；默认值 */
  V1 = '1',
}

/** 响应数据格式。默认值为 "xml"。 */
export enum NameSiloResponseType {
  /** XML 响应（官方文档默认格式） */
  Xml = 'xml',
  /** JSON 响应 */
  Json = 'json',
}

/**
 * NameSilo 标准响应码枚举（来源：API Reference → Response Codes）。
 * 300 为成功；301/302 为带告警的成功；其余为各类错误或幂等提示。
 */
export enum NameSiloResponseCode {
  /** 101：未使用 HTTPS */
  HttpsRequired = 101,
  /** 102：未指定版本 */
  VersionMissing = 102,
  /** 103：API 版本无效 */
  VersionInvalid = 103,
  /** 104：未指定响应类型 */
  TypeMissing = 104,
  /** 105：响应类型无效（仅允许 xml / json） */
  TypeInvalid = 105,
  /** 106：未指定操作名 */
  OperationMissing = 106,
  /** 107：操作名无效 */
  OperationInvalid = 107,
  /** 108：缺少该操作所需的参数 */
  MissingParameters = 108,
  /** 109：未指定 API Key */
  ApiKeyMissing = 109,
  /** 110：API Key 无效 */
  ApiKeyInvalid = 110,
  /** 111：用户无效 */
  InvalidUser = 111,
  /** 112：子账号无权使用 API */
  ApiUnavailableForSubAccount = 112,
  /** 113：当前 IP 不允许访问此 API 账号 */
  IpNotAllowed = 113,
  /** 114：域名语法无效 */
  InvalidDomainSyntax = 114,
  /** 115：中央注册局无响应，请稍后重试 */
  RegistryNotResponding = 115,
  /** 116：沙箱账号无效 */
  InvalidSandboxAccount = 116,
  /** 117：提供的信用卡档案不存在或不属于当前账号 */
  CreditCardProfileNotFound = 117,
  /** 118：提供的信用卡档案未通过验证 */
  CreditCardNotVerified = 118,
  /** 119：账户余额不足以完成交易 */
  InsufficientFunds = 119,
  /** 120：API Key 必须以 GET 方式传递 */
  ApiKeyMustBeGet = 120,
  /** 200：域名未激活，或不属于当前用户 */
  DomainNotActiveOrNotOwned = 200,
  /** 201：内部系统错误 */
  InternalError = 201,
  /** 210：通用错误（详情见 reply.detail，例如商标 Claims 提示） */
  GeneralError = 210,
  /** 250：域名已设置为自动续费，未做更新 */
  AlreadyAutoRenew = 250,
  /** 251：域名已设置为不自动续费，未做更新 */
  AlreadyNotAutoRenew = 251,
  /** 252：域名已锁定，未做更新 */
  AlreadyLocked = 252,
  /** 253：域名已解锁，未做更新 */
  AlreadyUnlocked = 253,
  /** 254：无法修改 NameServer（详情见响应） */
  NameServerUpdateFailed = 254,
  /** 255：域名已启用 WHOIS 隐私，未做更新 */
  AlreadyPrivate = 255,
  /** 256：域名已关闭 WHOIS 隐私，未做更新 */
  AlreadyNotPrivate = 256,
  /** 261：域名处理错误（详情见响应） */
  DomainProcessingError = 261,
  /** 262：域名已在本系统激活，无法重复处理 */
  DomainAlreadyActive = 262,
  /** 263：续费年数无效或未提供（须为 1-10） */
  InvalidYears = 263,
  /** 264：指定年数无法续费（详情见响应） */
  CannotRenewForYears = 264,
  /** 265：当前无法转移此域名（详情见响应） */
  CannotTransferNow = 265,
  /** 266：当前用户不存在该域名的转移记录 */
  NoTransferFound = 266,
  /** 267：域名无效或不支持所提交的扩展/TLD */
  InvalidDomainOrTld = 267,
  /** 270：修改 NameServer 失败次数已达上限（详情见响应） */
  NameServerChangeLimitReached = 270,
  /** 280：DNS 修改错误 */
  DnsModificationError = 280,
  /** 300：API 操作成功 */
  Success = 300,
  /** 301：注册成功，但部分提交的 NameServer 无效，已改用 NameSilo 默认 NameServer */
  SuccessWithDefaultNameServers = 301,
  /** 302：下单成功，但联系人信息有误，已改用账号默认联系人档案 */
  SuccessWithDefaultContact = 302,
  /** 400：已有相同的 API 请求正在处理，需重新提交 */
  RequestStillProcessing = 400,
}

/**
 * 兼容联合类型：既提供 NameSiloResponseCode 枚举的自动补全，
 * 又允许官方文档中未收录的操作专属响应码。
 * 类型：`NameSiloResponseCode | number`；默认值：无（服务端返回）。
 */
export type NameSiloCode = NameSiloResponseCode | (number & {});

/** "1" 表示是、"0" 表示否的 API 开关标志。默认值视具体参数而定。 */
export type NameSiloFlag = '0' | '1' | 0 | 1;

/** 响应中 "Yes" / "No" 形式的布尔文本。类型：'Yes' | 'No'；默认值：无。 */
export type NameSiloYesNo = 'Yes' | 'No';

/** whoisInfo 响应中 "yes" / "no" 形式的布尔文本。类型：'yes' | 'no'；默认值：无。 */
export type NameSiloLowerYesNo = 'yes' | 'no';

/** 域名 URL 转发协议。类型：'http' | 'https'；默认值：无。 */
export enum NameSiloForwardProtocol {
  /** HTTP 协议 */
  Http = 'http',
  /** HTTPS 协议 */
  Https = 'https',
}

/** 域名转发方式。类型：'301' | '302' | 'cloaked'；默认值：无。 */
export enum NameSiloForwardMethod {
  /** 永久重定向（301） */
  Permanent = '301',
  /** 临时重定向（302） */
  Temporary = '302',
  /** 隐藏转发（cloaked），可附带 meta_title / meta_description / meta_keywords */
  Cloaked = 'cloaked',
}

/** DNS 资源记录类型。类型：枚举字符串；默认值：无。 */
export enum NameSiloDnsRecordType {
  /** IPv4 地址记录，rrvalue 为 IPv4 地址 */
  A = 'A',
  /** IPv6 地址记录，rrvalue 为 IPv6 地址 */
  AAAA = 'AAAA',
  /** 别名记录，rrvalue 为目标主机名 */
  CNAME = 'CNAME',
  /** 邮件交换记录，rrvalue 为目标主机名，rrdistance 为优先级（默认 10） */
  MX = 'MX',
  /** 文本记录，rrvalue 为文本内容 */
  TXT = 'TXT',
  /** 服务定位记录，rrvalue 格式为 X:Y:Z（X=weight，Y=port，Z=target） */
  SRV = 'SRV',
  /** CA 授权记录，rrvalue 格式为 X:Y:Z（X=flag，Y=tag，Z=value） */
  CAA = 'CAA',
}

/**
 * DNSSEC DS 记录摘要算法类型（digestType / digest_type）。
 * 类型：number 枚举；默认值：无；可取值以官网 /popups/dnssec_records.php 的 accepted values 为准。
 */
export enum NameSiloDnsSecDigestType {
  /** SHA-1 */
  Sha1 = 1,
  /** SHA-256 */
  Sha256 = 2,
  /** GOST R 34.11-94 */
  Gost = 3,
  /** SHA-384 */
  Sha384 = 4,
}

/**
 * DNSSEC DS 记录公钥算法（alg / algorithm）。
 * 类型：number 枚举；默认值：无；可取值以官网 /popups/dnssec_records.php 的 accepted values 为准。
 */
export enum NameSiloDnsSecAlgorithm {
  /** RSAMD5 */
  Rsamd5 = 1,
  /** DH */
  Dh = 2,
  /** DSA */
  Dsa = 3,
  /** ECC */
  Ecc = 4,
  /** RSASHA1 */
  Rsasha1 = 5,
  /** DSA-NSEC3-SHA1 */
  DsaNsec3Sha1 = 6,
  /** RSASHA1-NSEC3-SHA1 */
  Rsasha1Nsec3Sha1 = 7,
  /** RSASHA256 */
  Rsasha256 = 8,
  /** RSASHA512 */
  Rsasha512 = 10,
  /** ECDSAP256SHA256 */
  Ecdsap256Sha256 = 13,
  /** ECDSAP384SHA384 */
  Ecdsap384Sha384 = 14,
  /** ED25519 */
  Ed25519 = 15,
  /** ED448 */
  Ed448 = 16,
}

/** 拍卖类型 ID（listAuctions.typeId）。类型：number 枚举；默认值：无。 */
export enum NameSiloAuctionTypeId {
  /** 客户拍卖类型 */
  Customer = 1,
  /** 过期域名拍卖类型 */
  ExpiredDomain = 3,
}

/** 拍卖状态 ID（listAuctions.statusId）。类型：number 枚举；默认值：无。 */
export enum NameSiloAuctionStatusId {
  /** 过期域名拍卖进行中 */
  ExpiredDomainActive = 2,
  /** 拍卖结束 · 中标者 */
  AuctionClosedWinner = 3,
  /** 客户出售进行中 */
  CustomerSaleActive = 9,
  /** 出售等待中 */
  SaleWaiting = 11,
  /** 拍卖结束 · 分期付款生效中 */
  AuctionClosedActivePaymentPlan = 16,
}

/** 拍卖列表排序方向（listAuctions.orderType）。类型：'ASC' | 'DESC'；默认值：无。 */
export enum NameSiloAuctionOrderType {
  /** 升序 */
  Asc = 'ASC',
  /** 降序 */
  Desc = 'DESC',
}

/** 拍卖竞价方式（viewAuction.biddingScheme）。类型：string 枚举；默认值：无。 */
export enum NameSiloAuctionBiddingScheme {
  /** 标准竞价 */
  Standard = 'standard',
  /** 代理竞价 */
  Proxy = 'proxy',
}

/** 市场出售操作（marketplaceAddOrModifySale.action）。类型：'add' | 'modify'；默认值：无。 */
export enum NameSiloMarketplaceAction {
  /** 新增出售 */
  Add = 'add',
  /** 修改已有出售 */
  Modify = 'modify',
}

/** 市场出售类型（marketplaceAddOrModifySale.sale_type，仅新增时必填）。类型：枚举字符串；默认值：无。 */
export enum NameSiloMarketplaceSaleType {
  /** 报价 / 还价 */
  OfferCounterOffer = 'offer_counter_offer',
  /** 拍卖 */
  Auction = 'auction',
}

/** Marketplace 着陆页模板（marketplaceLandingPageUpdate.mp_template）。类型：'1'-'5'；默认值：无。 */
export enum NameSiloLandingPageTemplate {
  /** 模板 1 */
  Template1 = '1',
  /** 模板 2 */
  Template2 = '2',
  /** 模板 3 */
  Template3 = '3',
  /** 模板 4 */
  Template4 = '4',
  /** 模板 5 */
  Template5 = '5',
}

/** 着陆页「其他在售域名」链接模式（mp_other_domain_links，已废弃）。类型：枚举字符串；默认值：无。 */
export enum NameSiloOtherDomainLinks {
  /** 不链接 */
  None = 'none',
  /** 链接到域名 URL */
  Domain = 'domain',
  /** 链接到 NameSilo Marketplace 出售页 */
  SalePage = 'sale_page',
}

/** WHOIS 联系人角色（contactDomainAssociate / getDomainInfo.contact_ids）。类型：枚举字符串；默认值：无。 */
export enum NameSiloContactRole {
  /** 注册人 */
  Registrant = 'registrant',
  /** 管理联系人 */
  Administrative = 'administrative',
  /** 账单联系人 */
  Billing = 'billing',
  /** 技术联系人 */
  Technical = 'technical',
}

/** 所有操作使用的接口路径前缀。 */
export type NameSiloBasePath = '/api' | '/public/api' | '/apibatch';

/**
 * 所有操作的公共必填参数（version / type / key）。
 * 由 NamesiloClient 在构造时统一注入，无需在每个业务方法参数中重复传递；
 * 若直接拼接原始 URL，则必须携带这 3 个参数。
 */
export interface NameSiloCommonParams {
  /** [必填] API 版本号。查询参数：`version`；类型：`NameSiloApiVersion`（'1'）；枚举：'1'；默认值：'1' */
  version: NameSiloApiVersion;
  /** [必填] 响应格式。查询参数：`type`；类型：`NameSiloResponseType`（'xml' | 'json'）；枚举：'xml' | 'json'；默认值：'xml' */
  type: NameSiloResponseType;
  /** [必填] 账户 API Key（在账户 API Manager 页面获取）。查询参数：`key`；类型：`string`；枚举：无；默认值：无；必须以 GET 方式传递 */
  key: string;
}

/** 同时包含公共参数与业务参数的最完整请求入参类型。 */
export type NameSiloFullParams<T> = T & NameSiloCommonParams;

/**
 * 所有响应的 request 回显节点。
 * XML 对应 `<request>`；JSON 对应 `request`。
 */
export interface NameSiloRequestEcho {
  /** 本次执行的操作名，例如 `registerDomain`。类型：`string`；枚举：见 NameSiloOperationName；默认值：无（服务端回显） */
  operation: string;
  /** 服务端识别到的请求来源 IP。类型：`string`（IPv4 字符串，示例 "55.555.55.55"）；枚举：无；默认值：无（服务端回显） */
  ip: string;
}

/**
 * 所有响应 reply 节点共有的基础字段。
 * XML 对应 `<reply>` 下的 `<code>` 与 `<detail>`；JSON 对应 `reply.code` 与 `reply.detail`。
 */
export interface NameSiloReplyBase {
  /**
   * 响应状态码。类型：`NameSiloCode`（`NameSiloResponseCode | number`）；
   * 枚举：见 `NameSiloResponseCode`（101-120、200-201、210、250-256、261-267、270、280、300-302、400，另含操作专属码）；
   * 默认值：无（服务端返回）；300 为成功，301/302 为带提示的成功。
   */
  code: NameSiloCode;
  /**
   * 响应码对应的文字说明。类型：`string`；枚举：无；默认值：无（服务端返回）；
   * 成功时为 "success"，失败/告警时为具体原因。
   */
  detail: string;
}

/**
 * 标准 API 响应包络。
 * XML 根元素为 `<namesilo>`，包含 `<request>` 与 `<reply>`；
 * JSON 为 `{ request, reply }`；本仓库统一以 JSON 结构声明返回类型。
 * 类型参数 `TReply` 为各操作专属的 reply 接口。
 */
export interface NameSiloResponse<TReply extends NameSiloReplyBase = NameSiloReplyBase> {
  /** 请求回显节点。类型：`NameSiloRequestEcho`；枚举：无；默认值：无（服务端必返回） */
  request: NameSiloRequestEcho;
  /** 响应主体节点。类型：`TReply`（各操作专属接口，均继承 `NameSiloReplyBase`）；默认值：无（服务端必返回） */
  reply: TReply;
}

/** getDomainInfo.nameservers 数组元素：域名当前使用的 NameServer。 */
export interface NameSiloDomainNameserver {
  /** NameServer 主机名（大写，例如 NS1.NAMESILO.COM）。类型：`string`；枚举：无；默认值：无 */
  nameserver: string;
  /** NameServer 顺序位置（如 1、2）。类型：`number`；枚举：无；默认值：无 */
  position: number;
}

/** getDomainInfo.contact_ids：域名四个 WHOIS 角色对应的联系人档案 ID。 */
export interface NameSiloDomainContactIds {
  /** 注册人联系人 ID。类型：`string`；枚举：无；默认值：无 */
  registrant: string;
  /** 管理联系人 ID。类型：`string`；枚举：无；默认值：无 */
  administrative: string;
  /** 技术联系人 ID。类型：`string`；枚举：无；默认值：无 */
  technical: string;
  /** 账单联系人 ID。类型：`string`；枚举：无；默认值：无 */
  billing: string;
}

/** listDomains.pager：分页信息。 */
export interface NameSiloDomainsPager {
  /** 当前页码。类型：`number`；枚举：无；默认值：1 */
  page: number;
  /** 每页条数。类型：`string | number`（文档示例为字符串 "10"）；枚举：无；默认值：无 */
  pageSize: string | number;
  /** 域名总数。类型：`string | number`（文档示例为字符串 "100"）；枚举：无；默认值：无 */
  total: string | number;
}

/** listDomains.domains 数组元素。 */
export interface NameSiloDomainListItem {
  /** 域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
  /** 注册日期（YYYY-MM-DD）。类型：`string`；枚举：无；默认值：无 */
  created: string;
  /** 到期日期（YYYY-MM-DD）。类型：`string`；枚举：无；默认值：无 */
  expires: string;
  /** 当前最高出价（仅在请求带 withBid 时返回）。类型：`number`；枚举：无；默认值：无 */
  maxBid?: number;
}

/** dnsListRecords.resource_record 数组元素：一条 DNS 资源记录。 */
export interface NameSiloDnsRecord {
  /** 记录唯一 ID，用于 dnsUpdateRecord / dnsDeleteRecord。类型：`string`；枚举：无；默认值：无 */
  record_id: string;
  /** 记录类型。类型：`NameSiloDnsRecordType`（'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT' | 'SRV' | 'CAA'）；枚举：见 NameSiloDnsRecordType；默认值：无 */
  type: NameSiloDnsRecordType;
  /** 完整主机名（含域名），例如 test.namesilo.com。类型：`string`；枚举：无；默认值：无 */
  host: string;
  /** 记录值（IPv4 / IPv6 / 目标主机 / 文本等，随 type 变化）。类型：`string`；枚举：无；默认值：无 */
  value: string;
  /** TTL（秒），字符串形式。类型：`string`；枚举：无；默认值："7207" */
  ttl: string;
  /** MX 优先级距离，字符串形式；非 MX 记录为 "0"。类型：`string`；枚举：无；默认值：MX 为 "10"，其他为 "0" */
  distance: string;
}

/** dnsSecListRecords.ds_record 数组元素：一条 DNSSEC DS 记录。 */
export interface NameSiloDsRecord {
  /** DS 摘要值。类型：`string`；枚举：无；默认值：无 */
  digest: string;
  /** 摘要类型。类型：`NameSiloDnsSecDigestType`（number）；枚举：见 NameSiloDnsSecDigestType；默认值：无 */
  digest_type: NameSiloDnsSecDigestType | number;
  /** 公钥算法。类型：`NameSiloDnsSecAlgorithm`（number）；枚举：见 NameSiloDnsSecAlgorithm；默认值：无 */
  algorithm: NameSiloDnsSecAlgorithm | number;
  /** 密钥标签。类型：`number`；枚举：无；默认值：无 */
  key_tag: number;
}

/** listOrders.order 数组元素：一条历史订单概要。 */
export interface NameSiloOrderItem {
  /** 订单号。类型：`string`（文档示例 "77777"）；枚举：无；默认值：无 */
  order_number: string;
  /** 下单时间（YYYY-MM-DD HH:MM:SS）。类型：`string`；枚举：无；默认值：无 */
  order_date: string;
  /** 支付方式（如 Bitcoin、PayPal）。类型：`string`；枚举：无；默认值：无 */
  method: string;
  /** 订单总金额（美元，字符串形式）。类型：`string`；枚举：无；默认值：无 */
  total: string;
}

/** orderDetails.order_details 数组元素：订单明细行。 */
export interface NameSiloOrderDetailItem {
  /** 商品描述（如 "testdomain.com - registration"）。类型：`string`；枚举：无；默认值：无 */
  description: string;
  /** 购买年数。类型：`string`；枚举：无；默认值：无 */
  years_qty: string;
  /** 单价（美元，字符串形式）。类型：`string`；枚举：无；默认值：无 */
  price: string;
  /** 小计（美元，字符串形式）。类型：`string`；枚举：无；默认值：无 */
  subtotal: string;
  /** 明细状态（文档示例：Processed / Credited）。类型：`string`；枚举：'Processed' | 'Credited'（示例，可能扩展）；默认值：无 */
  status: string;
  /** 退款入账时间（仅 Credited 行返回，YYYY-MM-DD HH:MM:SS）。类型：`string`；枚举：无；默认值：无 */
  credited_date?: string;
  /** 退款金额（仅 Credited 行返回，字符串形式）。类型：`string`；枚举：无；默认值：无 */
  credited_amount?: string;
}

/** listExpiringDomains.body 数组元素：即将到期域名条目。 */
export interface NameSiloExpiringDomainItem {
  /** 域名记录 ID。类型：`number`；枚举：无；默认值：无 */
  id: number;
  /** 域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
  /** 创建日期（YYYY-MM-DD）。类型：`string`；枚举：无；默认值：无 */
  createdOn: string;
  /** 到期日期（YYYY-MM-DD）。类型：`string`；枚举：无；默认值：无 */
  expiresOn: string;
  /** 状态 ID。类型：`number`；枚举：无；默认值：无 */
  status: number;
  /** 关联的 NameServer 列表。类型：`string[]`；枚举：无；默认值：[] */
  nsServers: string[];
}

/** getPrices.reply 中每个 TLD 对应的价格组。 */
export interface NameSiloTldPrices {
  /** 注册价格（美元）。类型：`number`；枚举：无；默认值：无 */
  registration: number;
  /** 转移价格（美元）。类型：`number`；枚举：无；默认值：无 */
  transfer: number;
  /** 续费价格（美元）。类型：`number`；枚举：无；默认值：无 */
  renew: number;
}

/** contactList.contact 数组元素：账户中的一条联系人档案。 */
export interface NameSiloContactProfile {
  /** 联系人档案内部 ID。类型：`string`；枚举：无；默认值：无 */
  contact_id: string;
  /** 是否为账号默认档案。类型：`NameSiloFlag`（字符串 "1" / "0"）；枚举：'1' | '0'；默认值：'0' */
  default_profile: NameSiloFlag;
  /** 昵称。类型：`string`；枚举：无；默认值：未传时系统自动分配 */
  nickname: string;
  /** 公司。类型：`string`；枚举：无；默认值：无 */
  company?: string;
  /** 名（First Name）。类型：`string`；枚举：无；默认值：无 */
  first_name: string;
  /** 姓（Last Name）。类型：`string`；枚举：无；默认值：无 */
  last_name: string;
  /** 邮寄地址。类型：`string`；枚举：无；默认值：无 */
  address: string;
  /** 邮寄地址第二行。类型：`string`；枚举：无；默认值：无 */
  address2?: string;
  /** 城市。类型：`string`；枚举：无；默认值：无 */
  city: string;
  /** 州 / 省 / 地区（US/CA 须用官方缩写）。类型：`string`；枚举：无；默认值：无 */
  state: string;
  /** 邮编。类型：`string`；枚举：无；默认值：无 */
  zip: string;
  /** 国家两位缩写。类型：`string`；枚举：无；默认值：无 */
  country: string;
  /** 邮箱地址。类型：`string`；枚举：无；默认值：无 */
  email: string;
  /** 电话号码。类型：`string`；枚举：无；默认值：无 */
  phone: string;
  /** 传真号码。类型：`string`；枚举：无；默认值：无 */
  fax?: string;
  /** .US 申请人 Nexus Category（3 字符缩写）。类型：`string`；枚举：无；默认值：无 */
  usnc?: string;
  /** .US Application Purpose（2 字符缩写）。类型：`string`；枚举：无；默认值：无 */
  usap?: string;
  /** .CA CIRA Legal Form。类型：`string`；枚举：无；默认值：无 */
  calf?: string;
  /** .CA CIRA Language。类型：`string`；枚举：无；默认值：无 */
  caln?: string;
  /** .CA CIRA Agreement Version。类型：`string`；枚举：无；默认值：无 */
  caag?: string;
  /** .CA CIRA WHOIS Display。类型：`string`；枚举：无；默认值：无 */
  cawd?: string;
  /** .EU 公民身份国家缩写。类型：`string`；枚举：无；默认值：无 */
  eucs?: string;
}

/** bidAuction / buyNowAuction / bidAuctions 的单个竞价结果。 */
export interface NameSiloAuctionBidResult {
  /** 拍卖 ID。类型：`number`；枚举：无；默认值：无 */
  auctionId: number;
  /** 出价用户 ID。类型：`number`；枚举：无；默认值：无 */
  userId: number;
  /** 出价金额。类型：`number`；枚举：无；默认值：无 */
  bid: number;
  /** 代理出价上限；buyNowAuction 固定为 0。类型：`number`；枚举：无；默认值：0（未设置代理出价时） */
  proxyBid: number;
  /** 错误列表；成功时为空数组。类型：`string[]`；枚举：无；默认值：[] */
  errors: string[];
}

/** 拍卖详情中的当前出价人账户信息。 */
export interface NameSiloAuctionBidder {
  /** 用户 ID。类型：`number`；枚举：无；默认值：无 */
  userId: number;
  /** 用户最高出价。类型：`number`；枚举：无；默认值：无 */
  userMaxBid: number;
  /** 代理最高出价；未启用时为 0。类型：`number`；枚举：无；默认值：0 */
  proxyMaxBid: number;
  /** 账户余额。类型：`number`；枚举：无；默认值：无 */
  balance: number;
  /** 信用额度。类型：`number`；枚举：无；默认值：无 */
  creditLimit: number;
  /** 未结清的承诺金额。类型：`number`；枚举：无；默认值：无 */
  outstandingCommitments: number;
  /** 该域名续费价格。类型：`number`；枚举：无；默认值：无 */
  renewPriceThisDomain: number;
  /** 当前用户是否已将该拍卖加入关注列表。类型：`boolean`；枚举：true | false；默认值：false */
  userInWatchlist: boolean;
}

/** listAuctions.body 数组元素：拍卖概要。 */
export interface NameSiloAuctionSummary {
  /** 拍卖 ID。类型：`number`；枚举：无；默认值：无 */
  id: number;
  /** 当前领先者用户 ID；无出价时为 0。类型：`number`；枚举：无；默认值：0 */
  leaderUserId: number;
  /** 拍卖所有者用户 ID。类型：`number`；枚举：无；默认值：无 */
  ownerUserId: number;
  /** 域名 ID。类型：`number`；枚举：无；默认值：无 */
  domainId: number;
  /** 域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
  /** 拍卖状态 ID。类型：`NameSiloAuctionStatusId`（number）；枚举：见 NameSiloAuctionStatusId；默认值：无 */
  statusId: NameSiloAuctionStatusId | number;
  /** 拍卖类型 ID。类型：`NameSiloAuctionTypeId`（number）；枚举：见 NameSiloAuctionTypeId；默认值：无 */
  typeId: NameSiloAuctionTypeId | number;
  /** 起拍价。类型：`number`；枚举：无；默认值：无 */
  openingBid: number;
  /** 当前出价。类型：`number`；枚举：无；默认值：无 */
  currentBid: number;
  /** 最高出价。类型：`number`；枚举：无；默认值：无 */
  maxBid: number;
  /** 是否已有出价。类型：`boolean`；枚举：true | false；默认值：false */
  hasBids: boolean;
  /** 出价次数。类型：`number`；枚举：无；默认值：0 */
  bidsQuantity: number;
  /** 当前用户的出价 ID；无出价时为 null。类型：`number | null`；枚举：无；默认值：null */
  bidId?: number | null;
  /** 域名创建时间（ISO 8601，如 2020-09-06T00:00:00+0000）。类型：`string`；枚举：无；默认值：无 */
  domainCreatedOn: string;
  /** 拍卖结束时间（ISO 8601）。类型：`string`；枚举：无；默认值：无 */
  auctionEndsOn: string;
  /** 拍卖结束时间的 UTC 表示（ISO 8601）。类型：`string`；枚举：无；默认值：无 */
  auctionEndsOnUtc?: string;
  /** 拍卖页面 URL。类型：`string`；枚举：无；默认值：无 */
  url?: string;
}

/** viewAuction / viewAuctions / watchAuction.body 的拍卖详情（含出价人信息）。 */
export interface NameSiloAuctionDetail extends Omit<NameSiloAuctionSummary, 'auctionEndsOnUtc' | 'url'> {
  /** 当前最低可出价金额。类型：`number`；枚举：无；默认值：无 */
  minBid?: number;
  /** 竞价方式。类型：`NameSiloAuctionBiddingScheme`（string）；枚举：'standard' | 'proxy'；默认值：'standard' */
  biddingScheme?: NameSiloAuctionBiddingScheme | string;
  /** 当前出价人账户信息。类型：`NameSiloAuctionBidder`；枚举：无；默认值：无 */
  bidder?: NameSiloAuctionBidder;
  /** 错误列表；成功时为空数组。类型：`string[]`；枚举：无；默认值：[] */
  errors?: string[];
  /** 拍卖数据是否有效。类型：`boolean`；枚举：true | false；默认值：无 */
  isValid?: boolean;
}

/** viewAuctionHistory.body 数组元素：一条出价历史。 */
export interface NameSiloAuctionHistoryItem {
  /** 拍卖 ID。类型：`number`；枚举：无；默认值：无 */
  auctionId: number;
  /** 出价人 ID。类型：`number`；枚举：无；默认值：无 */
  bidderId: number;
  /** 出价人显示名称。类型：`string`；枚举：无；默认值：无 */
  bidderTitle: string;
  /** 出价金额。类型：`number`；枚举：无；默认值：无 */
  bidAmount: number;
  /** 是否达到保留价。类型：`boolean`；枚举：true | false；默认值：false */
  metReserve: boolean;
  /** 是否为代理出价。类型：`boolean`；枚举：true | false；默认值：false */
  proxyBid: boolean;
  /** 出价时间（ISO 8601）。类型：`string`；枚举：无；默认值：无 */
  createdAt: string;
}

/** checkRegisterAvailability.reply.available 数组元素。 */
export interface NameSiloAvailableDomain {
  /** 域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
  /** 首年注册价格（美元）。类型：`number`；枚举：无；默认值：无 */
  price: number;
  /** 是否溢价域名。类型：`NameSiloFlag`（number "0" | "1"）；枚举：0 | 1；默认值：0 */
  premium: NameSiloFlag;
  /** 可获得的价格有效时长（年）。类型：`number`；枚举：无；默认值：无 */
  duration?: number;
}

/** 仅包含域名的条目（用于 checkRegisterAvailability 的 unavailable / invalid）。 */
export interface NameSiloDomainNameEntry {
  /** 不可注册或语法无效的域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
}

/** checkTransferAvailability.reply.available 数组元素。 */
export interface NameSiloTransferAvailableDomain {
  /** 可转入域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
  /** 转入价格（美元）。类型：`number`；枚举：无；默认值：无 */
  price: number;
  /** 是否溢价域名；部分普通域名不返回此字段。类型：`NameSiloFlag`（number "0" | "1"）；枚举：0 | 1；默认值：0 */
  premium?: NameSiloFlag;
}

/** checkTransferAvailability.reply.unavailable 数组元素。 */
export interface NameSiloTransferUnavailableDomain {
  /** 不可转入域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
  /** 不可转入原因。类型：`string`；枚举：无；默认值：无 */
  reason: string;
}

/** domainPush.body.domainsPushStatuses 数组元素。 */
export interface NameSiloDomainPushStatus {
  /** 被推送的域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
  /** 是否推送成功。类型：`boolean`；枚举：true | false；默认值：无 */
  success: boolean;
  /** 失败原因；成功时为空字符串。类型：`string`；枚举：无；默认值："" */
  error: string;
}

/** listEmailForwards.addresses 数组元素。 */
export interface NameSiloEmailForwardAddress {
  /** 邮箱前缀（如 "test"，或 "*" 表示 catch-all）；文档示例为完整邮箱。类型：`string`；枚举：无；默认值：无 */
  email: string;
  /**
   * 目标转发邮箱。XML 中同一地址多个目标会重复 `<forwards_to>` 标签，
   * 因此可能是单个字符串或字符串数组。
   * 类型：`string | string[]`；枚举：无；默认值：无
   */
  forwards_to: string | string[];
}

/** registrantVerificationStatus.reply.email 数组元素。 */
export interface NameSiloRegistrantVerificationItem {
  /** 注册人邮箱地址。类型：`string`；枚举：无；默认值：无 */
  email_address: string;
  /** 关联域名数量（字符串形式）。类型：`string`；枚举：无；默认值：无 */
  domains: string;
  /** 是否已通过验证。类型：`NameSiloYesNo`（'Yes' | 'No'）；枚举：'Yes' | 'No'；默认值：'No' */
  verified: NameSiloYesNo;
}

/** marketplaceActiveSalesOverview.reply.sale_details 数组元素。 */
export interface NameSiloMarketplaceSaleDetail {
  /** 域名。类型：`string`；枚举：无；默认值：无 */
  domain: string;
  /** 出售状态（如 active、awaiting payment）。类型：`string`；枚举：无；默认值：无 */
  status: string;
  /** 保留价；隐藏时带 "(hidden)" 后缀。类型：`string`；枚举：无；默认值："0.00" */
  reserve: string;
  /** 立即购买价（BIN）。类型：`string`；枚举：无；默认值："0.00" */
  buy_now: string;
  /** 所属组合名称；无组合时为 "none"。类型：`string`；枚举：无；默认值："none" */
  portfolio: string;
  /** 出售类型（Offer / Auction）。类型：`string`；枚举：'Offer' | 'Auction'；默认值：无 */
  sale_type: string;
  /** 是否提供分期付款。类型：`NameSiloYesNo`（'Yes' | 'No'）；枚举：'Yes' | 'No'；默认值：'No' */
  pay_plan_offered: NameSiloYesNo;
  /** 出售结束时间（YYYY-MM-DD HH:MM:SS）。类型：`string`；枚举：无；默认值：无 */
  end_date: string;
  /** 自动延期天数。类型：`string`；枚举：无；默认值："0" */
  auto_extend_days: string;
  /** 剩余时间描述（如 "1 year"、"13 days"）。类型：`string`；枚举：无；默认值：无 */
  time_remaining: string;
  /** 是否启用 WHOIS 隐私。类型：`NameSiloYesNo`；枚举：'Yes' | 'No'；默认值：'No' */
  private: NameSiloYesNo;
  /** 是否存在有效出价或报价。类型：`'yes' | 'no'`；枚举：'yes' | 'no'；默认值：'no' */
  active_bid_or_offer: 'yes' | 'no';
}

/** listRegisteredNameServers.reply.hosts 数组元素。 */
export interface NameSiloRegisteredNameServer {
  /** 主机名（不含域名部分，如 ns1）。类型：`string`；枚举：无；默认值：无 */
  host: string;
  /** 绑定的 IP 地址；一个主机可绑定多个 IP（XML 重复 `<ip>` 标签）。类型：`string | string[]`；枚举：无；默认值：无 */
  ip: string | string[];
}

/**
 * registerDomain 遇到商标 Claims（响应码 210）时返回的商标声明条目。
 * 需将 claim.notice_id 通过 submit_claims 参数回传以完成注册。
 */
export interface NameSiloTrademarkClaim {
  /** 声明代码。类型：`string`；枚举：无；默认值：无 */
  claim_code: string;
  /** 通知 ID，用于 submit_claims 参数。类型：`string`；枚举：无；默认值：无 */
  notice_id: string;
  /** 声明失效时间（YYYY-MM-DD HH:MM:SS）。类型：`string`；枚举：无；默认值：无 */
  not_after: string;
  /** 接受时间；未接受时为 null。类型：`string | null`；枚举：无；默认值：null */
  accepted_date: string | null;
  /** 商标详情列表。类型：`NameSiloTrademarkInfo[]`；枚举：无；默认值：无 */
  info: NameSiloTrademarkInfo[];
}

/** 商标声明中的商标与联系信息。 */
export interface NameSiloTrademarkInfo {
  /** 商标名称。类型：`string | null`；枚举：无；默认值：null */
  markName: string | null;
  /** 商标持有人信息。类型：`NameSiloTrademarkEntity`；枚举：无；默认值：无 */
  holder: NameSiloTrademarkEntity;
  /** 商标联系人信息。类型：`NameSiloTrademarkEntity`；枚举：无；默认值：无 */
  contact: NameSiloTrademarkEntity;
  /** 司法管辖描述。类型：`string | null`；枚举：无；默认值：null */
  jurDesc: string | null;
  /** 商品/服务分类映射（键为分类号，值为说明）。类型：`Record<string, string>`；枚举：无；默认值：{} */
  classes: Record<string, string>;
  /** 商品与服务说明。类型：`string`；枚举：无；默认值：无 */
  goodsAndServices: string;
  /** 司法管辖区名称。类型：`string`；枚举：无；默认值：无 */
  jurisdiction: string;
}

/** 商标持有人 / 联系人的地址实体。 */
export interface NameSiloTrademarkEntity {
  /** 姓名。类型：`string | null`；枚举：无；默认值：null */
  name: string | null;
  /** 组织名。类型：`string | null`；枚举：无；默认值：null */
  org: string | null;
  /** 街道地址行。类型：`string[]`；枚举：无；默认值：[] */
  street: string[];
  /** 城市。类型：`string | null`；枚举：无；默认值：null */
  city: string | null;
  /** 州 / 省。类型：`string | null`；枚举：无；默认值：null */
  state: string | null;
  /** 邮编。类型：`string | null`；枚举：无；默认值：null */
  zip: string | null;
  /** 国家两位缩写。类型：`string | null`；枚举：无；默认值：null */
  country: string | null;
  /** 电话。类型：`string | null`；枚举：无；默认值：null */
  phone: string | null;
  /** 传真。类型：`string | null`；枚举：无；默认值：null */
  fax: string | null;
  /** 邮箱。类型：`string | null`；枚举：无；默认值：null */
  email: string | null;
}

/** domainPush.body：域名推送结果。 */
export interface NameSiloDomainPushResult {
  /** 接收方登录名。类型：`string`；枚举：无；默认值：无 */
  recipientLogin: string;
  /** 逐域名的推送状态列表。类型：`NameSiloDomainPushStatus[]`；枚举：无；默认值：无 */
  domainsPushStatuses: NameSiloDomainPushStatus[];
}

/** 所有 NameSilo 操作名（共 68 个唯一操作；文档侧边栏部分条目为别名）。 */
export type NameSiloOperationName =
  | 'addAccountFunds' | 'addAutoRenewal' | 'addPrivacy' | 'addRegisteredNameServer' | 'bidAuction' | 'bidAuctions' | 'buyNowAuction' | 'changeNameServers' | 'checkRegisterAvailability' | 'checkTransferAvailability' | 'checkTransferStatus' | 'configureEmailForward' | 'contactAdd' | 'contactDelete' | 'contactDomainAssociate' | 'contactList' | 'contactUpdate' | 'countExpiringDomains' | 'deleteEmailForward' | 'deleteRegisteredNameServer' | 'dnsAddRecord' | 'dnsDeleteRecord' | 'dnsListRecords' | 'dnsSecAddRecord' | 'dnsSecDeleteRecord' | 'dnsSecListRecords' | 'dnsUpdateRecord' | 'domainForward' | 'domainForwardSubDomain' | 'domainForwardSubDomainDelete' | 'domainLock' | 'domainPush' | 'domainUnlock' | 'emailVerification' | 'getAccountBalance' | 'getDomainInfo' | 'getPrices' | 'listAuctions' | 'listDomains' | 'listEmailForwards' | 'listExpiringDomains' | 'listOrders' | 'listRegisteredNameServers' | 'marketplaceActiveSalesOverview' | 'marketplaceAddOrModifySale' | 'marketplaceLandingPageUpdate' | 'modifyRegisteredNameServer' | 'orderDetails' | 'portfolioAdd' | 'portfolioDelete' | 'portfolioDomainAssociate' | 'portfolioList' | 'registerDomain' | 'registerDomainDrop' | 'registrantVerificationStatus' | 'removeAutoRenewal' | 'removePrivacy' | 'renewDomain' | 'retrieveAuthCode' | 'transferDomain' | 'transferUpdateChangeEPPCode' | 'transferUpdateResendAdminEmail' | 'transferUpdateResubmitToRegistry' | 'viewAuction' | 'viewAuctionHistory' | 'viewAuctions' | 'watchAuction' | 'whoisInfo';

/** 操作名到接口路径前缀的映射（/api、/public/api、/apibatch）。 */
export const NameSiloOperationPaths: Record<NameSiloOperationName, NameSiloBasePath> = {
  'addAccountFunds': '/api',
  'addAutoRenewal': '/api',
  'addPrivacy': '/api',
  'addRegisteredNameServer': '/api',
  'bidAuction': '/public/api',
  'bidAuctions': '/public/api',
  'buyNowAuction': '/api',
  'changeNameServers': '/api',
  'checkRegisterAvailability': '/api',
  'checkTransferAvailability': '/api',
  'checkTransferStatus': '/api',
  'configureEmailForward': '/api',
  'contactAdd': '/api',
  'contactDelete': '/api',
  'contactDomainAssociate': '/api',
  'contactList': '/api',
  'contactUpdate': '/api',
  'countExpiringDomains': '/public/api',
  'deleteEmailForward': '/api',
  'deleteRegisteredNameServer': '/api',
  'dnsAddRecord': '/api',
  'dnsDeleteRecord': '/api',
  'dnsListRecords': '/api',
  'dnsSecAddRecord': '/api',
  'dnsSecDeleteRecord': '/api',
  'dnsSecListRecords': '/api',
  'dnsUpdateRecord': '/api',
  'domainForward': '/api',
  'domainForwardSubDomain': '/api',
  'domainForwardSubDomainDelete': '/api',
  'domainLock': '/api',
  'domainPush': '/public/api',
  'domainUnlock': '/api',
  'emailVerification': '/api',
  'getAccountBalance': '/api',
  'getDomainInfo': '/api',
  'getPrices': '/api',
  'listAuctions': '/public/api',
  'listDomains': '/api',
  'listEmailForwards': '/api',
  'listExpiringDomains': '/public/api',
  'listOrders': '/api',
  'listRegisteredNameServers': '/api',
  'marketplaceActiveSalesOverview': '/api',
  'marketplaceAddOrModifySale': '/api',
  'marketplaceLandingPageUpdate': '/api',
  'modifyRegisteredNameServer': '/api',
  'orderDetails': '/api',
  'portfolioAdd': '/api',
  'portfolioDelete': '/api',
  'portfolioDomainAssociate': '/api',
  'portfolioList': '/api',
  'registerDomain': '/api',
  'registerDomainDrop': '/apibatch',
  'registrantVerificationStatus': '/api',
  'removeAutoRenewal': '/api',
  'removePrivacy': '/api',
  'renewDomain': '/api',
  'retrieveAuthCode': '/api',
  'transferDomain': '/api',
  'transferUpdateChangeEPPCode': '/api',
  'transferUpdateResendAdminEmail': '/api',
  'transferUpdateResubmitToRegistry': '/api',
  'viewAuction': '/public/api',
  'viewAuctionHistory': '/public/api',
  'viewAuctions': '/public/api',
  'watchAuction': '/public/api',
  'whoisInfo': '/api',
};
/**
 * 入参：`addAccountFunds`（Add NameSilo Account Funds）—— 增加 NameSilo 账户余额。
 * 接口路径：GET /api/addAccountFunds（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#account/add-account-funds
 */
export interface AddAccountFundsParams {
  /**
   * [必填] 要充入账户余额的美元金额。
   * 查询参数：`amount`；类型：`string | number`；枚举：无；默认值：无
   */
  amount: string | number;
  /**
   * [必填] 用于本次交易的已验证信用卡档案 ID（文档未显式标注必填，示例必传）。
   * 查询参数：`payment_id`；类型：`string | number`；枚举：无；默认值：无
   */
  payment_id: string | number;
}

/**
 * 出参（reply 节点）：`addAccountFunds` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<AddAccountFundsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：AddAccountFundsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#account/add-account-funds
 */
export interface AddAccountFundsReply extends NameSiloReplyBase {
  /**
   * 充值完成后的账户余额（美元）。
   * 类型：`number`；枚举：无；默认值：无
   */
  new_balance: number;
}

/**
 * `GET /api/addAccountFunds` 的完整返回值类型：`NameSiloResponse<AddAccountFundsReply>`。
 * 入参：AddAccountFundsParams；出参：AddAccountFundsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#account/add-account-funds
 */
export type AddAccountFundsResponse = NameSiloResponse<AddAccountFundsReply>;

/**
 * 入参：`countExpiringDomains`（Count Expiring Domains）—— 返回即将到期域名的数量。
 * 接口路径：GET /public/api/countExpiringDomains（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#account/count-expiring-domains
 */
export interface CountExpiringDomainsParams {
  /**
   * [必填] 统计未来多少天内到期的域名（天数）。
   * 查询参数：`daysCount`；类型：`number`；枚举：无；默认值：无
   */
  daysCount: number;
}

/**
 * 出参（reply 节点）：`countExpiringDomains` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<CountExpiringDomainsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：CountExpiringDomainsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#account/count-expiring-domains
 */
export interface CountExpiringDomainsReply extends NameSiloReplyBase {
  /**
   * 符合条件的即将到期域名总数。
   * 类型：`number`；枚举：无；默认值：无
   */
  body: number;
}

/**
 * `GET /public/api/countExpiringDomains` 的完整返回值类型：`NameSiloResponse<CountExpiringDomainsReply>`。
 * 入参：CountExpiringDomainsParams；出参：CountExpiringDomainsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#account/count-expiring-domains
 */
export type CountExpiringDomainsResponse = NameSiloResponse<CountExpiringDomainsReply>;

/**
 * 入参：`getAccountBalance`（Get NameSilo Account Balance）—— 查看当前账户余额。
 * 接口路径：GET /api/getAccountBalance（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#account/get-account-balance
 */
export interface GetAccountBalanceParams {
  /** 该操作无业务入参；仅需公共参数 `version`、`type`、`key`。 */
}

/**
 * 出参（reply 节点）：`getAccountBalance` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<GetAccountBalanceReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：GetAccountBalanceReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#account/get-account-balance
 */
export interface GetAccountBalanceReply extends NameSiloReplyBase {
  /**
   * 当前账户余额（美元）。
   * 类型：`string | number`（JSON 响应实测返回字符串，如 `"0.00"`；XML 或文档示例可能表现为数值）；枚举：无；默认值：无
   */
  balance: string | number;
}

/**
 * `GET /api/getAccountBalance` 的完整返回值类型：`NameSiloResponse<GetAccountBalanceReply>`。
 * 入参：GetAccountBalanceParams；出参：GetAccountBalanceReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#account/get-account-balance
 */
export type GetAccountBalanceResponse = NameSiloResponse<GetAccountBalanceReply>;

/**
 * 入参：`getPrices`（Get Prices）—— 返回价格表，可按账号专属折扣价或零售价展示。
 * 接口路径：GET /api/getPrices（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#account/get-prices
 * 注意：reply 下以 TLD 名作为动态键直接返回 registration / transfer / renew 价格；官方 JSON 示例中 "detail":"success" 后遗漏逗号，以 XML 示例为准。
 */
export interface GetPricesParams {
  /**
   * [可选] 传入 1 时返回零售价，忽略 Discount Program 的账号折扣。
   * 查询参数：`retail_prices`；类型：`NameSiloFlag`；枚举：'0' | '1'（字符串）或 0 | 1（数字）；默认值：'0'（不传时按账号价格）
   */
  retail_prices?: NameSiloFlag;
  /**
   * [可选] 按一次注册的域名数量返回对应价格。
   * 查询参数：`registration_domains`；类型：`number`；枚举：无；默认值：无（单域名价格）
   */
  registration_domains?: number;
}

/**
 * 出参（reply 节点）：`getPrices` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<GetPricesReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：GetPricesReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#account/get-prices
 */
export interface GetPricesReply extends NameSiloReplyBase {
  /** [动态键] TLD 名称（如 `com`、`net`、`org` 等）映射至该 TLD 的注册/转移/续费价格。类型：`NameSiloTldPrices`；枚举：所有受支持 TLD；默认值：无 */
  /** `.com` 价格组（文档示例：registration=10.00、transfer=10.40、renew=11.95）。类型：`NameSiloTldPrices`；枚举：无；默认值：无 */
  /** `.net` 价格组（文档示例：registration=11.85、transfer=11.35、renew=11.85）。类型：`NameSiloTldPrices`；枚举：无；默认值：无 */
  /** 索引签名：允许按任意 TLD 名访问价格；类型：`NameSiloTldPrices | NameSiloCode | string | undefined`；默认值：无 */
  [tld: string]: NameSiloTldPrices | NameSiloCode | string | undefined;
  com?: NameSiloTldPrices;
  net?: NameSiloTldPrices;
}

/**
 * `GET /api/getPrices` 的完整返回值类型：`NameSiloResponse<GetPricesReply>`。
 * 入参：GetPricesParams；出参：GetPricesReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#account/get-prices
 */
export type GetPricesResponse = NameSiloResponse<GetPricesReply>;

/**
 * 入参：`listExpiringDomains`（List Expiring Domains）—— 返回即将到期的域名列表。
 * 接口路径：GET /public/api/listExpiringDomains（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#account/list-expiring-domains
 */
export interface ListExpiringDomainsParams {
  /**
   * [必填] 查询未来多少天内到期的域名（天数）。
   * 查询参数：`daysCount`；类型：`number`；枚举：无；默认值：无
   */
  daysCount: number;
  /**
   * [可选] 分页页码（从 1 开始）。
   * 查询参数：`page`；类型：`number`；枚举：无；默认值：1
   */
  page?: number;
  /**
   * [可选] 每页返回条数。
   * 查询参数：`pageSize`；类型：`number`；枚举：无；默认值：无
   */
  pageSize?: number;
}

/**
 * 出参（reply 节点）：`listExpiringDomains` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ListExpiringDomainsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ListExpiringDomainsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#account/list-expiring-domains
 */
export interface ListExpiringDomainsReply extends NameSiloReplyBase {
  /**
   * 即将到期的域名条目列表。
   * 类型：`NameSiloExpiringDomainItem[]`；枚举：无；默认值：无
   */
  body: NameSiloExpiringDomainItem[];
}

/**
 * `GET /public/api/listExpiringDomains` 的完整返回值类型：`NameSiloResponse<ListExpiringDomainsReply>`。
 * 入参：ListExpiringDomainsParams；出参：ListExpiringDomainsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#account/list-expiring-domains
 */
export type ListExpiringDomainsResponse = NameSiloResponse<ListExpiringDomainsReply>;

/**
 * 入参：`listOrders`（List Orders）—— 返回完整的账户订单历史。
 * 接口路径：GET /api/listOrders（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#account/list-orders
 */
export interface ListOrdersParams {
  /**
   * [可选] 起始日期，格式 YYYY-MM-DD 或 YYYY-MM-DD HH:MM:SS。
   * 查询参数：`date_from`；类型：`string`；枚举：无；默认值：无
   */
  date_from?: string;
  /**
   * [可选] 结束日期，格式 YYYY-MM-DD 或 YYYY-MM-DD HH:MM:SS。
   * 查询参数：`date_to`；类型：`string`；枚举：无；默认值：无
   */
  date_to?: string;
}

/**
 * 出参（reply 节点）：`listOrders` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ListOrdersReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ListOrdersReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#account/list-orders
 */
export interface ListOrdersReply extends NameSiloReplyBase {
  /**
   * 订单概要列表。
   * 类型：`NameSiloOrderItem[]`；枚举：无；默认值：无
   * XML 中多笔订单以重复 `<order>` 节点表示，JSON 中以数组表示。
   */
  order: NameSiloOrderItem[];
}

/**
 * `GET /api/listOrders` 的完整返回值类型：`NameSiloResponse<ListOrdersReply>`。
 * 入参：ListOrdersParams；出参：ListOrdersReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#account/list-orders
 */
export type ListOrdersResponse = NameSiloResponse<ListOrdersReply>;

/**
 * 入参：`orderDetails`（Order Details）—— 查看指定订单号的详细信息。
 * 接口路径：GET /api/orderDetails（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#account/order-details
 */
export interface OrderDetailsParams {
  /**
   * [必填] 要查询的订单号。
   * 查询参数：`order_number`；类型：`string | number`；枚举：无；默认值：无
   */
  order_number: string | number;
}

/**
 * 出参（reply 节点）：`orderDetails` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<OrderDetailsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：OrderDetailsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#account/order-details
 */
export interface OrderDetailsReply extends NameSiloReplyBase {
  /**
   * 订单号。
   * 类型：`string`；枚举：无；默认值：无
   */
  order_number: string;
  /**
   * 下单时间（YYYY-MM-DD HH:MM:SS）。
   * 类型：`string`；枚举：无；默认值：无
   */
  order_date: string;
  /**
   * 支付方式（如 Bitcoin、PayPal）。
   * 类型：`string`；枚举：无；默认值：无
   */
  method: string;
  /**
   * 订单总金额（美元，字符串形式）。
   * 类型：`string`；枚举：无；默认值：无
   */
  total: string;
  /**
   * 订单明细行列表。
   * 类型：`NameSiloOrderDetailItem[]`；枚举：无；默认值：无
   */
  order_details: NameSiloOrderDetailItem[];
}

/**
 * `GET /api/orderDetails` 的完整返回值类型：`NameSiloResponse<OrderDetailsReply>`。
 * 入参：OrderDetailsParams；出参：OrderDetailsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#account/order-details
 */
export type OrderDetailsResponse = NameSiloResponse<OrderDetailsReply>;

/**
 * 入参：`bidAuction`（Auction Bid）—— 对指定拍卖出价。
 * 接口路径：GET /public/api/bidAuction（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#auctions/bid-auction
 */
export interface BidAuctionParams {
  /**
   * [必填] 拍卖 ID。
   * 查询参数：`auctionId`；类型：`number`；枚举：无；默认值：无
   */
  auctionId: number;
  /**
   * [必填] 出价金额（美元）。
   * 查询参数：`bid`；类型：`number`；枚举：无；默认值：无
   */
  bid: number;
  /**
   * [可选] 代理出价上限金额（美元）。
   * 查询参数：`proxyBid`；类型：`number`；枚举：无；默认值：无（不启用代理出价）
   */
  proxyBid?: number;
}

/**
 * 出参（reply 节点）：`bidAuction` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<BidAuctionReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：BidAuctionReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#auctions/bid-auction
 */
export interface BidAuctionReply extends NameSiloReplyBase {
  /**
   * 本次出价结果。
   * 类型：`NameSiloAuctionBidResult`；枚举：无；默认值：无
   */
  body: NameSiloAuctionBidResult;
}

/**
 * `GET /public/api/bidAuction` 的完整返回值类型：`NameSiloResponse<BidAuctionReply>`。
 * 入参：BidAuctionParams；出参：BidAuctionReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#auctions/bid-auction
 */
export type BidAuctionResponse = NameSiloResponse<BidAuctionReply>;

/**
 * 入参：`bidAuctions`（Auction Bulk Bid）—— 通过 POST CSV 数据批量提交拍卖出价。
 * 接口路径：GET /public/api/bidAuctions（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#auctions/bulk-bid-auction
 * 注意：官方文档说明该操作为「Batch auction bids from post CSV data」，与其余 GET 操作的调用方式不同；客户端此方法仅声明契约，需按 CSV 上传调用。
 */
export interface BidAuctionsParams {
  /** 该操作无业务入参；仅需公共参数 `version`、`type`、`key`。 */
}

/**
 * 出参（reply 节点）：`bidAuctions` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<BidAuctionsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：BidAuctionsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#auctions/bulk-bid-auction
 */
export interface BidAuctionsReply extends NameSiloReplyBase {
  /**
   * 各拍卖的出价结果列表，含 errors。
   * 类型：`NameSiloAuctionBidResult[]`；枚举：无；默认值：无
   */
  auctions: NameSiloAuctionBidResult[];
}

/**
 * `GET /public/api/bidAuctions` 的完整返回值类型：`NameSiloResponse<BidAuctionsReply>`。
 * 入参：BidAuctionsParams；出参：BidAuctionsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#auctions/bulk-bid-auction
 */
export type BidAuctionsResponse = NameSiloResponse<BidAuctionsReply>;

/**
 * 入参：`buyNowAuction`（Auction Buy Now）—— 以「立即购买」价格直接购买拍卖域名。
 * 接口路径：GET /api/buyNowAuction（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#auctions/buy-now-auction
 */
export interface BuyNowAuctionParams {
  /**
   * [必填] 拍卖 ID。
   * 查询参数：`auctionId`；类型：`number`；枚举：无；默认值：无
   */
  auctionId: number;
}

/**
 * 出参（reply 节点）：`buyNowAuction` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<BuyNowAuctionReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：BuyNowAuctionReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#auctions/buy-now-auction
 */
export interface BuyNowAuctionReply extends NameSiloReplyBase {
  /**
   * 立即购买结果；proxyBid 固定为 0。
   * 类型：`NameSiloAuctionBidResult`；枚举：无；默认值：无
   */
  body: NameSiloAuctionBidResult;
}

/**
 * `GET /api/buyNowAuction` 的完整返回值类型：`NameSiloResponse<BuyNowAuctionReply>`。
 * 入参：BuyNowAuctionParams；出参：BuyNowAuctionReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#auctions/buy-now-auction
 */
export type BuyNowAuctionResponse = NameSiloResponse<BuyNowAuctionReply>;

/**
 * 入参：`listAuctions`（List Auctions）—— 返回拍卖列表。
 * 接口路径：GET /public/api/listAuctions（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#auctions/list-auctions
 */
export interface ListAuctionsParams {
  /**
   * [可选] 按域名 ID 过滤。
   * 查询参数：`domainId`；类型：`number`；枚举：无；默认值：无
   */
  domainId?: number;
  /**
   * [可选] 按域名名称过滤。
   * 查询参数：`domainName`；类型：`string`；枚举：无；默认值：无
   */
  domainName?: string;
  /**
   * [可选] 按拍卖类型 ID 过滤。
   * 查询参数：`typeId`；类型：`NameSiloAuctionTypeId | number`；枚举：1（Customer auction）；3（Expired domain auction）；默认值：无
   */
  typeId?: NameSiloAuctionTypeId | number;
  /**
   * [可选] 按拍卖状态 ID 过滤。
   * 查询参数：`statusId`；类型：`NameSiloAuctionStatusId | number`；枚举：2（过期域名进行中）；3（拍卖结束·中标）；9（客户出售进行中）；11（出售等待中）；16（拍卖结束·分期付款生效）；默认值：无
   */
  statusId?: NameSiloAuctionStatusId | number;
  /**
   * [可选] 只返回支持立即购买（Buy Now）的拍卖，传 1 生效。
   * 查询参数：`buyNow`；类型：`NameSiloFlag`；枚举：'1'；默认值：不过滤
   */
  buyNow?: NameSiloFlag;
  /**
   * [可选] 最低当前出价过滤条件。
   * 查询参数：`minCurrentBid`；类型：`number`；枚举：无；默认值：无
   */
  minCurrentBid?: number;
  /**
   * [可选] 最高当前出价过滤条件。
   * 查询参数：`maxCurrentBid`；类型：`number`；枚举：无；默认值：无
   */
  maxCurrentBid?: number;
  /**
   * [可选] 排序字段名。
   * 查询参数：`orderBy`；类型：`string`；枚举：无；默认值：无
   */
  orderBy?: string;
  /**
   * [可选] 排序方向。
   * 查询参数：`orderType`；类型：`NameSiloAuctionOrderType`；枚举：'ASC' | 'DESC'；默认值：无
   */
  orderType?: NameSiloAuctionOrderType;
  /**
   * [可选] 分页页码（从 1 开始）。
   * 查询参数：`page`；类型：`number`；枚举：无；默认值：1
   */
  page?: number;
  /**
   * [可选] 每页返回条数。
   * 查询参数：`pageSize`；类型：`number`；枚举：无；默认值：无
   */
  pageSize?: number;
  /**
   * [可选] 传 1 时仅显示已加入关注列表的拍卖。
   * 查询参数：`watchlist`；类型：`NameSiloFlag`；枚举：'0' | '1'；默认值：0（不过滤）
   */
  watchlist?: NameSiloFlag;
}

/**
 * 出参（reply 节点）：`listAuctions` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ListAuctionsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ListAuctionsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#auctions/list-auctions
 */
export interface ListAuctionsReply extends NameSiloReplyBase {
  /**
   * 拍卖概要列表。
   * 类型：`NameSiloAuctionSummary[]`；枚举：无；默认值：无
   */
  body: NameSiloAuctionSummary[];
}

/**
 * `GET /public/api/listAuctions` 的完整返回值类型：`NameSiloResponse<ListAuctionsReply>`。
 * 入参：ListAuctionsParams；出参：ListAuctionsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#auctions/list-auctions
 */
export type ListAuctionsResponse = NameSiloResponse<ListAuctionsReply>;

/**
 * 入参：`viewAuction`（View Auction）—— 查看单个拍卖详情（含当前出价人信息）。
 * 接口路径：GET /public/api/viewAuction（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#auctions/view-auction
 * 注意：官方 JSON 示例中 request.operation 误写为 countExpiringDomains，以 URL 中的 viewAuction 为准。
 */
export interface ViewAuctionParams {
  /**
   * [必填] 拍卖 ID。
   * 查询参数：`auctionId`；类型：`number`；枚举：无；默认值：无
   */
  auctionId: number;
}

/**
 * 出参（reply 节点）：`viewAuction` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ViewAuctionReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ViewAuctionReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#auctions/view-auction
 */
export interface ViewAuctionReply extends NameSiloReplyBase {
  /**
   * 拍卖详情对象。
   * 类型：`NameSiloAuctionDetail`；枚举：无；默认值：无
   */
  body: NameSiloAuctionDetail;
}

/**
 * `GET /public/api/viewAuction` 的完整返回值类型：`NameSiloResponse<ViewAuctionReply>`。
 * 入参：ViewAuctionParams；出参：ViewAuctionReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#auctions/view-auction
 */
export type ViewAuctionResponse = NameSiloResponse<ViewAuctionReply>;

/**
 * 入参：`viewAuctions`（View Auctions by IDs）—— 按拍卖 ID 批量查看拍卖详情。
 * 接口路径：GET /public/api/viewAuctions（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#auctions/view-auctions
 */
export interface ViewAuctionsParams {
  /**
   * [必填] 拍卖 ID 数组；查询串中重复 `auctionIds[]=1002&auctionIds[]=1003`。
   * 查询参数：`auctionIds[]`；类型：`number[]`；枚举：无；默认值：无
   */
  auctionIds: number[];
}

/**
 * 出参（reply 节点）：`viewAuctions` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ViewAuctionsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ViewAuctionsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#auctions/view-auctions
 */
export interface ViewAuctionsReply extends NameSiloReplyBase {
  /**
   * 拍卖详情列表。
   * 类型：`NameSiloAuctionDetail[]`；枚举：无；默认值：无
   */
  body: NameSiloAuctionDetail[];
}

/**
 * `GET /public/api/viewAuctions` 的完整返回值类型：`NameSiloResponse<ViewAuctionsReply>`。
 * 入参：ViewAuctionsParams；出参：ViewAuctionsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#auctions/view-auctions
 */
export type ViewAuctionsResponse = NameSiloResponse<ViewAuctionsReply>;

/**
 * 入参：`viewAuctionHistory`（View Auction History）—— 查看指定拍卖的出价历史。
 * 接口路径：GET /public/api/viewAuctionHistory（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#auctions/view-auction-history
 * 注意：官方 JSON 示例中 request.operation 误写为 countExpiringDomains，以 URL 中的 viewAuctionHistory 为准。
 */
export interface ViewAuctionHistoryParams {
  /**
   * [必填] 拍卖 ID。
   * 查询参数：`auctionId`；类型：`number`；枚举：无；默认值：无
   */
  auctionId: number;
}

/**
 * 出参（reply 节点）：`viewAuctionHistory` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ViewAuctionHistoryReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ViewAuctionHistoryReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#auctions/view-auction-history
 */
export interface ViewAuctionHistoryReply extends NameSiloReplyBase {
  /**
   * 按时间倒序的出价历史列表。
   * 类型：`NameSiloAuctionHistoryItem[]`；枚举：无；默认值：无
   */
  body: NameSiloAuctionHistoryItem[];
}

/**
 * `GET /public/api/viewAuctionHistory` 的完整返回值类型：`NameSiloResponse<ViewAuctionHistoryReply>`。
 * 入参：ViewAuctionHistoryParams；出参：ViewAuctionHistoryReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#auctions/view-auction-history
 */
export type ViewAuctionHistoryResponse = NameSiloResponse<ViewAuctionHistoryReply>;

/**
 * 入参：`watchAuction`（Watch Auctions）—— 将拍卖加入或移出关注列表。
 * 接口路径：GET /public/api/watchAuction（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#auctions/watch-auction
 * 注意：官方 JSON 示例中 request.operation 误写为 countExpiringDomains，以 URL 中的 watchAuction 为准。
 */
export interface WatchAuctionParams {
  /**
   * [必填] 拍卖 ID。
   * 查询参数：`auctionId`；类型：`number`；枚举：无；默认值：无
   */
  auctionId: number;
  /**
   * [必填] 1 表示加入关注列表，0 表示移出。
   * 查询参数：`watch`；类型：`NameSiloFlag`；枚举：'0' | '1'；默认值：无
   */
  watch: NameSiloFlag;
}

/**
 * 出参（reply 节点）：`watchAuction` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<WatchAuctionReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：WatchAuctionReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#auctions/watch-auction
 */
export interface WatchAuctionReply extends NameSiloReplyBase {
  /**
   * 操作后的拍卖详情（含 bidder.userInWatchlist）。
   * 类型：`NameSiloAuctionDetail`；枚举：无；默认值：无
   */
  body: NameSiloAuctionDetail;
}

/**
 * `GET /public/api/watchAuction` 的完整返回值类型：`NameSiloResponse<WatchAuctionReply>`。
 * 入参：WatchAuctionParams；出参：WatchAuctionReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#auctions/watch-auction
 */
export type WatchAuctionResponse = NameSiloResponse<WatchAuctionReply>;

/**
 * 入参：`contactAdd`（Add a contact profile）—— 在账户中新建联系人档案。
 * 接口路径：GET /api/contactAdd（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#contact/contact-add
 */
export interface ContactAddParams {
  /**
   * [必填] 名（First Name），最大 32 字符。
   * 查询参数：`fn`；类型：`string`；枚举：无；默认值：无
   * US/CA 以外亦须填写；值须 URL 编码。
   */
  fn: string;
  /**
   * [必填] 姓（Last Name），最大 32 字符。
   * 查询参数：`ln`；类型：`string`；枚举：无；默认值：无
   */
  ln: string;
  /**
   * [必填] 邮寄地址第一行（Mailing Address），最大 128 字符。
   * 查询参数：`ad`；类型：`string`；枚举：无；默认值：无
   */
  ad: string;
  /**
   * [必填] 邮寄城市（Mailing City），最大 64 字符。
   * 查询参数：`cy`；类型：`string`；枚举：无；默认值：无
   */
  cy: string;
  /**
   * [必填] 邮寄州 / 省 / 地区（Mailing State/Province/Territory），最大 64 字符。
   * 查询参数：`st`；类型：`string`；枚举：无；默认值：无
   * 当 ct 为 US 或 CA 时，必须使用官网 /popups/states.php 中的正确缩写。
   */
  st: string;
  /**
   * [必填] 邮寄邮编（Mailing Zip/Postal Code），最大 16 字符。
   * 查询参数：`zp`；类型：`string`；枚举：无；默认值：无
   */
  zp: string;
  /**
   * [必填] 邮寄国家（Mailing Country），最大 4 字符，使用两位国家缩写。
   * 查询参数：`ct`；类型：`string`；枚举：无；默认值：无
   * 须使用官网 /popups/countries.php 中的正确缩写。
   */
  ct: string;
  /**
   * [必填] 联系邮箱地址（Email Address），最大 128 字符。
   * 查询参数：`em`；类型：`string`；枚举：无；默认值：无
   */
  em: string;
  /**
   * [必填] 联系电话（Phone Number），最大 32 字符。
   * 查询参数：`ph`；类型：`string`；枚举：无；默认值：无
   * 推荐格式 +CC.NSN（含国家码与点号，如 +1.4805555555）；US/CA 号码 +1. 后为 10 位数字；在查询串中需将 + 编码为 %2B。
   */
  ph: string;
  /**
   * [可选] 联系人昵称（Nickname），最大 24 字符。
   * 查询参数：`nn`；类型：`string`；枚举：无；默认值：未传时 contactAdd 自动分配；contactUpdate 保留原昵称
   */
  nn?: string;
  /**
   * [可选] 公司名称（Company），最大 64 字符。
   * 查询参数：`cp`；类型：`string`；枚举：无；默认值：无
   */
  cp?: string;
  /**
   * [可选] 邮寄地址第二行（Mailing Address 2），最大 128 字符。
   * 查询参数：`ad2`；类型：`string`；枚举：无；默认值：无
   */
  ad2?: string;
  /**
   * [可选] 传真号码（Fax），最大 32 字符，可留空。
   * 查询参数：`fx`；类型：`string`；枚举：无；默认值：无
   * 推荐格式 +CC.NSN；+ 需编码为 %2B。
   */
  fx?: string;
  /**
   * [可选] .US Nexus Category（3 字符缩写）。
   * 查询参数：`usnc`；类型：`string`；枚举：无；默认值：无
   * 注册/转入 .us 域名时必填，须使用 /popups/us_abbreviations.php 中的正确缩写。
   */
  usnc?: string;
  /**
   * [可选] .US Application Purpose（2 字符缩写）。
   * 查询参数：`usap`；类型：`string`；枚举：无；默认值：无
   * 注册/转入 .us 域名时必填，须使用 /popups/us_abbreviations.php 中的正确缩写。
   */
  usap?: string;
  /**
   * [可选] .CA CIRA Legal Form 缩写（仅 contactAdd / contactUpdate）。
   * 查询参数：`calf`；类型：`string`；枚举：无；默认值：无
   */
  calf?: string;
  /**
   * [可选] .CA CIRA Language 缩写（仅 contactAdd / contactUpdate）。
   * 查询参数：`caln`；类型：`string`；枚举：无；默认值：无
   */
  caln?: string;
  /**
   * [可选] .CA CIRA Agreement Version 缩写（仅 contactAdd / contactUpdate）。
   * 查询参数：`caag`；类型：`string`；枚举：无；默认值：无
   */
  caag?: string;
  /**
   * [可选] .CA CIRA WHOIS Display 缩写（仅 contactAdd / contactUpdate）。
   * 查询参数：`cawd`；类型：`string`；枚举：无；默认值：无
   */
  cawd?: string;
  /**
   * [可选] .EU 公民身份国家两位缩写（EU Country of citizenship）。
   * 查询参数：`eucs`；类型：`string`；枚举：无；默认值：无
   * 注册/转入 .eu 域名且未传 contact_id 时必填。
   */
  eucs?: string;
}

/**
 * 出参（reply 节点）：`contactAdd` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ContactAddReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ContactAddReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#contact/contact-add
 */
export interface ContactAddReply extends NameSiloReplyBase {
  /**
   * 新建联系人档案的内部 ID。
   * 类型：`string | number`；枚举：无；默认值：无
   */
  contact_id: string | number;
}

/**
 * `GET /api/contactAdd` 的完整返回值类型：`NameSiloResponse<ContactAddReply>`。
 * 入参：ContactAddParams；出参：ContactAddReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#contact/contact-add
 */
export type ContactAddResponse = NameSiloResponse<ContactAddReply>;

/**
 * 入参：`contactDelete`（Delete a contact profile）—— 删除账户中的联系人档案（仅限非默认档案且未关联有效域名或订单档案）。
 * 接口路径：GET /api/contactDelete（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#contact/contact-delete
 */
export interface ContactDeleteParams {
  /**
   * [必填] 要删除的联系人档案内部 ID。
   * 查询参数：`contact_id`；类型：`string | number`；枚举：无；默认值：无
   */
  contact_id: string | number;
}

/**
 * 出参（reply 节点）：`contactDelete` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ContactDeleteReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ContactDeleteReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#contact/contact-delete
 */
export interface ContactDeleteReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/contactDelete` 的完整返回值类型：`NameSiloResponse<ContactDeleteReply>`。
 * 入参：ContactDeleteParams；出参：ContactDeleteReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#contact/contact-delete
 */
export type ContactDeleteResponse = NameSiloResponse<ContactDeleteReply>;

/**
 * 入参：`contactDomainAssociate`（Associate a contact profile with a domain）—— 将联系人档案分配给域名的 WHOIS 角色。
 * 接口路径：GET /api/contactDomainAssociate（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#contact/contact-domain-associate
 * 注意：registrant / administrative / billing / technical 至少传一个；须传入内部联系人档案 ID（通过 contactList 获取）。
 */
export interface ContactDomainAssociateParams {
  /**
   * [必填] 要更新的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [可选] 用于域名 registrant 角色的联系人档案 ID；四个角色中至少提供一个。
   * 查询参数：`registrant`；类型：`string | number`；枚举：无；默认值：无
   */
  registrant?: string | number;
  /**
   * [可选] 用于域名 administrative 角色的联系人档案 ID；四个角色中至少提供一个。
   * 查询参数：`administrative`；类型：`string | number`；枚举：无；默认值：无
   */
  administrative?: string | number;
  /**
   * [可选] 用于域名 billing 角色的联系人档案 ID；四个角色中至少提供一个。
   * 查询参数：`billing`；类型：`string | number`；枚举：无；默认值：无
   */
  billing?: string | number;
  /**
   * [可选] 用于域名 technical 角色的联系人档案 ID；四个角色中至少提供一个。
   * 查询参数：`technical`；类型：`string | number`；枚举：无；默认值：无
   */
  technical?: string | number;
}

/**
 * 出参（reply 节点）：`contactDomainAssociate` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ContactDomainAssociateReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ContactDomainAssociateReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#contact/contact-domain-associate
 */
export interface ContactDomainAssociateReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/contactDomainAssociate` 的完整返回值类型：`NameSiloResponse<ContactDomainAssociateReply>`。
 * 入参：ContactDomainAssociateParams；出参：ContactDomainAssociateReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#contact/contact-domain-associate
 */
export type ContactDomainAssociateResponse = NameSiloResponse<ContactDomainAssociateReply>;

/**
 * 入参：`contactList`（View contact profiles）—— 获取账户中的联系人档案列表（单次最多返回 1000 条，可用 offset 翻页）。
 * 接口路径：GET /api/contactList（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#contact/contact-list
 */
export interface ContactListParams {
  /**
   * [可选] 指定要查询的联系人档案 ID；不传则返回账户全部联系人。
   * 查询参数：`contact_id`；类型：`string | number`；枚举：无；默认值：无
   */
  contact_id?: string | number;
  /**
   * [可选] 数据集偏移位置，用于翻页。
   * 查询参数：`offset`；类型：`number`；枚举：无；默认值：0
   */
  offset?: number;
}

/**
 * 出参（reply 节点）：`contactList` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ContactListReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ContactListReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#contact/contact-list
 */
export interface ContactListReply extends NameSiloReplyBase {
  /**
   * 联系人档案列表。
   * 类型：`NameSiloContactProfile[]`；枚举：无；默认值：无
   */
  contact: NameSiloContactProfile[];
}

/**
 * `GET /api/contactList` 的完整返回值类型：`NameSiloResponse<ContactListReply>`。
 * 入参：ContactListParams；出参：ContactListReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#contact/contact-list
 */
export type ContactListResponse = NameSiloResponse<ContactListReply>;

/**
 * 入参：`contactUpdate`（Update a contact profile）—— 更新联系人档案；修改会同步到关联该档案的所有域名的注册局记录。
 * 接口路径：GET /api/contactUpdate（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#contact/contact-update
 */
export interface ContactUpdateParams {
  /**
   * [必填] 要更新的 NameSilo 内部联系人档案 ID（通过 contactList / getAccountContacts 获取）。
   * 查询参数：`contact_id`；类型：`string | number`；枚举：无；默认值：无
   */
  contact_id: string | number;
  /**
   * [必填] 名（First Name），最大 32 字符。
   * 查询参数：`fn`；类型：`string`；枚举：无；默认值：无
   * US/CA 以外亦须填写；值须 URL 编码。
   */
  fn: string;
  /**
   * [必填] 姓（Last Name），最大 32 字符。
   * 查询参数：`ln`；类型：`string`；枚举：无；默认值：无
   */
  ln: string;
  /**
   * [必填] 邮寄地址第一行（Mailing Address），最大 128 字符。
   * 查询参数：`ad`；类型：`string`；枚举：无；默认值：无
   */
  ad: string;
  /**
   * [必填] 邮寄城市（Mailing City），最大 64 字符。
   * 查询参数：`cy`；类型：`string`；枚举：无；默认值：无
   */
  cy: string;
  /**
   * [必填] 邮寄州 / 省 / 地区（Mailing State/Province/Territory），最大 64 字符。
   * 查询参数：`st`；类型：`string`；枚举：无；默认值：无
   * 当 ct 为 US 或 CA 时，必须使用官网 /popups/states.php 中的正确缩写。
   */
  st: string;
  /**
   * [必填] 邮寄邮编（Mailing Zip/Postal Code），最大 16 字符。
   * 查询参数：`zp`；类型：`string`；枚举：无；默认值：无
   */
  zp: string;
  /**
   * [必填] 邮寄国家（Mailing Country），最大 4 字符，使用两位国家缩写。
   * 查询参数：`ct`；类型：`string`；枚举：无；默认值：无
   * 须使用官网 /popups/countries.php 中的正确缩写。
   */
  ct: string;
  /**
   * [必填] 联系邮箱地址（Email Address），最大 128 字符。
   * 查询参数：`em`；类型：`string`；枚举：无；默认值：无
   */
  em: string;
  /**
   * [必填] 联系电话（Phone Number），最大 32 字符。
   * 查询参数：`ph`；类型：`string`；枚举：无；默认值：无
   * 推荐格式 +CC.NSN（含国家码与点号，如 +1.4805555555）；US/CA 号码 +1. 后为 10 位数字；在查询串中需将 + 编码为 %2B。
   */
  ph: string;
  /**
   * [可选] 联系人昵称（Nickname），最大 24 字符。
   * 查询参数：`nn`；类型：`string`；枚举：无；默认值：未传时 contactAdd 自动分配；contactUpdate 保留原昵称
   */
  nn?: string;
  /**
   * [可选] 公司名称（Company），最大 64 字符。
   * 查询参数：`cp`；类型：`string`；枚举：无；默认值：无
   */
  cp?: string;
  /**
   * [可选] 邮寄地址第二行（Mailing Address 2），最大 128 字符。
   * 查询参数：`ad2`；类型：`string`；枚举：无；默认值：无
   */
  ad2?: string;
  /**
   * [可选] 传真号码（Fax），最大 32 字符，可留空。
   * 查询参数：`fx`；类型：`string`；枚举：无；默认值：无
   * 推荐格式 +CC.NSN；+ 需编码为 %2B。
   */
  fx?: string;
  /**
   * [可选] .US Nexus Category（3 字符缩写）。
   * 查询参数：`usnc`；类型：`string`；枚举：无；默认值：无
   * 注册/转入 .us 域名时必填，须使用 /popups/us_abbreviations.php 中的正确缩写。
   */
  usnc?: string;
  /**
   * [可选] .US Application Purpose（2 字符缩写）。
   * 查询参数：`usap`；类型：`string`；枚举：无；默认值：无
   * 注册/转入 .us 域名时必填，须使用 /popups/us_abbreviations.php 中的正确缩写。
   */
  usap?: string;
  /**
   * [可选] .CA CIRA Legal Form 缩写（仅 contactAdd / contactUpdate）。
   * 查询参数：`calf`；类型：`string`；枚举：无；默认值：无
   */
  calf?: string;
  /**
   * [可选] .CA CIRA Language 缩写（仅 contactAdd / contactUpdate）。
   * 查询参数：`caln`；类型：`string`；枚举：无；默认值：无
   */
  caln?: string;
  /**
   * [可选] .CA CIRA Agreement Version 缩写（仅 contactAdd / contactUpdate）。
   * 查询参数：`caag`；类型：`string`；枚举：无；默认值：无
   */
  caag?: string;
  /**
   * [可选] .CA CIRA WHOIS Display 缩写（仅 contactAdd / contactUpdate）。
   * 查询参数：`cawd`；类型：`string`；枚举：无；默认值：无
   */
  cawd?: string;
  /**
   * [可选] .EU 公民身份国家两位缩写（EU Country of citizenship）。
   * 查询参数：`eucs`；类型：`string`；枚举：无；默认值：无
   * 注册/转入 .eu 域名且未传 contact_id 时必填。
   */
  eucs?: string;
}

/**
 * 出参（reply 节点）：`contactUpdate` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ContactUpdateReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ContactUpdateReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#contact/contact-update
 */
export interface ContactUpdateReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/contactUpdate` 的完整返回值类型：`NameSiloResponse<ContactUpdateReply>`。
 * 入参：ContactUpdateParams；出参：ContactUpdateReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#contact/contact-update
 */
export type ContactUpdateResponse = NameSiloResponse<ContactUpdateReply>;

/**
 * 入参：`dnsAddRecord`（Add DNS Records）—— 为指定域名新增一条 DNS 资源记录。
 * 接口路径：GET /api/dnsAddRecord（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#dns/dns-add-record
 */
export interface DnsAddRecordParams {
  /**
   * [必填] 要更新的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 要新增的记录类型。
   * 查询参数：`rrtype`；类型：`NameSiloDnsRecordType`；枚举：'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT' | 'SRV' | 'CAA'；默认值：无
   */
  rrtype: NameSiloDnsRecordType;
  /**
   * [必填] 新记录的主机名（无需包含 ".DOMAIN" 部分）。
   * 查询参数：`rrhost`；类型：`string`；枚举：无；默认值：无
   */
  rrhost: string;
  /**
   * [必填] 记录值，随 rrtype 变化：A=IPv4；AAAA=IPv6；CNAME/MX=目标主机；TXT=文本；SRV=X:Y:Z（权重:端口:目标）；CAA=X:Y:Z（flag:tag:value）。
   * 查询参数：`rrvalue`；类型：`string`；枚举：无；默认值：无
   */
  rrvalue: string;
  /**
   * [可选] 仅用于 MX 记录，表示优先级距离。
   * 查询参数：`rrdistance`；类型：`number`；枚举：无；默认值：10
   */
  rrdistance?: number;
  /**
   * [可选] 记录的 TTL（秒）。
   * 查询参数：`rrttl`；类型：`number`；枚举：无；默认值：7207
   */
  rrttl?: number;
}

/**
 * 出参（reply 节点）：`dnsAddRecord` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DnsAddRecordReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DnsAddRecordReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#dns/dns-add-record
 */
export interface DnsAddRecordReply extends NameSiloReplyBase {
  /**
   * 新增记录的唯一 ID，用于 dnsUpdateRecord / dnsDeleteRecord。
   * 类型：`string`；枚举：无；默认值：无
   */
  record_id: string;
}

/**
 * `GET /api/dnsAddRecord` 的完整返回值类型：`NameSiloResponse<DnsAddRecordReply>`。
 * 入参：DnsAddRecordParams；出参：DnsAddRecordReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#dns/dns-add-record
 */
export type DnsAddRecordResponse = NameSiloResponse<DnsAddRecordReply>;

/**
 * 入参：`dnsDeleteRecord`（Delete DNS Records）—— 删除一条已有的 DNS 资源记录。
 * 接口路径：GET /api/dnsDeleteRecord（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#dns/dns-delete-record
 */
export interface DnsDeleteRecordParams {
  /**
   * [必填] 该 DNS 记录所属的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 记录唯一 ID（通过 dnsListRecords 获取）。
   * 查询参数：`rrid`；类型：`string`；枚举：无；默认值：无
   */
  rrid: string;
}

/**
 * 出参（reply 节点）：`dnsDeleteRecord` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DnsDeleteRecordReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DnsDeleteRecordReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#dns/dns-delete-record
 */
export interface DnsDeleteRecordReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/dnsDeleteRecord` 的完整返回值类型：`NameSiloResponse<DnsDeleteRecordReply>`。
 * 入参：DnsDeleteRecordParams；出参：DnsDeleteRecordReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#dns/dns-delete-record
 */
export type DnsDeleteRecordResponse = NameSiloResponse<DnsDeleteRecordReply>;

/**
 * 入参：`dnsListRecords`（List Current DNS Records）—— 查看域名当前所有 DNS 记录；record_id 用于更新和删除。
 * 接口路径：GET /api/dnsListRecords（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#dns/dns-list-records
 */
export interface DnsListRecordsParams {
  /**
   * [必填] 要查询的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`dnsListRecords` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DnsListRecordsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DnsListRecordsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#dns/dns-list-records
 */
export interface DnsListRecordsReply extends NameSiloReplyBase {
  /**
   * DNS 资源记录列表。
   * 类型：`NameSiloDnsRecord[]`；枚举：无；默认值：无
   */
  resource_record: NameSiloDnsRecord[];
}

/**
 * `GET /api/dnsListRecords` 的完整返回值类型：`NameSiloResponse<DnsListRecordsReply>`。
 * 入参：DnsListRecordsParams；出参：DnsListRecordsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#dns/dns-list-records
 */
export type DnsListRecordsResponse = NameSiloResponse<DnsListRecordsReply>;

/**
 * 入参：`dnsSecAddRecord`（Add a DS record (DNSSEC) to your domain）—— 为域名添加一条 DNSSEC DS 记录。
 * 接口路径：GET /api/dnsSecAddRecord（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#dns/dns-secadd-records
 */
export interface DnsSecAddRecordParams {
  /**
   * [必填] 要添加 DS 记录的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] DS 摘要值。
   * 查询参数：`digest`；类型：`string`；枚举：无；默认值：无
   */
  digest: string;
  /**
   * [必填] 密钥标签（key tag）。
   * 查询参数：`keyTag`；类型：`number`；枚举：无；默认值：无
   */
  keyTag: number;
  /**
   * [必填] 摘要算法类型；可接受值见官网 /popups/dnssec_records.php。
   * 查询参数：`digestType`；类型：`NameSiloDnsSecDigestType | number`；枚举：1（SHA-1）；2（SHA-256）；3（GOST）；4（SHA-384），以官网为准；默认值：无
   */
  digestType: NameSiloDnsSecDigestType | number;
  /**
   * [必填] 公钥算法；可接受值见官网 /popups/dnssec_records.php。
   * 查询参数：`alg`；类型：`NameSiloDnsSecAlgorithm | number`；枚举：见 NameSiloDnsSecAlgorithm，以官网为准；默认值：无
   */
  alg: NameSiloDnsSecAlgorithm | number;
}

/**
 * 出参（reply 节点）：`dnsSecAddRecord` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DnsSecAddRecordReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DnsSecAddRecordReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#dns/dns-secadd-records
 */
export interface DnsSecAddRecordReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/dnsSecAddRecord` 的完整返回值类型：`NameSiloResponse<DnsSecAddRecordReply>`。
 * 入参：DnsSecAddRecordParams；出参：DnsSecAddRecordReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#dns/dns-secadd-records
 */
export type DnsSecAddRecordResponse = NameSiloResponse<DnsSecAddRecordReply>;

/**
 * 入参：`dnsSecDeleteRecord`（Delete a DS record (DNSSEC) from your domain）—— 从域名删除一条 DNSSEC DS 记录。
 * 接口路径：GET /api/dnsSecDeleteRecord（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#dns/dns-secdelete-record
 */
export interface DnsSecDeleteRecordParams {
  /**
   * [必填] 要删除 DS 记录的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] DS 摘要值。
   * 查询参数：`digest`；类型：`string`；枚举：无；默认值：无
   */
  digest: string;
  /**
   * [必填] 密钥标签（key tag）。
   * 查询参数：`keyTag`；类型：`number`；枚举：无；默认值：无
   */
  keyTag: number;
  /**
   * [必填] 摘要算法类型；可接受值见官网 /popups/dnssec_records.php。
   * 查询参数：`digestType`；类型：`NameSiloDnsSecDigestType | number`；枚举：1（SHA-1）；2（SHA-256）；3（GOST）；4（SHA-384），以官网为准；默认值：无
   */
  digestType: NameSiloDnsSecDigestType | number;
  /**
   * [必填] 公钥算法；可接受值见官网 /popups/dnssec_records.php。
   * 查询参数：`alg`；类型：`NameSiloDnsSecAlgorithm | number`；枚举：见 NameSiloDnsSecAlgorithm，以官网为准；默认值：无
   */
  alg: NameSiloDnsSecAlgorithm | number;
}

/**
 * 出参（reply 节点）：`dnsSecDeleteRecord` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DnsSecDeleteRecordReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DnsSecDeleteRecordReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#dns/dns-secdelete-record
 */
export interface DnsSecDeleteRecordReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/dnsSecDeleteRecord` 的完整返回值类型：`NameSiloResponse<DnsSecDeleteRecordReply>`。
 * 入参：DnsSecDeleteRecordParams；出参：DnsSecDeleteRecordReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#dns/dns-secdelete-record
 */
export type DnsSecDeleteRecordResponse = NameSiloResponse<DnsSecDeleteRecordReply>;

/**
 * 入参：`dnsSecListRecords`（List Current DS (DNSSEC) Records）—— 查看域名当前所有 DNSSEC DS 记录。
 * 接口路径：GET /api/dnsSecListRecords（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#dns/dns-seclist-records
 */
export interface DnsSecListRecordsParams {
  /**
   * [必填] 要查询的域名（官方文档写作 "domain:"，无空格）。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`dnsSecListRecords` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DnsSecListRecordsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DnsSecListRecordsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#dns/dns-seclist-records
 */
export interface DnsSecListRecordsReply extends NameSiloReplyBase {
  /**
   * DS 记录列表。
   * 类型：`NameSiloDsRecord[]`；枚举：无；默认值：无
   */
  ds_record: NameSiloDsRecord[];
}

/**
 * `GET /api/dnsSecListRecords` 的完整返回值类型：`NameSiloResponse<DnsSecListRecordsReply>`。
 * 入参：DnsSecListRecordsParams；出参：DnsSecListRecordsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#dns/dns-seclist-records
 */
export type DnsSecListRecordsResponse = NameSiloResponse<DnsSecListRecordsReply>;

/**
 * 入参：`dnsUpdateRecord`（Update DNS Records）—— 更新一条已有的 DNS 资源记录。
 * 接口路径：GET /api/dnsUpdateRecord（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#dns/dns-update-record
 */
export interface DnsUpdateRecordParams {
  /**
   * [必填] 该 DNS 记录所属的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 记录唯一 ID（通过 dnsListRecords 获取）。
   * 查询参数：`rrid`；类型：`string`；枚举：无；默认值：无
   */
  rrid: string;
  /**
   * [必填] 新的主机名（无需包含 ".DOMAIN"）。
   * 查询参数：`rrhost`；类型：`string`；枚举：无；默认值：无
   */
  rrhost: string;
  /**
   * [必填] 新的记录值：A=IPv4；AAAA=IPv6；CNAME/MX=目标主机；TXT=文本；SRV=X:Y:Z（权重:端口:目标）；CAA=X:Y:Z（flag:tag:value）。
   * 查询参数：`rrvalue`；类型：`string`；枚举：无；默认值：无
   */
  rrvalue: string;
  /**
   * [可选] 仅用于 MX 记录，表示优先级距离。
   * 查询参数：`rrdistance`；类型：`number`；枚举：无；默认值：10
   */
  rrdistance?: number;
  /**
   * [可选] 记录的 TTL（秒）。
   * 查询参数：`rrttl`；类型：`number`；枚举：无；默认值：7207
   */
  rrttl?: number;
}

/**
 * 出参（reply 节点）：`dnsUpdateRecord` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DnsUpdateRecordReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DnsUpdateRecordReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#dns/dns-update-record
 */
export interface DnsUpdateRecordReply extends NameSiloReplyBase {
  /**
   * 被更新记录的唯一 ID。
   * 类型：`string`；枚举：无；默认值：无
   */
  record_id: string;
}

/**
 * `GET /api/dnsUpdateRecord` 的完整返回值类型：`NameSiloResponse<DnsUpdateRecordReply>`。
 * 入参：DnsUpdateRecordParams；出参：DnsUpdateRecordReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#dns/dns-update-record
 */
export type DnsUpdateRecordResponse = NameSiloResponse<DnsUpdateRecordReply>;

/**
 * 入参：`addAutoRenewal`（Add Auto-Renewal）—— 为指定域名开启自动续费。
 * 接口路径：GET /api/addAutoRenewal（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/add-auto-renewal
 * 注意：域名已开启自动续费时返回响应码 250，未做更新。
 */
export interface AddAutoRenewalParams {
  /**
   * [必填] 要开启自动续费的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`addAutoRenewal` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<AddAutoRenewalReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：AddAutoRenewalReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/add-auto-renewal
 */
export interface AddAutoRenewalReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/addAutoRenewal` 的完整返回值类型：`NameSiloResponse<AddAutoRenewalReply>`。
 * 入参：AddAutoRenewalParams；出参：AddAutoRenewalReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/add-auto-renewal
 */
export type AddAutoRenewalResponse = NameSiloResponse<AddAutoRenewalReply>;

/**
 * 入参：`checkRegisterAvailability`（Check Availability of Domain Registration）—— 批量检查域名是否可注册。
 * 接口路径：GET /api/checkRegisterAvailability（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/check-register-availability
 */
export interface CheckRegisterAvailabilityParams {
  /**
   * [必填] 逗号分隔的域名列表，单次最多 200 个。
   * 查询参数：`domains`；类型：`string`；枚举：无；默认值：无
   * 例如 domains=namesilo.com,namesilo.net,namesilo.org；值须 URL 编码。
   */
  domains: string;
}

/**
 * 出参（reply 节点）：`checkRegisterAvailability` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<CheckRegisterAvailabilityReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：CheckRegisterAvailabilityReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/check-register-availability
 */
export interface CheckRegisterAvailabilityReply extends NameSiloReplyBase {
  /**
   * 可注册域名及其价格/溢价/价格有效期。
   * 类型：`NameSiloAvailableDomain[]`；枚举：无；默认值：无
   */
  available?: NameSiloAvailableDomain[];
  /**
   * 不可注册的域名条目（单个或多个）。
   * 类型：`NameSiloDomainNameEntry | NameSiloDomainNameEntry[]`；枚举：无；默认值：无
   */
  unavailable?: NameSiloDomainNameEntry | NameSiloDomainNameEntry[];
  /**
   * 语法无效或不支持的域名条目（单个或多个）。
   * 类型：`NameSiloDomainNameEntry | NameSiloDomainNameEntry[]`；枚举：无；默认值：无
   */
  invalid?: NameSiloDomainNameEntry | NameSiloDomainNameEntry[];
}

/**
 * `GET /api/checkRegisterAvailability` 的完整返回值类型：`NameSiloResponse<CheckRegisterAvailabilityReply>`。
 * 入参：CheckRegisterAvailabilityParams；出参：CheckRegisterAvailabilityReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/check-register-availability
 */
export type CheckRegisterAvailabilityResponse = NameSiloResponse<CheckRegisterAvailabilityReply>;

/**
 * 入参：`checkTransferAvailability`（Check Availability of Domain Transfer）—— 批量检查域名是否可转入 NameSilo。
 * 接口路径：GET /api/checkTransferAvailability（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/check-transfer-availability
 */
export interface CheckTransferAvailabilityParams {
  /**
   * [必填] 逗号分隔的域名列表，单次最多 200 个。
   * 查询参数：`domains`；类型：`string`；枚举：无；默认值：无
   */
  domains: string;
}

/**
 * 出参（reply 节点）：`checkTransferAvailability` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<CheckTransferAvailabilityReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：CheckTransferAvailabilityReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/check-transfer-availability
 */
export interface CheckTransferAvailabilityReply extends NameSiloReplyBase {
  /**
   * 可转入域名及转入价格。
   * 类型：`NameSiloTransferAvailableDomain[]`；枚举：无；默认值：无
   */
  available?: NameSiloTransferAvailableDomain[];
  /**
   * 不可转入域名及原因。
   * 类型：`NameSiloTransferUnavailableDomain[]`；枚举：无；默认值：无
   */
  unavailable?: NameSiloTransferUnavailableDomain[];
}

/**
 * `GET /api/checkTransferAvailability` 的完整返回值类型：`NameSiloResponse<CheckTransferAvailabilityReply>`。
 * 入参：CheckTransferAvailabilityParams；出参：CheckTransferAvailabilityReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/check-transfer-availability
 */
export type CheckTransferAvailabilityResponse = NameSiloResponse<CheckTransferAvailabilityReply>;

/**
 * 入参：`domainForward`（Forward a Domain）—— 配置整个域名的 URL 转发。
 * 接口路径：GET /api/domainForward（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/domain-forward, https://www.namesilo.com/api-reference#forwarding/forward-domain
 */
export interface DomainForwardParams {
  /**
   * [必填] 要转发的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 目标 URL 协议。
   * 查询参数：`protocol`；类型：`NameSiloForwardProtocol`；枚举：'http' | 'https'；默认值：无
   */
  protocol: NameSiloForwardProtocol;
  /**
   * [必填] 要转发到的目标网站地址。
   * 查询参数：`address`；类型：`string`；枚举：无；默认值：无
   */
  address: string;
  /**
   * [必填] 转发方式。
   * 查询参数：`method`；类型：`NameSiloForwardMethod`；枚举：'301' | '302' | 'cloaked'；默认值：无
   */
  method: NameSiloForwardMethod;
  /**
   * [可选] 隐藏转发（cloaked）的 META title；仅 method=cloaked 时使用，须 URL 编码。
   * 查询参数：`meta_title`；类型：`string`；枚举：无；默认值：无
   */
  meta_title?: string;
  /**
   * [可选] 隐藏转发的 META description；仅 method=cloaked 时使用，须 URL 编码。
   * 查询参数：`meta_description`；类型：`string`；枚举：无；默认值：无
   */
  meta_description?: string;
  /**
   * [可选] 隐藏转发的 META keywords；仅 method=cloaked 时使用，须 URL 编码。
   * 查询参数：`meta_keywords`；类型：`string`；枚举：无；默认值：无
   */
  meta_keywords?: string;
}

/**
 * 出参（reply 节点）：`domainForward` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DomainForwardReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DomainForwardReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/domain-forward, https://www.namesilo.com/api-reference#forwarding/forward-domain
 */
export interface DomainForwardReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/domainForward` 的完整返回值类型：`NameSiloResponse<DomainForwardReply>`。
 * 入参：DomainForwardParams；出参：DomainForwardReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/domain-forward, https://www.namesilo.com/api-reference#forwarding/forward-domain
 */
export type DomainForwardResponse = NameSiloResponse<DomainForwardReply>;

/**
 * 入参：`domainForwardSubDomain`（Forward a Sub-Domain）—— 配置子域名的 URL 转发。
 * 接口路径：GET /api/domainForwardSubDomain（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/domain-forward-sub-domain, https://www.namesilo.com/api-reference#forwarding/forward-domain-sub-domain
 */
export interface DomainForwardSubDomainParams {
  /**
   * [必填] 要转发的主域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 要转发的子域名前缀（如 test）。
   * 查询参数：`sub_domain`；类型：`string`；枚举：无；默认值：无
   */
  sub_domain: string;
  /**
   * [必填] 目标 URL 协议。
   * 查询参数：`protocol`；类型：`NameSiloForwardProtocol`；枚举：'http' | 'https'；默认值：无
   */
  protocol: NameSiloForwardProtocol;
  /**
   * [必填] 要转发到的目标网站地址。
   * 查询参数：`address`；类型：`string`；枚举：无；默认值：无
   */
  address: string;
  /**
   * [必填] 转发方式。
   * 查询参数：`method`；类型：`NameSiloForwardMethod`；枚举：'301' | '302' | 'cloaked'；默认值：无
   */
  method: NameSiloForwardMethod;
  /**
   * [可选] 隐藏转发的 META title；仅 method=cloaked 时使用，须 URL 编码。
   * 查询参数：`meta_title`；类型：`string`；枚举：无；默认值：无
   */
  meta_title?: string;
  /**
   * [可选] 隐藏转发的 META description；仅 method=cloaked 时使用，须 URL 编码。
   * 查询参数：`meta_description`；类型：`string`；枚举：无；默认值：无
   */
  meta_description?: string;
  /**
   * [可选] 隐藏转发的 META keywords；仅 method=cloaked 时使用，须 URL 编码。
   * 查询参数：`meta_keywords`；类型：`string`；枚举：无；默认值：无
   */
  meta_keywords?: string;
}

/**
 * 出参（reply 节点）：`domainForwardSubDomain` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DomainForwardSubDomainReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DomainForwardSubDomainReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/domain-forward-sub-domain, https://www.namesilo.com/api-reference#forwarding/forward-domain-sub-domain
 */
export interface DomainForwardSubDomainReply extends NameSiloReplyBase {
  /**
   * 操作结果提示信息，例如 "The sub-domain has been successfully (created OR modified)"。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
}

/**
 * `GET /api/domainForwardSubDomain` 的完整返回值类型：`NameSiloResponse<DomainForwardSubDomainReply>`。
 * 入参：DomainForwardSubDomainParams；出参：DomainForwardSubDomainReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/domain-forward-sub-domain, https://www.namesilo.com/api-reference#forwarding/forward-domain-sub-domain
 */
export type DomainForwardSubDomainResponse = NameSiloResponse<DomainForwardSubDomainReply>;

/**
 * 入参：`domainForwardSubDomainDelete`（Delete a Sub-Domain Forward）—— 删除子域名转发配置。
 * 接口路径：GET /api/domainForwardSubDomainDelete（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/domain-forward-sub-domain-delete, https://www.namesilo.com/api-reference#forwarding/domain-forward-subdomain-delete
 */
export interface DomainForwardSubDomainDeleteParams {
  /**
   * [必填] 主域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 要删除转发的子域名前缀。
   * 查询参数：`sub_domain`；类型：`string`；枚举：无；默认值：无
   */
  sub_domain: string;
}

/**
 * 出参（reply 节点）：`domainForwardSubDomainDelete` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DomainForwardSubDomainDeleteReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DomainForwardSubDomainDeleteReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/domain-forward-sub-domain-delete, https://www.namesilo.com/api-reference#forwarding/domain-forward-subdomain-delete
 */
export interface DomainForwardSubDomainDeleteReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/domainForwardSubDomainDelete` 的完整返回值类型：`NameSiloResponse<DomainForwardSubDomainDeleteReply>`。
 * 入参：DomainForwardSubDomainDeleteParams；出参：DomainForwardSubDomainDeleteReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/domain-forward-sub-domain-delete, https://www.namesilo.com/api-reference#forwarding/domain-forward-subdomain-delete
 */
export type DomainForwardSubDomainDeleteResponse = NameSiloResponse<DomainForwardSubDomainDeleteReply>;

/**
 * 入参：`domainLock`（Lock a Domain）—— 锁定指定域名（防止未经授权转移或修改）。
 * 接口路径：GET /api/domainLock（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/domain-lock
 * 注意：域名已锁定时返回响应码 252，未做更新。
 */
export interface DomainLockParams {
  /**
   * [必填] 要锁定的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`domainLock` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DomainLockReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DomainLockReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/domain-lock
 */
export interface DomainLockReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/domainLock` 的完整返回值类型：`NameSiloResponse<DomainLockReply>`。
 * 入参：DomainLockParams；出参：DomainLockReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/domain-lock
 */
export type DomainLockResponse = NameSiloResponse<DomainLockReply>;

/**
 * 入参：`domainPush`（Push Domains）—— 将一个或多个域名推送给另一个 NameSilo 账户。
 * 接口路径：GET /public/api/domainPush（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/domain-push
 */
export interface DomainPushParams {
  /**
   * [必填] 接收方 NameSilo 登录名。
   * 查询参数：`recipientLogin`；类型：`string`；枚举：无；默认值：无
   */
  recipientLogin: string;
  /**
   * [必填] 要推送的域名数组；查询串中重复 `domains[]=namesilo.com&domains[]=google.com`。
   * 查询参数：`domains[]`；类型：`string[]`；枚举：无；默认值：无
   */
  domains: string[];
}

/**
 * 出参（reply 节点）：`domainPush` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DomainPushReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DomainPushReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/domain-push
 */
export interface DomainPushReply extends NameSiloReplyBase {
  /**
   * 推送结果，逐域名列出成功/失败状态。
   * 类型：`NameSiloDomainPushResult`；枚举：无；默认值：无
   */
  body: NameSiloDomainPushResult;
  /** 如需自定义推送结果接口，见 `NameSiloDomainPushResult` 与 `NameSiloDomainPushStatus`。 */
}

/**
 * `GET /public/api/domainPush` 的完整返回值类型：`NameSiloResponse<DomainPushReply>`。
 * 入参：DomainPushParams；出参：DomainPushReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/domain-push
 */
export type DomainPushResponse = NameSiloResponse<DomainPushReply>;

/**
 * 入参：`domainUnlock`（Unlock a Domain）—— 解锁指定域名。
 * 接口路径：GET /api/domainUnlock（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/domain-unlock
 * 注意：域名已解锁时返回响应码 253，未做更新。
 */
export interface DomainUnlockParams {
  /**
   * [必填] 要解锁的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`domainUnlock` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DomainUnlockReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DomainUnlockReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/domain-unlock
 */
export interface DomainUnlockReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/domainUnlock` 的完整返回值类型：`NameSiloResponse<DomainUnlockReply>`。
 * 入参：DomainUnlockParams；出参：DomainUnlockReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/domain-unlock
 */
export type DomainUnlockResponse = NameSiloResponse<DomainUnlockReply>;

/**
 * 入参：`getDomainInfo`（Get Domain Information）—— 获取账户内域名的基本信息（到期日、创建日、状态、锁定、隐私、自动续费、NameServer 等）。
 * 接口路径：GET /api/getDomainInfo（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/get-domain-info
 */
export interface GetDomainInfoParams {
  /**
   * [必填] 要查询的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`getDomainInfo` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<GetDomainInfoReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：GetDomainInfoReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/get-domain-info
 */
export interface GetDomainInfoReply extends NameSiloReplyBase {
  /**
   * 创建日期（YYYY-MM-DD）。
   * 类型：`string`；枚举：无；默认值：无
   */
  created: string;
  /**
   * 到期日期（YYYY-MM-DD）。
   * 类型：`string`；枚举：无；默认值：无
   */
  expires: string;
  /**
   * 域名状态（示例 "Active"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  status: string;
  /**
   * 是否已锁定。
   * 类型：`NameSiloYesNo`；枚举：'Yes' | 'No'；默认值：无
   */
  locked: NameSiloYesNo;
  /**
   * 是否启用 WHOIS 隐私。
   * 类型：`NameSiloYesNo`；枚举：'Yes' | 'No'；默认值：无
   */
  private: NameSiloYesNo;
  /**
   * 是否开启自动续费。
   * 类型：`NameSiloYesNo`；枚举：'Yes' | 'No'；默认值：无
   */
  auto_renew: NameSiloYesNo;
  /**
   * 流量类型（示例 "Forwarded"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  traffic_type: string;
  /**
   * 是否需要注册人邮箱验证。
   * 类型：`NameSiloYesNo`；枚举：'Yes' | 'No'；默认值：无
   */
  email_verification_required: NameSiloYesNo;
  /**
   * 所属组合名称（示例 "Main Portfolio"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  portfolio: string;
  /**
   * 转发目标 URL（如启用转发）。
   * 类型：`string`；枚举：无；默认值：无
   */
  forward_url: string;
  /**
   * 转发类型（示例 "Temporary Forward (302)"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  forward_type: string;
  /**
   * 当前 NameServer 列表及顺序。
   * 类型：`NameSiloDomainNameserver[]`；枚举：无；默认值：无
   */
  nameservers: NameSiloDomainNameserver[];
  /**
   * 四个 WHOIS 角色对应的联系人档案 ID。
   * 类型：`NameSiloDomainContactIds`；枚举：无；默认值：无
   */
  contact_ids: NameSiloDomainContactIds;
}

/**
 * `GET /api/getDomainInfo` 的完整返回值类型：`NameSiloResponse<GetDomainInfoReply>`。
 * 入参：GetDomainInfoParams；出参：GetDomainInfoReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/get-domain-info
 */
export type GetDomainInfoResponse = NameSiloResponse<GetDomainInfoReply>;

/**
 * 入参：`listDomains`（List of Active Domains）—— 列出账户中所有有效域名，支持组合、分页、过期过滤。
 * 接口路径：GET /api/listDomains（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/list-domains
 * 注意：官方文档将 withBid 的说明误写为 "Display page for big lists"，按语义为是否附带出价信息。
 */
export interface ListDomainsParams {
  /**
   * [可选] 按 URL 编码后的组合名称过滤。
   * 查询参数：`portfolio`；类型：`string`；枚举：无；默认值：无
   */
  portfolio?: string;
  /**
   * [可选] 每页显示条数，用于大列表分页。
   * 查询参数：`pageSize`；类型：`number`；枚举：无；默认值：无
   */
  pageSize?: number;
  /**
   * [可选] 页码，用于大列表分页。
   * 查询参数：`page`；类型：`number`；枚举：无；默认值：1
   */
  page?: number;
  /**
   * [可选] 是否在结果中返回 maxBid（当前最高出价）。
   * 查询参数：`withBid`；类型：`NameSiloFlag`；枚举：'0' | '1'；默认值：'0'
   */
  withBid?: NameSiloFlag;
  /**
   * [可选] 跳过已过期域名（优先级高于 expiredGrace）。
   * 查询参数：`skipExpired`；类型：`NameSiloFlag`；枚举：'0' | '1'；默认值：'0'
   */
  skipExpired?: NameSiloFlag;
  /**
   * [可选] 只返回处于宽限期内的已过期域名。
   * 查询参数：`expiredGrace`；类型：`NameSiloFlag`；枚举：'0' | '1'；默认值：'0'
   */
  expiredGrace?: NameSiloFlag;
}

/**
 * 出参（reply 节点）：`listDomains` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ListDomainsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ListDomainsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/list-domains
 */
export interface ListDomainsReply extends NameSiloReplyBase {
  /**
   * 域名列表。
   * 类型：`NameSiloDomainListItem[]`；枚举：无；默认值：无
   */
  domains: NameSiloDomainListItem[];
  /**
   * 分页信息。
   * 类型：`NameSiloDomainsPager`；枚举：无；默认值：无
   */
  pager: NameSiloDomainsPager;
}

/**
 * `GET /api/listDomains` 的完整返回值类型：`NameSiloResponse<ListDomainsReply>`。
 * 入参：ListDomainsParams；出参：ListDomainsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/list-domains
 */
export type ListDomainsResponse = NameSiloResponse<ListDomainsReply>;

/**
 * 入参：`registerDomain`（Register a Domain）—— 按指定年限与属性注册新域名。
 * 接口路径：GET /api/registerDomain（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/register-domain, https://www.namesilo.com/api-reference#domains/register-domain-claims
 * 注意：必须至少绑定一张已验证信用卡或拥有充足账户余额；
 * 注意：ns1-ns13 至少提供 2 个且须已在注册局存在，否则返回 301 并使用 NameSilo 默认 NameServer；
 * 注意：传递 WHOIS 联系人信息时，所有必填字段必须全部传入，否则整组信息被忽略并使用账号默认联系人档案（或返回 302）。
 * 注意：商标 Claims 流程：首次请求返回 210 + claims，取得 notice_id 后通过 submit_claims 再次请求。
 */
export interface RegisterDomainParams {
  /**
   * [必填] 要注册的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 注册年限。
   * 查询参数：`years`；类型：`number`；枚举：1-10 的整数；默认值：无（必填）
   */
  years: number;
  /**
   * [可选] 已验证信用卡档案 ID；不传则尝试使用账户余额支付。
   * 查询参数：`payment_id`；类型：`string | number`；枚举：无；默认值：无（使用账户余额）
   */
  payment_id?: string | number;
  /**
   * [可选] 是否启用免费 WHOIS 隐私服务。
   * 查询参数：`private`；类型：`NameSiloFlag`；枚举：'1'=隐私；'0'=不隐私；默认值：'0'（不传时不启用隐私）
   */
  private?: NameSiloFlag;
  /**
   * [可选] 是否到期自动续费。
   * 查询参数：`auto_renew`；类型：`NameSiloFlag`；枚举：'1'=自动续费；'0'=不自动续费；默认值：'1'（不传时自动续费）
   */
  auto_renew?: NameSiloFlag;
  /**
   * [可选] 注册后分配到的组合编码名称；若组合不存在，系统会自动创建并分配。
   * 查询参数：`portfolio`；类型：`string`；枚举：无；默认值：无
   */
  portfolio?: string;
  /**
   * [可选] 应用于本订单的优惠码。
   * 查询参数：`coupon`；类型：`string`；枚举：无；默认值：无
   */
  coupon?: string;
  /**
   * [可选] 是否允许注册溢价域名（防止域名注册时意外变为溢价状态）。
   * 查询参数：`allow_premium`；类型：`NameSiloFlag`；枚举：'0' | '1'；默认值：'1'
   */
  allow_premium?: NameSiloFlag;
  /**
   * [可选] 商标 Claims 通知 ID（notice_id）；收到 210 响应后需将其回传以完成注册。若有多个 notice_id，需在查询串中重复 submit_claims=1&submit_claims=2。
   * 查询参数：`submit_claims`；类型：`string | string[]`；枚举：无；默认值：无
   * 参见文档 domains/register-domain-claims；响应码 210 时 reply.claims 给出 notice_id 列表。
   */
  submit_claims?: string | string[];
  /**
   * [可选] 自定义 NameServer 1（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns1`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns1?: string;
  /**
   * [可选] 自定义 NameServer 2（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns2`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns2?: string;
  /**
   * [可选] 自定义 NameServer 3（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns3`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns3?: string;
  /**
   * [可选] 自定义 NameServer 4（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns4`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns4?: string;
  /**
   * [可选] 自定义 NameServer 5（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns5`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns5?: string;
  /**
   * [可选] 自定义 NameServer 6（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns6`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns6?: string;
  /**
   * [可选] 自定义 NameServer 7（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns7`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns7?: string;
  /**
   * [可选] 自定义 NameServer 8（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns8`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns8?: string;
  /**
   * [可选] 自定义 NameServer 9（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns9`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns9?: string;
  /**
   * [可选] 自定义 NameServer 10（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns10`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns10?: string;
  /**
   * [可选] 自定义 NameServer 11（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns11`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns11?: string;
  /**
   * [可选] 自定义 NameServer 12（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns12`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns12?: string;
  /**
   * [可选] 自定义 NameServer 13（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns13`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns13?: string;
  /**
   * [可选] 名（First Name），最大 32 字符；作为 WHOIS 联系人信息传入。
   * 查询参数：`fn`；类型：`string`；枚举：无；默认值：无
   */
  fn?: string;
  /**
   * [可选] 姓（Last Name），最大 32 字符。
   * 查询参数：`ln`；类型：`string`；枚举：无；默认值：无
   */
  ln?: string;
  /**
   * [可选] 邮寄地址（Mailing Address），最大 128 字符。
   * 查询参数：`ad`；类型：`string`；枚举：无；默认值：无
   */
  ad?: string;
  /**
   * [可选] 邮寄城市（Mailing City），最大 64 字符。
   * 查询参数：`cy`；类型：`string`；枚举：无；默认值：无
   */
  cy?: string;
  /**
   * [可选] 邮寄州/省/地区，最大 64 字符；US/CA 须使用正确缩写。
   * 查询参数：`st`；类型：`string`；枚举：无；默认值：无
   */
  st?: string;
  /**
   * [可选] 邮寄邮编，最大 16 字符。
   * 查询参数：`zp`；类型：`string`；枚举：无；默认值：无
   */
  zp?: string;
  /**
   * [可选] 邮寄国家两位缩写，最大 4 字符。
   * 查询参数：`ct`；类型：`string`；枚举：无；默认值：无
   */
  ct?: string;
  /**
   * [可选] 联系邮箱地址，最大 128 字符。
   * 查询参数：`em`；类型：`string`；枚举：无；默认值：无
   */
  em?: string;
  /**
   * [可选] 联系电话，最大 32 字符；推荐 +CC.NSN，+ 需编码为 %2B。
   * 查询参数：`ph`；类型：`string`；枚举：无；默认值：无
   */
  ph?: string;
  /**
   * [可选] 昵称（Nickname），最大 24 字符。
   * 查询参数：`nn`；类型：`string`；枚举：无；默认值：无
   */
  nn?: string;
  /**
   * [可选] 公司（Company），最大 64 字符。
   * 查询参数：`cp`；类型：`string`；枚举：无；默认值：无
   */
  cp?: string;
  /**
   * [可选] 邮寄地址第二行，最大 128 字符。
   * 查询参数：`ad2`；类型：`string`；枚举：无；默认值：无
   */
  ad2?: string;
  /**
   * [可选] 传真，最大 32 字符；推荐 +CC.NSN，+ 需编码为 %2B。
   * 查询参数：`fx`；类型：`string`；枚举：无；默认值：无
   */
  fx?: string;
  /**
   * [可选] .US Nexus Category（3 字符缩写），注册 .us 时必填。
   * 查询参数：`usnc`；类型：`string`；枚举：无；默认值：无
   */
  usnc?: string;
  /**
   * [可选] .US Application Purpose（2 字符缩写），注册 .us 时必填。
   * 查询参数：`usap`；类型：`string`；枚举：无；默认值：无
   */
  usap?: string;
  /**
   * [可选] .EU 公民身份国家两位缩写；注册 .eu 且未传 contact_id 时必填。
   * 查询参数：`eucs`；类型：`string`；枚举：无；默认值：无
   */
  eucs?: string;
  /**
   * [可选] NameSilo 内部联系人档案 ID（通过 contactList / getAccountContacts 获取），可替代上面的 WHOIS 字段。
   * 查询参数：`contact_id`；类型：`string | number`；枚举：无；默认值：无
   * 若传入无效的 contact_id，返回 302：订单成功但使用账号默认联系人档案。
   * .ca 域名须使用已配置 .ca 信息且 legal type 为 Individual 的联系人 ID，或账号存在 Default .ca Profile。
   */
  contact_id?: string | number;
}

/**
 * 出参（reply 节点）：`registerDomain` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<RegisterDomainReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：RegisterDomainReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/register-domain, https://www.namesilo.com/api-reference#domains/register-domain-claims
 */
export interface RegisterDomainReply extends NameSiloReplyBase {
  /**
   * 处理结果说明（如 "Your domain registration was successfully processed."）。
   * 类型：`string`；枚举：无；默认值：无
   */
  message?: string;
  /**
   * 已注册的域名。
   * 类型：`string`；枚举：无；默认值：无
   */
  domain?: string;
  /**
   * 订单金额（美元）。
   * 类型：`number`；枚举：无；默认值：无
   */
  order_amount?: number;
  /**
   * 仅当触发商标 Claims（响应码 210）时返回，需回传 submit_claims。
   * 类型：`NameSiloTrademarkClaim[]`；枚举：无；默认值：无
   */
  claims?: NameSiloTrademarkClaim[];
}

/**
 * `GET /api/registerDomain` 的完整返回值类型：`NameSiloResponse<RegisterDomainReply>`。
 * 入参：RegisterDomainParams；出参：RegisterDomainReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/register-domain, https://www.namesilo.com/api-reference#domains/register-domain-claims
 */
export type RegisterDomainResponse = NameSiloResponse<RegisterDomainReply>;

/**
 * 入参：`registerDomainDrop`（Register a Domain using Drop-Catching）—— 通过免费 Drop-Catching 流程注册删除期域名。
 * 接口路径：GET /apibatch/registerDomainDrop（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/register-domain-drop
 * 注意：仅在 UTC 11:45 至 15:45 之间可用，超出时段返回错误；
 * 注意：仅支持使用 NameSilo 账户余额支付（不支持信用卡或 PayPal）；
 * 注意：所有 WHOIS 角色使用账号默认联系人档案，并使用 NameSilo 默认 NameServer；
 * 注意：必须使用 /apibatch 路径（参见 /Support/API-Automated-Batch-Processing）。
 */
export interface RegisterDomainDropParams {
  /**
   * [必填] 要注册的域名（仅限 .com 与 .net）。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 注册年限。
   * 查询参数：`years`；类型：`number`；枚举：1-10 的整数；默认值：无
   */
  years: number;
  /**
   * [可选] 是否启用免费 WHOIS 隐私服务。
   * 查询参数：`private`；类型：`NameSiloFlag`；枚举：'1'=隐私；'0'=不隐私；默认值：'0'（不传时不启用隐私）
   */
  private?: NameSiloFlag;
  /**
   * [可选] 是否到期自动续费。
   * 查询参数：`auto_renew`；类型：`NameSiloFlag`；枚举：'1'=自动续费；'0'=不自动续费；默认值：'1'（不传时自动续费）
   */
  auto_renew?: NameSiloFlag;
}

/**
 * 出参（reply 节点）：`registerDomainDrop` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<RegisterDomainDropReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：RegisterDomainDropReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/register-domain-drop
 */
export interface RegisterDomainDropReply extends NameSiloReplyBase {
  /**
   * 处理结果说明。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
  /**
   * 已注册的域名。
   * 类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * 订单金额（美元）。
   * 类型：`number`；枚举：无；默认值：无
   */
  order_amount: number;
}

/**
 * `GET /apibatch/registerDomainDrop` 的完整返回值类型：`NameSiloResponse<RegisterDomainDropReply>`。
 * 入参：RegisterDomainDropParams；出参：RegisterDomainDropReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/register-domain-drop
 */
export type RegisterDomainDropResponse = NameSiloResponse<RegisterDomainDropReply>;

/**
 * 入参：`removeAutoRenewal`（Remove Auto-Renewal）—— 关闭指定域名的自动续费。
 * 接口路径：GET /api/removeAutoRenewal（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/remove-auto-renewal
 * 注意：域名已关闭自动续费时返回响应码 251，未做更新。
 */
export interface RemoveAutoRenewalParams {
  /**
   * [必填] 要关闭自动续费的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`removeAutoRenewal` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<RemoveAutoRenewalReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：RemoveAutoRenewalReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/remove-auto-renewal
 */
export interface RemoveAutoRenewalReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/removeAutoRenewal` 的完整返回值类型：`NameSiloResponse<RemoveAutoRenewalReply>`。
 * 入参：RemoveAutoRenewalParams；出参：RemoveAutoRenewalReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/remove-auto-renewal
 */
export type RemoveAutoRenewalResponse = NameSiloResponse<RemoveAutoRenewalReply>;

/**
 * 入参：`renewDomain`（Renew a Domain）—— 按指定年限续费账户中的域名。
 * 接口路径：GET /api/renewDomain（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/renew-domain
 * 注意：必须至少绑定一张已验证信用卡或拥有充足账户余额。
 */
export interface RenewDomainParams {
  /**
   * [必填] 要续费的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 续费年限。
   * 查询参数：`years`；类型：`number`；枚举：1-10 的整数；默认值：无
   */
  years: number;
  /**
   * [可选] 已验证信用卡档案 ID；不传则尝试使用账户余额支付。
   * 查询参数：`payment_id`；类型：`string | number`；枚举：无；默认值：无（使用账户余额）
   */
  payment_id?: string | number;
  /**
   * [可选] 应用于本订单的优惠码。
   * 查询参数：`coupon`；类型：`string`；枚举：无；默认值：无
   */
  coupon?: string;
}

/**
 * 出参（reply 节点）：`renewDomain` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<RenewDomainReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：RenewDomainReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/renew-domain
 */
export interface RenewDomainReply extends NameSiloReplyBase {
  /**
   * 处理结果说明（如 "Your domain renewal was successfully processed."）。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
  /**
   * 已续费的域名。
   * 类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * 订单金额（美元）。
   * 类型：`number`；枚举：无；默认值：无
   */
  order_amount: number;
}

/**
 * `GET /api/renewDomain` 的完整返回值类型：`NameSiloResponse<RenewDomainReply>`。
 * 入参：RenewDomainParams；出参：RenewDomainReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/renew-domain
 */
export type RenewDomainResponse = NameSiloResponse<RenewDomainReply>;

/**
 * 入参：`transferDomain`（Transfer a Domain）—— 将域名从其他注册商转入 NameSilo 账户。
 * 接口路径：GET /api/transferDomain（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/transfer-domain, https://www.namesilo.com/api-reference#transfers/transfer-domain
 * 注意：必须至少绑定一张已验证信用卡或拥有充足账户余额；
 * 注意：ns1-ns13 至少 2 个且须已在注册局存在，否则返回 301 并使用 NameSilo 默认 NameServer；
 * 注意：WHOIS 联系人信息必填字段必须全部传入，否则使用账号默认联系人档案（或返回 302）。
 */
export interface TransferDomainParams {
  /**
   * [必填] 要转入的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [可选] 已验证信用卡档案 ID；不传则尝试使用账户余额支付。
   * 查询参数：`payment_id`；类型：`string | number`；枚举：无；默认值：无（使用账户余额）
   */
  payment_id?: string | number;
  /**
   * [可选] 转移授权码（EPP Code）；须用 htmlencode() 编码，或采用 base64 算法并以 "base64:" 为前缀（如 auth=base64:BASE64VALUE）。
   * 查询参数：`auth`；类型：`string`；枚举：无；默认值：无
   */
  auth?: string;
  /**
   * [可选] 转入完成后是否启用免费 WHOIS 隐私服务。
   * 查询参数：`private`；类型：`NameSiloFlag`；枚举：'1'=隐私；'0'=不隐私；默认值：'0'（不传时不启用隐私）
   */
  private?: NameSiloFlag;
  /**
   * [可选] 是否到期自动续费。
   * 查询参数：`auto_renew`；类型：`NameSiloFlag`；枚举：'1'=自动续费；'0'=不自动续费；默认值：'1'（不传时自动续费）
   */
  auto_renew?: NameSiloFlag;
  /**
   * [可选] 转入完成后分配到的组合编码名称；组合不存在时自动创建。
   * 查询参数：`portfolio`；类型：`string`；枚举：无；默认值：无
   */
  portfolio?: string;
  /**
   * [可选] 应用于本订单的优惠码。
   * 查询参数：`coupon`；类型：`string`；枚举：无；默认值：无
   */
  coupon?: string;
  /**
   * [可选] 是否允许转入溢价域名。
   * 查询参数：`allow_premium`；类型：`NameSiloFlag`；枚举：'0' | '1'；默认值：'1'
   */
  allow_premium?: NameSiloFlag;
  /**
   * [可选] 自定义 NameServer 1（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns1`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns1?: string;
  /**
   * [可选] 自定义 NameServer 2（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns2`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns2?: string;
  /**
   * [可选] 自定义 NameServer 3（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns3`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns3?: string;
  /**
   * [可选] 自定义 NameServer 4（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns4`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns4?: string;
  /**
   * [可选] 自定义 NameServer 5（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns5`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns5?: string;
  /**
   * [可选] 自定义 NameServer 6（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns6`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns6?: string;
  /**
   * [可选] 自定义 NameServer 7（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns7`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns7?: string;
  /**
   * [可选] 自定义 NameServer 8（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns8`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns8?: string;
  /**
   * [可选] 自定义 NameServer 9（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns9`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns9?: string;
  /**
   * [可选] 自定义 NameServer 10（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns10`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns10?: string;
  /**
   * [可选] 自定义 NameServer 11（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns11`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns11?: string;
  /**
   * [可选] 自定义 NameServer 12（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns12`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns12?: string;
  /**
   * [可选] 自定义 NameServer 13（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns13`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns13?: string;
  /**
   * [可选] 名（First Name），最大 32 字符；作为 WHOIS 联系人信息传入。
   * 查询参数：`fn`；类型：`string`；枚举：无；默认值：无
   */
  fn?: string;
  /**
   * [可选] 姓（Last Name），最大 32 字符。
   * 查询参数：`ln`；类型：`string`；枚举：无；默认值：无
   */
  ln?: string;
  /**
   * [可选] 邮寄地址（Mailing Address），最大 128 字符。
   * 查询参数：`ad`；类型：`string`；枚举：无；默认值：无
   */
  ad?: string;
  /**
   * [可选] 邮寄城市（Mailing City），最大 64 字符。
   * 查询参数：`cy`；类型：`string`；枚举：无；默认值：无
   */
  cy?: string;
  /**
   * [可选] 邮寄州/省/地区，最大 64 字符；US/CA 须使用正确缩写。
   * 查询参数：`st`；类型：`string`；枚举：无；默认值：无
   */
  st?: string;
  /**
   * [可选] 邮寄邮编，最大 16 字符。
   * 查询参数：`zp`；类型：`string`；枚举：无；默认值：无
   */
  zp?: string;
  /**
   * [可选] 邮寄国家两位缩写，最大 4 字符。
   * 查询参数：`ct`；类型：`string`；枚举：无；默认值：无
   */
  ct?: string;
  /**
   * [可选] 联系邮箱地址，最大 128 字符。
   * 查询参数：`em`；类型：`string`；枚举：无；默认值：无
   */
  em?: string;
  /**
   * [可选] 联系电话，最大 32 字符；推荐 +CC.NSN，+ 需编码为 %2B。
   * 查询参数：`ph`；类型：`string`；枚举：无；默认值：无
   */
  ph?: string;
  /**
   * [可选] 昵称（Nickname），最大 24 字符。
   * 查询参数：`nn`；类型：`string`；枚举：无；默认值：无
   */
  nn?: string;
  /**
   * [可选] 公司（Company），最大 64 字符。
   * 查询参数：`cp`；类型：`string`；枚举：无；默认值：无
   */
  cp?: string;
  /**
   * [可选] 邮寄地址第二行，最大 128 字符。
   * 查询参数：`ad2`；类型：`string`；枚举：无；默认值：无
   */
  ad2?: string;
  /**
   * [可选] 传真，最大 32 字符；推荐 +CC.NSN，+ 需编码为 %2B。
   * 查询参数：`fx`；类型：`string`；枚举：无；默认值：无
   */
  fx?: string;
  /**
   * [可选] .US Nexus Category（3 字符缩写），注册 .us 时必填。
   * 查询参数：`usnc`；类型：`string`；枚举：无；默认值：无
   */
  usnc?: string;
  /**
   * [可选] .US Application Purpose（2 字符缩写），注册 .us 时必填。
   * 查询参数：`usap`；类型：`string`；枚举：无；默认值：无
   */
  usap?: string;
  /**
   * [可选] .EU 公民身份国家两位缩写；注册 .eu 且未传 contact_id 时必填。
   * 查询参数：`eucs`；类型：`string`；枚举：无；默认值：无
   */
  eucs?: string;
  /**
   * [可选] NameSilo 内部联系人档案 ID（通过 contactList / getAccountContacts 获取），可替代上面的 WHOIS 字段。
   * 查询参数：`contact_id`；类型：`string | number`；枚举：无；默认值：无
   * 若传入无效的 contact_id，返回 302：订单成功但使用账号默认联系人档案。
   * .ca 域名须使用已配置 .ca 信息且 legal type 为 Individual 的联系人 ID，或账号存在 Default .ca Profile。
   */
  contact_id?: string | number;
}

/**
 * 出参（reply 节点）：`transferDomain` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<TransferDomainReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：TransferDomainReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/transfer-domain, https://www.namesilo.com/api-reference#transfers/transfer-domain
 */
export interface TransferDomainReply extends NameSiloReplyBase {
  /**
   * 处理结果说明（如 "Your domain transfer was successfully processed."）。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
  /**
   * 转入的域名。
   * 类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * 订单金额（美元，示例为 "7.77" 或 7.77）。
   * 类型：`string | number`；枚举：无；默认值：无
   */
  order_amount: string | number;
}

/**
 * `GET /api/transferDomain` 的完整返回值类型：`NameSiloResponse<TransferDomainReply>`。
 * 入参：TransferDomainParams；出参：TransferDomainReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/transfer-domain, https://www.namesilo.com/api-reference#transfers/transfer-domain
 */
export type TransferDomainResponse = NameSiloResponse<TransferDomainReply>;

/**
 * 入参：`whoisInfo`（Whois）—— 获取域名的 WHOIS 基础信息。
 * 接口路径：GET /api/whoisInfo（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#domains/whois
 */
export interface WhoisInfoParams {
  /**
   * [必填] 要查询的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`whoisInfo` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<WhoisInfoReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：WhoisInfoReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#domains/whois
 */
export interface WhoisInfoReply extends NameSiloReplyBase {
  /**
   * 查询的域名。
   * 类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * 是否已注册。
   * 类型：`NameSiloLowerYesNo`；枚举：'yes' | 'no'；默认值：无
   */
  registered: NameSiloLowerYesNo;
  /**
   * WHOIS 记录最后变更日期（YYYY-MM-DD）。
   * 类型：`string`；枚举：无；默认值：无
   */
  changed: string;
  /**
   * 注册日期（YYYY-MM-DD）。
   * 类型：`string`；枚举：无；默认值：无
   */
  created: string;
  /**
   * 到期日期（YYYY-MM-DD）。
   * 类型：`string`；枚举：无；默认值：无
   */
  expires: string;
  /**
   * 注册商名称（示例 "Namesilo LLC"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  registrar: string;
}

/**
 * `GET /api/whoisInfo` 的完整返回值类型：`NameSiloResponse<WhoisInfoReply>`。
 * 入参：WhoisInfoParams；出参：WhoisInfoReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#domains/whois
 */
export type WhoisInfoResponse = NameSiloResponse<WhoisInfoReply>;

/**
 * 入参：`configureEmailForward`（Add or modify an email forward for your domain）—— 为域名新建或修改邮箱转发。
 * 接口路径：GET /api/configureEmailForward（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#email/configure-email-forward, https://www.namesilo.com/api-reference#forwarding/configure-email-forwards
 */
export interface ConfigureEmailForwardParams {
  /**
   * [必填] 邮箱转发所属的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 要创建/修改的邮箱前缀（如 test）；可用 "*" 表示 catch-all 地址。
   * 查询参数：`email`；类型：`string`；枚举：无；默认值：无
   */
  email: string;
  /**
   * [必填] 第 1 个目标转发邮箱地址。
   * 查询参数：`forward1`；类型：`string`；枚举：无；默认值：无
   */
  forward1: string;
  /**
   * [可选] 第 2 个目标转发邮箱地址。
   * 查询参数：`forward2`；类型：`string`；枚举：无；默认值：无
   */
  forward2?: string;
  /**
   * [可选] 第 3 个目标转发邮箱地址。
   * 查询参数：`forward3`；类型：`string`；枚举：无；默认值：无
   */
  forward3?: string;
  /**
   * [可选] 第 4 个目标转发邮箱地址。
   * 查询参数：`forward4`；类型：`string`；枚举：无；默认值：无
   */
  forward4?: string;
  /**
   * [可选] 第 5 个目标转发邮箱地址（forward2-5 共最多 4 个附加地址）。
   * 查询参数：`forward5`；类型：`string`；枚举：无；默认值：无
   */
  forward5?: string;
}

/**
 * 出参（reply 节点）：`configureEmailForward` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ConfigureEmailForwardReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ConfigureEmailForwardReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#email/configure-email-forward, https://www.namesilo.com/api-reference#forwarding/configure-email-forwards
 */
export interface ConfigureEmailForwardReply extends NameSiloReplyBase {
  /**
   * 操作结果提示（如 "test@domain.com has been successfully ("created" or "changed")"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
}

/**
 * `GET /api/configureEmailForward` 的完整返回值类型：`NameSiloResponse<ConfigureEmailForwardReply>`。
 * 入参：ConfigureEmailForwardParams；出参：ConfigureEmailForwardReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#email/configure-email-forward, https://www.namesilo.com/api-reference#forwarding/configure-email-forwards
 */
export type ConfigureEmailForwardResponse = NameSiloResponse<ConfigureEmailForwardReply>;

/**
 * 入参：`deleteEmailForward`（Delete an email forward for your domain）—— 删除域名的邮箱转发配置。
 * 接口路径：GET /api/deleteEmailForward（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#email/delete-email-forward, https://www.namesilo.com/api-reference#forwarding/delete-email-forwards
 */
export interface DeleteEmailForwardParams {
  /**
   * [必填] 邮箱转发所属的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 要删除的邮箱前缀（如 test，对应 test@domain.com）。
   * 查询参数：`email`；类型：`string`；枚举：无；默认值：无
   */
  email: string;
}

/**
 * 出参（reply 节点）：`deleteEmailForward` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DeleteEmailForwardReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DeleteEmailForwardReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#email/delete-email-forward, https://www.namesilo.com/api-reference#forwarding/delete-email-forwards
 */
export interface DeleteEmailForwardReply extends NameSiloReplyBase {
  /**
   * 操作结果提示（如 "test@domain.com has been deleted"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
}

/**
 * `GET /api/deleteEmailForward` 的完整返回值类型：`NameSiloResponse<DeleteEmailForwardReply>`。
 * 入参：DeleteEmailForwardParams；出参：DeleteEmailForwardReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#email/delete-email-forward, https://www.namesilo.com/api-reference#forwarding/delete-email-forwards
 */
export type DeleteEmailForwardResponse = NameSiloResponse<DeleteEmailForwardReply>;

/**
 * 入参：`emailVerification`（Verify a Registrant email address）—— 按 ICANN 要求向域名注册人发送邮箱验证邮件。
 * 接口路径：GET /api/emailVerification（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#email/email-verification
 */
export interface EmailVerificationParams {
  /**
   * [必填] 要验证的邮箱地址。
   * 查询参数：`email`；类型：`string`；枚举：无；默认值：无
   */
  email: string;
}

/**
 * 出参（reply 节点）：`emailVerification` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<EmailVerificationReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：EmailVerificationReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#email/email-verification
 */
export interface EmailVerificationReply extends NameSiloReplyBase {
  /**
   * 操作结果提示（如 "The verification email has been sent"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
}

/**
 * `GET /api/emailVerification` 的完整返回值类型：`NameSiloResponse<EmailVerificationReply>`。
 * 入参：EmailVerificationParams；出参：EmailVerificationReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#email/email-verification
 */
export type EmailVerificationResponse = NameSiloResponse<EmailVerificationReply>;

/**
 * 入参：`listEmailForwards`（View the email forwards for your domain）—— 列出域名的全部邮箱转发配置。
 * 接口路径：GET /api/listEmailForwards（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#email/list-email-forwards, https://www.namesilo.com/api-reference#forwarding/list-email-forwards
 */
export interface ListEmailForwardsParams {
  /**
   * [必填] 要查询的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`listEmailForwards` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ListEmailForwardsReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ListEmailForwardsReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#email/list-email-forwards, https://www.namesilo.com/api-reference#forwarding/list-email-forwards
 */
export interface ListEmailForwardsReply extends NameSiloReplyBase {
  /**
   * 邮箱转发地址列表。
   * 类型：`NameSiloEmailForwardAddress[]`；枚举：无；默认值：无
   */
  addresses: NameSiloEmailForwardAddress[];
}

/**
 * `GET /api/listEmailForwards` 的完整返回值类型：`NameSiloResponse<ListEmailForwardsReply>`。
 * 入参：ListEmailForwardsParams；出参：ListEmailForwardsReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#email/list-email-forwards, https://www.namesilo.com/api-reference#forwarding/list-email-forwards
 */
export type ListEmailForwardsResponse = NameSiloResponse<ListEmailForwardsReply>;

/**
 * 入参：`registrantVerificationStatus`（View the verification status of any Registrant email addresses）—— 查看注册人邮箱地址的验证状态。
 * 接口路径：GET /api/registrantVerificationStatus（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#email/registrant-verification-status
 */
export interface RegistrantVerificationStatusParams {
  /**
   * [可选] 按指定邮箱地址过滤结果；不传则返回全部注册人邮箱状态。
   * 查询参数：`email`；类型：`string`；枚举：无；默认值：无
   */
  email?: string;
}

/**
 * 出参（reply 节点）：`registrantVerificationStatus` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<RegistrantVerificationStatusReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：RegistrantVerificationStatusReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#email/registrant-verification-status
 */
export interface RegistrantVerificationStatusReply extends NameSiloReplyBase {
  /**
   * 邮箱验证状态列表。
   * 类型：`NameSiloRegistrantVerificationItem[]`；枚举：无；默认值：无
   */
  email: NameSiloRegistrantVerificationItem[];
}

/**
 * `GET /api/registrantVerificationStatus` 的完整返回值类型：`NameSiloResponse<RegistrantVerificationStatusReply>`。
 * 入参：RegistrantVerificationStatusParams；出参：RegistrantVerificationStatusReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#email/registrant-verification-status
 */
export type RegistrantVerificationStatusResponse = NameSiloResponse<RegistrantVerificationStatusReply>;

/**
 * 入参：`transferUpdateResendAdminEmail`（Transfer Update (Re-Send Administrative Email Verification)）—— 重新发送管理联系人邮箱验证邮件以继续域名转入。
 * 接口路径：GET /api/transferUpdateResendAdminEmail（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#email/transfer-update, https://www.namesilo.com/api-reference#transfers/transfer-update-resend-admin-email
 */
export interface TransferUpdateResendAdminEmailParams {
  /**
   * [必填] 正在转入的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`transferUpdateResendAdminEmail` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<TransferUpdateResendAdminEmailReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：TransferUpdateResendAdminEmailReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#email/transfer-update, https://www.namesilo.com/api-reference#transfers/transfer-update-resend-admin-email
 */
export interface TransferUpdateResendAdminEmailReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/transferUpdateResendAdminEmail` 的完整返回值类型：`NameSiloResponse<TransferUpdateResendAdminEmailReply>`。
 * 入参：TransferUpdateResendAdminEmailParams；出参：TransferUpdateResendAdminEmailReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#email/transfer-update, https://www.namesilo.com/api-reference#transfers/transfer-update-resend-admin-email
 */
export type TransferUpdateResendAdminEmailResponse = NameSiloResponse<TransferUpdateResendAdminEmailReply>;

/**
 * 入参：`marketplaceActiveSalesOverview`（View all of your active Marketplace sales）—— 列出账户中所有正在进行的 Marketplace 出售信息。
 * 接口路径：GET /api/marketplaceActiveSalesOverview（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-active-sales-overview
 */
export interface MarketplaceActiveSalesOverviewParams {
  /** 该操作无业务入参；仅需公共参数 `version`、`type`、`key`。 */
}

/**
 * 出参（reply 节点）：`marketplaceActiveSalesOverview` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<MarketplaceActiveSalesOverviewReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：MarketplaceActiveSalesOverviewReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#marketplace/marketplace-active-sales-overview
 */
export interface MarketplaceActiveSalesOverviewReply extends NameSiloReplyBase {
  /**
   * 在售域名明细列表。
   * 类型：`NameSiloMarketplaceSaleDetail[]`；枚举：无；默认值：无
   */
  sale_details: NameSiloMarketplaceSaleDetail[];
}

/**
 * `GET /api/marketplaceActiveSalesOverview` 的完整返回值类型：`NameSiloResponse<MarketplaceActiveSalesOverviewReply>`。
 * 入参：MarketplaceActiveSalesOverviewParams；出参：MarketplaceActiveSalesOverviewReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-active-sales-overview
 */
export type MarketplaceActiveSalesOverviewResponse = NameSiloResponse<MarketplaceActiveSalesOverviewReply>;

/**
 * 入参：`marketplaceAddOrModifySale`（Allows you to add a new Marketplace sale or modify an existing sale）—— 新增或修改 Marketplace 域名出售。
 * 接口路径：GET /api/marketplaceAddOrModifySale（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-add-modify-sale
 * 注意：使用本 API 即表示同意 NameSilo 条款与 Marketplace 条款。
 */
export interface MarketplaceAddOrModifySaleParams {
  /**
   * [必填] 要新增或修改出售的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 操作类型。
   * 查询参数：`action`；类型：`NameSiloMarketplaceAction`；枚举：'add' | 'modify'；默认值：无
   */
  action: NameSiloMarketplaceAction;
  /**
   * [可选] 出售类型；仅 action=add 时必填。
   * 查询参数：`sale_type`；类型：`NameSiloMarketplaceSaleType`；枚举：'offer_counter_offer' | 'auction'；默认值：无
   */
  sale_type?: NameSiloMarketplaceSaleType;
  /**
   * [可选] 保留价格。
   * 查询参数：`reserve`；类型：`string | number`；枚举：无；默认值：无
   */
  reserve?: string | number;
  /**
   * [可选] 是否公开展示保留价。
   * 查询参数：`show_reserve`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'（不传为否）
   */
  show_reserve?: NameSiloFlag;
  /**
   * [可选] 拍卖时是否允许低于保留价的出价。
   * 查询参数：`allow_bids_under_reserve`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  allow_bids_under_reserve?: NameSiloFlag;
  /**
   * [可选] 立即购买价（BIN）。
   * 查询参数：`buy_now`；类型：`string | number`；枚举：无；默认值：无
   */
  buy_now?: string | number;
  /**
   * [可选] 是否向买家提供分期付款。
   * 查询参数：`payment_plan_offered`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  payment_plan_offered?: NameSiloFlag;
  /**
   * [可选] 分期付款最长月数。
   * 查询参数：`payment_plan_months`；类型：`number`；枚举：1-12 的整数；默认值：无
   */
  payment_plan_months?: number;
  /**
   * [可选] 分期付款最低首付金额。
   * 查询参数：`payment_plan_down_payment`；类型：`string | number`；枚举：无；默认值：无
   */
  payment_plan_down_payment?: string | number;
  /**
   * [可选] 出售结束时间，格式 YYYY-MM-DD HH:MM:SS。
   * 查询参数：`end_date`；类型：`string`；枚举：无；默认值：无
   */
  end_date?: string;
  /**
   * [可选] 是否由系统自动应用最大允许结束时间。
   * 查询参数：`end_date_use_maximum`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  end_date_use_maximum?: NameSiloFlag;
  /**
   * [可选] 新增时是否通知曾出价/报价的买家。
   * 查询参数：`notify_buyers`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  notify_buyers?: NameSiloFlag;
  /**
   * [可选] Marketplace 分类 ID（见官网 /popups/mp_cats.php）。
   * 查询参数：`category1`；类型：`number | string`；枚举：无；默认值：无
   */
  category1?: number | string;
  /**
   * [可选] 用于出售竞价/报价页的 URL 编码描述。
   * 查询参数：`description`；类型：`string`；枚举：无；默认值：无
   */
  description?: string;
  /**
   * [可选] 新增时是否使用 "For Sale" 着陆页。
   * 查询参数：`use_for_sale_landing_page`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  use_for_sale_landing_page?: NameSiloFlag;
  /**
   * [可选] 新增并选择着陆页时，是否将域名改为 NameSilo NameServer。
   * 查询参数：`mp_use_our_nameservers`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  mp_use_our_nameservers?: NameSiloFlag;
  /**
   * [可选] 为出售页面设置访问密码。
   * 查询参数：`password`；类型：`string`；枚举：无；默认值：无
   */
  password?: string;
  /**
   * [可选] 传 1 取消出售。
   * 查询参数：`cancel_sale`；类型：`NameSiloFlag`；枚举：'1'；默认值：不取消
   */
  cancel_sale?: NameSiloFlag;
}

/**
 * 出参（reply 节点）：`marketplaceAddOrModifySale` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<MarketplaceAddOrModifySaleReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：MarketplaceAddOrModifySaleReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#marketplace/marketplace-add-modify-sale
 */
export interface MarketplaceAddOrModifySaleReply extends NameSiloReplyBase {
  /**
   * 操作结果提示（如 "Your selected domains have been added to our marketplace!"）。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
}

/**
 * `GET /api/marketplaceAddOrModifySale` 的完整返回值类型：`NameSiloResponse<MarketplaceAddOrModifySaleReply>`。
 * 入参：MarketplaceAddOrModifySaleParams；出参：MarketplaceAddOrModifySaleReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-add-modify-sale
 */
export type MarketplaceAddOrModifySaleResponse = NameSiloResponse<MarketplaceAddOrModifySaleReply>;

/**
 * 入参：`marketplaceLandingPageUpdate`（Allows you to update the appearance of your Marketplace Landing Page）—— 配置 Marketplace 出售着陆页的展示选项。
 * 接口路径：GET /api/marketplaceLandingPageUpdate（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-landing-page-update
 */
export interface MarketplaceLandingPageUpdateParams {
  /**
   * [必填] 要更新着陆页的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [可选] 着陆页模板编号。
   * 查询参数：`mp_template`；类型：`NameSiloLandingPageTemplate`；枚举：'1' | '2' | '3' | '4' | '5'；默认值：无
   */
  mp_template?: NameSiloLandingPageTemplate;
  /**
   * [可选] （已废弃）背景色十六进制值；目前仅模板 2 适用。
   * 查询参数：`mp_bgcolor`；类型：`string`；枚举：无；默认值：无
   */
  mp_bgcolor?: string;
  /**
   * [可选] （已废弃）字体颜色十六进制值；目前仅模板 2 或 3 适用。
   * 查询参数：`mp_textcolor`；类型：`string`；枚举：无；默认值：无
   */
  mp_textcolor?: string;
  /**
   * [可选] 若有 BIN 价格，是否显示 "Buy Now" 按钮。
   * 查询参数：`mp_show_buy_now`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  mp_show_buy_now?: NameSiloFlag;
  /**
   * [可选] 是否显示指向出售页的 "More Info" 按钮。
   * 查询参数：`mp_show_more_info`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  mp_show_more_info?: NameSiloFlag;
  /**
   * [可选] 是否显示域名年续费价格。
   * 查询参数：`mp_show_renewal_price`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  mp_show_renewal_price?: NameSiloFlag;
  /**
   * [可选] （已废弃）是否显示账户中其他在售域名。
   * 查询参数：`mp_show_other_for_sale`；类型：`NameSiloFlag`；枚举：'1'=是；'0'=否；默认值：'0'
   */
  mp_show_other_for_sale?: NameSiloFlag;
  /**
   * [可选] （已废弃）其他在售域名的链接模式。
   * 查询参数：`mp_other_domain_links`；类型：`NameSiloOtherDomainLinks`；枚举：'none' | 'domain' | 'sale_page'；默认值：无
   */
  mp_other_domain_links?: NameSiloOtherDomainLinks;
  /**
   * [可选] 着陆页 URL 编码描述文本。
   * 查询参数：`mp_message`；类型：`string`；枚举：无；默认值：无
   */
  mp_message?: string;
}

/**
 * 出参（reply 节点）：`marketplaceLandingPageUpdate` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<MarketplaceLandingPageUpdateReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：MarketplaceLandingPageUpdateReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#marketplace/marketplace-landing-page-update
 */
export interface MarketplaceLandingPageUpdateReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/marketplaceLandingPageUpdate` 的完整返回值类型：`NameSiloResponse<MarketplaceLandingPageUpdateReply>`。
 * 入参：MarketplaceLandingPageUpdateParams；出参：MarketplaceLandingPageUpdateReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-landing-page-update
 */
export type MarketplaceLandingPageUpdateResponse = NameSiloResponse<MarketplaceLandingPageUpdateReply>;

/**
 * 入参：`addRegisteredNameServer`（Add a Registered NameServer）—— 为域名新增一个 Registered NameServer（自定义 DNS 主机）。
 * 接口路径：GET /api/addRegisteredNameServer（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#nameserver/add-registered-nameserver
 */
export interface AddRegisteredNameServerParams {
  /**
   * [必填] 关联的域名（示例请求中传入）。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 新 Registered NameServer 的主机名（不包含域名部分，如 ns5）。
   * 查询参数：`new_host`；类型：`string`；枚举：无；默认值：无
   */
  new_host: string;
  /**
   * [必填] 新 Registered NameServer 的 IP 地址。
   * 查询参数：`ip1`；类型：`string`；枚举：无；默认值：无
   */
  ip1: string;
  /**
   * [可选] 附加 IP 地址 2（ip2-ip13）。
   * 查询参数：`ip2`；类型：`string`；枚举：无；默认值：无
   */
  ip2?: string;
  /**
   * [可选] 附加 IP 地址 3（ip2-ip13）。
   * 查询参数：`ip3`；类型：`string`；枚举：无；默认值：无
   */
  ip3?: string;
  /**
   * [可选] 附加 IP 地址 4（ip2-ip13）。
   * 查询参数：`ip4`；类型：`string`；枚举：无；默认值：无
   */
  ip4?: string;
  /**
   * [可选] 附加 IP 地址 5（ip2-ip13）。
   * 查询参数：`ip5`；类型：`string`；枚举：无；默认值：无
   */
  ip5?: string;
  /**
   * [可选] 附加 IP 地址 6（ip2-ip13）。
   * 查询参数：`ip6`；类型：`string`；枚举：无；默认值：无
   */
  ip6?: string;
  /**
   * [可选] 附加 IP 地址 7（ip2-ip13）。
   * 查询参数：`ip7`；类型：`string`；枚举：无；默认值：无
   */
  ip7?: string;
  /**
   * [可选] 附加 IP 地址 8（ip2-ip13）。
   * 查询参数：`ip8`；类型：`string`；枚举：无；默认值：无
   */
  ip8?: string;
  /**
   * [可选] 附加 IP 地址 9（ip2-ip13）。
   * 查询参数：`ip9`；类型：`string`；枚举：无；默认值：无
   */
  ip9?: string;
  /**
   * [可选] 附加 IP 地址 10（ip2-ip13）。
   * 查询参数：`ip10`；类型：`string`；枚举：无；默认值：无
   */
  ip10?: string;
  /**
   * [可选] 附加 IP 地址 11（ip2-ip13）。
   * 查询参数：`ip11`；类型：`string`；枚举：无；默认值：无
   */
  ip11?: string;
  /**
   * [可选] 附加 IP 地址 12（ip2-ip13）。
   * 查询参数：`ip12`；类型：`string`；枚举：无；默认值：无
   */
  ip12?: string;
  /**
   * [可选] 附加 IP 地址 13（ip2-ip13）。
   * 查询参数：`ip13`；类型：`string`；枚举：无；默认值：无
   */
  ip13?: string;
}

/**
 * 出参（reply 节点）：`addRegisteredNameServer` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<AddRegisteredNameServerReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：AddRegisteredNameServerReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#nameserver/add-registered-nameserver
 */
export interface AddRegisteredNameServerReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/addRegisteredNameServer` 的完整返回值类型：`NameSiloResponse<AddRegisteredNameServerReply>`。
 * 入参：AddRegisteredNameServerParams；出参：AddRegisteredNameServerReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#nameserver/add-registered-nameserver
 */
export type AddRegisteredNameServerResponse = NameSiloResponse<AddRegisteredNameServerReply>;

/**
 * 入参：`changeNameServers`（Change NameServers）—— 修改一个或多个域名的 NameServer，须提供 2 至 13 个。
 * 接口路径：GET /api/changeNameServers（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#nameserver/change-nameserver
 * 注意：必须提供 2 到 13 个 NameServer；重复修改失败次数达到上限会返回 270。
 */
export interface ChangeNameServersParams {
  /**
   * [必填] 逗号分隔的域名列表，单次最多 200 个。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] NameServer 1（必填）。
   * 查询参数：`ns1`；类型：`string`；枚举：无；默认值：无
   */
  ns1: string;
  /**
   * [必填] NameServer 2（必填）。
   * 查询参数：`ns2`；类型：`string`；枚举：无；默认值：无
   */
  ns2: string;
  /**
   * [可选] 自定义 NameServer 3（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns3`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns3?: string;
  /**
   * [可选] 自定义 NameServer 4（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns4`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns4?: string;
  /**
   * [可选] 自定义 NameServer 5（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns5`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns5?: string;
  /**
   * [可选] 自定义 NameServer 6（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns6`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns6?: string;
  /**
   * [可选] 自定义 NameServer 7（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns7`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns7?: string;
  /**
   * [可选] 自定义 NameServer 8（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns8`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns8?: string;
  /**
   * [可选] 自定义 NameServer 9（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns9`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns9?: string;
  /**
   * [可选] 自定义 NameServer 10（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns10`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns10?: string;
  /**
   * [可选] 自定义 NameServer 11（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns11`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns11?: string;
  /**
   * [可选] 自定义 NameServer 12（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns12`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns12?: string;
  /**
   * [可选] 自定义 NameServer 13（共可传 ns1-ns13，最多 13 个）。
   * 查询参数：`ns13`；类型：`string`；枚举：无；默认值：无
   * 至少提供 2 个 NameServer；所有 NameServer 必须已在对应注册局存在；否则返回 301，域名仍注册成功但使用 NameSilo 默认 NameServer。
   */
  ns13?: string;
}

/**
 * 出参（reply 节点）：`changeNameServers` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ChangeNameServersReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ChangeNameServersReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#nameserver/change-nameserver
 */
export interface ChangeNameServersReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/changeNameServers` 的完整返回值类型：`NameSiloResponse<ChangeNameServersReply>`。
 * 入参：ChangeNameServersParams；出参：ChangeNameServersReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#nameserver/change-nameserver
 */
export type ChangeNameServersResponse = NameSiloResponse<ChangeNameServersReply>;

/**
 * 入参：`deleteRegisteredNameServer`（Delete a Registered NameServer）—— 删除域名下的一个 Registered NameServer。
 * 接口路径：GET /api/deleteRegisteredNameServer（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#nameserver/delete-registered-nameserver
 */
export interface DeleteRegisteredNameServerParams {
  /**
   * [必填] 关联的域名（示例请求中传入）。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 要删除的 Registered NameServer 主机名（不包含域名部分）。
   * 查询参数：`current_host`；类型：`string`；枚举：无；默认值：无
   */
  current_host: string;
}

/**
 * 出参（reply 节点）：`deleteRegisteredNameServer` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<DeleteRegisteredNameServerReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：DeleteRegisteredNameServerReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#nameserver/delete-registered-nameserver
 */
export interface DeleteRegisteredNameServerReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/deleteRegisteredNameServer` 的完整返回值类型：`NameSiloResponse<DeleteRegisteredNameServerReply>`。
 * 入参：DeleteRegisteredNameServerParams；出参：DeleteRegisteredNameServerReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#nameserver/delete-registered-nameserver
 */
export type DeleteRegisteredNameServerResponse = NameSiloResponse<DeleteRegisteredNameServerReply>;

/**
 * 入参：`listRegisteredNameServers`（List Registered NameServers）—— 列出域名关联的 Registered NameServer 及其 IP。
 * 接口路径：GET /api/listRegisteredNameServers（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#nameserver/list-registered-nameservers
 */
export interface ListRegisteredNameServersParams {
  /**
   * [必填] 要查询的域名（示例请求中传入）。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`listRegisteredNameServers` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ListRegisteredNameServersReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ListRegisteredNameServersReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#nameserver/list-registered-nameservers
 */
export interface ListRegisteredNameServersReply extends NameSiloReplyBase {
  /**
   * Registered NameServer 列表。
   * 类型：`NameSiloRegisteredNameServer[]`；枚举：无；默认值：无
   */
  hosts: NameSiloRegisteredNameServer[];
}

/**
 * `GET /api/listRegisteredNameServers` 的完整返回值类型：`NameSiloResponse<ListRegisteredNameServersReply>`。
 * 入参：ListRegisteredNameServersParams；出参：ListRegisteredNameServersReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#nameserver/list-registered-nameservers
 */
export type ListRegisteredNameServersResponse = NameSiloResponse<ListRegisteredNameServersReply>;

/**
 * 入参：`modifyRegisteredNameServer`（Modify a Registered NameServer）—— 修改域名下已有 Registered NameServer 的主机名与 IP。
 * 接口路径：GET /api/modifyRegisteredNameServer（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#nameserver/modify-registered-nameserver
 */
export interface ModifyRegisteredNameServerParams {
  /**
   * [必填] 关联的域名（示例请求中传入）。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] 当前 Registered NameServer 主机名（不含域名部分）。
   * 查询参数：`current_host`；类型：`string`；枚举：无；默认值：无
   */
  current_host: string;
  /**
   * [必填] 修改后的新主机名（不含域名部分）。
   * 查询参数：`new_host`；类型：`string`；枚举：无；默认值：无
   */
  new_host: string;
  /**
   * [必填] IP 地址。
   * 查询参数：`ip1`；类型：`string`；枚举：无；默认值：无
   */
  ip1: string;
  /**
   * [可选] 附加 IP 地址 2（ip2-ip13）。
   * 查询参数：`ip2`；类型：`string`；枚举：无；默认值：无
   */
  ip2?: string;
  /**
   * [可选] 附加 IP 地址 3（ip2-ip13）。
   * 查询参数：`ip3`；类型：`string`；枚举：无；默认值：无
   */
  ip3?: string;
  /**
   * [可选] 附加 IP 地址 4（ip2-ip13）。
   * 查询参数：`ip4`；类型：`string`；枚举：无；默认值：无
   */
  ip4?: string;
  /**
   * [可选] 附加 IP 地址 5（ip2-ip13）。
   * 查询参数：`ip5`；类型：`string`；枚举：无；默认值：无
   */
  ip5?: string;
  /**
   * [可选] 附加 IP 地址 6（ip2-ip13）。
   * 查询参数：`ip6`；类型：`string`；枚举：无；默认值：无
   */
  ip6?: string;
  /**
   * [可选] 附加 IP 地址 7（ip2-ip13）。
   * 查询参数：`ip7`；类型：`string`；枚举：无；默认值：无
   */
  ip7?: string;
  /**
   * [可选] 附加 IP 地址 8（ip2-ip13）。
   * 查询参数：`ip8`；类型：`string`；枚举：无；默认值：无
   */
  ip8?: string;
  /**
   * [可选] 附加 IP 地址 9（ip2-ip13）。
   * 查询参数：`ip9`；类型：`string`；枚举：无；默认值：无
   */
  ip9?: string;
  /**
   * [可选] 附加 IP 地址 10（ip2-ip13）。
   * 查询参数：`ip10`；类型：`string`；枚举：无；默认值：无
   */
  ip10?: string;
  /**
   * [可选] 附加 IP 地址 11（ip2-ip13）。
   * 查询参数：`ip11`；类型：`string`；枚举：无；默认值：无
   */
  ip11?: string;
  /**
   * [可选] 附加 IP 地址 12（ip2-ip13）。
   * 查询参数：`ip12`；类型：`string`；枚举：无；默认值：无
   */
  ip12?: string;
  /**
   * [可选] 附加 IP 地址 13（ip2-ip13）。
   * 查询参数：`ip13`；类型：`string`；枚举：无；默认值：无
   */
  ip13?: string;
}

/**
 * 出参（reply 节点）：`modifyRegisteredNameServer` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<ModifyRegisteredNameServerReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：ModifyRegisteredNameServerReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#nameserver/modify-registered-nameserver
 */
export interface ModifyRegisteredNameServerReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/modifyRegisteredNameServer` 的完整返回值类型：`NameSiloResponse<ModifyRegisteredNameServerReply>`。
 * 入参：ModifyRegisteredNameServerParams；出参：ModifyRegisteredNameServerReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#nameserver/modify-registered-nameserver
 */
export type ModifyRegisteredNameServerResponse = NameSiloResponse<ModifyRegisteredNameServerReply>;

/**
 * 入参：`portfolioAdd`（Add a portfolio）—— 在账户中新建域名组合。
 * 接口路径：GET /api/portfolioAdd（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-add
 */
export interface PortfolioAddParams {
  /**
   * [必填] URL 编码后的组合名称。
   * 查询参数：`portfolio`；类型：`string`；枚举：无；默认值：无
   */
  portfolio: string;
}

/**
 * 出参（reply 节点）：`portfolioAdd` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<PortfolioAddReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：PortfolioAddReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#portfolio/portfolio-add
 */
export interface PortfolioAddReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/portfolioAdd` 的完整返回值类型：`NameSiloResponse<PortfolioAddReply>`。
 * 入参：PortfolioAddParams；出参：PortfolioAddReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-add
 */
export type PortfolioAddResponse = NameSiloResponse<PortfolioAddReply>;

/**
 * 入参：`portfolioDelete`（Delete a portfolio）—— 删除账户中的一个域名组合。
 * 接口路径：GET /api/portfolioDelete（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-delete
 */
export interface PortfolioDeleteParams {
  /**
   * [必填] URL 编码后的组合名称。
   * 查询参数：`portfolio`；类型：`string`；枚举：无；默认值：无
   */
  portfolio: string;
}

/**
 * 出参（reply 节点）：`portfolioDelete` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<PortfolioDeleteReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：PortfolioDeleteReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#portfolio/portfolio-delete
 */
export interface PortfolioDeleteReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/portfolioDelete` 的完整返回值类型：`NameSiloResponse<PortfolioDeleteReply>`。
 * 入参：PortfolioDeleteParams；出参：PortfolioDeleteReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-delete
 */
export type PortfolioDeleteResponse = NameSiloResponse<PortfolioDeleteReply>;

/**
 * 入参：`portfolioDomainAssociate`（Assign a domain to a portfolio）—— 将最多 200 个域名分配到指定组合。
 * 接口路径：GET /api/portfolioDomainAssociate（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-domain-associate
 */
export interface PortfolioDomainAssociateParams {
  /**
   * [必填] URL 编码后的组合名称。
   * 查询参数：`portfolio`；类型：`string`；枚举：无；默认值：无
   */
  portfolio: string;
  /**
   * [必填] 逗号分隔的域名列表，最多 200 个。
   * 查询参数：`domains`；类型：`string`；枚举：无；默认值：无
   */
  domains: string;
}

/**
 * 出参（reply 节点）：`portfolioDomainAssociate` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<PortfolioDomainAssociateReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：PortfolioDomainAssociateReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#portfolio/portfolio-domain-associate
 */
export interface PortfolioDomainAssociateReply extends NameSiloReplyBase {
  /**
   * 操作结果提示（如 "All supplied domains belonging to your account have been updated."）。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
}

/**
 * `GET /api/portfolioDomainAssociate` 的完整返回值类型：`NameSiloResponse<PortfolioDomainAssociateReply>`。
 * 入参：PortfolioDomainAssociateParams；出参：PortfolioDomainAssociateReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-domain-associate
 */
export type PortfolioDomainAssociateResponse = NameSiloResponse<PortfolioDomainAssociateReply>;

/**
 * 入参：`portfolioList`（View active portfolios）—— 列出账户中所有有效组合。
 * 接口路径：GET /api/portfolioList（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-list
 */
export interface PortfolioListParams {
  /** 该操作无业务入参；仅需公共参数 `version`、`type`、`key`。 */
}

/**
 * 出参（reply 节点）：`portfolioList` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<PortfolioListReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：PortfolioListReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#portfolio/portfolio-list
 */
export interface PortfolioListReply extends NameSiloReplyBase {
  /**
   * 组合名称列表。
   * 类型：`string[]`；枚举：无；默认值：无
   */
  portfolios: string[];
}

/**
 * `GET /api/portfolioList` 的完整返回值类型：`NameSiloResponse<PortfolioListReply>`。
 * 入参：PortfolioListParams；出参：PortfolioListReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-list
 */
export type PortfolioListResponse = NameSiloResponse<PortfolioListReply>;

/**
 * 入参：`addPrivacy`（Add WHOIS Privacy）—— 为域名开启 WHOIS 隐私保护。
 * 接口路径：GET /api/addPrivacy（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#privacy/add-privacy
 * 注意：域名已启用隐私时返回响应码 255，未做更新。
 */
export interface AddPrivacyParams {
  /**
   * [必填] 要开启隐私的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`addPrivacy` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<AddPrivacyReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：AddPrivacyReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#privacy/add-privacy
 */
export interface AddPrivacyReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/addPrivacy` 的完整返回值类型：`NameSiloResponse<AddPrivacyReply>`。
 * 入参：AddPrivacyParams；出参：AddPrivacyReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#privacy/add-privacy
 */
export type AddPrivacyResponse = NameSiloResponse<AddPrivacyReply>;

/**
 * 入参：`removePrivacy`（Remove WHOIS Privacy）—— 关闭域名的 WHOIS 隐私保护。
 * 接口路径：GET /api/removePrivacy（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#privacy/remove-privacy
 * 注意：域名已关闭隐私时返回响应码 256，未做更新。
 */
export interface RemovePrivacyParams {
  /**
   * [必填] 要关闭隐私的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`removePrivacy` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<RemovePrivacyReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：RemovePrivacyReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#privacy/remove-privacy
 */
export interface RemovePrivacyReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/removePrivacy` 的完整返回值类型：`NameSiloResponse<RemovePrivacyReply>`。
 * 入参：RemovePrivacyParams；出参：RemovePrivacyReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#privacy/remove-privacy
 */
export type RemovePrivacyResponse = NameSiloResponse<RemovePrivacyReply>;

/**
 * 入参：`checkTransferStatus`（Check Transfer Status）—— 查询域名转入状态（仅显示最近一条状态更新）。
 * 接口路径：GET /api/checkTransferStatus（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#transfers/check-transfer-status
 */
export interface CheckTransferStatusParams {
  /**
   * [必填] 正在转入的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`checkTransferStatus` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<CheckTransferStatusReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：CheckTransferStatusReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#transfers/check-transfer-status
 */
export interface CheckTransferStatusReply extends NameSiloReplyBase {
  /**
   * 状态更新时间（YYYY-MM-DD HH:MM:SS）。
   * 类型：`string`；枚举：无；默认值：无
   */
  date: string;
  /**
   * 当前转移状态文本（示例 "Pending at Registry"；完整状态见官网 /popups/transfer_statuses.php）。
   * 类型：`string`；枚举：无；默认值：无
   */
  status: string;
  /**
   * 状态详细说明。
   * 类型：`string`；枚举：无；默认值：无
   */
  message: string;
}

/**
 * `GET /api/checkTransferStatus` 的完整返回值类型：`NameSiloResponse<CheckTransferStatusReply>`。
 * 入参：CheckTransferStatusParams；出参：CheckTransferStatusReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#transfers/check-transfer-status
 */
export type CheckTransferStatusResponse = NameSiloResponse<CheckTransferStatusReply>;

/**
 * 入参：`retrieveAuthCode`（Retrieve EPP Code）—— 将域名的 EPP 转移授权码发送至管理联系人邮箱。
 * 接口路径：GET /api/retrieveAuthCode（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#transfers/retrieve-auth-code
 */
export interface RetrieveAuthCodeParams {
  /**
   * [必填] 要获取授权码的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`retrieveAuthCode` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<RetrieveAuthCodeReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：RetrieveAuthCodeReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#transfers/retrieve-auth-code
 */
export interface RetrieveAuthCodeReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/retrieveAuthCode` 的完整返回值类型：`NameSiloResponse<RetrieveAuthCodeReply>`。
 * 入参：RetrieveAuthCodeParams；出参：RetrieveAuthCodeReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#transfers/retrieve-auth-code
 */
export type RetrieveAuthCodeResponse = NameSiloResponse<RetrieveAuthCodeReply>;

/**
 * 入参：`transferUpdateChangeEPPCode`（Transfer Update (Add/Change EPP Code)）—— 为正在转入的域名补充或修改 EPP 授权码。
 * 接口路径：GET /api/transferUpdateChangeEPPCode（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#transfers/transfer-update-change-epp-code
 */
export interface TransferUpdateChangeEPPCodeParams {
  /**
   * [必填] 正在转入的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
  /**
   * [必填] EPP 授权码；须用 htmlencode() 编码，或 base64 编码后加 "base64:" 前缀。
   * 查询参数：`auth`；类型：`string`；枚举：无；默认值：无
   */
  auth: string;
}

/**
 * 出参（reply 节点）：`transferUpdateChangeEPPCode` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<TransferUpdateChangeEPPCodeReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：TransferUpdateChangeEPPCodeReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#transfers/transfer-update-change-epp-code
 */
export interface TransferUpdateChangeEPPCodeReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/transferUpdateChangeEPPCode` 的完整返回值类型：`NameSiloResponse<TransferUpdateChangeEPPCodeReply>`。
 * 入参：TransferUpdateChangeEPPCodeParams；出参：TransferUpdateChangeEPPCodeReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#transfers/transfer-update-change-epp-code
 */
export type TransferUpdateChangeEPPCodeResponse = NameSiloResponse<TransferUpdateChangeEPPCodeReply>;

/**
 * 入参：`transferUpdateResubmitToRegistry`（Transfer Update (Re-Submit a transfer to the registry)）—— 将域名转移请求重新提交至注册局。
 * 接口路径：GET /api/transferUpdateResubmitToRegistry（公共参数 version / type / key 见 `NameSiloCommonParams`）
 * 文档：https://www.namesilo.com/api-reference#transfers/transfer-update-resubmit-registry
 */
export interface TransferUpdateResubmitToRegistryParams {
  /**
   * [必填] 正在转入的域名。
   * 查询参数：`domain`；类型：`string`；枚举：无；默认值：无
   */
  domain: string;
}

/**
 * 出参（reply 节点）：`transferUpdateResubmitToRegistry` 的响应主体，继承 `NameSiloReplyBase`（code / detail）。
 * 完整返回值为 `NameSiloResponse<TransferUpdateResubmitToRegistryReply>`，含 `request` 回显与 `reply` 主体。
 * 类型：TransferUpdateResubmitToRegistryReply；默认值：无（服务端返回）；文档：https://www.namesilo.com/api-reference#transfers/transfer-update-resubmit-registry
 */
export interface TransferUpdateResubmitToRegistryReply extends NameSiloReplyBase {
  /** 该操作除公共字段 `code`、`detail` 外无额外返回字段。 */
}

/**
 * `GET /api/transferUpdateResubmitToRegistry` 的完整返回值类型：`NameSiloResponse<TransferUpdateResubmitToRegistryReply>`。
 * 入参：TransferUpdateResubmitToRegistryParams；出参：TransferUpdateResubmitToRegistryReply（含 request / reply）；枚举与默认值见各字段注释。
 * 文档：https://www.namesilo.com/api-reference#transfers/transfer-update-resubmit-registry
 */
export type TransferUpdateResubmitToRegistryResponse = NameSiloResponse<TransferUpdateResubmitToRegistryReply>;

