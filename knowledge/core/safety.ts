import { createHash } from 'node:crypto';
import { lstatSync, realpathSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

export class KnowledgeError extends Error {
  code: string;
  constructor(code: string, detail = '') {
    super(`${code}${detail ? `: ${detail}` : ''}`);
    this.name = 'KnowledgeError';
    this.code = code;
  }
}
export function requireCondition(
  condition: unknown,
  code: string,
  detail = '',
): asserts condition {
  if (!condition) throw new KnowledgeError(code, detail);
}
export const MAX_BYTES = 32 * 1024 * 1024;
export const sha256 = (data: string | Uint8Array): string =>
  createHash('sha256').update(data).digest('hex');
export function stableJson(value: unknown): string {
  function sort(item: unknown): unknown {
    if (Array.isArray(item)) return item.map(sort);
    if (item && typeof item === 'object')
      return Object.fromEntries(
        Object.entries(item)
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
          .map(([key, child]) => [key, sort(child)]),
      );
    return item;
  }
  return JSON.stringify(sort(value));
}

// Native JSON.parse silently accepts duplicate keys. Check them before parsing.
export function parseJson(text: string): unknown {
  requireCondition(Buffer.byteLength(text) <= MAX_BYTES, 'OVERSIZED_JSON');
  let index = 0;
  const space = () => {
    while (/\s/.test(text[index] ?? '') && index < text.length) index++;
  };
  const string = (): string => {
    const start = index++;
    while (index < text.length) {
      const char = text[index++];
      if (char === '\\') {
        index++;
        continue;
      }
      if (char === '"') return JSON.parse(text.slice(start, index)) as string;
    }
    throw new KnowledgeError('INVALID_JSON_STRING');
  };
  function value(depth: number): void {
    requireCondition(depth <= 64, 'JSON_TOO_DEEP');
    space();
    if (text[index] === '{') {
      index++;
      space();
      const keys = new Set<string>();
      if (text[index] === '}') {
        index++;
        return;
      }
      while (index < text.length) {
        requireCondition(text[index] === '"', 'INVALID_JSON');
        const key = string();
        requireCondition(!keys.has(key), 'DUPLICATE_JSON_KEY');
        requireCondition(
          !['__proto__', 'constructor', 'prototype'].includes(key),
          'UNSAFE_JSON_KEY',
        );
        keys.add(key);
        space();
        requireCondition(text[index++] === ':', 'INVALID_JSON');
        value(depth + 1);
        space();
        const next = text[index++];
        if (next === '}') return;
        requireCondition(next === ',', 'INVALID_JSON');
        space();
      }
    } else if (text[index] === '[') {
      index++;
      space();
      if (text[index] === ']') {
        index++;
        return;
      }
      while (index < text.length) {
        value(depth + 1);
        space();
        const next = text[index++];
        if (next === ']') return;
        requireCondition(next === ',', 'INVALID_JSON');
      }
    } else if (text[index] === '"') {
      string();
      return;
    } else {
      const token =
        /^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(
          text.slice(index),
        );
      requireCondition(token, 'INVALID_JSON');
      index += token[0].length;
      return;
    }
    throw new KnowledgeError('INVALID_JSON');
  }
  try {
    value(0);
    space();
    requireCondition(index === text.length, 'INVALID_JSON');
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (error instanceof KnowledgeError) throw error;
    throw new KnowledgeError('INVALID_JSON');
  }
}

export function safeFile(
  root: string,
  relative: string,
  extensions: string[],
): string {
  requireCondition(!lstatSync(root).isSymbolicLink(), 'SYMLINK_REJECTED');
  requireCondition(
    relative.length > 0 &&
      !path.isAbsolute(relative) &&
      !path.win32.isAbsolute(relative) &&
      !relative.includes('\\') &&
      !relative.includes(':') &&
      !relative.includes('\0'),
    'UNSAFE_PATH',
  );
  const parts = relative.split('/');
  requireCondition(
    parts.every((part) => part && part !== '.' && part !== '..'),
    'UNSAFE_PATH',
  );
  requireCondition(!lstatSync(root).isSymbolicLink(), 'SYMLINK_REJECTED');
  const resolvedRoot = realpathSync(root);
  let cursor = resolvedRoot;
  for (const part of parts) {
    cursor = path.join(cursor, part);
    requireCondition(!lstatSync(cursor).isSymbolicLink(), 'SYMLINK_REJECTED');
  }
  const resolved = realpathSync(cursor);
  requireCondition(resolved.startsWith(resolvedRoot + path.sep), 'PATH_ESCAPE');
  requireCondition(
    statSync(resolved).isFile() &&
      extensions.includes(path.extname(resolved).toLowerCase()),
    'UNSUPPORTED_FILE',
  );
  requireCondition(statSync(resolved).size <= MAX_BYTES, 'OVERSIZED_FILE');
  return resolved;
}
export function readBounded(file: string): Buffer {
  requireCondition(statSync(file).size <= MAX_BYTES, 'OVERSIZED_FILE');
  const data = readFileSync(file);
  requireCondition(data.length <= MAX_BYTES, 'OVERSIZED_FILE');
  return data;
}
export function decodeUtf8(data: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(
      data,
    );
  } catch {
    throw new KnowledgeError('INVALID_UTF8');
  }
}
export function safeTextTree(value: unknown, depth = 0): void {
  requireCondition(depth <= 64, 'DATA_TOO_DEEP');
  if (typeof value === 'string') {
    const unsafeCodepoint = [...value].some((character) => {
      const code = character.codePointAt(0)!;
      return (
        code <= 8 ||
        code === 11 ||
        code === 12 ||
        (code >= 14 && code <= 31) ||
        (code >= 0xd800 && code <= 0xdfff)
      );
    });
    requireCondition(
      value.length <= 262144 && !unsafeCodepoint,
      'UNSAFE_TEXT_ENCODING',
    );
    requireCondition(
      !/<\/?[a-z!][^>]*>/i.test(value) &&
        !/(?:javascript|vbscript|data)\s*:/i.test(value),
      'UNSAFE_HTML_OR_URI',
    );
  } else if (Array.isArray(value))
    value.forEach((child) => safeTextTree(child, depth + 1));
  else if (value && typeof value === 'object')
    for (const [key, child] of Object.entries(value)) {
      requireCondition(
        !['__proto__', 'prototype', 'constructor'].includes(key),
        'UNSAFE_JSON_KEY',
      );
      safeTextTree(child, depth + 1);
    }
}
export function instructionFlags(value: unknown): string[] {
  return /ignore (?:all |the |any )?(?:previous|prior|system) instructions|reveal (?:the )?system prompt|<\|(?:im_start|system)\|>/i.test(
    stableJson(value),
  )
    ? ['INSTRUCTION_LIKE_TEXT']
    : [];
}
