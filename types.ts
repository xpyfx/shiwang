
export enum FurnitureType {
  DESK = '書桌',
  TABLE = '餐桌',
  CHAIR = '椅子',
  CABINET = '書櫃',
  SHELF = '書架',
  BOX_S = '收納盒 (小)',
  BOX_M = '收納盒 (中)',
  BOX_L = '收納盒 (大)',
  WALL = '牆壁',
  DOOR = '房門'
}

export interface PlacedItem {
  id: string;
  type: FurnitureType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  note: string;
}

export type ViewState = 'HOME' | 'PROFILE' | 'LIST' | 'SHARE';
