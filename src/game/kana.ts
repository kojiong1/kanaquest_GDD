export type KanaEntry = { kana: string; romaji: string };

export const HIRAGANA: Record<string, KanaEntry[]> = {
  'Floor 1: A-Row': [
    { kana: 'あ', romaji: 'a' },
    { kana: 'い', romaji: 'i' },
    { kana: 'う', romaji: 'u' },
    { kana: 'え', romaji: 'e' },
    { kana: 'お', romaji: 'o' },
  ],
  'Floor 2: KA & SA Rows': [
    { kana: 'か', romaji: 'ka' },
    { kana: 'き', romaji: 'ki' },
    { kana: 'く', romaji: 'ku' },
    { kana: 'け', romaji: 'ke' },
    { kana: 'こ', romaji: 'ko' },
    { kana: 'さ', romaji: 'sa' },
    { kana: 'し', romaji: 'shi' },
    { kana: 'す', romaji: 'su' },
    { kana: 'せ', romaji: 'se' },
    { kana: 'そ', romaji: 'so' },
  ],
  'Floor 3: TA & NA Rows': [
    { kana: 'た', romaji: 'ta' },
    { kana: 'ち', romaji: 'chi' },
    { kana: 'つ', romaji: 'tsu' },
    { kana: 'て', romaji: 'te' },
    { kana: 'と', romaji: 'to' },
    { kana: 'な', romaji: 'na' },
    { kana: 'に', romaji: 'ni' },
    { kana: 'ぬ', romaji: 'nu' },
    { kana: 'ね', romaji: 'ne' },
    { kana: 'の', romaji: 'no' },
  ],
  'Floor 4: HA & MA Rows': [
    { kana: 'は', romaji: 'ha' },
    { kana: 'ひ', romaji: 'hi' },
    { kana: 'ふ', romaji: 'fu' },
    { kana: 'へ', romaji: 'he' },
    { kana: 'ほ', romaji: 'ho' },
    { kana: 'ま', romaji: 'ma' },
    { kana: 'み', romaji: 'mi' },
    { kana: 'む', romaji: 'mu' },
    { kana: 'め', romaji: 'me' },
    { kana: 'も', romaji: 'mo' },
  ],
  'Floor 5: YA & RA Rows (Boss: Mid-Tower)': [
    { kana: 'や', romaji: 'ya' },
    { kana: 'ゆ', romaji: 'yu' },
    { kana: 'よ', romaji: 'yo' },
    { kana: 'ら', romaji: 'ra' },
    { kana: 'り', romaji: 'ri' },
    { kana: 'る', romaji: 'ru' },
    { kana: 'れ', romaji: 're' },
    { kana: 'ろ', romaji: 'ro' },
  ],
  'Floor 6: WA & N': [
    { kana: 'わ', romaji: 'wa' },
    { kana: 'を', romaji: 'wo' },
    { kana: 'ん', romaji: 'n' },
  ],
  'Floor 7: Katakana A-Row': [
    { kana: 'ア', romaji: 'a' },
    { kana: 'イ', romaji: 'i' },
    { kana: 'ウ', romaji: 'u' },
    { kana: 'エ', romaji: 'e' },
    { kana: 'オ', romaji: 'o' },
  ],
  'Floor 8: Katakana KA-SA': [
    { kana: 'カ', romaji: 'ka' },
    { kana: 'キ', romaji: 'ki' },
    { kana: 'ク', romaji: 'ku' },
    { kana: 'ケ', romaji: 'ke' },
    { kana: 'コ', romaji: 'ko' },
    { kana: 'サ', romaji: 'sa' },
    { kana: 'シ', romaji: 'shi' },
    { kana: 'ス', romaji: 'su' },
    { kana: 'セ', romaji: 'se' },
    { kana: 'ソ', romaji: 'so' },
  ],
  'Floor 9: Katakana TA-HO': [
    { kana: 'タ', romaji: 'ta' },
    { kana: 'チ', romaji: 'chi' },
    { kana: 'ツ', romaji: 'tsu' },
    { kana: 'テ', romaji: 'te' },
    { kana: 'ト', romaji: 'to' },
    { kana: 'ナ', romaji: 'na' },
    { kana: 'ニ', romaji: 'ni' },
    { kana: 'ヌ', romaji: 'nu' },
    { kana: 'ネ', romaji: 'ne' },
    { kana: 'ノ', romaji: 'no' },
    { kana: 'ハ', romaji: 'ha' },
    { kana: 'ヒ', romaji: 'hi' },
    { kana: 'フ', romaji: 'fu' },
    { kana: 'ヘ', romaji: 'he' },
    { kana: 'ホ', romaji: 'ho' },
  ],
  'Floor 10: Katakana MA-N (Boss: Tower Keeper)': [
    { kana: 'マ', romaji: 'ma' },
    { kana: 'ミ', romaji: 'mi' },
    { kana: 'ム', romaji: 'mu' },
    { kana: 'メ', romaji: 'me' },
    { kana: 'モ', romaji: 'mo' },
    { kana: 'ヤ', romaji: 'ya' },
    { kana: 'ユ', romaji: 'yu' },
    { kana: 'ヨ', romaji: 'yo' },
    { kana: 'ラ', romaji: 'ra' },
    { kana: 'リ', romaji: 'ri' },
    { kana: 'ル', romaji: 'ru' },
    { kana: 'レ', romaji: 're' },
    { kana: 'ロ', romaji: 'ro' },
    { kana: 'ワ', romaji: 'wa' },
    { kana: 'ヲ', romaji: 'wo' },
    { kana: 'ン', romaji: 'n' },
  ],
};

export type FloorDef = {
  floor: number;
  name: string;
  isBoss: boolean;
  kana: KanaEntry[];
  enemy: { name: string; hp: number; emoji: string };
};

const ENEMIES = [
  { name: 'Slime', emoji: '🟢' },
  { name: 'Bat', emoji: '🦇' },
  { name: 'Mushroom', emoji: '🍄' },
  { name: 'Ghost', emoji: '👻' },
  { name: 'Golem', emoji: '🗿' },
  { name: 'Spirit', emoji: '🔮' },
  { name: 'Oni Mask', emoji: '👺' },
  { name: 'Crab', emoji: '🦀' },
  { name: 'Dragon', emoji: '🐉' },
];

export const FLOORS: FloorDef[] = Object.entries(HIRAGANA).map(([name, kana], i) => {
  const isBoss = name.includes('Boss');
  return {
    floor: i + 1,
    name,
    isBoss,
    kana,
    enemy: {
      name: isBoss ? (i === 4 ? 'Kana Warden' : 'Tower Keeper') : ENEMIES[i].name,
      emoji: isBoss ? '🐲' : ENEMIES[i].emoji,
      hp: isBoss ? 6 : 3 + Math.floor(i / 2),
    },
  };
});

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeQuiz(floor: FloorDef, seenKana: Set<string>): { kana: string; romaji: string; options: string[] } {
  const pool = seenKana.size >= 4 ? floor.kana.filter((k) => seenKana.has(k.kana)) : floor.kana;
  const source = pool.length ? pool : floor.kana;
  const answer = source[Math.floor(Math.random() * source.length)];

  const wrongPool = Object.values(HIRAGANA)
    .flat()
    .filter((k) => k.romaji !== answer.romaji);
  const wrongs = shuffle(wrongPool).slice(0, 3).map((k) => k.romaji);

  return { kana: answer.kana, romaji: answer.romaji, options: shuffle([answer.romaji, ...wrongs]) };
}
