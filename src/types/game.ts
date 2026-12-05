export type ScreenId =
  | 'TITLE'
  | 'INTRO'
  | 'LOBBY'
  | 'WORLD_MAP'
  | 'HIRAGANA_TOWER'
  | 'BATTLE';

export type WorldId = 'world1' | 'world2';

export type LobbyTab = 'GRIMOIRE' | 'CAMP' | 'INVENTORY' | 'SHOP' | 'LEADERBOARD';

export type SpriteId =
  | 'tokyo_student'
  | 'academy_girl'
  | 'arcane_scholar'
  | 'tower_vanguard'
  | 'azure_slime'
  | 'king_slime'
  | 'sage_of_kana'
  | 'astral_blade';

export type MonsterId =
  | 'forest_slime'
  | 'moss_slime'
  | 'shadow_imp'
  | 'rune_golem'
  | 'king_slime';

export type GoblinPaletteId =
  | 'moss'
  | 'slate'
  | 'ash'
  | 'copper'
  | 'seal_gold'
  | 'amethyst'
  | 'crimson'
  | 'frost'
  | 'amber'
  | 'seal_royal';

export type GoblinRole = 'scout' | 'spear' | 'archer' | 'shaman' | 'guardian';

export type GolemVariant = 'granite' | 'copper' | 'cobalt' | 'magma' | 'colossus';

export type RankTier = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface SpriteDefinition {
  id: SpriteId;
  name: string;
  subtitle: string;
  starter: boolean;
  unlockRequirement?: string;
}

export interface KanaEntry {
  char: string;
  romaji: string;
  rowId: string;
  script: 'hiragana' | 'katakana';
}

export interface KanaRow {
  id: string;
  label: string;
  script: 'hiragana' | 'katakana';
  items: KanaEntry[];
}

export interface StudyKanaItem {
  char: string;
  romaji: string;
  mnemonic: string;
}

export interface TowerStageConfig {
  stage: 1 | 2 | 3 | 4 | 5;
  label: string;
  enemyName: string;
  role: GoblinRole;
  golemVariant?: GolemVariant;
  maxHp: number;
  atk: number;
  turnInterval: number;
  isBoss?: boolean;
  kanaPool: KanaEntry[];
  rewardGold: number;
  rewardXp: number;
}

export interface TowerFloor {
  floor: number;
  worldId?: WorldId;
  name: string;
  subtitle: string;
  clanLabel: string;
  bossName: string;
  paletteId: GoblinPaletteId;
  isTrial?: boolean;
  kanaLabel: string;
  studyItems: StudyKanaItem[];
  kanaPool: KanaEntry[];
  wordPool: KanaEntry[];
  stages: TowerStageConfig[];
}

export interface PlayerState {
  registeredUsername: string | null;
  selectedAvatar: SpriteId;
  level: number;
  xp: number;
  gold: number;
  trophies: number;
  hp: number;
  maxHp: number;
  attackBonus: number;
  starterBladeOwned: boolean;
  potions: number;
  hintScrolls: number;
  slimesDefeated: number;
  chapter1Cleared: boolean;
  highestFloorCleared: number;
  floorStagesCleared: Record<number, number>;
  scrollStudiedFloors: number[];
  chapter2Cleared: boolean;
  world2HighestFloorCleared: number;
  world2FloorStagesCleared: Record<number, number>;
  world2ScrollStudiedFloors: number[];
  dailyStreak: number;
  lastActiveDate: string | null;
  dailyChestClaimedDate: string | null;
  dailyQuestProgress: number;
  dailyQuestClaimed: boolean;
  kanaMastery: Record<string, number>;
}

export interface AudioSettings {
  volume: number; // 0 to 100
  muted: boolean;
}