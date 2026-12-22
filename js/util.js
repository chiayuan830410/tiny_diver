const rngLab = {};
let owner = null;
function useRng(o) {
  const was = owner;
  owner = o;
  return was;
}
function rnd() {
  if (rngLab.fixed !== void 0) return rngLab.fixed;
  if (!owner) return Math.random();
  let t = owner.rng = owner.rng + 1831565813 | 0;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const rand = (a, b) => a + rnd() * (b - a);
const randIn = (r) => rand(r[0], r[1]);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const r1 = (v) => Math.round(v * 10) / 10;
function hash(n) {
  n = n ^ 61 ^ n >>> 16;
  n = n + (n << 3);
  n ^= n >>> 4;
  n = Math.imul(n, 668265261);
  n ^= n >>> 15;
  return (n >>> 0) / 4294967296;
}
function fmt(v) {
  const a = Math.abs(Math.round(v)), sign = v < 0 ? "\u2212" : "";
  if (a === 0) return "0";
  return a >= 10 ? sign + a / 10 + "\u842C" : sign + a + "\u5343";
}
function bonusMult(dm, table) {
  if (dm <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    if (dm <= table[i][0]) {
      const f = (dm - table[i - 1][0]) / (table[i][0] - table[i - 1][0]);
      return Math.round((table[i - 1][1] + (table[i][1] - table[i - 1][1]) * f) * 10) / 10;
    }
  }
  return 1;
}
function normCdf(z) {
  const x = Math.abs(z) / Math.SQRT2, k = 1 / (1 + 0.3275911 * x);
  const erf = 1 - ((((1.061405429 * k - 1.453152027) * k + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k * Math.exp(-x * x);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}
export {
  bonusMult,
  clamp,
  fmt,
  hash,
  normCdf,
  r1,
  rand,
  randIn,
  rnd,
  rngLab,
  useRng
};
//# sourceMappingURL=util.js.map
