// 跨步入水時掉了一隻蛙鞋（規格 3a「跨步入水時有人的蛙鞋掉了」）：掉的人踢水變慢（move.ts 的 diverSpeed）。怎麼掉、沉、撿、交在 gear.ts。
import { LOST_FIN } from '../rules.js';
import { BUDDY_FIN } from '../items.js';
import { Game, Diver, LostGear } from './types.js';
import { Gear, rollGear, without, dropGear, pickGear, stepGear } from './gear.js';

const FIN: Gear = { slot: 'fin', item: BUDDY_FIN, ev: 'p', dice: [[6007, 101], [4099, 57]], rule: LOST_FIN };
export const rollFin = (seed: number, night: boolean, ids: string[]): LostGear | undefined => rollGear(FIN, seed, night, ids);
/** 這個人現在少一隻蛙鞋 */
export const finless = (g: Game, d: Diver): boolean => without(FIN, g, d);
export const dropFin = (g: Game, d: Diver): void => dropGear(FIN, g, d);
export const pickFin = (g: Game, d: Diver, ext: number): boolean => pickGear(FIN, g, d, ext);
export const stepFin = (g: Game, dt: number): void => stepGear(FIN, g, dt);
