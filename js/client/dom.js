const $ = (id) => document.getElementById(id);
const qs = new URLSearchParams(location.search);
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ESC[c]);
function store(key, value) {
  try {
    if (value === void 0) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch (e) {
  }
  return null;
}
export {
  $,
  esc,
  qs,
  store
};
//# sourceMappingURL=dom.js.map
