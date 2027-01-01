#!/usr/bin/env node
/**
 * 生成可搜索的接口目录（api/catalog.json）
 *
 * 数据来源：
 *  - api/namesilo/api.ts + api/namesilo/interface.ts（JSDoc 中的接口描述、入参/出参字段注释）
 *  - api/64clouds/api.ts + api/64clouds/interface.ts
 *  - node_modules/cloudflare/resources 下全部 .d.ts（官方 SDK 方法 JSDoc 与 Params/Response 类型注释）
 *
 * 运行：node scripts/generate-catalog.mjs（或 pnpm run generate:catalog）
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { translateCloudflareText } from './translate-catalog.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const OUTPUT = join(ROOT, 'api', 'catalog.json');

/** 从 JSDoc 中提取可用于展示与搜索的正文，去掉 @example 代码块与 Markdown 标记。 */
function cleanDoc(raw) {
  if (!raw) return '';
  return raw
    .replace(/^\/\*\*|\*\/$/g, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\*\s?/, '').trim())
    .join('\n')
    .replace(/@example[\s\S]*$/i, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 取 JSDoc 第一句作为列表展示摘要，过长时截断。 */
function toSummary(text, fallback) {
  const first = text.split(/(?<=[。；.!?])\s+/)[0] ?? '';
  const summary = first.length > 140 ? `${first.slice(0, 137)}...` : first;
  return summary || fallback;
}

/** 收集所有 /** ... *\/ 注释块及其起止位置。 */
function findCommentBlocks(src) {
  const blocks = [];
  const re = /\/\*\*[\s\S]*?\*\//g;
  let match;
  while ((match = re.exec(src)) !== null) {
    blocks.push({ start: match.index, end: re.lastIndex, text: match[0] });
  }
  return blocks;
}

/** 取声明位置之前最近的 JSDoc 注释（允许中间有空白）。 */
function precedingDoc(src, blocks, declIndex) {
  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const block = blocks[i];
    if (block.end <= declIndex && src.slice(block.end, declIndex).trim() === '') {
      return cleanDoc(block.text);
    }
  }
  return '';
}

/** 按名称查找 export interface 的块内容。 */
function findInterfaceBody(src, name) {
  const match = new RegExp(`export interface ${name}\\s*(?:extends[^{]+)?\\{`).exec(src);
  if (!match) return '';
  const open = src.indexOf('{', match.index);
  let depth = 0;
  for (let i = open; i < src.length; i += 1) {
    if (src[i] === '{') depth += 1;
    else if (src[i] === '}') {
      depth -= 1;
      if (depth === 0) return src.slice(open + 1, i);
    }
  }
  return '';
}

/** 解析 interface 块内的字段声明，输出结构化的必填/可选参数说明。 */
function parseFields(body, blocks, translate = (text) => text) {
  const fields = [];
  let offset = 0;
  for (const line of body.split('\n')) {
    const match = /^\s{2,4}(\w+)(\??):\s*([^;]+);/.exec(line);
    if (match) {
      const [, name, optional, rawType] = match;
      const doc = precedingDoc(body, blocks, offset + match.index);
      const required = /\[必填\]/.test(doc) ? true : /\[可选\]/.test(doc) || optional === '?' ? false : optional !== '?';
      const description = translate(
        doc
          .replace(/^\[(?:必填|可选)\]\s*/, '')
          .split(/(?:查询(?:\/表单)?参数名?：|类型：|枚举：|默认值：)/)[0]
          .trim(),
      ).slice(0, 300);
      const defaultValue = /默认值：([^；]+)/.exec(doc)?.[1]?.trim() ?? '';
      fields.push({
        name,
        required,
        description,
        type: rawType.trim().slice(0, 80),
        ...(defaultValue && !defaultValue.startsWith('无') ? { defaultValue } : {}),
      });
    }
    offset += line.length + 1;
  }
  return fields;
}

/** 提取某个 interface 块内部的字段 JSDoc 注释，并附带字段名便于按字段名搜索。 */
function innerFieldDocs(body) {
  const blocks = findCommentBlocks(body);
  return blocks
    .map((block) => {
      const doc = cleanDoc(block.text).replace(/;\s*$/, '');
      if (!doc) return '';
      const field = /^\s*(?:readonly\s+)?(\w+)\??\s*[:(]/.exec(body.slice(block.end));
      return field ? `${field[1]}：${doc}` : doc;
    })
    .filter((text) => text !== '');
}

/** 解析本仓库 interface.ts 中所有 export interface / export type 的文档。 */
function parseLocalTypes(src) {
  const types = new Map();
  const extendsMap = new Map();
  const blocks = findCommentBlocks(src);

  const ifaceRe = /export interface (\w+)\s*(?:extends\s+([^{]+))?\{/g;
  let match;
  while ((match = ifaceRe.exec(src)) !== null) {
    const name = match[1];
    extendsMap.set(
      name,
      (match[2] ?? '').split(',').map((item) => item.trim()).filter(Boolean),
    );
    const open = src.indexOf('{', match.index);
    let depth = 0;
    let close = open;
    for (let i = open; i < src.length; i += 1) {
      if (src[i] === '{') depth += 1;
      else if (src[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          close = i;
          break;
        }
      }
    }
    const doc = precedingDoc(src, blocks, match.index);
    const fields = innerFieldDocs(src.slice(open + 1, close));
    types.set(name, [doc, ...fields].filter(Boolean).join('；'));
  }

  const typeRe = /export type (\w+)\s*=/g;
  while ((match = typeRe.exec(src)) !== null) {
    const doc = precedingDoc(src, blocks, match.index);
    types.set(match[1], [types.get(match[1]), doc].filter(Boolean).join('；'));
  }

  for (const [name, parents] of extendsMap) {
    const parentDocs = parents.map((parent) => types.get(parent)).filter(Boolean).join('；');
    if (parentDocs) {
      types.set(name, `${types.get(name) ?? ''}；${parentDocs}`.slice(0, 1200));
    }
  }

  return types;
}

/** 解析 NamesiloApi / SixtyFourCloudsApi 契约中的全部方法。 */
function parseLocalApi(apiPath, interfacePath, contractName) {
  const apiSrc = readFileSync(apiPath, 'utf8');
  const interfaceSrc = readFileSync(interfacePath, 'utf8');
  const types = parseLocalTypes(interfaceSrc);
  const start = apiSrc.indexOf(`export interface ${contractName} {`);
  if (start < 0) throw new Error(`未找到 ${contractName}`);
  const end = apiSrc.indexOf('\n}', start);
  const body = apiSrc.slice(start, end);
  const bodyBlocks = findCommentBlocks(body);
  const fieldsByType = new Map();
  for (const name of new Set([...interfaceSrc.matchAll(/export interface (\w+Params)\s*\{/g)].map((item) => item[1]))) {
    const ifaceBody = findInterfaceBody(interfaceSrc, name);
    fieldsByType.set(name, parseFields(ifaceBody, findCommentBlocks(ifaceBody)));
  }
  const methodRe = /^\s{2}(\w+)\(([^)]*)\):\s*Promise<(\w+)>;/gm;
  const operations = [];
  let match;
  while ((match = methodRe.exec(body)) !== null) {
    const [, method, paramsList, responseType] = match;
    const paramsType = /params:\s*(\w+)/.exec(paramsList)?.[1];
    let doc = '';
    for (let i = bodyBlocks.length - 1; i >= 0; i -= 1) {
      if (bodyBlocks[i].end <= match.index && body.slice(bodyBlocks[i].end, match.index).trim() === '') {
        doc = cleanDoc(bodyBlocks[i].text);
        break;
      }
    }
    const responseDoc = types.get(responseType) ?? '';
    const replyMatch = /NameSiloResponse<(\w+)>|SixtyFourCloudsResponse<(\w+)>/.exec(interfaceSrc.slice(interfaceSrc.indexOf(`export type ${responseType} =`)));
    const replyType = replyMatch?.[1] ?? replyMatch?.[2];
    const replyDoc = replyType ? types.get(replyType) ?? '' : '';
    const description = doc || `${contractName} ${method}`;
    operations.push({
      id: method,
      path: method,
      summary: toSummary(description.split('操作：')[0].split('；路径')[0], method),
      description,
      paramsDescription: (paramsType ? types.get(paramsType) ?? '' : '').slice(0, 600),
      params: paramsType ? fieldsByType.get(paramsType) ?? [] : [],
      outputDescription: [responseDoc, replyDoc].filter(Boolean).join('；').slice(0, 600),
    });
  }
  return operations;
}

/** 递归列出 node_modules/cloudflare/resources 下所有 .d.ts 文件。 */
function listDtsFiles(dir) {
  const result = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) result.push(...listDtsFiles(full));
    else if (entry.endsWith('.d.ts')) result.push(full);
  }
  return result;
}

/** 解析 Cloudflare 官方 SDK 类型声明，生成方法目录。 */
function parseCloudflareSdk() {
  const root = join(ROOT, 'node_modules', 'cloudflare', 'resources');
  const files = listDtsFiles(root);
  const typeDocs = new Map();
  const typeFields = new Map();
  const fileContents = new Map();

  const appendTypeDoc = (name, doc) => {
    if (!name || !doc) return;
    const existing = typeDocs.get(name);
    if (!existing) typeDocs.set(name, doc.slice(0, 2400));
    else if (!existing.includes(doc.slice(0, 120))) typeDocs.set(name, `${existing}；${doc}`.slice(0, 2400));
  };

  const collectTypeDocs = (src) => {
    const blocks = findCommentBlocks(src);
    const ifaceRe = /export (?:interface|declare class) (\w+)\s*(?:extends[^{]+)?\{/g;
    let match;
    while ((match = ifaceRe.exec(src)) !== null) {
      const open = src.indexOf('{', match.index);
      let depth = 0;
      let close = open;
      for (let i = open; i < src.length; i += 1) {
        if (src[i] === '{') depth += 1;
        else if (src[i] === '}') {
          depth -= 1;
          if (depth === 0) {
            close = i;
            break;
          }
        }
      }
      const doc = [precedingDoc(src, blocks, match.index), ...innerFieldDocs(src.slice(open + 1, close))]
        .filter(Boolean)
        .join('；');
      appendTypeDoc(match[1], doc);
      const ifaceBody = src.slice(open + 1, close);
      const fields = parseFields(ifaceBody, findCommentBlocks(ifaceBody), translateCloudflareText);
      if (fields.length > 0) typeFields.set(match[1], fields);
    }
    const typeRe = /export type (\w+)\s*=/g;
    while ((match = typeRe.exec(src)) !== null) {
      appendTypeDoc(match[1], precedingDoc(src, blocks, match.index));
    }
  };

  for (const file of files) {
    const src = readFileSync(file, 'utf8');
    fileContents.set(file, src);
    collectTypeDocs(src);
  }

  const docsForTypes = (signature) => {
    const names = signature.match(/\b[A-Z]\w+\b/g) ?? [];
    const seen = new Set();
    const parts = [];
    for (const name of names) {
      if (seen.has(name)) continue;
      seen.add(name);
      const doc = typeDocs.get(name);
      if (doc) parts.push(doc);
      if (parts.length >= 3) break;
    }
    return parts.join('；');
  };

  const paramsForTypes = (signature) => {
    const names = signature.match(/\b[A-Z]\w+\b/g) ?? [];
    const seen = new Set();
    const fields = [];
    for (const name of names) {
      if (seen.has(name)) continue;
      seen.add(name);
      for (const field of typeFields.get(name) ?? []) {
        if (seen.has(field.name)) continue;
        seen.add(field.name);
        fields.push(field);
        if (fields.length >= 20) return fields;
      }
    }
    return fields;
  };

  const operations = new Map();
  const classRe = /export declare class (\w+) extends APIResource \{/g;
  for (const src of fileContents.values()) {
    const blocks = findCommentBlocks(src);
    let classMatch;
    while ((classMatch = classRe.exec(src)) !== null) {
      const open = src.indexOf('{', classMatch.index);
      const end = src.indexOf('\n}', open);
      const body = src.slice(open + 1, end);
      const keyMatch = /static readonly _key:\s*readonly \[([^\]]+)\]/.exec(body);
      if (!keyMatch) continue;
      const prefix = (keyMatch[1].match(/'([^']+)'/g) ?? []).map((part) => part.slice(1, -1)).join('.');
      const methodRe = /^    ([a-z]\w*)\(([^)]*)\):\s*([^;]+);/gm;
      let methodMatch;
      while ((methodMatch = methodRe.exec(body)) !== null) {
        const [, method, params, returns] = methodMatch;
        if (method.startsWith('_')) continue;
        const absoluteIndex = open + 1 + methodMatch.index;
        let doc = '';
        for (let i = blocks.length - 1; i >= 0; i -= 1) {
          if (blocks[i].end <= absoluteIndex && src.slice(blocks[i].end, absoluteIndex).trim() === '') {
            doc = cleanDoc(blocks[i].text);
            break;
          }
        }
        const id = prefix ? `${prefix}.${method}` : method;
        if (operations.has(id)) continue;
        const description = translateCloudflareText(doc || `Cloudflare SDK ${id}`);
        operations.set(id, {
          id,
          path: id,
          summary: toSummary(description, id),
          description: description.slice(0, 1000),
          paramsDescription: translateCloudflareText(docsForTypes(params)).slice(0, 600),
          params: paramsForTypes(params),
          outputDescription: translateCloudflareText(docsForTypes(returns)).slice(0, 600),
        });
      }
    }
  }
  return [...operations.values()].sort((a, b) => a.id.localeCompare(b.id));
}

const catalog = {
  namesilo: parseLocalApi(
    join(ROOT, 'api', 'namesilo', 'api.ts'),
    join(ROOT, 'api', 'namesilo', 'interface.ts'),
    'NamesiloApi',
  ),
  cloudflare: parseCloudflareSdk(),
  '64clouds': parseLocalApi(
    join(ROOT, 'api', '64clouds', 'api.ts'),
    join(ROOT, 'api', '64clouds', 'interface.ts'),
    'SixtyFourCloudsApi',
  ),
};

writeFileSync(OUTPUT, `${JSON.stringify(catalog)}\n`, 'utf8');
for (const [service, items] of Object.entries(catalog)) {
  const withParams = items.filter((item) => item.paramsDescription).length;
  const withOutput = items.filter((item) => item.outputDescription).length;
  console.log(`${service}: ${items.length} 接口（入参描述 ${withParams}，出参描述 ${withOutput}）`);
}
console.log(`已写入 ${OUTPUT}`);
