export type Player = {
  name: string;
  level: number;
  xp: number;
  hp: number;
  maxHp: number;
  potions: number;
  gold: number;
  highestFloorCleared: number;
};

export type BattleResult = 'win' | 'lose' | null;

export const XP_PER_LEVEL = 100;
