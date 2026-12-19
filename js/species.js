function whaleSharkRows(W = 70, H = 20) {
  const rows = [];
  for (let y = 0; y < H; y++) {
    let r = "";
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1), cy = 10;
      let ch = ".";
      const th = u < 0.86 ? 8.2 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u / 0.86), 0.62)), 0.75) : 1.6;
      if (Math.abs(y - cy) <= th) ch = y - cy > th * 0.45 ? "w" : (x * 5 + y * 9) % 13 === 0 && y < cy + 1 && u < 0.8 ? "o" : "b";
      if (u >= 0.86) {
        const k = (u - 0.86) / 0.14;
        if (Math.abs(y - cy) <= 1.6 + k * 8 && (Math.abs(y - cy) >= k * 5 - 1 || k < 0.25)) ch = "b";
      }
      if (u > 0.42 && u < 0.52 && y >= cy - th - 3 && y < cy - th + 1 && x - W * 0.42 >= (cy - th - y) * 1.2) ch = "b";
      if (x === 5 && y === cy) ch = "e";
      if (x <= 1 && Math.abs(y - cy) <= 2) ch = "w";
      r += ch;
    }
    rows.push(r);
  }
  return rows;
}
function blueWhaleRows(W = 200, H = 30) {
  const rows = [];
  for (let y = 0; y < H; y++) {
    let r = "";
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1), cy = 15;
      let ch = ".";
      const th = u < 0.88 ? 11.5 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u / 0.9), 0.5)), 0.7) : 2.2;
      if (Math.abs(y - cy) <= th) {
        ch = "b";
        if (y - cy > th * 0.25) ch = u < 0.55 && y % 2 === 0 ? "g" : "w";
        if ((x * 3 + y * 7) % 29 === 0 && y < cy) ch = "m";
      }
      if (u >= 0.9) {
        const k = (u - 0.9) / 0.1;
        if (Math.abs(y - cy) <= 2.2 + k * 11 && Math.abs(y - cy) >= k * 7 - 1.5) ch = "b";
      }
      if (u > 0.72 && u < 0.76 && y >= cy - th - 2 && y < cy - th + 1 && x - W * 0.72 >= (cy - th - y) * 1.5) ch = "b";
      if (u > 0.24 && u < 0.33 && y >= cy + th * 0.6 && y <= cy + th * 0.6 + 5 && x - W * 0.24 >= (y - (cy + th * 0.6)) * 1.6) ch = "b";
      if (x === 22 && y === cy + 3) ch = "e";
      r += ch;
    }
    rows.push(r);
  }
  return rows;
}
const SHARK = ["..........x...........", ".........xs..........x", "........sss.........xs", "..ssssssssssssss...ss.", ".sesssssssssssssssss..", "sssswwwwwwwwwssssss...", "..wwwwwwwwwww....ss...", "......xs..........xs..", ".......x............x."];
const SHARK_ATTACK = { p: 0.6, tele: 0.8, speed: 130, dur: 1, cost: 100, text: "\u88AB\u9BCA\u9B5A\u54AC" };
const SHARK_PREY = { keys: ["bait", "sgt", "grunt", "goat", "jack"], range: 95, speed: 135, cd: [9, 16], seek: 130 };
const SPECIES = [
  {
    key: "slug",
    name: "\u6D77\u86DE\u8753",
    fine: 5,
    hw: 4,
    hh: 2,
    move: "still",
    react: "stay",
    rows: [".o....o.", "..pppp..", ".pwppwpp", "pppppppp"],
    pal: { p: "#ff5fd0", w: "#fff", o: "#ffa000" }
  },
  {
    key: "clown",
    name: "\u5C0F\u4E11\u9B5A",
    fine: 10,
    hw: 5,
    hh: 3,
    move: "hover",
    react: "hide",
    hideT: 3,
    bite: { p: 0.5, cost: 5, text: "\u88AB\u5C0F\u4E11\u9B5A\u54AC" },
    rows: ["...oooo...", "k.owoowoo.", "kkowoowoeo", "kkowoowooo", "k.owoowoo.", "...oooo..."],
    pal: { o: "#ff7a1a", w: "#fff", k: "#ff9a3a", e: "#000" }
  },
  {
    key: "puffer",
    name: "\u6CB3\u8C5A",
    fine: 20,
    hw: 4,
    hh: 4,
    move: "hover",
    react: "puff",
    fleeSpeed: 10,
    rows: ["...yyy...", ".yyyyyyy.", "yyyyyeyyy", "yyyyyyyyy", "ywwwwwwyy", ".wwwwwww.", "..wwwww..", "...www..."],
    pal: { y: "#e8d44a", w: "#fff6d0", e: "#000" }
  },
  {
    key: "turtle",
    name: "\u6D77\u9F9C",
    fine: 300,
    hw: 8,
    hh: 4,
    isProtected: true,
    move: "still",
    react: "surface",
    bite: { p: 0.35, cost: 30, text: "\u88AB\u6D77\u9F9C\u54AC", only: true },
    prey: { keys: ["jelly"], range: 45, speed: 34, cd: [12, 20] },
    rows: [".....gggggg.....", "...ggdggggdgg...", "..gggggdggggg.ll", ".ggdgggggggdglle", "..ggggggggggglll", "...ggggggggg....", "..ll......ll....", ".ll......ll....."],
    pal: { g: "#2e9e4f", d: "#1c6b34", l: "#9bd47a", e: "#000" }
  },
  {
    key: "sgt",
    name: "\u516D\u7DDA\u8C46\u5A18\u9B5A",
    fine: 10,
    hw: 3,
    hh: 2,
    left: true,
    move: "school",
    react: "flee",
    school: { n: [6, 9], sense: 24, sepR: 6, speed: 9, sep: 50, ali: 0.8, coh: 0.9, fear: 22, travel: 3, urge: 0.2, anchor: 0.25, stay: 0 },
    rows: [".ykyk.", "eykykt", "yykykt", ".ykyk."],
    pal: { y: "#e8f0a0", k: "#20242c", e: "#000", t: "#cfd98a" }
  },
  {
    key: "star",
    name: "\u6D77\u661F",
    fine: 5,
    hw: 3,
    hh: 3,
    move: "still",
    react: "stay",
    rows: ["...o...", "..ooo..", "ooyoyoo", ".ooooo.", ".oo.oo.", "o.....o"],
    pal: { o: "#ff7043", y: "#ffd180" }
  },
  {
    key: "urchin",
    name: "\u6D77\u81BD",
    fine: 0,
    hw: 3,
    hh: 3,
    move: "still",
    react: "stay",
    venom: { cost: 5, text: "\u88AB\u6D77\u81BD\u523A\u5230" },
    rows: ["k..k..k", ".kpppk.", "kpppppk", ".kpppk.", "k.kkk.k"],
    pal: { k: "#1c1030", p: "#5b3a8a" }
  },
  {
    key: "octopus",
    name: "\u7AE0\u9B5A",
    fine: 30,
    hw: 4,
    hh: 3,
    move: "still",
    react: "ink",
    fleeSpeed: 60,
    bottom: true,
    prey: { keys: ["crab"], range: 32, speed: 60, cd: [10, 16] },
    rows: ["..rrrrr..", ".rrrrrrr.", ".rwkrwkr.", ".rrrrrrr.", "..rrrrr..", ".r.r.r.r.", "r..r.r..r"],
    pal: { r: "#c8553d", w: "#fff", k: "#000" }
  },
  {
    key: "moray",
    name: "\u88F8\u80F8\u9BD9",
    fine: 20,
    hw: 4,
    hh: 2,
    move: "still",
    react: "hide",
    hideT: 4,
    bite: { p: 0.5, cost: 50, text: "\u88AB\u88F8\u80F8\u9BD9\u54AC" },
    prey: { keys: ["domino", "bait", "glass", "sgt", "grunt", "goat", "crab"], range: 18, speed: 95, cd: [8, 14] },
    rows: ["....yyyy..", "..ydyyeyy.", "yyyydyyyyy", "..yyydyww.", "....yyy..."],
    pal: { y: "#b89b3c", d: "#5e4a1a", e: "#000", w: "#fff" }
  },
  {
    key: "geel",
    name: "\u82B1\u5712\u9C3B",
    fine: 20,
    hw: 1,
    hh: 4,
    move: "still",
    react: "hide",
    hideT: 3,
    shy: { r: 20, into: "hide" },
    rows: [".h.", "hek", ".h.", ".b.", ".h.", ".b.", ".h.", ".b.", ".h."],
    pal: { h: "#f3ecd2", b: "#3b3b3b", e: "#000", k: "#f3ecd2" }
  },
  {
    key: "bfly",
    name: "\u8776\u9B5A",
    fine: 10,
    hw: 3,
    hh: 3,
    move: "hover",
    react: "flee",
    rows: [".yyyy..", "ywwkwy.", "ywwkwyy", "ywwkwyy", "ywwwwy.", ".yyyy.."],
    pal: { y: "#ffd400", w: "#fff", k: "#111" }
  },
  {
    key: "lion",
    name: "\u7345\u5B50\u9B5A",
    fine: 0,
    hw: 5,
    hh: 3,
    move: "hover",
    react: "stay",
    venom: { cost: 30, text: "\u88AB\u7345\u5B50\u9B5A\u523A\u5230" },
    prey: { keys: ["domino", "bait", "glass"], range: 18, speed: 70, cd: [10, 16] },
    rows: ["r.r.r.r....", ".rwrwrwr...", "rwrwrwrwrr.", "wrwrwrwrer.", "rwrwrwrwrr.", ".rwrwrwr...", "r.r.r.r...."],
    pal: { r: "#b3261e", w: "#fff3e0", e: "#000" }
  },
  {
    key: "parrot",
    name: "\u9E1A\u54E5\u9B5A",
    fine: 20,
    hw: 5,
    hh: 3,
    move: "hover",
    react: "flee",
    rows: ["..tttttt..", ".ttttttet.", "pttttttttb", "pttttttttb", ".tttttpt..", "..tttt...."],
    pal: { t: "#2fc4b2", p: "#ff7fbf", b: "#ffd27a", e: "#000" }
  },
  {
    key: "ray",
    name: "\u85CD\u6591\u9B5F",
    fine: 30,
    hw: 7,
    hh: 2,
    left: true,
    move: "still",
    react: "flee",
    bottom: true,
    rows: [".....ssssss.......", "..ssbsessbsss.....", "ssssssssssssssstttt"],
    pal: { s: "#a08a5c", b: "#3d8bff", e: "#000", t: "#7a6843" }
  },
  {
    key: "jelly",
    name: "\u6C34\u6BCD",
    fine: 0,
    hw: 3,
    hh: 4,
    move: "cruise",
    react: "stay",
    venom: { cost: 10, text: "\u88AB\u6C34\u6BCD\u87AB\u5230" },
    rows: [".jjjjj.", "jjwjwjj", "jjjjjjj", ".j.j.j.", ".j.j.j.", "..j.j..", "..j....", "....j.."],
    pal: { j: "#e6ccff", w: "#fff" }
  },
  {
    key: "manta",
    name: "\u9B3C\u8760\u9B5F",
    fine: 300,
    hw: 12,
    hh: 3,
    left: true,
    isProtected: true,
    move: "cruise",
    react: "flee",
    rows: ["...........dd.............", ".........dddddd...........", ".w....dddddddddddd........", ".wdddddddddddddddddddd....", "dddddddddddddddddddddddttt", "..ddddddwwwwwwdddddd......", "......dddd....dddd........"],
    pal: { d: "#2b3a55", w: "#e8eef5", t: "#2b3a55" }
  },
  {
    key: "shorse",
    name: "\u8C46\u4E01\u6D77\u99AC",
    fine: 50,
    hw: 1.5,
    hh: 2.5,
    move: "still",
    react: "stay",
    rows: [".p.", "pk.", ".p.", ".pp", "..p"],
    pal: { p: "#ffb3d9", k: "#000" }
  },
  {
    key: "bump",
    name: "\u9686\u982D\u9E1A\u54E5\u9B5A",
    fine: 300,
    hw: 9,
    hh: 5,
    left: true,
    isProtected: true,
    move: "cruise",
    react: "flee",
    rows: ["..gggg............", ".ggggggggggggg....", ".ggggggggggggggg..", "pggeggggggggggggt.", "ppgggggggggggggttt", "ppgggggggggggggttt", ".gggggggggggggggt.", "..ggggggggggggg...", "....ggggggggg....."],
    pal: { g: "#3f8f8a", p: "#f2d7c9", e: "#000", t: "#2f6f6b" }
  },
  {
    key: "napo",
    name: "\u8607\u7709\u9B5A",
    fine: 300,
    hw: 10,
    hh: 5,
    left: true,
    isProtected: true,
    move: "cruise",
    react: "flee",
    prey: { keys: ["urchin", "star"], range: 45, speed: 45, cd: [12, 20] },
    rows: ["......bbbbbbb.......", "...bbbbbbbbbbbbb....", "..bbbbbbbbbbbbbbbb..", ".lbebbbbbbbbbbbbbbt.", "llbbbwbbbwbbbwbbbttt", "llbbbbbbbbbbbbbbbttt", ".lbbbbbbbbbbbbbbbbt.", "..bbbbbbbbbbbbbbb...", "....bbbbbbbbbbb....."],
    pal: { b: "#3b7fb0", l: "#8fd0c0", t: "#2d5f8a", e: "#000", w: "#6fb0d8" }
  },
  {
    key: "ctrig",
    name: "\u5C0F\u4E11\u7832\u5F48",
    fine: 30,
    hw: 6,
    hh: 4,
    left: true,
    move: "hover",
    react: "attack",
    attack: { p: 0.7, tele: 0.6, speed: 100, dur: 0.8, cost: 30, text: "\u88AB\u7832\u5F48\u9B5A\u54AC" },
    prey: { keys: ["urchin"], range: 42, speed: 60, cd: [12, 20] },
    rows: ["....kkkkkk..", "..kkkkykkkk.", ".kkekkkkkkkk", "okkkkkkkkkkt", "okwkkwkkwkkt", ".wkwwkwwkwk.", "..wwkwwkww..", "....wwww...."],
    pal: { k: "#111", w: "#fff", o: "#ffb300", y: "#ffd400", e: "#ddd", t: "#ffd400" }
  },
  {
    key: "rtooth",
    name: "\u7D05\u7259\u9C57\u9B68",
    fine: 20,
    hw: 4,
    hh: 3,
    left: true,
    move: "hover",
    react: "dive",
    hideT: 5,
    shy: { r: 16, into: "dive" },
    rows: ["..nnnnn.t", ".nnnnnntt", "rnennnnt.", "rnnnnnnt.", ".nnnnnntt", "..nnnnn.t"],
    pal: { n: "#27408b", r: "#e03a3a", e: "#9cf", t: "#1b2d66" }
  },
  {
    key: "cuke",
    name: "\u6D77\u53C3",
    fine: 5,
    hw: 5,
    hh: 2,
    move: "still",
    react: "stay",
    rows: [".kkkkkkkk.", "kkskkskkkk", "kkkkkkkkkk", ".kkkkkkkk."],
    pal: { k: "#3a2a20", s: "#7a5a42" }
  },
  {
    key: "btip",
    name: "\u9ED1\u9C2D\u7901\u9BCA",
    fine: 100,
    hw: 11,
    hh: 4,
    left: true,
    move: "cruise",
    react: "attack",
    attack: SHARK_ATTACK,
    prey: SHARK_PREY,
    rows: SHARK,
    pal: { s: "#7d8794", w: "#e9edf1", e: "#000", x: "#111" }
  },
  {
    key: "wtip",
    name: "\u767D\u9C2D\u7901\u9BCA",
    fine: 100,
    hw: 11,
    hh: 4,
    left: true,
    move: "still",
    react: "attack",
    attack: SHARK_ATTACK,
    bottom: true,
    rows: SHARK,
    pal: { s: "#8a8f86", w: "#e9edf1", e: "#000", x: "#fff" }
  },
  {
    key: "grey",
    name: "\u7070\u7901\u9BCA",
    fine: 100,
    hw: 11,
    hh: 4,
    left: true,
    move: "cruise",
    react: "attack",
    attack: SHARK_ATTACK,
    prey: SHARK_PREY,
    rows: SHARK,
    pal: { s: "#6f7a88", w: "#e9edf1", e: "#000", x: "#5a6470" }
  },
  {
    key: "domino",
    name: "\u4E09\u6591\u5713\u96C0\u9BDB",
    fine: 10,
    hw: 2.5,
    hh: 2.5,
    left: true,
    move: "hover",
    react: "hide",
    hideT: 3,
    rows: [".kkk.", "kwkkk", "kkkwk", "kkkkk", ".kkk."],
    pal: { k: "#151515", w: "#fff" }
  },
  {
    key: "grunt",
    name: "\u9EC3\u96DE\u9B5A",
    fine: 10,
    hw: 3,
    hh: 2,
    left: true,
    move: "school",
    react: "flee",
    school: { n: [9, 13], sense: 24, sepR: 6, speed: 8, sep: 50, ali: 1, coh: 1.2, fear: 22, travel: 2, urge: 0.15, anchor: 0.3, stay: 0 },
    rows: [".bbbb..", "ebbbbbt", "sssssst", ".bbbb.."],
    pal: { b: "#d9c95a", s: "#7a6a2a", e: "#000", t: "#e8d84a" }
  },
  {
    key: "goat",
    name: "\u64EC\u7F8A\u9B5A",
    fine: 10,
    hw: 4,
    hh: 2,
    left: true,
    move: "cruise",
    react: "flee",
    rows: [".wwwww..t", "ewwwwwwtt", "yyyyyyyt.", ".b......."],
    pal: { w: "#f5f0e6", y: "#ffd400", b: "#fff", e: "#000", t: "#ffd400" }
  },
  {
    key: "cuttle",
    name: "\u58A8\u9B5A",
    fine: 30,
    hw: 5,
    hh: 3,
    left: true,
    move: "hover",
    react: "ink",
    fleeSpeed: 60,
    rows: ["...cccccc.", "t.cccdcccf", "ttceccccdc", "ttccccdccc", "t.cccccccf", "...cccccc."],
    pal: { c: "#c9a27a", d: "#8a6a4a", e: "#000", t: "#a8835e", f: "#e6cfae" }
  },
  // 梭魚：細長。平常想移動（urge 高）、重視跟同伴同方向，所以會排成一群往前游；偶爾大家都不想動，就會原地繞圈
  {
    key: "cuda",
    name: "\u68AD\u9B5A",
    fine: 30,
    hw: 7,
    hh: 1,
    left: true,
    move: "school",
    react: "flee",
    school: { n: [18, 28], sense: 42, sepR: 8, speed: 13, sep: 40, ali: 1.6, coh: 0.15, fear: 30, travel: 7, urge: 0.6, stay: 0.5 },
    prey: { keys: ["bait", "sgt", "grunt"], range: 60, speed: 125, cd: [10, 18] },
    rows: ["essdssdssdsssk", ".sssssssss...."],
    pal: { s: "#cfd8e0", d: "#8792a0", e: "#000", k: "#5f6a76" }
  },
  // 傑克魚：很黏同伴（coh 高）、不太想移動（urge 低），所以一大群會自己繞成一顆球
  {
    key: "jack",
    name: "\u5091\u514B\u9B5A",
    fine: 20,
    hw: 3,
    hh: 1.5,
    left: true,
    move: "school",
    react: "flee",
    school: { n: [30, 42], sense: 36, sepR: 6, speed: 20, sep: 45, ali: 0.9, coh: 0.5, fear: 30, travel: 5, urge: 0.12, stay: 0.4 },
    rows: [".sss.k", "essskk", ".sss.k"],
    pal: { s: "#d5dde5", e: "#000", k: "#e8c84a" }
  },
  {
    key: "grouper",
    name: "\u77F3\u6591",
    fine: 50,
    hw: 7,
    hh: 4,
    left: true,
    move: "hover",
    react: "flee",
    prey: { keys: ["domino", "bait", "glass", "sgt", "grunt", "crab", "lobster"], range: 24, speed: 105, cd: [8, 14] },
    rows: ["....bbbbbb....", "..bbbdbbbdbb..", ".bebbbbdbbbbb.t", "lbbbdbbbbbdbbtt", "lbbbbbdbbbbbbtt", ".bbdbbbbbdbbb.t", "..bbbbbdbbbb..", "....bbbbbb...."],
    pal: { b: "#8a6a4a", d: "#5e4530", e: "#000", l: "#c9a27a", t: "#6e543a" }
  },
  {
    key: "lobster",
    name: "\u9F8D\u8766",
    fine: 30,
    hw: 5,
    hh: 3,
    left: true,
    move: "still",
    react: "hide",
    hideT: 5,
    rows: ["a.a.......", ".arrrrrr..", "akrrrrrrrt", ".rrrrrrrtt", "..l.l.l..."],
    pal: { r: "#c0392b", a: "#e67e5a", k: "#000", l: "#8e2a1f", t: "#e67e5a" }
  },
  {
    key: "snake",
    name: "\u6D77\u86C7",
    fine: 0,
    hw: 7,
    hh: 2,
    left: true,
    move: "hover",
    react: "stay",
    venom: { cost: 100, text: "\u88AB\u6D77\u86C7\u54AC" },
    prey: { keys: ["geel"], range: 40, speed: 60, cd: [12, 20] },
    rows: ["..kwkw....kwkw", "hkw..kwkwkw..k"],
    pal: { h: "#e8d870", k: "#111", w: "#9fc5e8" }
  },
  {
    key: "whale",
    name: "\u9BE8\u9BCA",
    fine: 300,
    hw: 34,
    hh: 8,
    left: true,
    isProtected: true,
    move: "cruise",
    react: "stay",
    rows: whaleSharkRows(),
    pal: { b: "#3a5068", w: "#dfe7ee", o: "#eaf2f8", e: "#000" }
  },
  {
    key: "bat",
    name: "\u71D5\u9B5A",
    fine: 20,
    hw: 4,
    hh: 5,
    left: true,
    move: "hover",
    react: "flee",
    rows: ["...kk....", "..kssk...", ".ksssk...", "kssksssk.", "ksskssskt", "esskssktt", "ksskssskt", "kssksssk.", ".ksssk...", "..kssk...", "...kk...."],
    pal: { s: "#d9d2c0", k: "#3a3a3a", e: "#000", t: "#3a3a3a" }
  },
  {
    key: "clam",
    name: "\u7868\u78F2\u8C9D",
    fine: 50,
    hw: 5,
    hh: 3,
    move: "still",
    react: "hide",
    hideT: 4,
    rows: [".b.b.b.b..", "bmbmbmbmb.", "mmmmmmmmm.", "sssssssss.", ".sssssss..", "..sssss..."],
    pal: { m: "#3d6fd6", b: "#62d6c8", s: "#cfc8b8" }
  },
  {
    key: "crab",
    name: "\u8783\u87F9",
    fine: 5,
    hw: 4,
    hh: 3,
    move: "still",
    react: "hide",
    hideT: 5,
    rows: ["r......r", "rr.rr.rr", ".rrkrkr.", ".rrrrrr.", "r.r..r.r"],
    pal: { r: "#d35400", k: "#000" }
  },
  {
    key: "bait",
    name: "\u5C0F\u9B5A",
    fine: 5,
    hw: 2,
    hh: 1,
    left: true,
    move: "school",
    react: "flee",
    school: { n: [16, 26], sense: 26, sepR: 5, speed: 14, sep: 60, ali: 1.2, coh: 0.6, fear: 26, travel: 6, urge: 0.35, stay: 0.5 },
    rows: ["ess.", ".sst"],
    pal: { s: "#e6eef5", e: "#000", t: "#b8c4d0" }
  },
  {
    key: "dolphin",
    name: "\u6D77\u8C5A",
    fine: 300,
    hw: 10,
    hh: 4,
    left: true,
    isProtected: true,
    move: "school",
    react: "flee",
    school: { n: [3, 5], sense: 70, sepR: 16, speed: 22, sep: 30, ali: 1.5, coh: 0.8, fear: 24, travel: 12, urge: 0.9, stay: 0 },
    prey: { keys: ["bait", "flying", "sgt", "grunt"], range: 85, speed: 145, cd: [8, 14] },
    rows: ["........dd..........", ".......dddd.........", "...ddddddddddd......", ".dddeddddddddddd...t", "bbddddddddddddddd.tt", "..wwwwwwwwwwddddddt.", "....wwwwww...ddd....", "......d............."],
    pal: { d: "#6f8aa3", w: "#dfe7ee", b: "#8fa5b8", e: "#000", t: "#5d778f" }
  },
  {
    key: "bluewhale",
    name: "\u85CD\u9BE8",
    fine: 300,
    hw: 95,
    hh: 11,
    left: true,
    isProtected: true,
    move: "cruise",
    react: "stay",
    rows: blueWhaleRows(),
    pal: { b: "#4f6f8f", w: "#c9d6e2", g: "#a9bccd", m: "#6f8dab", e: "#000" }
  },
  // 旗魚：大洋性，單獨在上層快速巡游，會繞著小魚群打轉再衝進去
  {
    key: "sail",
    name: "\u65D7\u9B5A",
    fine: 100,
    hw: 13,
    hh: 4,
    left: true,
    move: "cruise",
    react: "flee",
    fleeSpeed: 90,
    prey: { keys: ["bait", "flying"], range: 110, speed: 170, cd: [8, 14], seek: 150 },
    rows: ["......ddddddddd...........", ".....dddddddddddd.........", ".....dddddddddddddd......k", "......bbbbbbbbbbbbbbb...kk", "wwwwwbebbbbbbbbbbbbbbbbkk.", "......sssssssssssssss...kk", "........ssssssssss.......k", ".........k................"],
    pal: { d: "#2b3f8a", b: "#35507a", s: "#cfd8e0", w: "#aab4c0", e: "#000", k: "#22304f" }
  },
  // 金槍魚：幾隻一群在中上層一直往前游，停不下來（urge 很高）
  {
    key: "tuna",
    name: "\u91D1\u69CD\u9B5A",
    fine: 50,
    hw: 7,
    hh: 3,
    left: true,
    move: "school",
    react: "flee",
    school: { n: [3, 6], sense: 70, sepR: 14, speed: 26, sep: 30, ali: 1.6, coh: 0.6, fear: 28, travel: 14, urge: 0.95, stay: 0 },
    prey: { keys: ["bait", "flying"], range: 90, speed: 150, cd: [8, 14] },
    rows: ["....k.......k.", "..bbbbbbb..kk.", ".bebbbbbbbbk..", "ssssssssssyk..", "..sssssss..kk.", "....y.......k."],
    pal: { b: "#27406b", s: "#d5dde5", y: "#ffd400", e: "#000", k: "#1b2d4f" }
  },
  // 玻璃魚：半透明的小魚，白天密密地擠在洞穴、沉船、礁棚底下的暗處
  {
    key: "glass",
    name: "\u73BB\u7483\u9B5A",
    fine: 5,
    hw: 2,
    hh: 1,
    left: true,
    move: "school",
    react: "flee",
    school: { n: [22, 30], sense: 20, sepR: 4, speed: 7, sep: 60, ali: 0.8, coh: 1.2, fear: 18, travel: 1, urge: 0.05, stay: 0, anchor: 0.5 },
    rows: ["egg.", ".ggt"],
    pal: { g: "#f3c98b", e: "#000", t: "#ffe9c4" }
  },
  // 飛魚：貼著水面成群游，受驚就跳出水面滑翔一段
  {
    key: "flying",
    name: "\u98DB\u9B5A",
    fine: 10,
    hw: 3.5,
    hh: 1.5,
    left: true,
    move: "school",
    react: "flee",
    leap: true,
    school: { n: [6, 10], sense: 40, sepR: 7, speed: 16, sep: 40, ali: 1.4, coh: 0.7, fear: 34, travel: 8, urge: 0.7, stay: 0 },
    rows: ["..ww...", "ebbbbbt", ".sss..t"],
    pal: { b: "#3f6fb5", s: "#e6eef5", w: "#bfd6f0", e: "#000", t: "#2d4f85" }
  }
];
const SP = {};
SPECIES.forEach((s, i) => {
  SP[s.key] = i;
});
export {
  SP,
  SPECIES
};
//# sourceMappingURL=species.js.map
