// 網頁元素的小工具
import { asLook, Look } from '../rules.js';
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const qs = new URLSearchParams(location.search);
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (s: unknown) => String(s).replace(/[&<>"]/g, c => ESC[c]);
/** 這台裝置的瀏覽器自己的編號：第一次用到時隨機產生，記起來。房主靠它認出「同一個人回來了」（規格 1「認出是同一個人」） */
export function myKey(): string {
  const old = store('dtg-me'); if (old) return old;
  const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  store('dtg-me', key);
  return key;
}
let look: Look | undefined;
/** 我選的造型，記在這台裝置；沒選過是第一個。帶 next 就換成那一個（無痕模式存不了，這次打開的期間還是有效） */
export function myLook(next?: Look): Look {
  if (next) { look = next; store('dtg-look', next); }
  return look ??= asLook(store('dtg-look'));
}
/** 這個分頁上次加入的房間碼：重新整理之後填回去，按一次「加入」就回得去。只記在這個分頁，關掉就忘了，隔天打開不會留著舊的 */
export function lastRoom(code?: string): string {
  try { if (code) sessionStorage.setItem('dtg-room', code); return sessionStorage.getItem('dtg-room') ?? ''; } catch (e) { return ''; }
}
export function store(key: string, value?: string): string | null {
  try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { /* 無痕模式可能不能存 */ }
  return null;
}
