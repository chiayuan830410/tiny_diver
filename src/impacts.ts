// 會跳出水面的生物落水時要用的數字（規格 8.4「落水的衝擊」的表；來源、怎麼算的、可信度在 research/impact/）。載入時由 species.ts 併進每一種的 impact。
// 都是真實世界的單位：公尺、公斤、公尺/秒、度。

/** 怎麼碰到水面：side 側面或背整片拍下去｜flat 魟的體盤平拍｜head 頭先（細的那一端先入水） */
export type Entry = 'side' | 'flat' | 'head';
/** 一種落水方式。p：這一種跳的時候有多少比例這樣落水（同一種加起來是 1）。
 *  整隻離水的寫 vz（出水的垂直速度，公尺/秒）；只露出一部分、像樹一樣倒下的大型鯨豚寫 emerge（露出身長的幾成）和 pitch（出水時身體跟水面夾幾度） */
export type Landing = { entry: Entry; p: number } & ({ vz: number } | { emerge: number; pitch: number });
/** len、mass：這個長度（公尺；魟是體盤寬）時的體重（公斤）；girth：身體最粗處的直徑（公尺），只有查到量測的才寫，沒寫就由體重算 */
export interface Impact { len: number; mass: number; girth?: number; landings: Landing[] }

/** 頭先入水佔幾成，其餘是側面落水。
 *  虎鯨：查不到比例，Ken 2026-12-25 決定的，不是量到的 */
const ORCA_HEAD_FIRST = 0.75;
/** 長吻飛旋海豚：兩篇研究都寫通常側面或肚子落水、較少頭先，沒有數字；側面取「超過一半」的正中間 75%（Ken 2026-12-25 確認），不是量到的 */
const DOLPHIN_HEAD_FIRST = 0.25;

export const IMPACTS: Record<string, Impact> = {
  humpback: { len: 16, mass: 59300, landings: [{ entry: 'side', p: 1, emerge: 0.63, pitch: 56 }] },
  sperm: { len: 14.9, mass: 40200, landings: [{ entry: 'side', p: 1, emerge: 0.65, pitch: 49 }] },
  orca: { len: 7, mass: 4820, landings: [{ entry: 'side', p: 1 - ORCA_HEAD_FIRST, emerge: 0.67, pitch: 56 }, { entry: 'head', p: ORCA_HEAD_FIRST, vz: 6.2 }] },
  dolphin: { len: 1.9, mass: 74, girth: 0.31, landings: [{ entry: 'side', p: 1 - DOLPHIN_HEAD_FIRST, vz: 6.1 }, { entry: 'head', p: DOLPHIN_HEAD_FIRST, vz: 6.1 }] },
  manta: { len: 2.78, mass: 175, landings: [{ entry: 'flat', p: 1, vz: 6.3 }] },
  n42_oceanicmanta: { len: 4.5, mass: 741, landings: [{ entry: 'flat', p: 1, vz: 6.3 }] },
  mobula: { len: 0.74, mass: 7, landings: [{ entry: 'flat', p: 1, vz: 6.3 }] },
  mola: { len: 1.8, mass: 283, landings: [{ entry: 'side', p: 1, vz: 7.7 }] },
  thresher: { len: 2.76, mass: 157, landings: [{ entry: 'side', p: 1, vz: 4.8 }] },
  sail: { len: 2.7, mass: 34, landings: [{ entry: 'head', p: 1, vz: 5.9 }] },
  tuna: { len: 1.5, mass: 55, landings: [{ entry: 'head', p: 1, vz: 4.9 }] },
  mahi: { len: 1, mass: 6.8, landings: [{ entry: 'head', p: 1, vz: 5.4 }] },
  spanish: { len: 1.2, mass: 12, landings: [{ entry: 'head', p: 1, vz: 6.2 }] },
  needle: { len: 0.91, mass: 1.4, landings: [{ entry: 'head', p: 1, vz: 3.4 }] },
  flying: { len: 0.2, mass: 0.1, landings: [{ entry: 'head', p: 1, vz: 3.4 }] },
};
