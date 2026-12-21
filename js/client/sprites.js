import { SPECIES } from "../species.js?v=9032c8c961";
import { COLORS } from "../rules.js?v=9032c8c961";
function sprite(rows, pal) {
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  const make = (flip) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (pal[ch]) {
        x.fillStyle = pal[ch];
        x.fillRect(flip ? w - 1 - i : i, j, 1, 1);
      }
    }));
    return c;
  };
  return { w, h, r: make(false), l: make(true) };
}
const DIVER_A = ["....tttttt......", "....tttttt.hhh..", "ff.bbbbbbbbhsmm.", "fffbbbbbbbbhsmm.", "ff.bbbbbbbb.hr..", "......bb........"];
const DIVER_B = ["....tttttt......", "f...tttttt.hhh..", "ff.bbbbbbbbhsmm.", ".ffbbbbbbbbhsmm.", "...bbbbbbbb.hr..", "......bb........"];
const STAND_ROWS = ["..hh..", ".hmmh.", ".hssh.", "tbbbb.", "tbbbb.", "tbbbb.", ".bbbb.", ".b..b.", ".b..b.", "ff..ff"];
const shade = (hex, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.substr(i, 2), 16) * f).toString(16).padStart(2, "0")).join("");
const diverPal = (c) => ({ t: "#c9ced6", h: "#20242c", s: "#f2c9a0", m: "#7fe0ff", r: "#444", b: c, f: shade(c, 0.6) });
const COACH_PAL = { t: "#e23b3b", h: "#20242c", s: "#f2c9a0", m: "#7fe0ff", r: "#444", b: "#ffd400", f: "#20242c" };
const DIVERS = COLORS.map((c) => [sprite(DIVER_A, diverPal(c)), sprite(DIVER_B, diverPal(c))]);
const COACH = [sprite(DIVER_A, COACH_PAL), sprite(DIVER_B, COACH_PAL)];
const STAND = COLORS.map((c) => sprite(STAND_ROWS, diverPal(c)));
const STAND_COACH = sprite(STAND_ROWS, COACH_PAL);
const CROWN = sprite(["y.y.y.", "yyyyy.", "yryry."], { y: "#ffd400", r: "#e23b3b" });
const CLAM_SHUT = sprite(["..........", "..........", ".sssssss..", "sssssssss.", ".sssssss..", "..sssss..."], { s: "#cfc8b8" });
const CREATURES = SPECIES.map((s) => sprite(s.rows, s.pal));
export {
  CLAM_SHUT,
  COACH,
  CREATURES,
  CROWN,
  DIVERS,
  STAND,
  STAND_COACH,
  sprite
};
//# sourceMappingURL=sprites.js.map
