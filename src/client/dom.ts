// 網頁元素的小工具
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const qs = new URLSearchParams(location.search);
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (s: unknown) => String(s).replace(/[&<>"]/g, c => ESC[c]);
export function store(key: string, value?: string): string | null {
  try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { /* 無痕模式可能不能存 */ }
  return null;
}
