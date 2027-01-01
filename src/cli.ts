#!/usr/bin/env node
/**
 * 交互式 CLI（commander 命令解析 + @clack/prompts 交互）
 *
 * 流程：先选择 service（名称来自各 API 模块的 getServiceName），
 * 再输入关键字搜索该 service 的全部接口（搜索范围覆盖描述、入参描述与出参描述，命中高亮），
 * 选择接口后通过方向键导航逐项填写参数并确认执行。
 * 运行：pnpm run cli（源码）或 node dist/acp.mjs（tsdown 打包产物）
 * 所有密钥均来自本地环境变量，日志仅写入本地 logs/ 目录，CLI 输出不展示密钥。
 */

import { clearScreenDown, emitKeypressEvents, moveCursor } from 'node:readline';
import { styleText } from 'node:util';
import { Command } from 'commander';
import {
  autocomplete,
  cancel,
  confirm,
  intro,
  isCancel,
  log,
  note,
  select,
  spinner,
} from '@clack/prompts';
import { ApiEnvKey, getEnv } from '@api/env';
import type { ServiceOperation, ServiceParameter } from '@api/catalog';
import {
  createCloudflareClient,
  getServiceName as getCloudflareServiceName,
  getServiceOperations as getCloudflareOperations,
} from '@api/cloudflare';
import {
  createNamesiloClient,
  getServiceName as getNamesiloServiceName,
  getServiceOperations as getNamesiloOperations,
} from '@api/namesilo';
import {
  createSixtyFourCloudsClient,
  getServiceName as getSixtyFourCloudsServiceName,
  getServiceOperations as getSixtyFourCloudsOperations,
} from '@api/64clouds';

type ServiceId = 'namesilo' | 'cloudflare' | '64clouds';
type ApiMethod = (params: Record<string, unknown>, ...rest: unknown[]) => Promise<unknown>;

interface CliService {
  id: ServiceId;
  name: string;
  operations: readonly ServiceOperation[];
  call: (operation: ServiceOperation, params: Record<string, unknown>) => Promise<unknown>;
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function splitKeywords(input: string): string[] {
  return input.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

function searchText(operation: ServiceOperation): string {
  return `${operation.id}\n${operation.description}\n${operation.paramsDescription}\n${operation.outputDescription}`.toLowerCase();
}

function matchesKeywords(operation: ServiceOperation, keywords: readonly string[]): boolean {
  const text = searchText(operation);
  return keywords.every((keyword) => text.includes(keyword));
}

function highlight(text: string, keywords: readonly string[]): string {
  if (keywords.length === 0) return text;
  const escaped = keywords.map((keyword) => keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi');
  return text.replace(pattern, (matched) => styleText(['bold', 'yellow'], matched));
}

async function callNamesilo(operation: ServiceOperation, params: Record<string, unknown>): Promise<unknown> {
  const client = createNamesiloClient();
  const method = asRecord(client)[operation.path];
  if (typeof method !== 'function') throw new Error(`未找到 NameSilo 接口 ${operation.path}`);
  if (operation.path === 'bidAuctions') {
    const csvBody = typeof params.csvBody === 'string' ? params.csvBody : '';
    return (method as ApiMethod).call(client, params, csvBody);
  }
  return (method as ApiMethod).call(client, params);
}

async function callSixtyFourClouds(operation: ServiceOperation, params: Record<string, unknown>): Promise<unknown> {
  const client = createSixtyFourCloudsClient();
  const method = asRecord(client)[operation.path];
  if (typeof method !== 'function') throw new Error(`未找到 64clouds 接口 ${operation.path}`);
  return (method as ApiMethod).call(client, params);
}

function resolveCloudflareMethod(client: unknown, path: string): ApiMethod | undefined {
  let current: unknown = client;
  const parts = path.split('.');
  for (const part of parts.slice(0, -1)) {
    if (current === null || typeof current !== 'object') return undefined;
    current = asRecord(current)[part];
  }
  const methodName = parts[parts.length - 1];
  if (current === null || typeof current !== 'object' || !methodName) return undefined;
  const method = asRecord(current)[methodName];
  return typeof method === 'function' ? (method as ApiMethod) : undefined;
}

async function callCloudflare(operation: ServiceOperation, params: Record<string, unknown>): Promise<unknown> {
  const client = createCloudflareClient();
  const method = resolveCloudflareMethod(client, operation.path);
  if (!method) throw new Error(`未找到 Cloudflare 官方 SDK 接口 ${operation.path}`);
  return method.call(client, params);
}

const services: readonly CliService[] = [
  {
    id: 'namesilo',
    name: getNamesiloServiceName(),
    operations: getNamesiloOperations(),
    call: callNamesilo,
  },
  {
    id: 'cloudflare',
    name: getCloudflareServiceName(),
    operations: getCloudflareOperations(),
    call: callCloudflare,
  },
  {
    id: '64clouds',
    name: getSixtyFourCloudsServiceName(),
    operations: getSixtyFourCloudsOperations(),
    call: callSixtyFourClouds,
  },
];

const serviceIds = services.map((service) => service.id);

function findService(id: string): CliService | undefined {
  return services.find((service) => service.id === id);
}

function defaultParams(service: CliService, operation: ServiceOperation): Record<string, unknown> {
  const params: Record<string, unknown> = {};
  if (service.id === 'cloudflare' && /\baccount_id：/.test(operation.paramsDescription)) {
    const accountId = getEnv(ApiEnvKey.CloudflareAccountId)?.trim();
    if (accountId) params.account_id = accountId;
  }
  return params;
}

async function selectOperation(service: CliService): Promise<ServiceOperation | undefined> {
  const selected = await autocomplete<string>({
    message: `选择 ${service.name} 接口（共 ${service.operations.length} 个，输入关键字搜索）`,
    placeholder: '输入关键字搜索...',
    maxItems: 12,
    options(this: { userInput: string }) {
      const keywords = splitKeywords(this.userInput);
      return service.operations
        .filter((operation) => matchesKeywords(operation, keywords))
        .slice(0, 300)
        .map((operation) => ({
          value: operation.id,
          label: highlight(operation.summary, keywords),
        }));
    },
    filter: () => true,
  });
  if (isCancel(selected)) return undefined;
  return service.operations.find((operation) => operation.id === selected);
}

interface ParamEntry {
  param: ServiceParameter;
  value: string;
  caret: number;
}

interface FormKey {
  name?: string;
  ctrl?: boolean;
  meta?: boolean;
  sequence?: string;
}

interface ParamFormView {
  service: CliService;
  operation: ServiceOperation;
  entries: readonly ParamEntry[];
  index: number;
  error: string;
}

const WIDE_CHAR = /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE10-\uFE19\uFE30-\uFE6F\uFF00-\uFF60\uFFE0-\uFFE6]/;
const ESC = String.fromCharCode(27);

function displayWidth(text: string): number {
  let width = 0;
  for (const char of text) width += WIDE_CHAR.test(char) ? 2 : 1;
  return width;
}

function truncateText(text: string, maxWidth: number): string {
  if (maxWidth <= 1) return '';
  let width = 0;
  let output = '';
  for (const char of text) {
    const charWidth = WIDE_CHAR.test(char) ? 2 : 1;
    if (width + charWidth > maxWidth - 1) return `${output}…`;
    output += char;
    width += charWidth;
  }
  return output;
}

function visibleInput(value: string, caret: number, width: number): { before: string; after: string } {
  const chars = [...value];
  const position = Math.min(Math.max(caret, 0), chars.length);
  if (displayWidth(value) <= width) {
    return { before: chars.slice(0, position).join(''), after: chars.slice(position).join('') };
  }
  const start = Math.max(0, position - width + 1);
  const slice = chars.slice(start, start + width);
  const offset = position - start;
  return { before: slice.slice(0, offset).join(''), after: slice.slice(offset).join('') };
}

function convertParamValue(raw: string, param: ServiceParameter): unknown {
  const value = raw.trim();
  if (value === '') return undefined;
  if (param.type === 'number' || param.type === 'integer' || param.type === 'float') {
    return Number.isNaN(Number(value)) ? value : Number(value);
  }
  if (param.type === 'boolean' || param.type === 'true' || param.type === 'false') {
    if (value === 'true') return true;
    if (value === 'false') return false;
  }
  if (value.startsWith('{') || value.startsWith('[')) {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return value;
    }
  }
  return value;
}

function insertText(entry: ParamEntry, text: string): void {
  let insertable = '';
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    if (code >= 32 && code !== 127) insertable += char;
  }
  if (!insertable) return;
  entry.value = `${entry.value.slice(0, entry.caret)}${insertable}${entry.value.slice(entry.caret)}`;
  entry.caret += insertable.length;
}

function buildParamFormFrame(view: ParamFormView): string {
  const { service, operation, entries, index, error } = view;
  const maxWidth = Math.max(40, (process.stdout.columns ?? 80) - 4);
  const requiredCount = entries.filter((entry) => entry.param.required).length;
  const optionalCount = entries.length - requiredCount;
  const windowSize = Math.min(entries.length, 8);
  const start = Math.max(0, Math.min(index - Math.floor(windowSize / 2), entries.length - windowSize));
  const lines: string[] = [
    styleText(['bold'], `◆ 请求参数 · ${service.name} · ${operation.id}`),
    `│ 共 ${entries.length} 项（必填 ${requiredCount} · 可选 ${optionalCount}）· 当前显示 ${start + 1}-${start + windowSize}`,
    `│ ↑/↓ 选择参数 · ←/→ 移动光标 · 直接输入编辑 · Enter 提交 · Esc 返回上一层`,
    '│',
  ];

  for (let i = start; i < start + windowSize; i++) {
    const entry = entries[i];
    if (!entry) continue;
    const active = i === index;
    const badge = entry.param.required ? styleText(['red'], '[必填]') : styleText(['dim'], '[可选]');
    const name = active ? styleText(['cyan', 'bold'], truncateText(entry.param.name, 20)) : truncateText(entry.param.name, 20);
    const type = styleText(['dim'], truncateText(entry.param.type, 18));
    const value = entry.value === '' ? '' : styleText(['yellow'], `= ${truncateText(entry.value, Math.max(8, maxWidth - 48))}`);
    lines.push(`│ ${active ? styleText(['cyan'], '❯') : ' '} ${badge} ${name} ${type} ${value}`.trimEnd());
  }
  if (start + windowSize < entries.length) {
    lines.push(`│ ... 另有 ${entries.length - start - windowSize} 项，使用 ↓ 继续浏览`);
  }

  const entry = entries[index];
  if (entry) {
    const badge = entry.param.required ? styleText(['red'], '[必填]') : styleText(['dim'], '[可选]');
    lines.push('│');
    lines.push(`│ ── ${badge} ${styleText(['bold'], entry.param.name)} ──`);
    lines.push(`│ 类型：${truncateText(entry.param.type, maxWidth - 8)}`);
    if (entry.param.description) {
      lines.push(`│ 说明：${truncateText(entry.param.description, maxWidth - 8)}`);
    }
    if (entry.param.defaultValue) {
      lines.push(`│ 默认值：${truncateText(entry.param.defaultValue, maxWidth - 11)}`);
    }
    const visible = visibleInput(entry.value, entry.caret, Math.max(8, maxWidth - 10));
    lines.push(`│ 输入 > ${visible.before}${styleText(['cyan'], '▌')}${visible.after}`);
  }
  if (error) lines.push(styleText(['red'], `│ ${error}`));
  return lines.join('\n');
}

function renderParamForm(frame: string, previousLines: number): number {
  if (previousLines > 0) moveCursor(process.stdout, 0, -previousLines);
  clearScreenDown(process.stdout);
  process.stdout.write(frame);
  return frame.split('\n').length - 1;
}

async function promptForParams(
  service: CliService,
  operation: ServiceOperation,
  defaults: Record<string, unknown>,
): Promise<Record<string, unknown> | undefined> {
  const initial = new Map<string, string>();
  for (const [key, value] of Object.entries(defaults)) {
    if (value !== undefined) initial.set(key, typeof value === 'string' ? value : JSON.stringify(value));
  }
  const entries: ParamEntry[] = operation.params.map((param) => {
    const value = initial.get(param.name) ?? '';
    return { param, value, caret: value.length };
  });
  if (entries.length === 0) return { ...defaults };

  let index = 0;
  let error = '';
  let previousLines = 0;
  const focused = (): ParamEntry => {
    const entry = entries[index];
    if (!entry) throw new Error('参数表单未初始化');
    return entry;
  };

  return new Promise<Record<string, unknown> | undefined>((resolve) => {
    const cleanups: Array<() => void> = [];
    const draw = (): void => {
      previousLines = renderParamForm(buildParamFormFrame({ service, operation, entries, index, error }), previousLines);
    };

    const finish = (result: Record<string, unknown> | undefined): void => {
      for (const cleanup of cleanups) cleanup();
      if (previousLines > 0) {
        moveCursor(process.stdout, 0, -previousLines);
        clearScreenDown(process.stdout);
      }
      process.stdout.write(result ? `│ 已填写 ${Object.keys(result).length} 项参数\n` : '│ 已返回上一层\n');
      resolve(result);
    };

    const submit = (): void => {
      const firstMissing = entries.findIndex((entry) => entry.param.required && entry.value.trim() === '');
      if (firstMissing >= 0) {
        index = firstMissing;
        focused().caret = focused().value.length;
        const missingNames = entries
          .filter((entry) => entry.param.required && entry.value.trim() === '')
          .map((entry) => entry.param.name);
        error = `必填参数未填写：${missingNames.join('、')}`;
        draw();
        return;
      }
      const values: Record<string, unknown> = { ...defaults };
      for (const entry of entries) {
        const converted = convertParamValue(entry.value, entry.param);
        if (converted !== undefined) values[entry.param.name] = converted;
      }
      finish(values);
    };

    const onKeypress = (input: string, key: FormKey | undefined): void => {
      if (key?.ctrl && key.name === 'c') return;
      if (key?.name === 'escape' || input === ESC) {
        finish(undefined);
        return;
      }
      error = '';
      const name = key?.name;
      if (name === 'up' || name === 'pageup') {
        index = Math.max(0, index - (name === 'pageup' ? 8 : 1));
        focused().caret = focused().value.length;
      } else if (name === 'down' || name === 'pagedown') {
        index = Math.min(entries.length - 1, index + (name === 'pagedown' ? 8 : 1));
        focused().caret = focused().value.length;
      } else if (name === 'left') {
        focused().caret = Math.max(0, focused().caret - 1);
      } else if (name === 'right') {
        const entry = focused();
        entry.caret = Math.min(entry.value.length, entry.caret + 1);
      } else if (name === 'backspace') {
        const entry = focused();
        entry.value = `${entry.value.slice(0, Math.max(0, entry.caret - 1))}${entry.value.slice(entry.caret)}`;
        entry.caret = Math.max(0, entry.caret - 1);
      } else if (name === 'delete') {
        const entry = focused();
        entry.value = `${entry.value.slice(0, entry.caret)}${entry.value.slice(entry.caret + 1)}`;
      } else if (key?.ctrl && (name === 'u' || name === 'h')) {
        const entry = focused();
        entry.value = '';
        entry.caret = 0;
      } else if (name === 'return' || name === 'enter') {
        submit();
        return;
      } else if (!key?.ctrl && !key?.meta) {
        insertText(focused(), input);
      }
      draw();
    };

    const onEnd = (): void => finish(undefined);
    cleanups.push(
      () => process.stdin.off('keypress', onKeypress),
      () => process.stdin.off('end', onEnd),
    );
    process.stdin.setRawMode?.(true);
    process.stdin.resume();
    process.stdin.on('keypress', onKeypress);
    process.stdin.once('end', onEnd);
    draw();
  });
}

function showOperationDetails(operation: ServiceOperation): void {
  note(operation.summary, '接口说明');
}

async function executeOperation(service: CliService, operation: ServiceOperation, params: Record<string, unknown>): Promise<void> {
  const progress = spinner();
  progress.start(`${service.name} · ${operation.id} 请求中...`);
  try {
    const result = await service.call(operation, params);
    progress.stop(`${service.name} · ${operation.id} 完成`);
    log.success(`${service.name} · ${operation.id}: ${typeof result === 'string' ? result : JSON.stringify(result).slice(0, 600)}`);
  } catch (error) {
    progress.stop(`${service.name} · ${operation.id} 失败`);
    log.error(`${service.name} · ${operation.id}: ${formatError(error)}`);
  }
}

type InteractiveStep = 'service' | 'operation' | 'params' | 'confirm';

function installInterruptHandler(): void {
  const exit = (): void => {
    cancel('已退出');
    process.exit(130);
  };
  process.on('SIGINT', exit);
  emitKeypressEvents(process.stdin);
  process.stdin.on('keypress', (_input: string, key: { ctrl?: boolean; name?: string } | undefined) => {
    if (key?.ctrl && key.name === 'c') exit();
  });
}

async function runInteractive(): Promise<void> {
  intro('auto-cdn-proxy');
  installInterruptHandler();
  let step: InteractiveStep = 'service';
  let service: CliService | undefined;
  let operation: ServiceOperation | undefined;
  let params: Record<string, unknown> = {};

  // ESC 返回上一层；执行完成后回到当前 service 的接口列表；仅 Ctrl/Cmd + C 退出
  let active = true;
  while (active) {
    if (step === 'service') {
      const selectedServiceId = await select<string>({
        message: '选择 service',
        options: services.map((item) => ({
          value: item.id,
          label: item.name,
          hint: `${item.operations.length} 个接口`,
        })),
      });
      if (isCancel(selectedServiceId)) {
        step = 'service';
        continue;
      }
      service = findService(selectedServiceId);
      if (!service) {
        log.error('无效的 service');
        step = 'service';
        continue;
      }
      step = 'operation';
      continue;
    }

    if (!service) {
      step = 'service';
      continue;
    }

    if (step === 'operation') {
      const selected = await selectOperation(service);
      if (!selected) {
        step = 'service';
        continue;
      }
      operation = selected;
      showOperationDetails(operation);
      params = defaultParams(service, operation);
      step = 'params';
      continue;
    }

    if (!operation) {
      step = 'operation';
      continue;
    }

    if (step === 'params') {
      const filled = await promptForParams(service, operation, defaultParams(service, operation));
      if (filled === undefined) {
        step = 'operation';
        continue;
      }
      params = filled;
      step = 'confirm';
      continue;
    }

    const proceed = await confirm({
      message: `即将执行 ${service.name} · ${operation.id}\n参数：${JSON.stringify(params)}\n继续？`,
    });
    if (isCancel(proceed) || !proceed) {
      step = 'params';
      continue;
    }
    await executeOperation(service, operation, params);
    step = 'operation';
  }
}

const program = new Command()
  .name('acp')
  .description('NameSilo / Cloudflare / 64clouds API 交互式 CLI')
  .version('1.0.0', '-v, --version')
  .action(runInteractive);

program
  .command('check [service]')
  .description(`执行默认只读检查，service 可选 ${[...serviceIds, 'all'].join(' | ')}，默认 all`)
  .option('-y, --yes', '跳过交互确认')
  .action(async (target: string = 'all', options: { yes?: boolean }) => {
    if (target !== 'all' && !serviceIds.includes(target as ServiceId)) {
      program.error(`无效的 service：${target}，可选 ${[...serviceIds, 'all'].join(' | ')}`);
    }
    const defaults: Record<ServiceId, string> = {
      namesilo: 'getAccountBalance',
      cloudflare: 'accounts.tokens.verify',
      '64clouds': 'getServiceInfo',
    };
    const targets = target === 'all' ? services : [findService(target) as CliService];
    for (const service of targets) {
      const operation = service.operations.find((item) => item.id === defaults[service.id]);
      if (!operation) continue;
      const params = defaultParams(service, operation);
      if (!options.yes) {
        const proceed = await confirm({ message: `即将执行 ${service.name} · ${operation.id}，继续？` });
        if (isCancel(proceed) || !proceed) {
          cancel('已取消');
          process.exit(0);
        }
      }
      const progress = spinner();
      progress.start(`${service.name} · ${operation.id} 请求中...`);
      try {
        const result = await service.call(operation, params);
        progress.stop(`${service.name} · ${operation.id} 完成`);
        log.success(`${service.name} · ${operation.id}: ${typeof result === 'string' ? result : JSON.stringify(result).slice(0, 600)}`);
      } catch (error) {
        progress.stop(`${service.name} · ${operation.id} 失败`);
        log.error(`${service.name} · ${operation.id}: ${formatError(error)}`);
        process.exitCode = 1;
      }
    }
  });

await program.parseAsync(process.argv);
