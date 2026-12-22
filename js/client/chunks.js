const LIMIT = 12e3, PIECE = 4e3;
let nextId = 0;
const bytes = (s) => new TextEncoder().encode(s).length;
function split(msg) {
  const s = JSON.stringify(msg);
  if (bytes(s) <= LIMIT) return [msg];
  const id = nextId++, n = Math.ceil(s.length / PIECE);
  return Array.from({ length: n }, (_, i) => ({ t: "part", id, i, n, s: s.slice(i * PIECE, (i + 1) * PIECE) }));
}
function joiner() {
  const got = /* @__PURE__ */ new Map();
  return (m) => {
    if (m?.t !== "part") return m;
    const parts = got.get(m.id) ?? [];
    got.set(m.id, parts);
    parts[m.i] = m.s;
    if (parts.filter((p) => p !== void 0).length < m.n) return void 0;
    got.delete(m.id);
    return JSON.parse(parts.join(""));
  };
}
export {
  joiner,
  split
};
//# sourceMappingURL=chunks.js.map
