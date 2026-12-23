const VIEW_W = 320, VIEW_H = 180;
const PHONE_VIEW_W = 240, PHONE_VIEW_H = 135;
const PHONE_MIN_H = 110;
const PHONE_MAX = 500;
const PXM = 16 / 1.7;
const WORLD_H = 298;
const SAND_Y = WORLD_H - 16;
const SURFACE_Y = 7;
const SHORE_SLOPE = 900;
const SHORE_TURN_AIR = 130, SHORE_GO_T = 126, SHORE_BACK_T = 144;
const TIME_SCALE = 12;
const ASCENT_MAX = 10;
const NIGHT_TILT = 15 * Math.PI / 180;
const NIGHT_BEAM = 78, NIGHT_HALF = 0.36;
const BOAT_DAY_P = 4 / 5;
const SHORE_MIN = 20;
const SHORE_ENTRY_T = 5, SHORE_OUT_T = 3;
const BEACH_Y = -10;
const BOTTOM_T = 180;
const AIR_START = 200, AIR_MID = 100, AIR_END = 50;
const WARN_AIR = 115;
const ENTRY_T = 1.6;
const DEPLOY_T = 2.5;
const STOP_DEPTH = 5 * PXM;
const STOP_T = 15;
const SURF_T = 10;
const ASCENT_SPEED = 16;
const DIVER_SPEED = 46;
const DIVER_HW = 6, DIVER_HH = 3;
const CHARGE_T = 1;
const REACH_MIN = 4, REACH_MAX = 26;
const REACH_T = 0.4;
const RETOUCH_T = 5;
const STUN_T = 1.2;
const DPV_SCORE = 5e3;
const DPV_T = 10, DPV_MULT = 2.2;
const COACH_SPEED = 40;
const COACH_ALT = 20;
const COACH_RISE = 60;
const VIS_R = 12 * PXM;
const VIS_ANG = 40 * Math.PI / 180;
const LOOK_GAP = [3, 8];
const LOOK_WARN = [0.35, 0.8];
const LOOK_HOLD = [1.2, 2.2];
const SHOW_P = 0.55;
const SHOW_T = [2.5, 4.5];
const SHOW_GAP = 3;
const CELLS_PER_DIVE = 44;
const RARITY = { S: 0.25, A: 0.6, B: 1.2, C: 3 };
const RARE_FINE = 100;
const RARE_AHEAD = 14 * PXM, RARE_UP = 10 * PXM;
const RARE_AHEAD_S = 20 * PXM;
const RARE_NEAR = 3 * PXM;
const RARE_GIVEUP = 10;
const GATHER_GAP = [25, 45];
const GATHER_WARN = 10;
const GATHER_T = 3;
const RING_M = 3;
const RING_FINE = 10;
const MID_FINE = 50;
const CHECK_FAR_M = 200;
const CHASE_MAX = 10;
const CHASE_RAMP = [1.5, 0.5];
const CHASE_BRAKE = [60, 20];
const TOW_BACK = 10, TOW_LINK = 13;
const HAUL_MAX = 60;
const TOW_PULL = 600;
const FREE_GRACE = 5;
const MUSTER_MAX = 60;
const SHORE_HAUL_AIR = 50;
const CHECK_REST = 30;
const CHECK_NEAR = 2;
const CHECK_T = 1.5;
const CHECK_GIVEUP = 10;
const BOARD_M = 1;
const BONUS_PTS = [[1, 5], [5, 3], [10, 1]];
const CORAL_FINE = 10;
const CORAL_CD = 2;
const CONTACT_CD = 3;
const START_COUNT = 3;
const CELL = 40;
const SPAWN_R = 270;
const FREE_R = 480;
const ACTIVE_R = 270;
const VIEW_X = 210, VIEW_Y = 270;
const FLOOR_SHIFT = 12;
const ROOF_GAP = 10;
const ZONE_SCHOOLS_MEAN = 2.5;
const ZONE_SCHOOLS_BASE = 15;
const SCREEN_CELLS = 8;
const SCREEN_SCHOOLS_MEAN = 3;
const SCREEN_SCHOOLS_SD = 1;
const ZONE_SCHOOLS_SD = 1;
const LEAPS = {
  glide: { T: 1.1, vx: 75, h: 16, splash: 0.6, follow: 0.5 },
  jump: { T: 0.8, vx: 55, h: 12, splash: 0.8 },
  spin: { T: 1.25, vx: 40, h: 28, splash: 1.2, turns: 3 },
  flop: { T: 1.1, vx: 40, h: 19, splash: 1.6, follow: 0.4, flaps: 3 },
  breach: { T: 1.6, vx: 10, h: 22, splash: 1.6, back: -0.25 },
  arc: { T: 1.3, vx: 60, h: 14, splash: 0.8, bend: 1 }
};
const SPLASH_OUT = 0.6, LEAP_WITH_R = 50;
const SPLASH_BODY = 5, SPLASH_MAX = 6;
const LEAP_ROOM = 30;
const BREATH_T = 2.5;
const BREATH_V = 14, BREATH_V_FAST = 30;
const REST_DRIFT = 5;
const LEAP_RUN_MIN = 0.25;
const CLEAR_DT = 0.1;
const LEAP_RETRY = 2;
const POSE_DT = 0.12, POSE_EDGE = 0.3;
const BEND_MAX = 0.3;
const BREATH_FOLLOW = 0.4;
const FLUKE_TILT = 0.35, FLUKE_PART = 0.4;
const FLAP_DEPTH = 0.7;
const BREACH_ARCH = 0.25;
const LEAP_AGAIN = 8;
const LEAP_Y = 36;
const SKIM_T = 8;
const SLEEP_REACH = 120;
const SCARE_T = 3;
const HOME_R = 75, SCHOOL_HOME_R = 150;
const CALM_SPEED = 22;
const FLEE_T = [1.6, 2.4];
const INK_T = 5;
const INK_R = 22;
const FEED_FISH = 12;
const FEED_SHARK_P = 0.7;
const MAX_PLAYERS = 6;
const NAME_MAX = 8;
const TICK_MS = 33;
const NET_EVERY = 2;
const NET_KEY = 15;
const NET_FAR = 5;
const NET_BACKLOG = 2e3;
const NET_MARGIN = 30;
const INPUT_MS = 33;
const PRED_PULL = 0.15, PRED_SNAP = 40, PRED_EXTRA_MS = 60;
const PEER_PREFIX = "dtg-sneak-touch-";
const COLORS = ["#ff5b5b", "#4fc3ff", "#7be36b", "#ffb347", "#d78bff", "#ffffff"];
const FINE_TXT = ["100 bar \u6C92\u8DDF\u4E0A\u6559\u7DF4", "\u4E0D\u5728\u6559\u7DF4\u7684\u5708\u5708\u5167", "\u96E2\u6559\u7DF4\u592A\u9060\uFF08\u5DF2\u53D6\u6D88\uFF09", "\u78B0\u5230\u73CA\u745A"];
export {
  ACTIVE_R,
  AIR_END,
  AIR_MID,
  AIR_START,
  ASCENT_MAX,
  ASCENT_SPEED,
  BEACH_Y,
  BEND_MAX,
  BOARD_M,
  BOAT_DAY_P,
  BONUS_PTS,
  BOTTOM_T,
  BREACH_ARCH,
  BREATH_FOLLOW,
  BREATH_T,
  BREATH_V,
  BREATH_V_FAST,
  CALM_SPEED,
  CELL,
  CELLS_PER_DIVE,
  CHARGE_T,
  CHASE_BRAKE,
  CHASE_MAX,
  CHASE_RAMP,
  CHECK_FAR_M,
  CHECK_GIVEUP,
  CHECK_NEAR,
  CHECK_REST,
  CHECK_T,
  CLEAR_DT,
  COACH_ALT,
  COACH_RISE,
  COACH_SPEED,
  COLORS,
  CONTACT_CD,
  CORAL_CD,
  CORAL_FINE,
  DEPLOY_T,
  DIVER_HH,
  DIVER_HW,
  DIVER_SPEED,
  DPV_MULT,
  DPV_SCORE,
  DPV_T,
  ENTRY_T,
  FEED_FISH,
  FEED_SHARK_P,
  FINE_TXT,
  FLAP_DEPTH,
  FLEE_T,
  FLOOR_SHIFT,
  FLUKE_PART,
  FLUKE_TILT,
  FREE_GRACE,
  FREE_R,
  GATHER_GAP,
  GATHER_T,
  GATHER_WARN,
  HAUL_MAX,
  HOME_R,
  INK_R,
  INK_T,
  INPUT_MS,
  LEAPS,
  LEAP_AGAIN,
  LEAP_RETRY,
  LEAP_ROOM,
  LEAP_RUN_MIN,
  LEAP_WITH_R,
  LEAP_Y,
  LOOK_GAP,
  LOOK_HOLD,
  LOOK_WARN,
  MAX_PLAYERS,
  MID_FINE,
  MUSTER_MAX,
  NAME_MAX,
  NET_BACKLOG,
  NET_EVERY,
  NET_FAR,
  NET_KEY,
  NET_MARGIN,
  NIGHT_BEAM,
  NIGHT_HALF,
  NIGHT_TILT,
  PEER_PREFIX,
  PHONE_MAX,
  PHONE_MIN_H,
  PHONE_VIEW_H,
  PHONE_VIEW_W,
  POSE_DT,
  POSE_EDGE,
  PRED_EXTRA_MS,
  PRED_PULL,
  PRED_SNAP,
  PXM,
  RARE_AHEAD,
  RARE_AHEAD_S,
  RARE_FINE,
  RARE_GIVEUP,
  RARE_NEAR,
  RARE_UP,
  RARITY,
  REACH_MAX,
  REACH_MIN,
  REACH_T,
  REST_DRIFT,
  RETOUCH_T,
  RING_FINE,
  RING_M,
  ROOF_GAP,
  SAND_Y,
  SCARE_T,
  SCHOOL_HOME_R,
  SCREEN_CELLS,
  SCREEN_SCHOOLS_MEAN,
  SCREEN_SCHOOLS_SD,
  SHORE_BACK_T,
  SHORE_ENTRY_T,
  SHORE_GO_T,
  SHORE_HAUL_AIR,
  SHORE_MIN,
  SHORE_OUT_T,
  SHORE_SLOPE,
  SHORE_TURN_AIR,
  SHOW_GAP,
  SHOW_P,
  SHOW_T,
  SKIM_T,
  SLEEP_REACH,
  SPAWN_R,
  SPLASH_BODY,
  SPLASH_MAX,
  SPLASH_OUT,
  START_COUNT,
  STOP_DEPTH,
  STOP_T,
  STUN_T,
  SURFACE_Y,
  SURF_T,
  TICK_MS,
  TIME_SCALE,
  TOW_BACK,
  TOW_LINK,
  TOW_PULL,
  VIEW_H,
  VIEW_W,
  VIEW_X,
  VIEW_Y,
  VIS_ANG,
  VIS_R,
  WARN_AIR,
  WORLD_H,
  ZONE_SCHOOLS_BASE,
  ZONE_SCHOOLS_MEAN,
  ZONE_SCHOOLS_SD
};
//# sourceMappingURL=rules.js.map
