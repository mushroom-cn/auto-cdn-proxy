/**
 * NameSilo Domain API —— 接口声明与 GET 客户端实现
 *
 * 与 `interface.ts`（入参 / 出参 / 枚举 / 默认值类型声明）分离。
 * 按官方文档约定，所有 operation 均通过 GET 调用（唯一例外 `bidAuctions` 为 POST CSV）；入口为 `https://www.namesilo.com`。
 *
 * 数据来源：https://www.namesilo.com/api-reference#domains/register-domain
 */

import axios, { type AxiosInstance } from 'axios';
import { ApiEnvKey, getEnv, getEnvPositiveNumber, requireEnv } from '@api/env';
import { createApiAxios, getApiDurationMs } from '@api/http';
import type { Logger } from 'pino';
import { logger as defaultLogger, logInfo } from '@api/logger';
import {
  NameSiloApiVersion,
  NameSiloOperationPaths,
  NameSiloResponseType,
} from '@api/namesilo/interface';
import type {
  NameSiloReplyBase,
  NameSiloResponse,
  AddAccountFundsParams,
  AddAccountFundsResponse,
  AddAutoRenewalParams,
  AddAutoRenewalResponse,
  AddPrivacyParams,
  AddPrivacyResponse,
  AddRegisteredNameServerParams,
  AddRegisteredNameServerResponse,
  BidAuctionParams,
  BidAuctionResponse,
  BidAuctionsParams,
  BidAuctionsResponse,
  BuyNowAuctionParams,
  BuyNowAuctionResponse,
  ChangeNameServersParams,
  ChangeNameServersResponse,
  CheckRegisterAvailabilityParams,
  CheckRegisterAvailabilityResponse,
  CheckTransferAvailabilityParams,
  CheckTransferAvailabilityResponse,
  CheckTransferStatusParams,
  CheckTransferStatusResponse,
  ConfigureEmailForwardParams,
  ConfigureEmailForwardResponse,
  ContactAddParams,
  ContactAddResponse,
  ContactDeleteParams,
  ContactDeleteResponse,
  ContactDomainAssociateParams,
  ContactDomainAssociateResponse,
  ContactListParams,
  ContactListResponse,
  ContactUpdateParams,
  ContactUpdateResponse,
  CountExpiringDomainsParams,
  CountExpiringDomainsResponse,
  DeleteEmailForwardParams,
  DeleteEmailForwardResponse,
  DeleteRegisteredNameServerParams,
  DeleteRegisteredNameServerResponse,
  DnsAddRecordParams,
  DnsAddRecordResponse,
  DnsDeleteRecordParams,
  DnsDeleteRecordResponse,
  DnsListRecordsParams,
  DnsListRecordsResponse,
  DnsSecAddRecordParams,
  DnsSecAddRecordResponse,
  DnsSecDeleteRecordParams,
  DnsSecDeleteRecordResponse,
  DnsSecListRecordsParams,
  DnsSecListRecordsResponse,
  DnsUpdateRecordParams,
  DnsUpdateRecordResponse,
  DomainForwardParams,
  DomainForwardResponse,
  DomainForwardSubDomainParams,
  DomainForwardSubDomainResponse,
  DomainForwardSubDomainDeleteParams,
  DomainForwardSubDomainDeleteResponse,
  DomainLockParams,
  DomainLockResponse,
  DomainPushParams,
  DomainPushResponse,
  DomainUnlockParams,
  DomainUnlockResponse,
  EmailVerificationParams,
  EmailVerificationResponse,
  GetAccountBalanceParams,
  GetAccountBalanceResponse,
  GetDomainInfoParams,
  GetDomainInfoResponse,
  GetPricesParams,
  GetPricesResponse,
  ListAuctionsParams,
  ListAuctionsResponse,
  ListDomainsParams,
  ListDomainsResponse,
  ListEmailForwardsParams,
  ListEmailForwardsResponse,
  ListExpiringDomainsParams,
  ListExpiringDomainsResponse,
  ListOrdersParams,
  ListOrdersResponse,
  ListRegisteredNameServersParams,
  ListRegisteredNameServersResponse,
  MarketplaceActiveSalesOverviewParams,
  MarketplaceActiveSalesOverviewResponse,
  MarketplaceAddOrModifySaleParams,
  MarketplaceAddOrModifySaleResponse,
  MarketplaceLandingPageUpdateParams,
  MarketplaceLandingPageUpdateResponse,
  ModifyRegisteredNameServerParams,
  ModifyRegisteredNameServerResponse,
  OrderDetailsParams,
  OrderDetailsResponse,
  PortfolioAddParams,
  PortfolioAddResponse,
  PortfolioDeleteParams,
  PortfolioDeleteResponse,
  PortfolioDomainAssociateParams,
  PortfolioDomainAssociateResponse,
  PortfolioListParams,
  PortfolioListResponse,
  RegisterDomainParams,
  RegisterDomainResponse,
  RegisterDomainDropParams,
  RegisterDomainDropResponse,
  RegistrantVerificationStatusParams,
  RegistrantVerificationStatusResponse,
  RemoveAutoRenewalParams,
  RemoveAutoRenewalResponse,
  RemovePrivacyParams,
  RemovePrivacyResponse,
  RenewDomainParams,
  RenewDomainResponse,
  RetrieveAuthCodeParams,
  RetrieveAuthCodeResponse,
  TransferDomainParams,
  TransferDomainResponse,
  TransferUpdateChangeEPPCodeParams,
  TransferUpdateChangeEPPCodeResponse,
  TransferUpdateResendAdminEmailParams,
  TransferUpdateResendAdminEmailResponse,
  TransferUpdateResubmitToRegistryParams,
  TransferUpdateResubmitToRegistryResponse,
  ViewAuctionParams,
  ViewAuctionResponse,
  ViewAuctionHistoryParams,
  ViewAuctionHistoryResponse,
  ViewAuctionsParams,
  ViewAuctionsResponse,
  WatchAuctionParams,
  WatchAuctionResponse,
  WhoisInfoParams,
  WhoisInfoResponse,
} from '@api/namesilo/interface';

/** NamesiloClient 构造选项。 */
export interface NamesiloClientOptions {
  /**
   * [可选] NameSilo 账户 API Key（API Manager 获取，GET 传参 `key`）。
   * 类型：`string`；默认值：从 `@api/env` 的 `requireEnv(ApiEnvKey.NameSiloApiKey)` 加载
   * （即本地环境变量 `NAMESILO_API_KEY` / `.env.local` / `.env`）；显式传入 `key` 时优先使用传入值。
   */
  key?: string;
  /** [可选] API 版本（GET 传参 `version`）。类型：`NameSiloApiVersion`；枚举：'1'；默认值：`'1'` */
  version?: NameSiloApiVersion;
  /** [可选] 响应格式（GET 传参 `type`）。类型：`NameSiloResponseType`；枚举：'xml' | 'json'；默认值：`'json'`（官方文档默认 'xml'） */
  type?: NameSiloResponseType;
  /**
   * [可选] 接口根地址。
   * 类型：`string`；默认值：`getEnv(ApiEnvKey.NameSiloBaseUrl)`（`NAMESILO_BASE_URL`），
   * 未配置时为 `NAMESILO_DEFAULT_BASE_URL`（`'https://www.namesilo.com'`）
   */
  baseUrl?: string;
  /**
   * [可选] 请求超时（毫秒）；仅在未传 `axiosInstance` 时用于创建默认 axios 实例。
   * 类型：`number`；默认值：`getEnvPositiveNumber(ApiEnvKey.NameSiloTimeoutMs, NAMESILO_DEFAULT_TIMEOUT_MS)`（30000）
   */
  timeout?: number;
  /** [可选] 自定义 axios 实例（便于注入 adapter / 拦截器等）。类型：`AxiosInstance`；默认值：`createApiAxios({ baseURL, timeout, paramsSerializer })` */
  axiosInstance?: AxiosInstance;
  /** [可选] 自定义 pino 日志器；类型：`Logger`；默认值：全局 `logger`（仅写文件） */
  logger?: Logger;
}

/**
 * NameSilo Domain API 接口契约（共 68 个唯一操作）。
 * 每个方法入参为对应 `XxxParams`，返回值为 `Promise<XxxResponse>`，
 * 具体字段类型 / 注释 / 枚举 / 默认值请查阅 `interface.ts`。
 */
export interface NamesiloApi {
  /**
   * Add NameSilo Account Funds：增加 NameSilo 账户余额。
   * 操作：`addAccountFunds`；路径：GET /api/addAccountFunds
   * 入参：`AddAccountFundsParams`；出参：`Promise<AddAccountFundsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#account/add-account-funds
   */
  addAccountFunds(params: AddAccountFundsParams): Promise<AddAccountFundsResponse>;

  /**
   * Count Expiring Domains：返回即将到期域名的数量。
   * 操作：`countExpiringDomains`；路径：GET /public/api/countExpiringDomains
   * 入参：`CountExpiringDomainsParams`；出参：`Promise<CountExpiringDomainsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#account/count-expiring-domains
   */
  countExpiringDomains(params: CountExpiringDomainsParams): Promise<CountExpiringDomainsResponse>;

  /**
   * Get NameSilo Account Balance：查看当前账户余额。
   * 操作：`getAccountBalance`；路径：GET /api/getAccountBalance
   * 入参：`GetAccountBalanceParams`；出参：`Promise<GetAccountBalanceResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#account/get-account-balance
   */
  getAccountBalance(params: GetAccountBalanceParams): Promise<GetAccountBalanceResponse>;

  /**
   * Get Prices：返回价格表，可按账号专属折扣价或零售价展示。
   * 操作：`getPrices`；路径：GET /api/getPrices
   * 入参：`GetPricesParams`；出参：`Promise<GetPricesResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#account/get-prices
   */
  getPrices(params: GetPricesParams): Promise<GetPricesResponse>;

  /**
   * List Expiring Domains：返回即将到期的域名列表。
   * 操作：`listExpiringDomains`；路径：GET /public/api/listExpiringDomains
   * 入参：`ListExpiringDomainsParams`；出参：`Promise<ListExpiringDomainsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#account/list-expiring-domains
   */
  listExpiringDomains(params: ListExpiringDomainsParams): Promise<ListExpiringDomainsResponse>;

  /**
   * List Orders：返回完整的账户订单历史。
   * 操作：`listOrders`；路径：GET /api/listOrders
   * 入参：`ListOrdersParams`；出参：`Promise<ListOrdersResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#account/list-orders
   */
  listOrders(params: ListOrdersParams): Promise<ListOrdersResponse>;

  /**
   * Order Details：查看指定订单号的详细信息。
   * 操作：`orderDetails`；路径：GET /api/orderDetails
   * 入参：`OrderDetailsParams`；出参：`Promise<OrderDetailsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#account/order-details
   */
  orderDetails(params: OrderDetailsParams): Promise<OrderDetailsResponse>;

  /**
   * Auction Bid：对指定拍卖出价。
   * 操作：`bidAuction`；路径：GET /public/api/bidAuction
   * 入参：`BidAuctionParams`；出参：`Promise<BidAuctionResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#auctions/bid-auction
   */
  bidAuction(params: BidAuctionParams): Promise<BidAuctionResponse>;

  /**
   * Auction Bulk Bid：通过 POST CSV 数据批量提交拍卖出价。
   * 操作：`bidAuctions`；路径：POST /public/api/bidAuctions (CSV body)
   * 入参：`BidAuctionsParams`；出参：`Promise<BidAuctionsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#auctions/bulk-bid-auction
   */
  bidAuctions(params: BidAuctionsParams, csvBody: string): Promise<BidAuctionsResponse>;

  /**
   * Auction Buy Now：以「立即购买」价格直接购买拍卖域名。
   * 操作：`buyNowAuction`；路径：GET /api/buyNowAuction
   * 入参：`BuyNowAuctionParams`；出参：`Promise<BuyNowAuctionResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#auctions/buy-now-auction
   */
  buyNowAuction(params: BuyNowAuctionParams): Promise<BuyNowAuctionResponse>;

  /**
   * List Auctions：返回拍卖列表。
   * 操作：`listAuctions`；路径：GET /public/api/listAuctions
   * 入参：`ListAuctionsParams`；出参：`Promise<ListAuctionsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#auctions/list-auctions
   */
  listAuctions(params: ListAuctionsParams): Promise<ListAuctionsResponse>;

  /**
   * View Auction：查看单个拍卖详情（含当前出价人信息）。
   * 操作：`viewAuction`；路径：GET /public/api/viewAuction
   * 入参：`ViewAuctionParams`；出参：`Promise<ViewAuctionResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#auctions/view-auction
   */
  viewAuction(params: ViewAuctionParams): Promise<ViewAuctionResponse>;

  /**
   * View Auctions by IDs：按拍卖 ID 批量查看拍卖详情。
   * 操作：`viewAuctions`；路径：GET /public/api/viewAuctions
   * 入参：`ViewAuctionsParams`；出参：`Promise<ViewAuctionsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#auctions/view-auctions
   */
  viewAuctions(params: ViewAuctionsParams): Promise<ViewAuctionsResponse>;

  /**
   * View Auction History：查看指定拍卖的出价历史。
   * 操作：`viewAuctionHistory`；路径：GET /public/api/viewAuctionHistory
   * 入参：`ViewAuctionHistoryParams`；出参：`Promise<ViewAuctionHistoryResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#auctions/view-auction-history
   */
  viewAuctionHistory(params: ViewAuctionHistoryParams): Promise<ViewAuctionHistoryResponse>;

  /**
   * Watch Auctions：将拍卖加入或移出关注列表。
   * 操作：`watchAuction`；路径：GET /public/api/watchAuction
   * 入参：`WatchAuctionParams`；出参：`Promise<WatchAuctionResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#auctions/watch-auction
   */
  watchAuction(params: WatchAuctionParams): Promise<WatchAuctionResponse>;

  /**
   * Add a contact profile：在账户中新建联系人档案。
   * 操作：`contactAdd`；路径：GET /api/contactAdd
   * 入参：`ContactAddParams`；出参：`Promise<ContactAddResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#contact/contact-add
   */
  contactAdd(params: ContactAddParams): Promise<ContactAddResponse>;

  /**
   * Delete a contact profile：删除账户中的联系人档案（仅限非默认档案且未关联有效域名或订单档案）。
   * 操作：`contactDelete`；路径：GET /api/contactDelete
   * 入参：`ContactDeleteParams`；出参：`Promise<ContactDeleteResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#contact/contact-delete
   */
  contactDelete(params: ContactDeleteParams): Promise<ContactDeleteResponse>;

  /**
   * Associate a contact profile with a domain：将联系人档案分配给域名的 WHOIS 角色。
   * 操作：`contactDomainAssociate`；路径：GET /api/contactDomainAssociate
   * 入参：`ContactDomainAssociateParams`；出参：`Promise<ContactDomainAssociateResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#contact/contact-domain-associate
   */
  contactDomainAssociate(params: ContactDomainAssociateParams): Promise<ContactDomainAssociateResponse>;

  /**
   * View contact profiles：获取账户中的联系人档案列表（单次最多返回 1000 条，可用 offset 翻页）。
   * 操作：`contactList`；路径：GET /api/contactList
   * 入参：`ContactListParams`；出参：`Promise<ContactListResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#contact/contact-list
   */
  contactList(params: ContactListParams): Promise<ContactListResponse>;

  /**
   * Update a contact profile：更新联系人档案；修改会同步到关联该档案的所有域名的注册局记录。
   * 操作：`contactUpdate`；路径：GET /api/contactUpdate
   * 入参：`ContactUpdateParams`；出参：`Promise<ContactUpdateResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#contact/contact-update
   */
  contactUpdate(params: ContactUpdateParams): Promise<ContactUpdateResponse>;

  /**
   * Add DNS Records：为指定域名新增一条 DNS 资源记录。
   * 操作：`dnsAddRecord`；路径：GET /api/dnsAddRecord
   * 入参：`DnsAddRecordParams`；出参：`Promise<DnsAddRecordResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#dns/dns-add-record
   */
  dnsAddRecord(params: DnsAddRecordParams): Promise<DnsAddRecordResponse>;

  /**
   * Delete DNS Records：删除一条已有的 DNS 资源记录。
   * 操作：`dnsDeleteRecord`；路径：GET /api/dnsDeleteRecord
   * 入参：`DnsDeleteRecordParams`；出参：`Promise<DnsDeleteRecordResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#dns/dns-delete-record
   */
  dnsDeleteRecord(params: DnsDeleteRecordParams): Promise<DnsDeleteRecordResponse>;

  /**
   * List Current DNS Records：查看域名当前所有 DNS 记录；record_id 用于更新和删除。
   * 操作：`dnsListRecords`；路径：GET /api/dnsListRecords
   * 入参：`DnsListRecordsParams`；出参：`Promise<DnsListRecordsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#dns/dns-list-records
   */
  dnsListRecords(params: DnsListRecordsParams): Promise<DnsListRecordsResponse>;

  /**
   * Add a DS record (DNSSEC) to your domain：为域名添加一条 DNSSEC DS 记录。
   * 操作：`dnsSecAddRecord`；路径：GET /api/dnsSecAddRecord
   * 入参：`DnsSecAddRecordParams`；出参：`Promise<DnsSecAddRecordResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#dns/dns-secadd-records
   */
  dnsSecAddRecord(params: DnsSecAddRecordParams): Promise<DnsSecAddRecordResponse>;

  /**
   * Delete a DS record (DNSSEC) from your domain：从域名删除一条 DNSSEC DS 记录。
   * 操作：`dnsSecDeleteRecord`；路径：GET /api/dnsSecDeleteRecord
   * 入参：`DnsSecDeleteRecordParams`；出参：`Promise<DnsSecDeleteRecordResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#dns/dns-secdelete-record
   */
  dnsSecDeleteRecord(params: DnsSecDeleteRecordParams): Promise<DnsSecDeleteRecordResponse>;

  /**
   * List Current DS (DNSSEC) Records：查看域名当前所有 DNSSEC DS 记录。
   * 操作：`dnsSecListRecords`；路径：GET /api/dnsSecListRecords
   * 入参：`DnsSecListRecordsParams`；出参：`Promise<DnsSecListRecordsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#dns/dns-seclist-records
   */
  dnsSecListRecords(params: DnsSecListRecordsParams): Promise<DnsSecListRecordsResponse>;

  /**
   * Update DNS Records：更新一条已有的 DNS 资源记录。
   * 操作：`dnsUpdateRecord`；路径：GET /api/dnsUpdateRecord
   * 入参：`DnsUpdateRecordParams`；出参：`Promise<DnsUpdateRecordResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#dns/dns-update-record
   */
  dnsUpdateRecord(params: DnsUpdateRecordParams): Promise<DnsUpdateRecordResponse>;

  /**
   * Add Auto-Renewal：为指定域名开启自动续费。
   * 操作：`addAutoRenewal`；路径：GET /api/addAutoRenewal
   * 入参：`AddAutoRenewalParams`；出参：`Promise<AddAutoRenewalResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/add-auto-renewal
   */
  addAutoRenewal(params: AddAutoRenewalParams): Promise<AddAutoRenewalResponse>;

  /**
   * Check Availability of Domain Registration：批量检查域名是否可注册。
   * 操作：`checkRegisterAvailability`；路径：GET /api/checkRegisterAvailability
   * 入参：`CheckRegisterAvailabilityParams`；出参：`Promise<CheckRegisterAvailabilityResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/check-register-availability
   */
  checkRegisterAvailability(params: CheckRegisterAvailabilityParams): Promise<CheckRegisterAvailabilityResponse>;

  /**
   * Check Availability of Domain Transfer：批量检查域名是否可转入 NameSilo。
   * 操作：`checkTransferAvailability`；路径：GET /api/checkTransferAvailability
   * 入参：`CheckTransferAvailabilityParams`；出参：`Promise<CheckTransferAvailabilityResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/check-transfer-availability
   */
  checkTransferAvailability(params: CheckTransferAvailabilityParams): Promise<CheckTransferAvailabilityResponse>;

  /**
   * Forward a Domain：配置整个域名的 URL 转发。
   * 操作：`domainForward`；路径：GET /api/domainForward
   * 入参：`DomainForwardParams`；出参：`Promise<DomainForwardResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/domain-forward, https://www.namesilo.com/api-reference#forwarding/forward-domain
 * 文档别名：`forwarding/forward-domain`
   */
  domainForward(params: DomainForwardParams): Promise<DomainForwardResponse>;

  /**
   * Forward a Sub-Domain：配置子域名的 URL 转发。
   * 操作：`domainForwardSubDomain`；路径：GET /api/domainForwardSubDomain
   * 入参：`DomainForwardSubDomainParams`；出参：`Promise<DomainForwardSubDomainResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/domain-forward-sub-domain, https://www.namesilo.com/api-reference#forwarding/forward-domain-sub-domain
 * 文档别名：`forwarding/forward-domain-sub-domain`
   */
  domainForwardSubDomain(params: DomainForwardSubDomainParams): Promise<DomainForwardSubDomainResponse>;

  /**
   * Delete a Sub-Domain Forward：删除子域名转发配置。
   * 操作：`domainForwardSubDomainDelete`；路径：GET /api/domainForwardSubDomainDelete
   * 入参：`DomainForwardSubDomainDeleteParams`；出参：`Promise<DomainForwardSubDomainDeleteResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/domain-forward-sub-domain-delete, https://www.namesilo.com/api-reference#forwarding/domain-forward-subdomain-delete
 * 文档别名：`forwarding/domain-forward-subdomain-delete`
   */
  domainForwardSubDomainDelete(params: DomainForwardSubDomainDeleteParams): Promise<DomainForwardSubDomainDeleteResponse>;

  /**
   * Lock a Domain：锁定指定域名（防止未经授权转移或修改）。
   * 操作：`domainLock`；路径：GET /api/domainLock
   * 入参：`DomainLockParams`；出参：`Promise<DomainLockResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/domain-lock
   */
  domainLock(params: DomainLockParams): Promise<DomainLockResponse>;

  /**
   * Push Domains：将一个或多个域名推送给另一个 NameSilo 账户。
   * 操作：`domainPush`；路径：GET /public/api/domainPush
   * 入参：`DomainPushParams`；出参：`Promise<DomainPushResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/domain-push
   */
  domainPush(params: DomainPushParams): Promise<DomainPushResponse>;

  /**
   * Unlock a Domain：解锁指定域名。
   * 操作：`domainUnlock`；路径：GET /api/domainUnlock
   * 入参：`DomainUnlockParams`；出参：`Promise<DomainUnlockResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/domain-unlock
   */
  domainUnlock(params: DomainUnlockParams): Promise<DomainUnlockResponse>;

  /**
   * Get Domain Information：获取账户内域名的基本信息（到期日、创建日、状态、锁定、隐私、自动续费、NameServer 等）。
   * 操作：`getDomainInfo`；路径：GET /api/getDomainInfo
   * 入参：`GetDomainInfoParams`；出参：`Promise<GetDomainInfoResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/get-domain-info
   */
  getDomainInfo(params: GetDomainInfoParams): Promise<GetDomainInfoResponse>;

  /**
   * List of Active Domains：列出账户中所有有效域名，支持组合、分页、过期过滤。
   * 操作：`listDomains`；路径：GET /api/listDomains
   * 入参：`ListDomainsParams`；出参：`Promise<ListDomainsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/list-domains
   */
  listDomains(params: ListDomainsParams): Promise<ListDomainsResponse>;

  /**
   * Register a Domain：按指定年限与属性注册新域名。
   * 操作：`registerDomain`；路径：GET /api/registerDomain
   * 入参：`RegisterDomainParams`；出参：`Promise<RegisterDomainResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/register-domain, https://www.namesilo.com/api-reference#domains/register-domain-claims
   */
  registerDomain(params: RegisterDomainParams): Promise<RegisterDomainResponse>;

  /**
   * Register a Domain using Drop-Catching：通过免费 Drop-Catching 流程注册删除期域名。
   * 操作：`registerDomainDrop`；路径：GET /apibatch/registerDomainDrop
   * 入参：`RegisterDomainDropParams`；出参：`Promise<RegisterDomainDropResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/register-domain-drop
   */
  registerDomainDrop(params: RegisterDomainDropParams): Promise<RegisterDomainDropResponse>;

  /**
   * Remove Auto-Renewal：关闭指定域名的自动续费。
   * 操作：`removeAutoRenewal`；路径：GET /api/removeAutoRenewal
   * 入参：`RemoveAutoRenewalParams`；出参：`Promise<RemoveAutoRenewalResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/remove-auto-renewal
   */
  removeAutoRenewal(params: RemoveAutoRenewalParams): Promise<RemoveAutoRenewalResponse>;

  /**
   * Renew a Domain：按指定年限续费账户中的域名。
   * 操作：`renewDomain`；路径：GET /api/renewDomain
   * 入参：`RenewDomainParams`；出参：`Promise<RenewDomainResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/renew-domain
   */
  renewDomain(params: RenewDomainParams): Promise<RenewDomainResponse>;

  /**
   * Transfer a Domain：将域名从其他注册商转入 NameSilo 账户。
   * 操作：`transferDomain`；路径：GET /api/transferDomain
   * 入参：`TransferDomainParams`；出参：`Promise<TransferDomainResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/transfer-domain, https://www.namesilo.com/api-reference#transfers/transfer-domain
 * 文档别名：`transfers/transfer-domain`
   */
  transferDomain(params: TransferDomainParams): Promise<TransferDomainResponse>;

  /**
   * Whois：获取域名的 WHOIS 基础信息。
   * 操作：`whoisInfo`；路径：GET /api/whoisInfo
   * 入参：`WhoisInfoParams`；出参：`Promise<WhoisInfoResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#domains/whois
   */
  whoisInfo(params: WhoisInfoParams): Promise<WhoisInfoResponse>;

  /**
   * Add or modify an email forward for your domain：为域名新建或修改邮箱转发。
   * 操作：`configureEmailForward`；路径：GET /api/configureEmailForward
   * 入参：`ConfigureEmailForwardParams`；出参：`Promise<ConfigureEmailForwardResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#email/configure-email-forward, https://www.namesilo.com/api-reference#forwarding/configure-email-forwards
 * 文档别名：`forwarding/configure-email-forwards`
   */
  configureEmailForward(params: ConfigureEmailForwardParams): Promise<ConfigureEmailForwardResponse>;

  /**
   * Delete an email forward for your domain：删除域名的邮箱转发配置。
   * 操作：`deleteEmailForward`；路径：GET /api/deleteEmailForward
   * 入参：`DeleteEmailForwardParams`；出参：`Promise<DeleteEmailForwardResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#email/delete-email-forward, https://www.namesilo.com/api-reference#forwarding/delete-email-forwards
 * 文档别名：`forwarding/delete-email-forwards`
   */
  deleteEmailForward(params: DeleteEmailForwardParams): Promise<DeleteEmailForwardResponse>;

  /**
   * Verify a Registrant email address：按 ICANN 要求向域名注册人发送邮箱验证邮件。
   * 操作：`emailVerification`；路径：GET /api/emailVerification
   * 入参：`EmailVerificationParams`；出参：`Promise<EmailVerificationResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#email/email-verification
   */
  emailVerification(params: EmailVerificationParams): Promise<EmailVerificationResponse>;

  /**
   * View the email forwards for your domain：列出域名的全部邮箱转发配置。
   * 操作：`listEmailForwards`；路径：GET /api/listEmailForwards
   * 入参：`ListEmailForwardsParams`；出参：`Promise<ListEmailForwardsResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#email/list-email-forwards, https://www.namesilo.com/api-reference#forwarding/list-email-forwards
 * 文档别名：`forwarding/list-email-forwards`
   */
  listEmailForwards(params: ListEmailForwardsParams): Promise<ListEmailForwardsResponse>;

  /**
   * View the verification status of any Registrant email addresses：查看注册人邮箱地址的验证状态。
   * 操作：`registrantVerificationStatus`；路径：GET /api/registrantVerificationStatus
   * 入参：`RegistrantVerificationStatusParams`；出参：`Promise<RegistrantVerificationStatusResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#email/registrant-verification-status
   */
  registrantVerificationStatus(params: RegistrantVerificationStatusParams): Promise<RegistrantVerificationStatusResponse>;

  /**
   * Transfer Update (Re-Send Administrative Email Verification)：重新发送管理联系人邮箱验证邮件以继续域名转入。
   * 操作：`transferUpdateResendAdminEmail`；路径：GET /api/transferUpdateResendAdminEmail
   * 入参：`TransferUpdateResendAdminEmailParams`；出参：`Promise<TransferUpdateResendAdminEmailResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#email/transfer-update, https://www.namesilo.com/api-reference#transfers/transfer-update-resend-admin-email
 * 文档别名：`email/transfer-update`
   */
  transferUpdateResendAdminEmail(params: TransferUpdateResendAdminEmailParams): Promise<TransferUpdateResendAdminEmailResponse>;

  /**
   * View all of your active Marketplace sales：列出账户中所有正在进行的 Marketplace 出售信息。
   * 操作：`marketplaceActiveSalesOverview`；路径：GET /api/marketplaceActiveSalesOverview
   * 入参：`MarketplaceActiveSalesOverviewParams`；出参：`Promise<MarketplaceActiveSalesOverviewResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-active-sales-overview
   */
  marketplaceActiveSalesOverview(params: MarketplaceActiveSalesOverviewParams): Promise<MarketplaceActiveSalesOverviewResponse>;

  /**
   * Allows you to add a new Marketplace sale or modify an existing sale：新增或修改 Marketplace 域名出售。
   * 操作：`marketplaceAddOrModifySale`；路径：GET /api/marketplaceAddOrModifySale
   * 入参：`MarketplaceAddOrModifySaleParams`；出参：`Promise<MarketplaceAddOrModifySaleResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-add-modify-sale
   */
  marketplaceAddOrModifySale(params: MarketplaceAddOrModifySaleParams): Promise<MarketplaceAddOrModifySaleResponse>;

  /**
   * Allows you to update the appearance of your Marketplace Landing Page：配置 Marketplace 出售着陆页的展示选项。
   * 操作：`marketplaceLandingPageUpdate`；路径：GET /api/marketplaceLandingPageUpdate
   * 入参：`MarketplaceLandingPageUpdateParams`；出参：`Promise<MarketplaceLandingPageUpdateResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#marketplace/marketplace-landing-page-update
   */
  marketplaceLandingPageUpdate(params: MarketplaceLandingPageUpdateParams): Promise<MarketplaceLandingPageUpdateResponse>;

  /**
   * Add a Registered NameServer：为域名新增一个 Registered NameServer（自定义 DNS 主机）。
   * 操作：`addRegisteredNameServer`；路径：GET /api/addRegisteredNameServer
   * 入参：`AddRegisteredNameServerParams`；出参：`Promise<AddRegisteredNameServerResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#nameserver/add-registered-nameserver
   */
  addRegisteredNameServer(params: AddRegisteredNameServerParams): Promise<AddRegisteredNameServerResponse>;

  /**
   * Change NameServers：修改一个或多个域名的 NameServer，须提供 2 至 13 个。
   * 操作：`changeNameServers`；路径：GET /api/changeNameServers
   * 入参：`ChangeNameServersParams`；出参：`Promise<ChangeNameServersResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#nameserver/change-nameserver
   */
  changeNameServers(params: ChangeNameServersParams): Promise<ChangeNameServersResponse>;

  /**
   * Delete a Registered NameServer：删除域名下的一个 Registered NameServer。
   * 操作：`deleteRegisteredNameServer`；路径：GET /api/deleteRegisteredNameServer
   * 入参：`DeleteRegisteredNameServerParams`；出参：`Promise<DeleteRegisteredNameServerResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#nameserver/delete-registered-nameserver
   */
  deleteRegisteredNameServer(params: DeleteRegisteredNameServerParams): Promise<DeleteRegisteredNameServerResponse>;

  /**
   * List Registered NameServers：列出域名关联的 Registered NameServer 及其 IP。
   * 操作：`listRegisteredNameServers`；路径：GET /api/listRegisteredNameServers
   * 入参：`ListRegisteredNameServersParams`；出参：`Promise<ListRegisteredNameServersResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#nameserver/list-registered-nameservers
   */
  listRegisteredNameServers(params: ListRegisteredNameServersParams): Promise<ListRegisteredNameServersResponse>;

  /**
   * Modify a Registered NameServer：修改域名下已有 Registered NameServer 的主机名与 IP。
   * 操作：`modifyRegisteredNameServer`；路径：GET /api/modifyRegisteredNameServer
   * 入参：`ModifyRegisteredNameServerParams`；出参：`Promise<ModifyRegisteredNameServerResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#nameserver/modify-registered-nameserver
   */
  modifyRegisteredNameServer(params: ModifyRegisteredNameServerParams): Promise<ModifyRegisteredNameServerResponse>;

  /**
   * Add a portfolio：在账户中新建域名组合。
   * 操作：`portfolioAdd`；路径：GET /api/portfolioAdd
   * 入参：`PortfolioAddParams`；出参：`Promise<PortfolioAddResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-add
   */
  portfolioAdd(params: PortfolioAddParams): Promise<PortfolioAddResponse>;

  /**
   * Delete a portfolio：删除账户中的一个域名组合。
   * 操作：`portfolioDelete`；路径：GET /api/portfolioDelete
   * 入参：`PortfolioDeleteParams`；出参：`Promise<PortfolioDeleteResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-delete
   */
  portfolioDelete(params: PortfolioDeleteParams): Promise<PortfolioDeleteResponse>;

  /**
   * Assign a domain to a portfolio：将最多 200 个域名分配到指定组合。
   * 操作：`portfolioDomainAssociate`；路径：GET /api/portfolioDomainAssociate
   * 入参：`PortfolioDomainAssociateParams`；出参：`Promise<PortfolioDomainAssociateResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-domain-associate
   */
  portfolioDomainAssociate(params: PortfolioDomainAssociateParams): Promise<PortfolioDomainAssociateResponse>;

  /**
   * View active portfolios：列出账户中所有有效组合。
   * 操作：`portfolioList`；路径：GET /api/portfolioList
   * 入参：`PortfolioListParams`；出参：`Promise<PortfolioListResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#portfolio/portfolio-list
   */
  portfolioList(params: PortfolioListParams): Promise<PortfolioListResponse>;

  /**
   * Add WHOIS Privacy：为域名开启 WHOIS 隐私保护。
   * 操作：`addPrivacy`；路径：GET /api/addPrivacy
   * 入参：`AddPrivacyParams`；出参：`Promise<AddPrivacyResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#privacy/add-privacy
   */
  addPrivacy(params: AddPrivacyParams): Promise<AddPrivacyResponse>;

  /**
   * Remove WHOIS Privacy：关闭域名的 WHOIS 隐私保护。
   * 操作：`removePrivacy`；路径：GET /api/removePrivacy
   * 入参：`RemovePrivacyParams`；出参：`Promise<RemovePrivacyResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#privacy/remove-privacy
   */
  removePrivacy(params: RemovePrivacyParams): Promise<RemovePrivacyResponse>;

  /**
   * Check Transfer Status：查询域名转入状态（仅显示最近一条状态更新）。
   * 操作：`checkTransferStatus`；路径：GET /api/checkTransferStatus
   * 入参：`CheckTransferStatusParams`；出参：`Promise<CheckTransferStatusResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#transfers/check-transfer-status
   */
  checkTransferStatus(params: CheckTransferStatusParams): Promise<CheckTransferStatusResponse>;

  /**
   * Retrieve EPP Code：将域名的 EPP 转移授权码发送至管理联系人邮箱。
   * 操作：`retrieveAuthCode`；路径：GET /api/retrieveAuthCode
   * 入参：`RetrieveAuthCodeParams`；出参：`Promise<RetrieveAuthCodeResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#transfers/retrieve-auth-code
   */
  retrieveAuthCode(params: RetrieveAuthCodeParams): Promise<RetrieveAuthCodeResponse>;

  /**
   * Transfer Update (Add/Change EPP Code)：为正在转入的域名补充或修改 EPP 授权码。
   * 操作：`transferUpdateChangeEPPCode`；路径：GET /api/transferUpdateChangeEPPCode
   * 入参：`TransferUpdateChangeEPPCodeParams`；出参：`Promise<TransferUpdateChangeEPPCodeResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#transfers/transfer-update-change-epp-code
   */
  transferUpdateChangeEPPCode(params: TransferUpdateChangeEPPCodeParams): Promise<TransferUpdateChangeEPPCodeResponse>;

  /**
   * Transfer Update (Re-Submit a transfer to the registry)：将域名转移请求重新提交至注册局。
   * 操作：`transferUpdateResubmitToRegistry`；路径：GET /api/transferUpdateResubmitToRegistry
   * 入参：`TransferUpdateResubmitToRegistryParams`；出参：`Promise<TransferUpdateResubmitToRegistryResponse>`（含 request 回显与 reply 主体）
   * 文档：https://www.namesilo.com/api-reference#transfers/transfer-update-resubmit-registry
   */
  transferUpdateResubmitToRegistry(params: TransferUpdateResubmitToRegistryParams): Promise<TransferUpdateResubmitToRegistryResponse>;

}

/** 默认 NameSilo API 根地址（环境变量 `NAMESILO_BASE_URL` 未配置时的兜底）。 */
const NAMESILO_DEFAULT_BASE_URL = 'https://www.namesilo.com';

/** 默认请求超时（毫秒，环境变量 `NAMESILO_TIMEOUT_MS` 未配置或非法时的兜底）。 */
const NAMESILO_DEFAULT_TIMEOUT_MS = 30_000;

/** 将业务参数追加到查询串；数组值输出为同名重复参数，跳过 undefined / null。 */
function appendNameSiloParams(query: URLSearchParams, params: Record<string, unknown>): void {
  for (const [name, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) query.append(name, String(item));
    } else {
      query.set(name, String(value));
    }
  }
}

/** axios `paramsSerializer`：支持已构造的 `URLSearchParams` 与普通参数对象。 */
function serializeNameSiloParams(params: URLSearchParams | Record<string, unknown>): string {
  if (params instanceof URLSearchParams) return params.toString();
  const query = new URLSearchParams();
  appendNameSiloParams(query, params);
  return query.toString();
}

/**
 * 基于 axios 的 NameSilo Domain API 客户端，实现 `NamesiloApi` 全部接口。
 * 公共参数（version / type / key）由构造选项统一注入；`key` 缺省时从本地环境变量加载。
 * 支持数组查询参数（如 `domains[]`、`auctionIds[]`）与商标 Claims 的重复参数 `submit_claims`。
 */
export class NamesiloClient implements NamesiloApi {
  private readonly key: string;
  private readonly version: NameSiloApiVersion;
  private readonly type: NameSiloResponseType;
  private readonly baseUrl: string;
  private readonly requestBaseUrl: string | undefined;
  private readonly http: AxiosInstance;
  private readonly log: Logger;

  constructor(options: NamesiloClientOptions = {}) {
    this.log = options.logger ?? defaultLogger;
    this.key = options.key ?? requireEnv(ApiEnvKey.NameSiloApiKey);
    this.version = options.version ?? NameSiloApiVersion.V1;
    this.type = options.type ?? NameSiloResponseType.Json;
    this.baseUrl = (options.baseUrl ?? getEnv(ApiEnvKey.NameSiloBaseUrl) ?? NAMESILO_DEFAULT_BASE_URL).replace(/\/+$/, '');
    // 自定义实例且显式指定 baseUrl 时，按请求覆盖实例的 baseURL；否则尊重自定义实例自身配置
    this.requestBaseUrl = options.axiosInstance !== undefined && options.baseUrl !== undefined
      ? this.baseUrl
      : undefined;
    const timeout = options.timeout ?? getEnvPositiveNumber(ApiEnvKey.NameSiloTimeoutMs, NAMESILO_DEFAULT_TIMEOUT_MS);
    this.http = options.axiosInstance ?? createApiAxios({
      provider: 'namesilo',
      logger: this.log,
      config: {
        baseURL: this.baseUrl,
        timeout,
        paramsSerializer: { serialize: serializeNameSiloParams },
      },
    });
    logInfo('client.initialized', {
      provider: 'namesilo',
      baseUrl: this.baseUrl,
      version: this.version,
      type: this.type,
    }, this.log);
  }

  /** 构造查询参数：公共参数 + 业务参数；数组值按同名重复参数输出。 */
  private buildQuery(params: Record<string, unknown>): URLSearchParams {
    const query = new URLSearchParams();
    query.set('version', this.version);
    query.set('type', this.type);
    query.set('key', this.key);
    appendNameSiloParams(query, params);
    return query;
  }

  /** 执行统一请求并返回类型化的 `NameSiloResponse<TReply>`。 */
  private async request<TReply extends NameSiloReplyBase, TResponse extends NameSiloResponse<TReply>>(
    operation: string,
    params: Record<string, unknown>,
    init?: { method?: 'GET' | 'POST'; body?: string; contentType?: string },
  ): Promise<TResponse> {
    const basePath = NameSiloOperationPaths[operation as keyof typeof NameSiloOperationPaths];
    const xmlResponse = this.type === NameSiloResponseType.Xml;
    try {
      const response = await this.http.request<TResponse | string>({
        ...(this.requestBaseUrl !== undefined ? { baseURL: this.requestBaseUrl } : {}),
        method: init?.method ?? 'GET',
        url: `${basePath}/${operation}`,
        params: this.buildQuery(params),
        // type=xml 时禁止 axios 强制 JSON 解析，保留原始 XML 字符串
        responseType: xmlResponse ? 'text' : 'json',
        ...(init?.contentType !== undefined ? { headers: { 'Content-Type': init.contentType } } : {}),
        ...(init?.body !== undefined ? { data: init.body } : {}),
      });
      logInfo('api.request_completed', {
        provider: 'namesilo',
        operation,
        status: response.status,
        durationMs: getApiDurationMs(response),
      }, this.log);
      if (xmlResponse) {
        // type=xml 时返回原始 XML 字符串；结构与 JSON 一一对应（<request>/<reply>）
        return response.data as unknown as TResponse;
      }
      return response.data as TResponse;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response !== undefined) {
        const { status, statusText } = error.response;
        throw new Error(`NameSilo API ${operation} 请求失败：HTTP ${status} ${statusText}`, { cause: error });
      }
      throw error;
    }
  }
  /** Add NameSilo Account Funds（`addAccountFunds`）；入参 `AddAccountFundsParams`，出参 `AddAccountFundsResponse`。 */
  addAccountFunds(params: AddAccountFundsParams): Promise<AddAccountFundsResponse> {
    return this.request('addAccountFunds', params as unknown as Record<string, unknown>);
  }
  /** Count Expiring Domains（`countExpiringDomains`）；入参 `CountExpiringDomainsParams`，出参 `CountExpiringDomainsResponse`。 */
  countExpiringDomains(params: CountExpiringDomainsParams): Promise<CountExpiringDomainsResponse> {
    return this.request('countExpiringDomains', params as unknown as Record<string, unknown>);
  }
  /** Get NameSilo Account Balance（`getAccountBalance`）；入参 `GetAccountBalanceParams`，出参 `GetAccountBalanceResponse`。 */
  getAccountBalance(params: GetAccountBalanceParams): Promise<GetAccountBalanceResponse> {
    return this.request('getAccountBalance', params as unknown as Record<string, unknown>);
  }
  /** Get Prices（`getPrices`）；入参 `GetPricesParams`，出参 `GetPricesResponse`。 */
  getPrices(params: GetPricesParams): Promise<GetPricesResponse> {
    return this.request('getPrices', params as unknown as Record<string, unknown>);
  }
  /** List Expiring Domains（`listExpiringDomains`）；入参 `ListExpiringDomainsParams`，出参 `ListExpiringDomainsResponse`。 */
  listExpiringDomains(params: ListExpiringDomainsParams): Promise<ListExpiringDomainsResponse> {
    return this.request('listExpiringDomains', params as unknown as Record<string, unknown>);
  }
  /** List Orders（`listOrders`）；入参 `ListOrdersParams`，出参 `ListOrdersResponse`。 */
  listOrders(params: ListOrdersParams): Promise<ListOrdersResponse> {
    return this.request('listOrders', params as unknown as Record<string, unknown>);
  }
  /** Order Details（`orderDetails`）；入参 `OrderDetailsParams`，出参 `OrderDetailsResponse`。 */
  orderDetails(params: OrderDetailsParams): Promise<OrderDetailsResponse> {
    return this.request('orderDetails', params as unknown as Record<string, unknown>);
  }
  /** Auction Bid（`bidAuction`）；入参 `BidAuctionParams`，出参 `BidAuctionResponse`。 */
  bidAuction(params: BidAuctionParams): Promise<BidAuctionResponse> {
    return this.request('bidAuction', params as unknown as Record<string, unknown>);
  }
  /** Auction Bulk Bid：通过 POST CSV 批量出价；入参 `BidAuctionsParams`，出参 `BidAuctionsResponse`。 */
  bidAuctions(params: BidAuctionsParams, csvBody: string): Promise<BidAuctionsResponse> {
    return this.request('bidAuctions', params as unknown as Record<string, unknown>, {
      method: 'POST', body: csvBody, contentType: 'text/csv',
    });
  }
  /** Auction Buy Now（`buyNowAuction`）；入参 `BuyNowAuctionParams`，出参 `BuyNowAuctionResponse`。 */
  buyNowAuction(params: BuyNowAuctionParams): Promise<BuyNowAuctionResponse> {
    return this.request('buyNowAuction', params as unknown as Record<string, unknown>);
  }
  /** List Auctions（`listAuctions`）；入参 `ListAuctionsParams`，出参 `ListAuctionsResponse`。 */
  listAuctions(params: ListAuctionsParams): Promise<ListAuctionsResponse> {
    return this.request('listAuctions', params as unknown as Record<string, unknown>);
  }
  /** View Auction（`viewAuction`）；入参 `ViewAuctionParams`，出参 `ViewAuctionResponse`。 */
  viewAuction(params: ViewAuctionParams): Promise<ViewAuctionResponse> {
    return this.request('viewAuction', params as unknown as Record<string, unknown>);
  }
  /** View Auctions by IDs（`viewAuctions`）；入参 `ViewAuctionsParams`，出参 `ViewAuctionsResponse`。 */
  viewAuctions(params: ViewAuctionsParams): Promise<ViewAuctionsResponse> {
    return this.request('viewAuctions', params as unknown as Record<string, unknown>);
  }
  /** View Auction History（`viewAuctionHistory`）；入参 `ViewAuctionHistoryParams`，出参 `ViewAuctionHistoryResponse`。 */
  viewAuctionHistory(params: ViewAuctionHistoryParams): Promise<ViewAuctionHistoryResponse> {
    return this.request('viewAuctionHistory', params as unknown as Record<string, unknown>);
  }
  /** Watch Auctions（`watchAuction`）；入参 `WatchAuctionParams`，出参 `WatchAuctionResponse`。 */
  watchAuction(params: WatchAuctionParams): Promise<WatchAuctionResponse> {
    return this.request('watchAuction', params as unknown as Record<string, unknown>);
  }
  /** Add a contact profile（`contactAdd`）；入参 `ContactAddParams`，出参 `ContactAddResponse`。 */
  contactAdd(params: ContactAddParams): Promise<ContactAddResponse> {
    return this.request('contactAdd', params as unknown as Record<string, unknown>);
  }
  /** Delete a contact profile（`contactDelete`）；入参 `ContactDeleteParams`，出参 `ContactDeleteResponse`。 */
  contactDelete(params: ContactDeleteParams): Promise<ContactDeleteResponse> {
    return this.request('contactDelete', params as unknown as Record<string, unknown>);
  }
  /** Associate a contact profile with a domain（`contactDomainAssociate`）；入参 `ContactDomainAssociateParams`，出参 `ContactDomainAssociateResponse`。 */
  contactDomainAssociate(params: ContactDomainAssociateParams): Promise<ContactDomainAssociateResponse> {
    return this.request('contactDomainAssociate', params as unknown as Record<string, unknown>);
  }
  /** View contact profiles（`contactList`）；入参 `ContactListParams`，出参 `ContactListResponse`。 */
  contactList(params: ContactListParams): Promise<ContactListResponse> {
    return this.request('contactList', params as unknown as Record<string, unknown>);
  }
  /** Update a contact profile（`contactUpdate`）；入参 `ContactUpdateParams`，出参 `ContactUpdateResponse`。 */
  contactUpdate(params: ContactUpdateParams): Promise<ContactUpdateResponse> {
    return this.request('contactUpdate', params as unknown as Record<string, unknown>);
  }
  /** Add DNS Records（`dnsAddRecord`）；入参 `DnsAddRecordParams`，出参 `DnsAddRecordResponse`。 */
  dnsAddRecord(params: DnsAddRecordParams): Promise<DnsAddRecordResponse> {
    return this.request('dnsAddRecord', params as unknown as Record<string, unknown>);
  }
  /** Delete DNS Records（`dnsDeleteRecord`）；入参 `DnsDeleteRecordParams`，出参 `DnsDeleteRecordResponse`。 */
  dnsDeleteRecord(params: DnsDeleteRecordParams): Promise<DnsDeleteRecordResponse> {
    return this.request('dnsDeleteRecord', params as unknown as Record<string, unknown>);
  }
  /** List Current DNS Records（`dnsListRecords`）；入参 `DnsListRecordsParams`，出参 `DnsListRecordsResponse`。 */
  dnsListRecords(params: DnsListRecordsParams): Promise<DnsListRecordsResponse> {
    return this.request('dnsListRecords', params as unknown as Record<string, unknown>);
  }
  /** Add a DS record (DNSSEC) to your domain（`dnsSecAddRecord`）；入参 `DnsSecAddRecordParams`，出参 `DnsSecAddRecordResponse`。 */
  dnsSecAddRecord(params: DnsSecAddRecordParams): Promise<DnsSecAddRecordResponse> {
    return this.request('dnsSecAddRecord', params as unknown as Record<string, unknown>);
  }
  /** Delete a DS record (DNSSEC) from your domain（`dnsSecDeleteRecord`）；入参 `DnsSecDeleteRecordParams`，出参 `DnsSecDeleteRecordResponse`。 */
  dnsSecDeleteRecord(params: DnsSecDeleteRecordParams): Promise<DnsSecDeleteRecordResponse> {
    return this.request('dnsSecDeleteRecord', params as unknown as Record<string, unknown>);
  }
  /** List Current DS (DNSSEC) Records（`dnsSecListRecords`）；入参 `DnsSecListRecordsParams`，出参 `DnsSecListRecordsResponse`。 */
  dnsSecListRecords(params: DnsSecListRecordsParams): Promise<DnsSecListRecordsResponse> {
    return this.request('dnsSecListRecords', params as unknown as Record<string, unknown>);
  }
  /** Update DNS Records（`dnsUpdateRecord`）；入参 `DnsUpdateRecordParams`，出参 `DnsUpdateRecordResponse`。 */
  dnsUpdateRecord(params: DnsUpdateRecordParams): Promise<DnsUpdateRecordResponse> {
    return this.request('dnsUpdateRecord', params as unknown as Record<string, unknown>);
  }
  /** Add Auto-Renewal（`addAutoRenewal`）；入参 `AddAutoRenewalParams`，出参 `AddAutoRenewalResponse`。 */
  addAutoRenewal(params: AddAutoRenewalParams): Promise<AddAutoRenewalResponse> {
    return this.request('addAutoRenewal', params as unknown as Record<string, unknown>);
  }
  /** Check Availability of Domain Registration（`checkRegisterAvailability`）；入参 `CheckRegisterAvailabilityParams`，出参 `CheckRegisterAvailabilityResponse`。 */
  checkRegisterAvailability(params: CheckRegisterAvailabilityParams): Promise<CheckRegisterAvailabilityResponse> {
    return this.request('checkRegisterAvailability', params as unknown as Record<string, unknown>);
  }
  /** Check Availability of Domain Transfer（`checkTransferAvailability`）；入参 `CheckTransferAvailabilityParams`，出参 `CheckTransferAvailabilityResponse`。 */
  checkTransferAvailability(params: CheckTransferAvailabilityParams): Promise<CheckTransferAvailabilityResponse> {
    return this.request('checkTransferAvailability', params as unknown as Record<string, unknown>);
  }
  /** Forward a Domain（`domainForward`）；入参 `DomainForwardParams`，出参 `DomainForwardResponse`。 */
  domainForward(params: DomainForwardParams): Promise<DomainForwardResponse> {
    return this.request('domainForward', params as unknown as Record<string, unknown>);
  }
  /** Forward a Sub-Domain（`domainForwardSubDomain`）；入参 `DomainForwardSubDomainParams`，出参 `DomainForwardSubDomainResponse`。 */
  domainForwardSubDomain(params: DomainForwardSubDomainParams): Promise<DomainForwardSubDomainResponse> {
    return this.request('domainForwardSubDomain', params as unknown as Record<string, unknown>);
  }
  /** Delete a Sub-Domain Forward（`domainForwardSubDomainDelete`）；入参 `DomainForwardSubDomainDeleteParams`，出参 `DomainForwardSubDomainDeleteResponse`。 */
  domainForwardSubDomainDelete(params: DomainForwardSubDomainDeleteParams): Promise<DomainForwardSubDomainDeleteResponse> {
    return this.request('domainForwardSubDomainDelete', params as unknown as Record<string, unknown>);
  }
  /** Lock a Domain（`domainLock`）；入参 `DomainLockParams`，出参 `DomainLockResponse`。 */
  domainLock(params: DomainLockParams): Promise<DomainLockResponse> {
    return this.request('domainLock', params as unknown as Record<string, unknown>);
  }
  /** Push Domains（`domainPush`）；入参 `DomainPushParams`，出参 `DomainPushResponse`。 */
  domainPush(params: DomainPushParams): Promise<DomainPushResponse> {
    return this.request('domainPush', params as unknown as Record<string, unknown>);
  }
  /** Unlock a Domain（`domainUnlock`）；入参 `DomainUnlockParams`，出参 `DomainUnlockResponse`。 */
  domainUnlock(params: DomainUnlockParams): Promise<DomainUnlockResponse> {
    return this.request('domainUnlock', params as unknown as Record<string, unknown>);
  }
  /** Get Domain Information（`getDomainInfo`）；入参 `GetDomainInfoParams`，出参 `GetDomainInfoResponse`。 */
  getDomainInfo(params: GetDomainInfoParams): Promise<GetDomainInfoResponse> {
    return this.request('getDomainInfo', params as unknown as Record<string, unknown>);
  }
  /** List of Active Domains（`listDomains`）；入参 `ListDomainsParams`，出参 `ListDomainsResponse`。 */
  listDomains(params: ListDomainsParams): Promise<ListDomainsResponse> {
    return this.request('listDomains', params as unknown as Record<string, unknown>);
  }
  /** Register a Domain（`registerDomain`）；入参 `RegisterDomainParams`，出参 `RegisterDomainResponse`。 */
  registerDomain(params: RegisterDomainParams): Promise<RegisterDomainResponse> {
    return this.request('registerDomain', params as unknown as Record<string, unknown>);
  }
  /** Register a Domain using Drop-Catching（`registerDomainDrop`）；入参 `RegisterDomainDropParams`，出参 `RegisterDomainDropResponse`。 */
  registerDomainDrop(params: RegisterDomainDropParams): Promise<RegisterDomainDropResponse> {
    return this.request('registerDomainDrop', params as unknown as Record<string, unknown>);
  }
  /** Remove Auto-Renewal（`removeAutoRenewal`）；入参 `RemoveAutoRenewalParams`，出参 `RemoveAutoRenewalResponse`。 */
  removeAutoRenewal(params: RemoveAutoRenewalParams): Promise<RemoveAutoRenewalResponse> {
    return this.request('removeAutoRenewal', params as unknown as Record<string, unknown>);
  }
  /** Renew a Domain（`renewDomain`）；入参 `RenewDomainParams`，出参 `RenewDomainResponse`。 */
  renewDomain(params: RenewDomainParams): Promise<RenewDomainResponse> {
    return this.request('renewDomain', params as unknown as Record<string, unknown>);
  }
  /** Transfer a Domain（`transferDomain`）；入参 `TransferDomainParams`，出参 `TransferDomainResponse`。 */
  transferDomain(params: TransferDomainParams): Promise<TransferDomainResponse> {
    return this.request('transferDomain', params as unknown as Record<string, unknown>);
  }
  /** Whois（`whoisInfo`）；入参 `WhoisInfoParams`，出参 `WhoisInfoResponse`。 */
  whoisInfo(params: WhoisInfoParams): Promise<WhoisInfoResponse> {
    return this.request('whoisInfo', params as unknown as Record<string, unknown>);
  }
  /** Add or modify an email forward for your domain（`configureEmailForward`）；入参 `ConfigureEmailForwardParams`，出参 `ConfigureEmailForwardResponse`。 */
  configureEmailForward(params: ConfigureEmailForwardParams): Promise<ConfigureEmailForwardResponse> {
    return this.request('configureEmailForward', params as unknown as Record<string, unknown>);
  }
  /** Delete an email forward for your domain（`deleteEmailForward`）；入参 `DeleteEmailForwardParams`，出参 `DeleteEmailForwardResponse`。 */
  deleteEmailForward(params: DeleteEmailForwardParams): Promise<DeleteEmailForwardResponse> {
    return this.request('deleteEmailForward', params as unknown as Record<string, unknown>);
  }
  /** Verify a Registrant email address（`emailVerification`）；入参 `EmailVerificationParams`，出参 `EmailVerificationResponse`。 */
  emailVerification(params: EmailVerificationParams): Promise<EmailVerificationResponse> {
    return this.request('emailVerification', params as unknown as Record<string, unknown>);
  }
  /** View the email forwards for your domain（`listEmailForwards`）；入参 `ListEmailForwardsParams`，出参 `ListEmailForwardsResponse`。 */
  listEmailForwards(params: ListEmailForwardsParams): Promise<ListEmailForwardsResponse> {
    return this.request('listEmailForwards', params as unknown as Record<string, unknown>);
  }
  /** View the verification status of any Registrant email addresses（`registrantVerificationStatus`）；入参 `RegistrantVerificationStatusParams`，出参 `RegistrantVerificationStatusResponse`。 */
  registrantVerificationStatus(params: RegistrantVerificationStatusParams): Promise<RegistrantVerificationStatusResponse> {
    return this.request('registrantVerificationStatus', params as unknown as Record<string, unknown>);
  }
  /** Transfer Update (Re-Send Administrative Email Verification)（`transferUpdateResendAdminEmail`）；入参 `TransferUpdateResendAdminEmailParams`，出参 `TransferUpdateResendAdminEmailResponse`。 */
  transferUpdateResendAdminEmail(params: TransferUpdateResendAdminEmailParams): Promise<TransferUpdateResendAdminEmailResponse> {
    return this.request('transferUpdateResendAdminEmail', params as unknown as Record<string, unknown>);
  }
  /** View all of your active Marketplace sales（`marketplaceActiveSalesOverview`）；入参 `MarketplaceActiveSalesOverviewParams`，出参 `MarketplaceActiveSalesOverviewResponse`。 */
  marketplaceActiveSalesOverview(params: MarketplaceActiveSalesOverviewParams): Promise<MarketplaceActiveSalesOverviewResponse> {
    return this.request('marketplaceActiveSalesOverview', params as unknown as Record<string, unknown>);
  }
  /** Allows you to add a new Marketplace sale or modify an existing sale（`marketplaceAddOrModifySale`）；入参 `MarketplaceAddOrModifySaleParams`，出参 `MarketplaceAddOrModifySaleResponse`。 */
  marketplaceAddOrModifySale(params: MarketplaceAddOrModifySaleParams): Promise<MarketplaceAddOrModifySaleResponse> {
    return this.request('marketplaceAddOrModifySale', params as unknown as Record<string, unknown>);
  }
  /** Allows you to update the appearance of your Marketplace Landing Page（`marketplaceLandingPageUpdate`）；入参 `MarketplaceLandingPageUpdateParams`，出参 `MarketplaceLandingPageUpdateResponse`。 */
  marketplaceLandingPageUpdate(params: MarketplaceLandingPageUpdateParams): Promise<MarketplaceLandingPageUpdateResponse> {
    return this.request('marketplaceLandingPageUpdate', params as unknown as Record<string, unknown>);
  }
  /** Add a Registered NameServer（`addRegisteredNameServer`）；入参 `AddRegisteredNameServerParams`，出参 `AddRegisteredNameServerResponse`。 */
  addRegisteredNameServer(params: AddRegisteredNameServerParams): Promise<AddRegisteredNameServerResponse> {
    return this.request('addRegisteredNameServer', params as unknown as Record<string, unknown>);
  }
  /** Change NameServers（`changeNameServers`）；入参 `ChangeNameServersParams`，出参 `ChangeNameServersResponse`。 */
  changeNameServers(params: ChangeNameServersParams): Promise<ChangeNameServersResponse> {
    return this.request('changeNameServers', params as unknown as Record<string, unknown>);
  }
  /** Delete a Registered NameServer（`deleteRegisteredNameServer`）；入参 `DeleteRegisteredNameServerParams`，出参 `DeleteRegisteredNameServerResponse`。 */
  deleteRegisteredNameServer(params: DeleteRegisteredNameServerParams): Promise<DeleteRegisteredNameServerResponse> {
    return this.request('deleteRegisteredNameServer', params as unknown as Record<string, unknown>);
  }
  /** List Registered NameServers（`listRegisteredNameServers`）；入参 `ListRegisteredNameServersParams`，出参 `ListRegisteredNameServersResponse`。 */
  listRegisteredNameServers(params: ListRegisteredNameServersParams): Promise<ListRegisteredNameServersResponse> {
    return this.request('listRegisteredNameServers', params as unknown as Record<string, unknown>);
  }
  /** Modify a Registered NameServer（`modifyRegisteredNameServer`）；入参 `ModifyRegisteredNameServerParams`，出参 `ModifyRegisteredNameServerResponse`。 */
  modifyRegisteredNameServer(params: ModifyRegisteredNameServerParams): Promise<ModifyRegisteredNameServerResponse> {
    return this.request('modifyRegisteredNameServer', params as unknown as Record<string, unknown>);
  }
  /** Add a portfolio（`portfolioAdd`）；入参 `PortfolioAddParams`，出参 `PortfolioAddResponse`。 */
  portfolioAdd(params: PortfolioAddParams): Promise<PortfolioAddResponse> {
    return this.request('portfolioAdd', params as unknown as Record<string, unknown>);
  }
  /** Delete a portfolio（`portfolioDelete`）；入参 `PortfolioDeleteParams`，出参 `PortfolioDeleteResponse`。 */
  portfolioDelete(params: PortfolioDeleteParams): Promise<PortfolioDeleteResponse> {
    return this.request('portfolioDelete', params as unknown as Record<string, unknown>);
  }
  /** Assign a domain to a portfolio（`portfolioDomainAssociate`）；入参 `PortfolioDomainAssociateParams`，出参 `PortfolioDomainAssociateResponse`。 */
  portfolioDomainAssociate(params: PortfolioDomainAssociateParams): Promise<PortfolioDomainAssociateResponse> {
    return this.request('portfolioDomainAssociate', params as unknown as Record<string, unknown>);
  }
  /** View active portfolios（`portfolioList`）；入参 `PortfolioListParams`，出参 `PortfolioListResponse`。 */
  portfolioList(params: PortfolioListParams): Promise<PortfolioListResponse> {
    return this.request('portfolioList', params as unknown as Record<string, unknown>);
  }
  /** Add WHOIS Privacy（`addPrivacy`）；入参 `AddPrivacyParams`，出参 `AddPrivacyResponse`。 */
  addPrivacy(params: AddPrivacyParams): Promise<AddPrivacyResponse> {
    return this.request('addPrivacy', params as unknown as Record<string, unknown>);
  }
  /** Remove WHOIS Privacy（`removePrivacy`）；入参 `RemovePrivacyParams`，出参 `RemovePrivacyResponse`。 */
  removePrivacy(params: RemovePrivacyParams): Promise<RemovePrivacyResponse> {
    return this.request('removePrivacy', params as unknown as Record<string, unknown>);
  }
  /** Check Transfer Status（`checkTransferStatus`）；入参 `CheckTransferStatusParams`，出参 `CheckTransferStatusResponse`。 */
  checkTransferStatus(params: CheckTransferStatusParams): Promise<CheckTransferStatusResponse> {
    return this.request('checkTransferStatus', params as unknown as Record<string, unknown>);
  }
  /** Retrieve EPP Code（`retrieveAuthCode`）；入参 `RetrieveAuthCodeParams`，出参 `RetrieveAuthCodeResponse`。 */
  retrieveAuthCode(params: RetrieveAuthCodeParams): Promise<RetrieveAuthCodeResponse> {
    return this.request('retrieveAuthCode', params as unknown as Record<string, unknown>);
  }
  /** Transfer Update (Add/Change EPP Code)（`transferUpdateChangeEPPCode`）；入参 `TransferUpdateChangeEPPCodeParams`，出参 `TransferUpdateChangeEPPCodeResponse`。 */
  transferUpdateChangeEPPCode(params: TransferUpdateChangeEPPCodeParams): Promise<TransferUpdateChangeEPPCodeResponse> {
    return this.request('transferUpdateChangeEPPCode', params as unknown as Record<string, unknown>);
  }
  /** Transfer Update (Re-Submit a transfer to the registry)（`transferUpdateResubmitToRegistry`）；入参 `TransferUpdateResubmitToRegistryParams`，出参 `TransferUpdateResubmitToRegistryResponse`。 */
  transferUpdateResubmitToRegistry(params: TransferUpdateResubmitToRegistryParams): Promise<TransferUpdateResubmitToRegistryResponse> {
    return this.request('transferUpdateResubmitToRegistry', params as unknown as Record<string, unknown>);
  }
}

/** 创建 NameSilo API 客户端实例的便捷函数。 */
export function createNamesiloClient(options: NamesiloClientOptions = {}): NamesiloClient {
  return new NamesiloClient(options);
}
