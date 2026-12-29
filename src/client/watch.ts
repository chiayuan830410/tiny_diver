// 左下角潛水電腦錶的外框和數字（規格 2「潛水儀表板」）。
const SEG: Record<string, string> = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };

/** 七段數字（高 h 像素）。顏色跟著元素的文字顏色，所以變紅只要換 class；原本的字留在 data-v，給測試讀 */
export function digits(el: HTMLElement, txt: string, h: number): void {
  if (el.dataset.v === txt) return;
  el.dataset.v = txt;
  const big = h >= 20, t = big ? 4 : 2, gap = big ? 3 : 2, w = Math.round(h * 0.55), mid = Math.round((h - t) / 2);
  let x = 0, svg = '';
  const box = (a: number, b: number, c: number, d: number): void => { svg += `<rect x="${a}" y="${b}" width="${c}" height="${d}"/>`; };
  for (const ch of txt) {
    if (ch === '.') { box(x, h - t, t, t); x += t + gap; continue; }
    if (ch === ':') { box(x, Math.round(h * 0.25), t, t); box(x, Math.round(h * 0.65), t, t); x += t + gap; continue; }
    if (ch === '1') x -= w - t;   // 1 只有右邊兩段，不收掉左邊的空白會像多了一個空格
    const on = SEG[ch] ?? '';
    if (on.includes('a')) box(x + 1, 0, w - 2, t);
    if (on.includes('g')) box(x + 1, mid, w - 2, t);
    if (on.includes('d')) box(x + 1, h - t, w - 2, t);
    if (on.includes('f')) box(x, 1, t, mid);
    if (on.includes('b')) box(x + w - t, 1, t, mid);
    if (on.includes('e')) box(x, mid + 1, t, h - mid - 2);
    if (on.includes('c')) box(x + w - t, mid + 1, t, h - mid - 2);
    x += w + gap;
  }
  el.innerHTML = `<svg width="${x - gap}" height="${h}" fill="currentColor" shape-rendering="crispEdges">${svg}</svg>`;
}

/** 錶殼、錶帶、按鈕：不會變，開頁時畫一次。一格是 2 個螢幕像素 */
export function drawCase(cv: HTMLCanvasElement): void {
  const W = 100, H = 57, c = cv.getContext('2d')!;
  cv.width = W; cv.height = H;
  const box = (x: number, y: number, w: number, h: number, col: string): void => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  /** 圓角方塊一格一格填：canvas 的圓角會有半透明的邊，放大後不像像素圖 */
  const round = (x: number, y: number, w: number, h: number, r: number, col: string): void => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
      if (dx * dx + dy * dy <= r * r) box(x + i, y + j, 1, 1, col);
    }
  };
  box(0, 14, W, 28, '#0b1118'); box(0, 15, W, 26, '#26313d'); box(0, 17, W, 2, '#3a4857');   // 錶帶
  round(2, 0, 96, H, 6, '#0b1118'); round(3, 1, 94, H - 2, 5, '#5b6b7a'); round(4, 2, 93, H - 3, 5, '#303c48');   // 錶殼
  round(5, 2, 90, 50, 3, '#0b1118'); round(6, 3, 88, 48, 2, '#02060a');   // 螢幕
  for (const x of [22, 66]) { box(x, 52, 12, 4, '#0b1118'); box(x + 1, 53, 10, 2, '#7c8c9b'); }   // 按鈕
}
