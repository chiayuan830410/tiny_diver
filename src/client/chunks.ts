// 大訊息分段（規格 1）：PeerJS 的 JSON 通道一則訊息上限 16,300 bytes，超過就送不出去。
const LIMIT = 12000, PIECE = 4000;   // 超過幾 bytes 要切；每段最多幾個字（中文一個字 3 bytes，4,000 字最多 12,000 bytes）
export interface Part { t: 'part'; id: number; i: number; n: number; s: string }
let nextId = 0;
const bytes = (s: string): number => new TextEncoder().encode(s).length;

/** 一則訊息變成一到多則可以直接送的訊息（夠小就原樣一則） */
export function split(msg: unknown): unknown[] {
  const s = JSON.stringify(msg);
  if (bytes(s) <= LIMIT) return [msg];
  const id = nextId++, n = Math.ceil(s.length / PIECE);
  return Array.from({ length: n }, (_, i): Part => ({ t: 'part', id, i, n, s: s.slice(i * PIECE, (i + 1) * PIECE) }));
}
/** 收訊息的那一邊：一段一段丟進來，收齊了回傳拼好的原訊息，還沒齊回傳 undefined。不是分段的訊息原樣回傳 */
export function joiner(): (m: any) => any {
  const got = new Map<number, string[]>();
  return (m: any): any => {
    if (m?.t !== 'part') return m;
    const parts = got.get(m.id) ?? []; got.set(m.id, parts); parts[m.i] = m.s;
    if (parts.filter(p => p !== undefined).length < m.n) return undefined;
    got.delete(m.id);
    return JSON.parse(parts.join(''));
  };
}
