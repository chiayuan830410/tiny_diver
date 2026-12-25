// 產生資料檔的工具共用的格式。
import { readFileSync } from 'node:fs';

export const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

// 一行的 JSON，逗號和冒號後面留空格：已經提交的 src/depths.ts 等檔案就是這個格式，換格式會讓整個檔案都變成差異
export function jsonLine(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(jsonLine).join(', ') + ']';
  if (v && typeof v === 'object') return '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + jsonLine(x)).join(', ') + '}';
  return JSON.stringify(v);
}

// 最多 6 位有效數字、去掉尾巴的 0：避免 0.30000000000000004 這種浮點誤差寫進檔案
export const num = (v: number) => String(+v.toPrecision(6));

// 查代碼對照表；沒有這個代碼就停下來，不要把 undefined 寫進檔案
export function lookup<T>(table: Record<string, T>, code: string): T {
  const v = table[code];
  if (v === undefined) throw new Error('對照表沒有這個代碼：' + code);
  return v;
}

/** 遊戲裡有的物種（2026-12-25 Ken：只做 200 種）：名單和分組在 tools/scope/keep.json。回傳 key → 分在哪一組 */
export const keepGroups = (): Map<string, string> => new Map((readJson('tools/scope/keep.json') as { group: string; keys: string[] }[]).flatMap(g => g.keys.map(k => [k, g.group] as const)));
