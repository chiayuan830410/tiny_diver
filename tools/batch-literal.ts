// 讀 tools/batches/ 的批次檔。那些檔案是 Python 字典的寫法（早期的工具是 Python），內容不是 JSON，所以要自己讀；
// 只支援批次檔用到的：字典、陣列、小括號、數字、字串（相鄰的字串會接成一個）。遇到別的就停下來，不要猜。
export function parseBatch(text: string): unknown {
  const tokens = text.match(/'[^'\\\n]*'|"[^"\\\n]*"|-?\d+(?:\.\d+)?|[^\s]/g) ?? [];
  let i = 0;
  const isText = (t: string | undefined) => t !== undefined && t.length > 1 && /^['"]/.test(t);
  const expect = (t: string) => { if (tokens[i] !== t) throw new Error(`批次檔讀不懂：第 ${i} 個符號是 ${tokens[i]}，應該是 ${t}`); i++; };
  // 讀到 close 為止、用逗號隔開的一串；comma 是有沒有出現過逗號（Python 的小括號要靠它分辨是一組還是只是包起來）
  const list = <T>(close: string, item: () => T) => {
    const items: T[] = [];
    let comma = false;
    while (tokens[i] !== close) {
      items.push(item());
      if (tokens[i] !== close) { expect(','); comma = true; }
    }
    i++;
    return { items, comma };
  };
  const value = (): unknown => {
    const t = tokens[i];
    if (isText(t)) { let s = ''; while (isText(tokens[i])) s += tokens[i++].slice(1, -1); return s; }
    i++;
    if (t === '[') return list(']', value).items;
    if (t === '(') { const { items, comma } = list(')', value); return items.length === 1 && !comma ? items[0] : items; }
    if (t === '{') return Object.fromEntries(list('}', () => { const k = value(); expect(':'); return [k, value()]; }).items);
    if (t !== undefined && /^-?\d/.test(t)) return +t;
    throw new Error(`批次檔讀不懂：第 ${i - 1} 個符號 ${t}`);
  };
  const v = value();
  if (i !== tokens.length) throw new Error('批次檔後面還有多的內容：' + tokens[i]);
  return v;
}
