// 跨步入水時掉了配重帶（規格 3a「跨步入水時有人的配重帶掉了」）：掉的人一直往上浮（move.ts 的 diverRise）。怎麼掉、沉、撿、交在 gear.ts。
import { LOST_BELT } from '../rules.js';
import { WEIGHT_BELT } from '../items.js';
import { Game, Diver, LostGear } from './types.js';
import { Gear, rollGear, without, dropGear, pickGear, stepGear } from './gear.js';

const BELT: Gear = { slot: 'belt', item: WEIGHT_BELT, ev: 'i', dice: [[7919, 211], [5003, 83]], rule: LOST_BELT };
export const rollBelt = (seed: number, night: boolean, ids: string[]): LostGear | undefined => rollGear(BELT, seed, night, ids);
/** 這個人現在沒有配重帶 */
export const beltless = (g: Game, d: Diver): boolean => without(BELT, g, d);
export const dropBelt = (g: Game, d: Diver): void => dropGear(BELT, g, d);
export const pickBelt = (g: Game, d: Diver, ext: number): boolean => pickGear(BELT, g, d, ext);
export const stepBelt = (g: Game, dt: number): void => stepGear(BELT, g, dt);
