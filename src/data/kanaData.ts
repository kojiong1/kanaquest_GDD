import {
  GoblinPaletteId,
  KanaEntry,
  KanaRow,
  PlayerState,
  RankTier,
  SpriteDefinition,
  StudyKanaItem,
  TowerFloor,
  TowerStageConfig,
} from '../types/game';

export const FIXED_MAX_HP = 100;
export const FIXED_BASE_ATK = 10;

export const PRESEEDED_TAKEN_NAMES = [
  'Kirito',
  'Admin',
  'Sensei',
  'SlimeKing',
  'Player1',
];

export const SPRITE_ROSTER: SpriteDefinition[] = [
  {
    id: 'tokyo_student',
    name: 'Tokyo Student',
    subtitle: 'Blazer & Satchel',
    starter: true,
  },
  {
    id: 'academy_girl',
    name: 'Academy Girl',
    subtitle: 'Sailor Uniform',
    starter: true,
  },
  {
    id: 'arcane_scholar',
    name: 'Arcane Scholar',
    subtitle: 'Cloak & Staff',
    starter: true,
  },
  {
    id: 'tower_vanguard',
    name: 'Tower Vanguard',
    subtitle: 'Steel & Cape',
    starter: true,
  },
  {
    id: 'azure_slime',
    name: 'Azure Slime',
    subtitle: 'Defeat 5 Monsters',
    starter: false,
    unlockRequirement: 'Defeat 5 Monsters',
  },
  {
    id: 'king_slime',
    name: 'King Slime',
    subtitle: 'Hiragana Tower Boss',
    starter: false,
    unlockRequirement: 'Clear Floor 10',
  },
  {
    id: 'sage_of_kana',
    name: 'Sage of Kana',
    subtitle: 'Master Mystic',
    starter: false,
    unlockRequirement: 'Rank D Required',
  },
  {
    id: 'astral_blade',
    name: 'Astral Blade',
    subtitle: 'Starlit Knight',
    starter: false,
    unlockRequirement: '100 Kana Mastered',
  },
];

export const RANK_ORDER: RankTier[] = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];

export function computeRank(level: number, masteredCount: number, chapter1Cleared: boolean): RankTier {
  const score = level + Math.floor(masteredCount / 8) + (chapter1Cleared ? 3 : 0);
  if (score >= 22) return 'S';
  if (score >= 17) return 'A';
  if (score >= 13) return 'B';
  if (score >= 9) return 'C';
  if (score >= 5) return 'D';
  if (score >= 3) return 'E';
  return 'F';
}

export function getXpToNextLevel(level: number): number {
  return 50 + (level - 1) * 35;
}

export function getMasteredKanaCount(kanaMastery: Record<string, number>): number {
  return Object.values(kanaMastery).filter((count) => count >= 1).length;
}

export function isSpriteUnlocked(spriteId: SpriteDefinition['id'], player: PlayerState): boolean {
  const masteredCount = getMasteredKanaCount(player.kanaMastery);
  const rank = computeRank(player.level, masteredCount, player.chapter1Cleared);
  const rankIdx = RANK_ORDER.indexOf(rank);

  switch (spriteId) {
    case 'tokyo_student':
    case 'academy_girl':
    case 'arcane_scholar':
    case 'tower_vanguard':
      return true;
    case 'azure_slime':
      return player.slimesDefeated >= 5;
    case 'king_slime':
      return player.chapter1Cleared;
    case 'sage_of_kana':
      return rankIdx >= RANK_ORDER.indexOf('D');
    case 'astral_blade':
      return masteredCount >= 100;
    default:
      return false;
  }
}

const makeRow = (
  id: string,
  label: string,
  script: 'hiragana' | 'katakana',
  pairs: Array<[string, string]>
): KanaRow => ({
  id: `${script}_${id}`,
  label,
  script,
  items: pairs.map(([char, romaji]) => ({
    char,
    romaji,
    rowId: `${script}_${id}`,
    script,
  })),
});

export const HIRAGANA_ROWS: KanaRow[] = [
  makeRow('a', 'A · I · U · E · O', 'hiragana', [
    ['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o'],
  ]),
  makeRow('ka', 'KA · KI · KU · KE · KO', 'hiragana', [
    ['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko'],
  ]),
  makeRow('sa', 'SA · SHI · SU · SE · SO', 'hiragana', [
    ['さ', 'sa'], ['し', 'shi'], ['す', 'su'], ['せ', 'se'], ['そ', 'so'],
  ]),
  makeRow('ta', 'TA · CHI · TSU · TE · TO', 'hiragana', [
    ['た', 'ta'], ['ち', 'chi'], ['つ', 'tsu'], ['て', 'te'], ['と', 'to'],
  ]),
  makeRow('na', 'NA · NI · NU · NE · NO', 'hiragana', [
    ['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no'],
  ]),
  makeRow('ha', 'HA · HI · FU · HE · HO', 'hiragana', [
    ['は', 'ha'], ['ひ', 'hi'], ['ふ', 'fu'], ['へ', 'he'], ['ほ', 'ho'],
  ]),
  makeRow('ma', 'MA · MI · MU · ME · MO', 'hiragana', [
    ['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo'],
  ]),
  makeRow('ya', 'YA · YU · YO', 'hiragana', [
    ['や', 'ya'], ['ゆ', 'yu'], ['よ', 'yo'],
  ]),
  makeRow('ra', 'RA · RI · RU · RE · RO', 'hiragana', [
    ['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro'],
  ]),
  makeRow('wa', 'WA · WO · N', 'hiragana', [
    ['わ', 'wa'], ['を', 'wo'], ['ん', 'n'],
  ]),
  makeRow('ga', 'GA · GI · GU · GE · GO', 'hiragana', [
    ['が', 'ga'], ['ぎ', 'gi'], ['ぐ', 'gu'], ['げ', 'ge'], ['ご', 'go'],
  ]),
  makeRow('za', 'ZA · JI · ZU · ZE · ZO', 'hiragana', [
    ['ざ', 'za'], ['じ', 'ji'], ['ず', 'zu'], ['ぜ', 'ze'], ['ぞ', 'zo'],
  ]),
  makeRow('da', 'DA · JI · ZU · DE · DO', 'hiragana', [
    ['だ', 'da'], ['ぢ', 'dji'], ['づ', 'dzu'], ['で', 'de'], ['ど', 'do'],
  ]),
  makeRow('ba', 'BA · BI · BU · BE · BO', 'hiragana', [
    ['ば', 'ba'], ['び', 'bi'], ['ぶ', 'bu'], ['べ', 'be'], ['ぼ', 'bo'],
  ]),
  makeRow('pa', 'PA · PI · PU · PE · PO', 'hiragana', [
    ['ぱ', 'pa'], ['ぴ', 'pi'], ['ぷ', 'pu'], ['ぺ', 'pe'], ['ぽ', 'po'],
  ]),
];

export const KATAKANA_ROWS: KanaRow[] = [
  makeRow('a', 'A · I · U · E · O', 'katakana', [
    ['ア', 'a'], ['イ', 'i'], ['ウ', 'u'], ['エ', 'e'], ['オ', 'o'],
  ]),
  makeRow('ka', 'KA · KI · KU · KE · KO', 'katakana', [
    ['カ', 'ka'], ['キ', 'ki'], ['ク', 'ku'], ['ケ', 'ke'], ['コ', 'ko'],
  ]),
  makeRow('sa', 'SA · SHI · SU · SE · SO', 'katakana', [
    ['サ', 'sa'], ['シ', 'shi'], ['ス', 'su'], ['セ', 'se'], ['ソ', 'so'],
  ]),
  makeRow('ta', 'TA · CHI · TSU · TE · TO', 'katakana', [
    ['タ', 'ta'], ['チ', 'chi'], ['ツ', 'tsu'], ['テ', 'te'], ['ト', 'to'],
  ]),
  makeRow('na', 'NA · NI · NU · NE · NO', 'katakana', [
    ['ナ', 'na'], ['ニ', 'ni'], ['ヌ', 'nu'], ['ネ', 'ne'], ['ノ', 'no'],
  ]),
  makeRow('ha', 'HA · HI · FU · HE · HO', 'katakana', [
    ['ハ', 'ha'], ['ヒ', 'hi'], ['フ', 'fu'], ['ヘ', 'he'], ['ホ', 'ho'],
  ]),
  makeRow('ma', 'MA · MI · MU · ME · MO', 'katakana', [
    ['マ', 'ma'], ['ミ', 'mi'], ['ム', 'mu'], ['メ', 'me'], ['モ', 'mo'],
  ]),
  makeRow('ya', 'YA · YU · YO', 'katakana', [
    ['ヤ', 'ya'], ['ユ', 'yu'], ['ヨ', 'yo'],
  ]),
  makeRow('ra', 'RA · RI · RU · RE · RO', 'katakana', [
    ['ラ', 'ra'], ['リ', 'ri'], ['ル', 'ru'], ['レ', 're'], ['ロ', 'ro'],
  ]),
  makeRow('wa', 'WA · WO · N', 'katakana', [
    ['ワ', 'wa'], ['ヲ', 'wo'], ['ン', 'n'],
  ]),
  makeRow('ga', 'GA · GI · GU · GE · GO', 'katakana', [
    ['ガ', 'ga'], ['ギ', 'gi'], ['グ', 'gu'], ['ゲ', 'ge'], ['ゴ', 'go'],
  ]),
  makeRow('za', 'ZA · JI · ZU · ZE · ZO', 'katakana', [
    ['ザ', 'za'], ['ジ', 'ji'], ['ズ', 'zu'], ['ゼ', 'ze'], ['ゾ', 'zo'],
  ]),
  makeRow('da', 'DA · JI · ZU · DE · DO', 'katakana', [
    ['ダ', 'da'], ['ヂ', 'dji'], ['ヅ', 'dzu'], ['デ', 'de'], ['ド', 'do'],
  ]),
  makeRow('ba', 'BA · BI · BU · BE · BO', 'katakana', [
    ['バ', 'ba'], ['ビ', 'bi'], ['ブ', 'bu'], ['ベ', 'be'], ['ボ', 'bo'],
  ]),
  makeRow('pa', 'PA · PI · PU · PE · PO', 'katakana', [
    ['パ', 'pa'], ['ピ', 'pi'], ['プ', 'pu'], ['ペ', 'pe'], ['ポ', 'po'],
  ]),
];

export const ALL_KANA: KanaEntry[] = [
  ...HIRAGANA_ROWS.flatMap((r) => r.items),
  ...KATAKANA_ROWS.flatMap((r) => r.items),
];

const hiraA = HIRAGANA_ROWS[0].items;
const hiraKa = HIRAGANA_ROWS[1].items;
const hiraSa = HIRAGANA_ROWS[2].items;
const hiraTa = HIRAGANA_ROWS[3].items;
const hiraNa = HIRAGANA_ROWS[4].items;
const hiraHa = HIRAGANA_ROWS[5].items;
const hiraMa = HIRAGANA_ROWS[6].items;
const hiraYa = HIRAGANA_ROWS[7].items;
const hiraRa = HIRAGANA_ROWS[8].items;
const hiraWa = HIRAGANA_ROWS[9].items;

const makeWords = (floor: number, pairs: Array<[string, string]>): KanaEntry[] =>
  pairs.map(([char, romaji]) => ({
    char,
    romaji,
    rowId: `word_f${floor}`,
    script: 'hiragana',
  }));

const STUDY_MNEMONICS: Record<number, StudyKanaItem[]> = {
  1: [
    { char: 'あ', romaji: 'a', mnemonic: 'Shaped like an apple with a curved leaf stem on top.' },
    { char: 'い', romaji: 'i', mnemonic: 'Two little eels swimming side by side.' },
    { char: 'う', romaji: 'u', mnemonic: 'A sideways u-shaped ear listening upward.' },
    { char: 'え', romaji: 'e', mnemonic: 'An energetic dancer kicking one leg out.' },
    { char: 'お', romaji: 'o', mnemonic: 'Looks like an orb teeing off on a golf course.' },
  ],
  2: [
    { char: 'か', romaji: 'ka', mnemonic: 'A sharp katana blade slicing beside a wooden block.' },
    { char: 'き', romaji: 'ki', mnemonic: 'Resembles an old-fashioned skeleton key with teeth.' },
    { char: 'く', romaji: 'ku', mnemonic: 'A cuckoo bird beak angled sharply to the left.' },
    { char: 'け', romaji: 'ke', mnemonic: 'Two vertical staves forming a wooden keg.' },
    { char: 'こ', romaji: 'ko', mnemonic: 'Two horizontal coins stacked cleanly together.' },
  ],
  3: [
    { char: 'さ', romaji: 'sa', mnemonic: 'A samurai hilt with a curved handguard underneath.' },
    { char: 'し', romaji: 'shi', mnemonic: 'A curved fishing hook, like "she" fishes.' },
    { char: 'す', romaji: 'su', mnemonic: 'A looping swing tied onto a branch.' },
    { char: 'せ', romaji: 'se', mnemonic: 'A mouth saying "seh!" with a crooked grin.' },
    { char: 'そ', romaji: 'so', mnemonic: 'A zigzag sewing stitch running top to bottom.' },
  ],
  4: [
    { char: 'た', romaji: 'ta', mnemonic: 'Spells "t" and "a" side by side!' },
    { char: 'ち', romaji: 'chi', mnemonic: 'Looks like the numeral 5 — think "chi-five!"' },
    { char: 'つ', romaji: 'tsu', mnemonic: 'A curling tsunami wave cresting forward.' },
    { char: 'て', romaji: 'te', mnemonic: 'A dog wagging its crooked tail.' },
    { char: 'と', romaji: 'to', mnemonic: 'A sharp thorn stuck inside a big toe.' },
  ],
  6: [
    { char: 'な', romaji: 'na', mnemonic: 'A little cross tied neatly into a knot.' },
    { char: 'に', romaji: 'ni', mnemonic: 'A bent knee next to two horizontal stripes.' },
    { char: 'ぬ', romaji: 'nu', mnemonic: 'Twirled chopsticks lifting curly noodles.' },
    { char: 'ね', romaji: 'ne', mnemonic: 'A sleeping cat (neko) with a curled tail loop.' },
    { char: 'の', romaji: 'no', mnemonic: 'A single swirling "No!" sign loop.' },
  ],
  7: [
    { char: 'は', romaji: 'ha', mnemonic: 'Looks like the letter H with an amused "ha!" loop.' },
    { char: 'ひ', romaji: 'hi', mnemonic: 'A smiling mouth giggling "hee-hee!"' },
    { char: 'ふ', romaji: 'fu', mnemonic: 'Mount Fuji flanked by drifting mist puffs.' },
    { char: 'へ', romaji: 'he', mnemonic: 'A single pointing mountain peak toward heaven.' },
    { char: 'ほ', romaji: 'ho', mnemonic: 'A cheerful house with a double-barred roof.' },
  ],
  8: [
    { char: 'ま', romaji: 'ma', mnemonic: 'A mast with two horizontal sails and a knotted rope.' },
    { char: 'み', romaji: 'mi', mnemonic: 'Looks like the digits 2 and 1 — "me at 21!"' },
    { char: 'む', romaji: 'mu', mnemonic: 'A grazing cow face with a curled snout ("moo!").' },
    { char: 'め', romaji: 'me', mnemonic: 'Swirling lines forming a wide-open eye (me).' },
    { char: 'も', romaji: 'mo', mnemonic: 'A hook catching more worms than one.' },
  ],
  9: [
    { char: 'や', romaji: 'ya', mnemonic: 'A horned yak head tilting slightly left.' },
    { char: 'ゆ', romaji: 'yu', mnemonic: 'A tropical fish swimming in a loop ("you!").' },
    { char: 'よ', romaji: 'yo', mnemonic: 'A dangling yo-yo spinning at the end of its string.' },
    { char: 'ら', romaji: 'ra', mnemonic: 'A leaping rabbit sitting upright on a curve.' },
    { char: 'り', romaji: 'ri', mnemonic: 'Two slender reeds swaying gently in the river.' },
    { char: 'る', romaji: 'ru', mnemonic: 'A winding road looping into a sparkling ruby.' },
    { char: 'れ', romaji: 're', mnemonic: 'A reindeer leaning back ready to dash.' },
    { char: 'ろ', romaji: 'ro', mnemonic: 'Like る without the ruby — an open rocky road.' },
    { char: 'わ', romaji: 'wa', mnemonic: 'A curving swan gliding gracefully on water.' },
    { char: 'を', romaji: 'wo', mnemonic: 'Someone stepping carefully over a low hurdle.' },
    { char: 'ん', romaji: 'n', mnemonic: 'Looks just like a cursive lowercase "n"!' },
  ],
};

function buildStages(opts: {
  floor: number;
  clanPrefix: string;
  bossName: string;
  newKana: KanaEntry[];
  prevKana: KanaEntry[];
  words: KanaEntry[];
  atkBase: number;
  goldBase: number;
  xpBase: number;
}): TowerStageConfig[] {
  const { floor, clanPrefix, bossName, newKana, prevKana, words, atkBase, goldBase, xpBase } = opts;
  const spacedPool = prevKana.length > 0 ? [...newKana, ...prevKana] : newKana;
  const bossPool = words.length > 0 ? [...newKana, ...words] : newKana;

  if (floor === 5 || floor === 10) {
    return [
      {
        stage: 5,
        label: 'Approval Exam · BOSS',
        enemyName: bossName,
        role: 'guardian',
        maxHp: 150,
        atk: 20,
        turnInterval: 4,
        isBoss: true,
        kanaPool: bossPool,
        rewardGold: goldBase * 3 + 40,
        rewardXp: xpBase * 3 + 60,
      },
    ];
  }

  return [
    {
      stage: 1,
      label: 'Stage 1',
      enemyName: `${clanPrefix} Scout Goblin`,
      role: 'scout',
      maxHp: 30,
      atk: atkBase,
      turnInterval: 3,
      kanaPool: newKana,
      rewardGold: goldBase,
      rewardXp: xpBase,
    },
    {
      stage: 2,
      label: 'Stage 2',
      enemyName: `${clanPrefix} Spear Goblin`,
      role: 'spear',
      maxHp: 35,
      atk: atkBase + 1,
      turnInterval: 3,
      kanaPool: spacedPool,
      rewardGold: goldBase + 4,
      rewardXp: xpBase + 6,
    },
    {
      stage: 3,
      label: 'Stage 3',
      enemyName: `${clanPrefix} Archer Goblin`,
      role: 'archer',
      maxHp: 40,
      atk: atkBase + 2,
      turnInterval: 2,
      kanaPool: newKana,
      rewardGold: goldBase + 8,
      rewardXp: xpBase + 12,
    },
    {
      stage: 4,
      label: 'Stage 4',
      enemyName: `${clanPrefix} Shaman Goblin`,
      role: 'shaman',
      maxHp: 45,
      atk: atkBase + 3,
      turnInterval: 2,
      kanaPool: words.length > 0 ? words : newKana,
      rewardGold: goldBase + 12,
      rewardXp: xpBase + 18,
    },
    {
      stage: 5,
      label: 'Stage 5 · BOSS',
      enemyName: bossName,
      role: 'guardian',
      maxHp: 80,
      atk: atkBase + 5 + (floor === 5 || floor === 10 ? 2 : 0),
      turnInterval: 2,
      isBoss: true,
      kanaPool: bossPool,
      rewardGold: goldBase * 2 + 15,
      rewardXp: xpBase * 2 + 25,
    },
  ];
}

const F1_WORDS = makeWords(1, [
  ['あい', 'ai'], ['うえ', 'ue'], ['いえ', 'ie'], ['あお', 'ao'], ['いう', 'iu'], ['おう', 'ou'],
]);
const F2_WORDS = makeWords(2, [
  ['かお', 'kao'], ['いけ', 'ike'], ['あき', 'aki'], ['こえ', 'koe'], ['えき', 'eki'], ['きく', 'kiku'], ['かく', 'kaku'], ['いか', 'ika'],
]);
const F3_WORDS = makeWords(3, [
  ['すし', 'sushi'], ['あさ', 'asa'], ['うし', 'ushi'], ['くさ', 'kusa'], ['しお', 'shio'], ['せき', 'seki'], ['かさ', 'kasa'], ['いす', 'isu'],
]);
const F4_WORDS = makeWords(4, [
  ['うた', 'uta'], ['くつ', 'kutsu'], ['ちか', 'chika'], ['てき', 'teki'], ['あと', 'ato'], ['つち', 'tsuchi'], ['おと', 'oto'], ['きた', 'kita'],
]);
const TRIAL_1_KANA = [...hiraA, ...hiraKa, ...hiraSa, ...hiraTa];
const TRIAL_1_WORDS = [...F1_WORDS, ...F2_WORDS, ...F3_WORDS, ...F4_WORDS];

const F6_WORDS = makeWords(6, [
  ['ねこ', 'neko'], ['いぬ', 'inu'], ['なつ', 'natsu'], ['くに', 'kuni'], ['かに', 'kani'], ['おに', 'oni'], ['なに', 'nani'], ['ぬの', 'nuno'],
]);
const F7_WORDS = makeWords(7, [
  ['はな', 'hana'], ['ひふ', 'hifu'], ['ほし', 'hoshi'], ['ふね', 'fune'], ['はし', 'hashi'], ['へそ', 'heso'], ['ほね', 'hone'], ['ひと', 'hito'],
]);
const F8_WORDS = makeWords(8, [
  ['うみ', 'umi'], ['あめ', 'ame'], ['みみ', 'mimi'], ['めし', 'meshi'], ['むし', 'mushi'], ['くも', 'kumo'], ['かみ', 'kami'], ['もも', 'momo'],
]);
const F9_WORDS = makeWords(9, [
  ['やま', 'yama'], ['ゆき', 'yuki'], ['よる', 'yoru'], ['そら', 'sora'], ['かわ', 'kawa'], ['とり', 'tori'], ['はる', 'haru'], ['ほん', 'hon'], ['ふゆ', 'fuyu'],
]);
const TRIAL_2_KANA = [...hiraNa, ...hiraHa, ...hiraMa, ...hiraYa, ...hiraRa, ...hiraWa];
const TRIAL_2_WORDS = [...F6_WORDS, ...F7_WORDS, ...F8_WORDS, ...F9_WORDS];

export const CHAPTER_1_FLOORS: TowerFloor[] = [
  {
    floor: 1,
    name: 'Floor 1 · Vowels',
    subtitle: 'Mossy Forest Gate',
    clanLabel: 'Forest Goblins',
    bossName: 'Emerald Goblin Guardian',
    paletteId: 'moss',
    kanaLabel: 'あ い う え お (a · i · u · e · o)',
    studyItems: STUDY_MNEMONICS[1],
    kanaPool: hiraA,
    wordPool: F1_WORDS,
    stages: buildStages({
      floor: 1,
      clanPrefix: 'Forest',
      bossName: 'Emerald Goblin Guardian',
      newKana: hiraA,
      prevKana: [],
      words: F1_WORDS,
      atkBase: 7,
      goldBase: 14,
      xpBase: 18,
    }),
  },
  {
    floor: 2,
    name: 'Floor 2 · K-Row',
    subtitle: 'Sapphire Cavern',
    clanLabel: 'Cave Goblins',
    bossName: 'Sapphire Goblin Guardian',
    paletteId: 'slate',
    kanaLabel: 'か き く け こ (ka · ki · ku · ke · ko)',
    studyItems: STUDY_MNEMONICS[2],
    kanaPool: hiraKa,
    wordPool: F2_WORDS,
    stages: buildStages({
      floor: 2,
      clanPrefix: 'Cave',
      bossName: 'Sapphire Goblin Guardian',
      newKana: hiraKa,
      prevKana: hiraA,
      words: F2_WORDS,
      atkBase: 8,
      goldBase: 18,
      xpBase: 22,
    }),
  },
  {
    floor: 3,
    name: 'Floor 3 · S-Row',
    subtitle: 'Ashen Cloister',
    clanLabel: 'Ash Goblins',
    bossName: 'Obsidian Goblin Guardian',
    paletteId: 'ash',
    kanaLabel: 'さ し す せ そ (sa · shi · su · se · so)',
    studyItems: STUDY_MNEMONICS[3],
    kanaPool: hiraSa,
    wordPool: F3_WORDS,
    stages: buildStages({
      floor: 3,
      clanPrefix: 'Ash',
      bossName: 'Obsidian Goblin Guardian',
      newKana: hiraSa,
      prevKana: hiraKa,
      words: F3_WORDS,
      atkBase: 9,
      goldBase: 22,
      xpBase: 26,
    }),
  },
  {
    floor: 4,
    name: 'Floor 4 · T-Row',
    subtitle: 'Copper Foundry',
    clanLabel: 'Bronze Goblins',
    bossName: 'Copper Goblin Guardian',
    paletteId: 'copper',
    kanaLabel: 'た ち つ て と (ta · chi · tsu · te · to)',
    studyItems: STUDY_MNEMONICS[4],
    kanaPool: hiraTa,
    wordPool: F4_WORDS,
    stages: buildStages({
      floor: 4,
      clanPrefix: 'Bronze',
      bossName: 'Copper Goblin Guardian',
      newKana: hiraTa,
      prevKana: hiraSa,
      words: F4_WORDS,
      atkBase: 10,
      goldBase: 26,
      xpBase: 30,
    }),
  },
  {
    floor: 5,
    name: 'Floor 5 · Approval Trial I',
    subtitle: 'First Seal Exam (あ–と)',
    clanLabel: 'First Seal Wardens',
    bossName: 'First Seal High Guardian',
    paletteId: 'seal_gold',
    isTrial: true,
    kanaLabel: 'Approval Exam · 20 Characters (あ–と)',
    studyItems: [],
    kanaPool: TRIAL_1_KANA,
    wordPool: TRIAL_1_WORDS,
    stages: buildStages({
      floor: 5,
      clanPrefix: 'Seal',
      bossName: 'First Seal High Guardian',
      newKana: TRIAL_1_KANA,
      prevKana: [],
      words: TRIAL_1_WORDS,
      atkBase: 11,
      goldBase: 32,
      xpBase: 38,
    }),
  },
  {
    floor: 6,
    name: 'Floor 6 · N-Row',
    subtitle: 'Amethyst Mire',
    clanLabel: 'Venom Goblins',
    bossName: 'Amethyst Goblin Guardian',
    paletteId: 'amethyst',
    kanaLabel: 'な に ぬ ね の (na · ni · nu · ne · no)',
    studyItems: STUDY_MNEMONICS[6],
    kanaPool: hiraNa,
    wordPool: F6_WORDS,
    stages: buildStages({
      floor: 6,
      clanPrefix: 'Venom',
      bossName: 'Amethyst Goblin Guardian',
      newKana: hiraNa,
      prevKana: hiraTa,
      words: F6_WORDS,
      atkBase: 12,
      goldBase: 36,
      xpBase: 42,
    }),
  },
  {
    floor: 7,
    name: 'Floor 7 · H-Row',
    subtitle: 'Ember Bastion',
    clanLabel: 'Ember Goblins',
    bossName: 'Ruby Goblin Guardian',
    paletteId: 'crimson',
    kanaLabel: 'は ひ ふ へ ほ (ha · hi · fu · he · ho)',
    studyItems: STUDY_MNEMONICS[7],
    kanaPool: hiraHa,
    wordPool: F7_WORDS,
    stages: buildStages({
      floor: 7,
      clanPrefix: 'Ember',
      bossName: 'Ruby Goblin Guardian',
      newKana: hiraHa,
      prevKana: hiraNa,
      words: F7_WORDS,
      atkBase: 13,
      goldBase: 40,
      xpBase: 48,
    }),
  },
  {
    floor: 8,
    name: 'Floor 8 · M-Row',
    subtitle: 'Glacial Arcade',
    clanLabel: 'Frost Goblins',
    bossName: 'Crystal Goblin Guardian',
    paletteId: 'frost',
    kanaLabel: 'ま み む め も (ma · mi · mu · me · mo)',
    studyItems: STUDY_MNEMONICS[8],
    kanaPool: hiraMa,
    wordPool: F8_WORDS,
    stages: buildStages({
      floor: 8,
      clanPrefix: 'Frost',
      bossName: 'Crystal Goblin Guardian',
      newKana: hiraMa,
      prevKana: hiraHa,
      words: F8_WORDS,
      atkBase: 14,
      goldBase: 45,
      xpBase: 54,
    }),
  },
  {
    floor: 9,
    name: 'Floor 9 · Y · R · W · N',
    subtitle: 'Solar Spire',
    clanLabel: 'Golden Goblins',
    bossName: 'Solar Goblin Guardian',
    paletteId: 'amber',
    kanaLabel: 'やゆよ ・ らりるれろ ・ わをん (11 chars)',
    studyItems: STUDY_MNEMONICS[9],
    kanaPool: [...hiraYa, ...hiraRa, ...hiraWa],
    wordPool: F9_WORDS,
    stages: buildStages({
      floor: 9,
      clanPrefix: 'Golden',
      bossName: 'Solar Goblin Guardian',
      newKana: [...hiraYa, ...hiraRa, ...hiraWa],
      prevKana: hiraMa,
      words: F9_WORDS,
      atkBase: 15,
      goldBase: 52,
      xpBase: 62,
    }),
  },
  {
    floor: 10,
    name: 'Floor 10 · Approval Trial II',
    subtitle: 'Second Seal Exam (な–ん)',
    clanLabel: 'High Seal Wardens',
    bossName: 'Second Seal High Guardian',
    paletteId: 'seal_royal',
    isTrial: true,
    kanaLabel: 'Final Exam · 26 Characters (な–ん)',
    studyItems: [],
    kanaPool: TRIAL_2_KANA,
    wordPool: TRIAL_2_WORDS,
    stages: buildStages({
      floor: 10,
      clanPrefix: 'Grand Seal',
      bossName: 'Second Seal High Guardian',
      newKana: TRIAL_2_KANA,
      prevKana: [],
      words: TRIAL_2_WORDS,
      atkBase: 16,
      goldBase: 65,
      xpBase: 80,
    }),
  },
];

export const GOBLIN_PALETTES: Record<
  GoblinPaletteId,
  {
    skinDark: string;
    skinMid: string;
    skinHi: string;
    armorDark: string;
    armorMid: string;
    armorHi: string;
    eye: string;
    accent: string;
  }
> = {
  moss: {
    skinDark: '#166534',
    skinMid: '#22c55e',
    skinHi: '#86efac',
    armorDark: '#3f2e18',
    armorMid: '#65a30d',
    armorHi: '#a3e635',
    eye: '#fef08a',
    accent: '#4ade80',
  },
  slate: {
    skinDark: '#1e3a8a',
    skinMid: '#3b82f6',
    skinHi: '#93c5fd',
    armorDark: '#1e293b',
    armorMid: '#475569',
    armorHi: '#94a3b8',
    eye: '#fde047',
    accent: '#60a5fa',
  },
  ash: {
    skinDark: '#27272a',
    skinMid: '#52525b',
    skinHi: '#a1a1aa',
    armorDark: '#18181b',
    armorMid: '#3f3f46',
    armorHi: '#d4d4d8',
    eye: '#fb7185',
    accent: '#a1a1aa',
  },
  copper: {
    skinDark: '#78350f',
    skinMid: '#b45309',
    skinHi: '#f59e0b',
    armorDark: '#451a03',
    armorMid: '#d97706',
    armorHi: '#fcd34d',
    eye: '#fef08a',
    accent: '#fbbf24',
  },
  seal_gold: {
    skinDark: '#7f1d1d',
    skinMid: '#b91c1c',
    skinHi: '#f87171',
    armorDark: '#854d0e',
    armorMid: '#eab308',
    armorHi: '#fef08a',
    eye: '#ffffff',
    accent: '#fde047',
  },
  amethyst: {
    skinDark: '#4c1d95',
    skinMid: '#7c3aed',
    skinHi: '#c4b5fd',
    armorDark: '#2e1065',
    armorMid: '#9333ea',
    armorHi: '#e9d5ff',
    eye: '#a3e635',
    accent: '#c084fc',
  },
  crimson: {
    skinDark: '#7f1d1d',
    skinMid: '#dc2626',
    skinHi: '#fca5a5',
    armorDark: '#450a0a',
    armorMid: '#ea580c',
    armorHi: '#fed7aa',
    eye: '#fef08a',
    accent: '#f87171',
  },
  frost: {
    skinDark: '#155e75',
    skinMid: '#06b6d4',
    skinHi: '#a5f3fc',
    armorDark: '#0c4a6e',
    armorMid: '#0284c7',
    armorHi: '#e0f2fe',
    eye: '#fef9c3',
    accent: '#22d3ee',
  },
  amber: {
    skinDark: '#92400e',
    skinMid: '#d97706',
    skinHi: '#fde68a',
    armorDark: '#713f12',
    armorMid: '#eab308',
    armorHi: '#fef9c3',
    eye: '#fb7185',
    accent: '#facc15',
  },
  seal_royal: {
    skinDark: '#6b0f2b',
    skinMid: '#be123c',
    skinHi: '#fda4af',
    armorDark: '#713f12',
    armorMid: '#f59e0b',
    armorHi: '#fef08a',
    eye: '#ffffff',
    accent: '#fde047',
  },
};

export const DEFAULT_PLAYER_STATE: PlayerState = {
  registeredUsername: null,
  selectedAvatar: 'tokyo_student',
  level: 1,
  xp: 0,
  gold: 50,
  trophies: 0,
  hp: FIXED_MAX_HP,
  maxHp: FIXED_MAX_HP,
  attackBonus: 0,
  starterBladeOwned: true,
  potions: 2,
  hintScrolls: 1,
  slimesDefeated: 0,
  chapter1Cleared: false,
  highestFloorCleared: 0,
  floorStagesCleared: {},
  scrollStudiedFloors: [],
  dailyStreak: 1,
  lastActiveDate: null,
  dailyChestClaimedDate: null,
  dailyQuestProgress: 0,
  dailyQuestClaimed: false,
  kanaMastery: {},
};
