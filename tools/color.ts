// 顏色差：把 RGB 換成 CIE Lab，兩個顏色在這裡的距離（ΔE）接近人眼覺得差多少。量岩石和生物的對比用（contrast.ts 和測試共用）。
export type Lab = [number, number, number];
export function lab(rgb: readonly number[]): Lab {
  const [r, g, b] = rgb.map(v => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; });
  const [x, y, z] = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089].map(v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export const dE = (a: Lab, b: Lab): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const mean = (a: number[]): number => a.reduce((s, v) => s + v, 0) / a.length;
/** 一片顏色的平均，和自己有多花（每一格跟平均差多少，平方平均） */
export function tone(all: Lab[]): { avg: Lab; noise: number } {
  const avg = [0, 1, 2].map(k => mean(all.map(v => v[k]))) as Lab;
  return { avg, noise: Math.sqrt(mean(all.map(v => dE(v, avg) ** 2))) };
}
