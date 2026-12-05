import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  ChevronRight,
  Crown,
  Flame,
  Footprints,
  Lock,
  RotateCcw,
  ScrollText,
  Settings,
  Shield,
  Sword,
  X,
} from 'lucide-react';
import { SettingsModal } from './LobbyModals';
import { GoblinSprite, GolemSprite } from './PixelSprites';
import {
  CHAPTER_1_FLOORS,
  CHAPTER_2_FLOORS,
  FIXED_BASE_ATK,
  HIRAGANA_ROWS,
  KATAKANA_ROWS,
} from '../data/kanaData';
import {
  AudioSettings,
  KanaEntry,
  PlayerState,
  TowerFloor,
  TowerStageConfig,
  WorldId,
} from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface BattleScreenProps {
  worldId?: WorldId;
  floorNumber: number;
  stageNumber: number;
  player: PlayerState;
  audioSettings: AudioSettings;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onUsePotion: () => void;
  onUseScroll: () => void;
  onKanaSuccess: (kanaChar: string) => void;
  onStageVictory: (
    floor: TowerFloor,
    stage: TowerStageConfig,
    remainingPlayerHp: number
  ) => {
    leveledUp: boolean;
    newLevel: number;
    unlockedKingSlime: boolean;
    unlockedAzureSlime: boolean;
    earnedGold: number;
    earnedXp: number;
    isRepeatClear: boolean;
  };
  onBattleDefeat: () => void;
  onAdvanceStage: (nextFloor: number, nextStage: number, carryHp: number) => void;
  onReturnToTower: () => void;
  onReturnToCamp: () => void;
}

interface FloatingText {
  id: number;
  target: 'enemy' | 'player';
  text: string;
  tone: 'damage' | 'heal';
}

interface BossArenaTheme {
  particleColor: string;
}

const BOSS_ARENA_THEMES: Record<number, BossArenaTheme> = {
  1: { particleColor: 'bg-emerald-200/70' },
  2: { particleColor: 'bg-sky-200/70' },
  3: { particleColor: 'bg-orange-300/75' },
  4: { particleColor: 'bg-amber-200/70' },
  5: { particleColor: 'bg-amber-300/85' },
  6: { particleColor: 'bg-purple-200/75' },
  7: { particleColor: 'bg-amber-300/85' },
  8: { particleColor: 'bg-cyan-100/85' },
  9: { particleColor: 'bg-yellow-100/85' },
  10: { particleColor: 'bg-amber-200/90' },
};

const ARENA_PARTICLES = [
  { left: '14%', top: '24%', size: 5, duration: '5.5s', delay: '0s' },
  { left: '28%', top: '64%', size: 4, duration: '6.8s', delay: '1.1s' },
  { left: '44%', top: '18%', size: 6, duration: '6.2s', delay: '0.4s' },
  { left: '66%', top: '28%', size: 5, duration: '5.9s', delay: '1.7s' },
  { left: '82%', top: '56%', size: 4, duration: '6.5s', delay: '0.9s' },
  { left: '72%', top: '76%', size: 5, duration: '5.4s', delay: '2.2s' },
];

function BattleArenaBackdrop({
  floorNumber,
  isBoss,
  isWorld2,
}: {
  floorNumber: number;
  isBoss: boolean;
  isWorld2: boolean;
}) {
  if (!isBoss) {
    if (isWorld2) {
      return (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0f172a] z-0"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 400 260"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id="citadelWallBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0c1324" />
                <stop offset="55%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
              <linearGradient id="citadelFloorBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="45%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <radialGradient id="runeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="400" height="175" fill="url(#citadelWallBg)" />

            {/* Citadel Battlements & Ruined Pillars */}
            <polygon
              points="0,175 0,55 40,55 40,75 80,75 80,45 130,45 130,85 270,85 270,45 320,45 320,75 360,75 360,55 400,55 400,175"
              fill="#151f33"
            />
            <rect x="44" y="68" width="24" height="104" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
            <rect x="332" y="68" width="24" height="104" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />

            {/* Floating Cyan Rune Core Orbs */}
            <circle cx="56" cy="112" r="26" fill="url(#runeGlow)" />
            <polygon points="56,98 66,112 56,126 46,112" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />

            <circle cx="344" cy="112" r="26" fill="url(#runeGlow)" />
            <polygon points="344,98 354,112 344,126 334,112" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />

            {/* Stone Fortress Floor */}
            <rect x="0" y="168" width="400" height="92" fill="url(#citadelFloorBg)" />
            <line x1="0" y1="168" x2="400" y2="168" stroke="#38bdf8" strokeWidth="2" opacity="0.6" />
            <line x1="120" y1="168" x2="70" y2="260" stroke="#475569" strokeWidth="2" />
            <line x1="280" y1="168" x2="330" y2="260" stroke="#475569" strokeWidth="2" />
          </svg>
        </div>
      );
    }

    return (
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#14112b] z-0"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 400 260"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id="caveWallBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#120f29" />
              <stop offset="55%" stopColor="#231e4a" />
              <stop offset="100%" stopColor="#2e275e" />
            </linearGradient>
            <linearGradient id="caveFloorBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2a2452" />
              <stop offset="45%" stopColor="#3c3470" />
              <stop offset="100%" stopColor="#1c173b" />
            </linearGradient>
            <radialGradient id="crystalGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="400" height="175" fill="url(#caveWallBg)" />

          <polygon
            points="0,175 0,72 48,48 105,82 162,40 232,44 295,78 352,45 400,68 400,175"
            fill="#1a1638"
          />
          <polygon
            points="0,175 0,104 65,86 130,115 200,90 272,114 340,84 400,102 400,175"
            fill="#221d47"
          />

          <polygon points="18,0 44,0 31,44" fill="#100d24" />
          <polygon points="78,0 98,0 88,30" fill="#161233" />
          <polygon points="145,0 163,0 154,24" fill="#100d24" />
          <polygon points="242,0 264,0 253,28" fill="#161233" />
          <polygon points="305,0 328,0 316,42" fill="#100d24" />
          <polygon points="362,0 388,0 375,34" fill="#161233" />

          <circle cx="52" cy="148" r="34" fill="url(#crystalGlow)" />
          <g transform="translate(36, 126)">
            <polygon points="10,28 16,4 22,28" fill="#38bdf8" />
            <polygon points="16,4 22,28 16,28" fill="#0284c7" />
            <polygon points="2,28 7,12 12,28" fill="#7dd3fc" />
            <polygon points="20,28 26,14 30,28" fill="#0ea5e9" />
          </g>

          <circle cx="348" cy="144" r="34" fill="url(#crystalGlow)" />
          <g transform="translate(332, 122)">
            <polygon points="10,28 16,2 22,28" fill="#818cf8" />
            <polygon points="16,2 22,28 16,28" fill="#4f46e5" />
            <polygon points="3,28 8,13 13,28" fill="#a5b4fc" />
          </g>

          <rect x="0" y="168" width="400" height="92" fill="url(#caveFloorBg)" />
          <line x1="0" y1="168" x2="400" y2="168" stroke="#4c438a" strokeWidth="2" />

          <ellipse cx="75" cy="196" rx="14" ry="4" fill="#231d47" opacity="0.7" />
          <ellipse cx="325" cy="204" rx="18" ry="5" fill="#231d47" opacity="0.7" />
          <ellipse cx="110" cy="232" rx="22" ry="5" fill="#181336" opacity="0.65" />
          <ellipse cx="295" cy="236" rx="16" ry="4" fill="#181336" opacity="0.65" />
        </svg>
      </div>
    );
  }

  const theme = BOSS_ARENA_THEMES[floorNumber] ?? BOSS_ARENA_THEMES[1];
  const isExamFloor = floorNumber === 5 || floorNumber === 10;

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${
        isExamFloor ? 'bg-[#1f060c]' : 'bg-[#180c24]'
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="throneWallBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isExamFloor ? '#1c050a' : '#14091f'} />
            <stop offset="60%" stopColor={isExamFloor ? '#4d0d1d' : '#2b133d'} />
            <stop offset="100%" stopColor={isExamFloor ? '#6e142b' : '#3b194f'} />
          </linearGradient>
          <linearGradient id="throneFloorBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isExamFloor ? '#3d0b17' : '#261436'} />
            <stop offset="100%" stopColor={isExamFloor ? '#1a0409' : '#14091f'} />
          </linearGradient>
          <linearGradient id="goldTrim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <radialGradient id="torchGlow" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={isExamFloor ? '#fbbf24' : '#fb923c'}
              stopOpacity="0.7"
            />
            <stop
              offset="100%"
              stopColor={isExamFloor ? '#fbbf24' : '#fb923c'}
              stopOpacity="0"
            />
          </radialGradient>
        </defs>

        <rect width="400" height="172" fill="url(#throneWallBg)" />

        <polygon points="0,0 38,0 18,46" fill={isExamFloor ? '#140307' : '#0e0617'} />
        <polygon points="34,0 64,0 48,30" fill={isExamFloor ? '#24060d' : '#170a24'} />
        <polygon points="336,0 368,0 352,32" fill={isExamFloor ? '#24060d' : '#170a24'} />
        <polygon points="364,0 400,0 384,48" fill={isExamFloor ? '#140307' : '#0e0617'} />

        <path
          d="M 122 172 L 122 86 Q 200 34 278 86 L 278 172 Z"
          fill={isExamFloor ? '#2b0710' : '#1b0d29'}
          stroke={isExamFloor ? '#f59e0b' : '#582c78'}
          strokeWidth="3"
        />
        <path
          d="M 134 172 L 134 92 Q 200 48 266 92 L 266 172 Z"
          fill={isExamFloor ? '#1a0409' : '#12081c'}
        />

        <g transform="translate(166, 84)">
          <rect
            x="8"
            y="10"
            width="52"
            height="66"
            rx="4"
            fill={isExamFloor ? '#422006' : '#332940'}
            stroke={isExamFloor ? '#fbbf24' : '#7e6999'}
            strokeWidth="2"
          />
          <polygon points="18,10 24,0 34,8 44,0 50,10" fill="url(#goldTrim)" />
          <rect x="15" y="18" width="38" height="44" rx="2" fill={isExamFloor ? '#1e1b4b' : '#9f1239'} />
          <rect x="19" y="22" width="30" height="36" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="2" y="48" width="12" height="28" rx="2" fill="#473959" stroke="#f59e0b" strokeWidth="1.5" />
          <rect x="54" y="48" width="12" height="28" rx="2" fill="#473959" stroke="#f59e0b" strokeWidth="1.5" />
          <rect x="12" y="60" width="44" height="14" fill={isExamFloor ? '#312e81' : '#be123c'} />
        </g>

        <rect
          x="64"
          y="64"
          width="22"
          height="108"
          fill={isExamFloor ? '#360914' : '#28183b'}
          stroke={isExamFloor ? '#d97706' : '#4c316b'}
          strokeWidth="1.5"
        />
        <rect
          x="314"
          y="64"
          width="22"
          height="108"
          fill={isExamFloor ? '#360914' : '#28183b'}
          stroke={isExamFloor ? '#d97706' : '#4c316b'}
          strokeWidth="1.5"
        />

        <circle cx="75" cy="96" r="28" fill="url(#torchGlow)" />
        <rect x="72" y="102" width="6" height="16" fill="#78350f" />
        <path d="M75 84 Q83 94 75 103 Q67 94 75 84 Z" fill="#f97316" />
        <path d="M75 89 Q79 95 75 101 Q71 95 75 89 Z" fill="#fef08a" />

        <circle cx="325" cy="96" r="28" fill="url(#torchGlow)" />
        <rect x="322" y="102" width="6" height="16" fill="#78350f" />
        <path d="M325 84 Q333 94 325 103 Q317 94 325 84 Z" fill="#f97316" />
        <path d="M325 89 Q329 95 325 101 Q321 95 325 89 Z" fill="#fef08a" />

        <rect x="0" y="170" width="400" height="90" fill="url(#throneFloorBg)" />
        <line
          x1="0"
          y1="170"
          x2="400"
          y2="170"
          stroke={isExamFloor ? '#f59e0b' : '#6b3494'}
          strokeWidth="2"
        />

        <polygon
          points="168,170 232,170 268,260 132,260"
          fill={isExamFloor ? '#1e1b4b' : '#881337'}
        />
        <line x1="168" y1="170" x2="132" y2="260" stroke="#fbbf24" strokeWidth="2.5" />
        <line x1="232" y1="170" x2="268" y2="260" stroke="#fbbf24" strokeWidth="2.5" />

        <rect x="148" y="164" width="104" height="6" fill="#3f2859" stroke="#f59e0b" strokeWidth="1" />
        <rect x="138" y="170" width="124" height="7" fill="#321f47" stroke="#f59e0b" strokeWidth="1" />
      </svg>

      {ARENA_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className={`absolute rounded-full animate-float-mote ${theme.particleColor}`}
          style={
            {
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              '--duration': p.duration,
              '--delay': p.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

function buildQuestion(
  stageConfig: TowerStageConfig,
  _floor: TowerFloor,
  prevChar?: string
): {
  target: KanaEntry;
  choices: string[];
} {
  const pool = stageConfig.kanaPool;
  const candidates = pool.length > 1 && prevChar ? pool.filter((k) => k.char !== prevChar) : pool;
  const target = candidates[Math.floor(Math.random() * candidates.length)];
  const isWord = target.char.length > 1;
  const isKatakana = target.script === 'katakana';

  const sameTypePool = pool.filter((k) => (k.char.length > 1) === isWord);
  const wrongPool = Array.from(
    new Set(sameTypePool.map((k) => k.romaji).filter((r) => r !== target.romaji))
  );

  if (wrongPool.length < 3) {
    const globalFallback = isWord
      ? (isKatakana ? CHAPTER_2_FLOORS : CHAPTER_1_FLOORS).flatMap((f) => f.wordPool)
      : (isKatakana ? KATAKANA_ROWS : HIRAGANA_ROWS).flatMap((r) => r.items);

    const fallbackRomaji = Array.from(
      new Set(
        globalFallback
          .map((k) => k.romaji)
          .filter((r) => r !== target.romaji && !wrongPool.includes(r))
      )
    );
    for (let i = fallbackRomaji.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [fallbackRomaji[i], fallbackRomaji[j]] = [fallbackRomaji[j], fallbackRomaji[i]];
    }
    wrongPool.push(...fallbackRomaji.slice(0, 3 - wrongPool.length));
  }

  for (let i = wrongPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wrongPool[i], wrongPool[j]] = [wrongPool[j], wrongPool[i]];
  }

  const options = [target.romaji, ...wrongPool.slice(0, 3)];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  return { target, choices: options };
}

export function BattleScreen({
  worldId = 'world1',
  floorNumber,
  stageNumber,
  player,
  audioSettings,
  onVolumeChange,
  onToggleMute,
  onUsePotion,
  onUseScroll,
  onKanaSuccess,
  onStageVictory,
  onBattleDefeat,
  onAdvanceStage,
  onReturnToTower,
  onReturnToCamp,
}: BattleScreenProps) {
  const isWorld2 = worldId === 'world2';
  const activeChapters = isWorld2 ? CHAPTER_2_FLOORS : CHAPTER_1_FLOORS;

  const floor = useMemo(
    () => activeChapters.find((f) => f.floor === floorNumber) ?? activeChapters[0],
    [activeChapters, floorNumber]
  );

  const stageConfig = useMemo(
    () => floor.stages.find((s) => s.stage === stageNumber) ?? floor.stages[0],
    [floor, stageNumber]
  );

  const isBossBattle = Boolean(stageConfig.isBoss) || stageNumber === 5;

  const [enemyHp, setEnemyHp] = useState(stageConfig.maxHp);
  const [playerHp, setPlayerHp] = useState(Math.max(1, player.hp));
  const [monsterTurnCountdown, setMonsterTurnCountdown] = useState(stageConfig.turnInterval);

  const [question, setQuestion] = useState(() => buildQuestion(stageConfig, floor));
  const [disabledChoices, setDisabledChoices] = useState<string[]>([]);
  const [wrongFlashChoice, setWrongFlashChoice] = useState<string | null>(null);
  const [correctFlashChoice, setCorrectFlashChoice] = useState<string | null>(null);
  const [lessonFeedback, setLessonFeedback] = useState<string | null>(null);

  const [enemyHit, setEnemyHit] = useState(false);
  const [playerHit, setPlayerHit] = useState(false);

  const [bossCharging, setBossCharging] = useState(false);
  const [bossShockwave, setBossShockwave] = useState(false);

  const [monsterLunge, setMonsterLunge] = useState(false);
  const [slashVisible, setSlashVisible] = useState(false);
  const [shake, setShake] = useState(false);
  const [turnBusy, setTurnBusy] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [runConfirmOpen, setRunConfirmOpen] = useState(false);
  const [bossAheadModalOpen, setBossAheadModalOpen] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  const [outcome, setOutcome] = useState<
    | null
    | {
        type: 'victory';
        leveledUp: boolean;
        newLevel: number;
        unlockedKingSlime: boolean;
        unlockedAzureSlime: boolean;
        earnedGold: number;
        earnedXp: number;
        isRepeatClear: boolean;
      }
    | { type: 'defeat' }
  >(null);

  const floatIdRef = useRef(1);
  const timeoutsRef = useRef<number[]>([]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    setEnemyHp(stageConfig.maxHp);
    setPlayerHp(Math.max(1, player.hp));
    setMonsterTurnCountdown(stageConfig.turnInterval);
    setQuestion(buildQuestion(stageConfig, floor));
    setDisabledChoices([]);
    setWrongFlashChoice(null);
    setCorrectFlashChoice(null);
    setLessonFeedback(null);
    setEnemyHit(false);
    setPlayerHit(false);
    setBossCharging(false);
    setBossShockwave(false);
    setMonsterLunge(false);
    setSlashVisible(false);
    setShake(false);
    setTurnBusy(false);
    setBagOpen(false);
    setRunConfirmOpen(false);
    setBossAheadModalOpen(false);
    setOutcome(null);
    setFloatingTexts([]);
  }, [floor, stageConfig]);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  const spawnFloatingText = (
    target: FloatingText['target'],
    text: string,
    tone: FloatingText['tone']
  ) => {
    const id = floatIdRef.current++;
    setFloatingTexts((prev) => [...prev, { id, target, text, tone }]);
    schedule(() => {
      setFloatingTexts((prev) => prev.filter((t) => t.id !== id));
    }, 900);
  };

  const executeMonsterAttack = useCallback(
    (currentPlayerHp: number) => {
      const performImpact = () => {
        setBossCharging(false);
        setMonsterLunge(true);
        setShake(true);
        setPlayerHit(true);

        if (isBossBattle) {
          audioEngine.playBossHit();
          setBossShockwave(true);
        } else {
          audioEngine.playMonsterHit();
        }

        const nextPlayerHp = Math.max(0, currentPlayerHp - stageConfig.atk);
        setPlayerHp(nextPlayerHp);
        spawnFloatingText('player', `-${stageConfig.atk} HP`, 'damage');

        schedule(() => {
          setMonsterLunge(false);
          setShake(false);
          setPlayerHit(false);
          setBossShockwave(false);
        }, isBossBattle ? 520 : 420);

        if (nextPlayerHp <= 0) {
          schedule(() => {
            onBattleDefeat();
            setOutcome({ type: 'defeat' });
            setTurnBusy(false);
          }, 640);
        } else {
          schedule(() => {
            setMonsterTurnCountdown(stageConfig.turnInterval);
            setWrongFlashChoice(null);
            setCorrectFlashChoice(null);
            setLessonFeedback(null);
            setQuestion((prev) => buildQuestion(stageConfig, floor, prev.target.char));
            setDisabledChoices([]);
            setTurnBusy(false);
          }, 600);
        }
      };

      if (isBossBattle) {
        setBossCharging(true);
        schedule(performImpact, 240);
      } else {
        performImpact();
      }
    },
    [floor, isBossBattle, onBattleDefeat, schedule, stageConfig]
  );

  const handleAnswer = (chosenRomaji: string) => {
    if (turnBusy || outcome || disabledChoices.includes(chosenRomaji)) {
      return;
    }
    setTurnBusy(true);
    setBagOpen(false);

    const nextCount = monsterTurnCountdown - 1;
    setMonsterTurnCountdown(Math.max(0, nextCount));

    if (chosenRomaji === question.target.romaji) {
      onKanaSuccess(question.target.char);

      const playerDamage = FIXED_BASE_ATK + player.attackBonus;
      const nextEnemyHp = Math.max(0, enemyHp - playerDamage);

      audioEngine.playSlash();
      setSlashVisible(true);
      setEnemyHit(true);
      setShake(true);
      setEnemyHp(nextEnemyHp);
      spawnFloatingText('enemy', `-${playerDamage}`, 'damage');

      schedule(() => {
        setSlashVisible(false);
        setEnemyHit(false);
        setShake(false);
      }, 340);

      if (nextEnemyHp <= 0) {
        schedule(() => {
          const result = onStageVictory(floor, stageConfig, playerHp);
          if (result.leveledUp) {
            audioEngine.playLevelUp();
          } else {
            audioEngine.playConfirm();
          }
          setOutcome({ type: 'victory', ...result });
          setTurnBusy(false);
        }, 520);
        return;
      }

      if (nextCount <= 0) {
        schedule(() => {
          executeMonsterAttack(playerHp);
        }, 480);
      } else {
        schedule(() => {
          setQuestion((prev) => buildQuestion(stageConfig, floor, prev.target.char));
          setDisabledChoices([]);
          setTurnBusy(false);
        }, 420);
      }
    } else {
      audioEngine.playError();
      setWrongFlashChoice(chosenRomaji);
      setCorrectFlashChoice(question.target.romaji);
      setLessonFeedback(`${question.target.char} = "${question.target.romaji}"`);

      if (nextCount <= 0) {
        schedule(() => {
          setWrongFlashChoice(null);
          setCorrectFlashChoice(null);
          setLessonFeedback(null);
          executeMonsterAttack(playerHp);
        }, 850);
      } else {
        schedule(() => {
          setWrongFlashChoice(null);
          setCorrectFlashChoice(null);
          setLessonFeedback(null);
          setQuestion((prev) => buildQuestion(stageConfig, floor, prev.target.char));
          setDisabledChoices([]);
          setTurnBusy(false);
        }, 850);
      }
    }
  };

  const handleDrinkPotion = () => {
    if (player.potions <= 0 || playerHp >= player.maxHp || turnBusy || outcome) {
      audioEngine.playError();
      return;
    }
    audioEngine.playHeal();
    onUsePotion();
    const healed = Math.min(player.maxHp - playerHp, 50);
    setPlayerHp((hp) => Math.min(player.maxHp, hp + 50));
    spawnFloatingText('player', `+${healed} HP`, 'heal');
    setBagOpen(false);
  };

  const handleReadHintScroll = () => {
    if (isBossBattle || player.hintScrolls <= 0 || turnBusy || outcome) {
      audioEngine.playError();
      return;
    }
    const availableWrong = question.choices.filter(
      (c) => c !== question.target.romaji && !disabledChoices.includes(c)
    );
    if (availableWrong.length === 0) {
      audioEngine.playError();
      return;
    }
    audioEngine.playConfirm();
    onUseScroll();
    const toDisable = availableWrong.slice(0, 2);
    setDisabledChoices((prev) => [...prev, ...toDisable]);
    setBagOpen(false);
  };

  const enemyHpPct = Math.max(0, Math.min(100, (enemyHp / stageConfig.maxHp) * 100));
  const playerHpPct = Math.max(0, Math.min(100, (playerHp / player.maxHp) * 100));
  const isMonsterImminent = monsterTurnCountdown <= 1;
  const isTwoCharWord = question.target.char.length > 1;
  const totalAtk = FIXED_BASE_ATK + player.attackBonus;
  const isPlayerLowHp = playerHpPct <= 25;

  return (
    <div
      className={`relative w-full h-full flex flex-col bg-[#17143b] overflow-hidden ${
        shake ? 'animate-screen-shake' : ''
      }`}
    >
      {/* ================= RED DAMAGE VIGNETTE OVERLAY ================= */}
      {(playerHit || isPlayerLowHp) && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-40 transition-opacity duration-300 ${
            playerHit ? 'opacity-100' : 'opacity-45 animate-pulse'
          }`}
          style={{
            background:
              'radial-gradient(circle at center, transparent 42%, rgba(220, 38, 38, 0.55) 78%, rgba(153, 27, 27, 0.92) 100%)',
            boxShadow: 'inset 0 0 42px rgba(239, 68, 68, 0.85)',
          }}
        />
      )}

      {/* ================= UPPER BATTLE STAGE (EXACT 52% HEIGHT) ================= */}
      <div className="relative h-[52%] shrink-0 w-full overflow-hidden flex flex-col justify-between z-10">
        <BattleArenaBackdrop
          floorNumber={floor.floor}
          isBoss={isBossBattle}
          isWorld2={isWorld2}
        />

        {/* Top Battle Pill Bar */}
        <div className="relative z-30 flex items-center justify-between px-3 pt-2.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              setRunConfirmOpen(true);
            }}
            className="min-h-[34px] px-3 py-1 rounded-full bg-gradient-to-b from-amber-400 to-orange-500 hover:brightness-105 active:scale-95 border-2 border-amber-200 text-slate-950 flex items-center gap-1 text-[11px] font-black tracking-wide cursor-pointer shadow-[0_4px_12px_rgba(245,158,11,0.45)] transition-all shrink-0"
          >
            <Footprints className="w-3.5 h-3.5 text-slate-950" />
            <span>RUN</span>
          </button>

          <div className="absolute left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/55 border border-white/25 backdrop-blur-xs flex items-center justify-center gap-1.5 text-[11px] font-rpg font-bold text-amber-200 tracking-wide whitespace-nowrap shadow-sm">
            {isBossBattle && <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
            <span>
              FLOOR {floor.floor} · {isBossBattle ? 'BOSS STAGE' : `STAGE ${stageNumber}/5`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              setSettingsOpen(true);
            }}
            aria-label="Battle Settings"
            className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 border border-white/25 text-white flex items-center justify-center cursor-pointer backdrop-blur-xs transition-colors shrink-0"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Enemy HUD Card */}
        <div className="relative z-30 px-3 mt-1.5">
          <div className="mx-auto max-w-[330px] rounded-2xl bg-[#120f30]/85 border border-white/20 px-3 py-2 shadow-lg backdrop-blur-xs">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                {isBossBattle && (
                  <span className="px-1.5 py-0.2 rounded-sm bg-rose-600 text-[9px] font-black text-white uppercase tracking-wider shrink-0">
                    BOSS
                  </span>
                )}
                <span className="font-rpg text-xs font-bold text-white truncate">
                  {stageConfig.enemyName}
                </span>
              </div>

              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums shrink-0 flex items-center gap-1 ${
                  isMonsterImminent
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-white/15 text-amber-200'
                }`}
              >
                <Flame className="w-3 h-3" />
                <span>ATK IN {monsterTurnCountdown}</span>
              </span>
            </div>

            {/* Enemy HP Bar */}
            <div className="w-full h-3 rounded-full bg-slate-950/90 border border-white/15 overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isBossBattle
                    ? 'bg-gradient-to-r from-rose-600 via-red-500 to-amber-400'
                    : 'bg-gradient-to-r from-rose-500 to-orange-400'
                }`}
                style={{ width: `${enemyHpPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-300 mt-1 tabular-nums">
              <span>
                HP {enemyHp} / {stageConfig.maxHp}
              </span>
              <span className="text-rose-300">DMG {stageConfig.atk}</span>
            </div>
          </div>
        </div>

        {/* Monster / Boss Sprite Center Stage */}
        <div className="relative z-30 flex-1 flex flex-col items-center justify-center pb-2">
          <div
            className={`relative z-20 transition-all duration-200 ${
              enemyHit ? 'scale-90 brightness-150' : ''
            } ${
              bossCharging
                ? '-translate-y-3 scale-125 brightness-125 drop-shadow-[0_0_22px_rgba(251,191,36,0.95)]'
                : monsterLunge
                ? isBossBattle
                  ? 'translate-y-6 scale-120'
                  : 'translate-y-4 scale-110'
                : ''
            }`}
          >
            {bossCharging && (
              <div className="pointer-events-none absolute -inset-3 rounded-full border-2 border-amber-300 bg-amber-400/20 animate-ping" />
            )}

            {isWorld2 ? (
              <GolemSprite
                variant={stageConfig.golemVariant ?? (isBossBattle ? 'colossus' : 'granite')}
                size={isBossBattle ? 116 : 96}
              />
            ) : (
              <GoblinSprite
                role={stageConfig.role}
                paletteId={floor.paletteId}
                size={isBossBattle ? 114 : 94}
              />
            )}

            {slashVisible && (
              <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                <div className="w-24 h-1.5 bg-white rounded-full rotate-[-35deg] shadow-[0_0_16px_#fde047,0_0_8px_#ffffff]" />
                <div className="absolute w-20 h-1 bg-amber-300 rounded-full rotate-[-35deg] translate-y-2.5 shadow-[0_0_12px_#f59e0b]" />
              </div>
            )}

            {floatingTexts
              .filter((f) => f.target === 'enemy')
              .map((f) => (
                <span
                  key={f.id}
                  className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 z-40 font-rpg text-lg font-black text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] animate-bounce"
                >
                  {f.text}
                </span>
              ))}
          </div>

          {bossShockwave && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-40 flex flex-col items-center justify-center">
              <span className="px-3 py-0.5 rounded-full bg-gradient-to-r from-rose-600 via-amber-500 to-rose-600 border border-amber-200 text-white font-rpg text-[11px] font-black tracking-widest uppercase shadow-[0_0_18px_rgba(251,191,36,0.9)] animate-bounce">
                {isWorld2 ? 'COLOSSUS SLAM!' : 'ROYAL SMASH!'}
              </span>
            </div>
          )}

          {/* Nintendo DS Style 2.5D Oval Battle Base */}
          <div className="relative z-10 -mt-3 flex items-center justify-center pointer-events-none">
            {bossShockwave && (
              <div className="absolute w-56 h-14 rounded-[100%] border-2 border-amber-300 bg-amber-400/25 animate-ping" />
            )}
            <div
              className={`w-44 h-10 rounded-[100%] border-2 shadow-[0_8px_16px_rgba(0,0,0,0.75)] flex items-center justify-center ${
                isBossBattle
                  ? 'bg-gradient-to-b from-[#581c87] via-[#3b0764] to-[#1e0536] border-amber-300/80'
                  : 'bg-gradient-to-b from-[#4c428c] via-[#312963] to-[#1a153b] border-indigo-300/45'
              }`}
            >
              <div
                className={`w-36 h-6 rounded-[100%] border ${
                  isBossBattle
                    ? 'bg-gradient-to-b from-[#7e22ce]/50 to-[#3b0764]/80 border-amber-200/40'
                    : 'bg-gradient-to-b from-[#6356b5]/45 to-[#251f4d]/80 border-indigo-200/25'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ================= LOWER COMBAT DECK (REMAINING 48% HEIGHT) ================= */}
      <div className="relative z-20 flex-1 min-h-0 bg-white rounded-t-3xl border-t-4 border-indigo-200 px-3.5 pt-3 pb-3 flex flex-col justify-between shadow-[0_-10px_30px_rgba(10,8,38,0.45)]">
        {/* Player Status Strip */}
        <div
          className={`relative z-20 flex items-center justify-between gap-2 rounded-2xl px-3 py-2 border transition-colors duration-150 ${
            playerHit
              ? 'bg-rose-100 border-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.5)]'
              : 'bg-slate-100 border-slate-200'
          }`}
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-800 mb-1 tabular-nums">
              <span className="truncate">
                {player.registeredUsername || 'HERO'} · LV.{player.level}
              </span>
              <span className="text-emerald-700">
                {playerHp}/{player.maxHp} HP
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-300 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  playerHpPct <= 25
                    ? 'bg-rose-500'
                    : 'bg-gradient-to-r from-emerald-500 to-lime-400'
                }`}
                style={{ width: `${playerHpPct}%` }}
              />
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-indigo-100 border border-indigo-200 flex items-center gap-1 text-[11px] font-extrabold text-indigo-900 shrink-0 tabular-nums">
            <Sword className="w-3.5 h-3.5 text-indigo-600" />
            <span>{totalAtk}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              setBagOpen((prev) => !prev);
            }}
            className={`relative min-h-[36px] px-3 py-1 rounded-xl border flex items-center gap-1.5 text-xs font-extrabold cursor-pointer shrink-0 transition-colors ${
              bagOpen
                ? 'bg-amber-300 border-amber-500 text-amber-950'
                : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950'
            }`}
          >
            <Backpack className="w-4 h-4 text-amber-700" />
            <span>BAG</span>
          </button>

          {floatingTexts
            .filter((f) => f.target === 'player')
            .map((f) => (
              <span
                key={f.id}
                className={`pointer-events-none absolute -top-6 right-16 z-40 font-rpg text-base font-black drop-shadow-[0_2px_3px_rgba(255,255,255,0.95)] animate-bounce ${
                  f.tone === 'damage' ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {f.text}
              </span>
            ))}
        </div>

        {/* Interactive Area */}
        <div className="relative flex-1 min-h-0 flex flex-col justify-between mt-2">
          <div className="mb-2 flex-1 min-h-0 rounded-2xl bg-gradient-to-b from-indigo-50 to-white border-2 border-indigo-200 flex flex-col items-center justify-center px-3 py-2 relative">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-500 mb-0.5">
              {isTwoCharWord
                ? 'READ THE WORD'
                : question.target.script === 'katakana'
                ? 'READ THE KATAKANA'
                : 'READ THE HIRAGANA'}
            </span>

            <div
              className={`font-kana font-black text-indigo-950 leading-none select-none ${
                isTwoCharWord ? 'text-4xl' : 'text-5xl'
              }`}
            >
              {question.target.char}
            </div>

            {lessonFeedback ? (
              <div className="mt-1.5 px-3 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-rose-800 text-xs font-extrabold">
                {lessonFeedback}
              </div>
            ) : (
              <div className="mt-1 text-[11px] font-bold text-slate-400">
                Select the matching romaji to strike!
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {question.choices.map((choice) => {
              const isDisabled = disabledChoices.includes(choice);
              const isWrong = wrongFlashChoice === choice;
              const isCorrect = correctFlashChoice === choice;

              return (
                <button
                  key={choice}
                  type="button"
                  disabled={turnBusy || isDisabled || Boolean(outcome)}
                  onClick={() => handleAnswer(choice)}
                  className={`min-h-[48px] rounded-2xl border-2 border-b-4 font-rpg text-base font-bold tracking-wide transition-all flex items-center justify-center ${
                    isCorrect
                      ? 'bg-emerald-500 border-emerald-700 text-white scale-[1.02]'
                      : isWrong
                      ? 'bg-rose-500 border-rose-700 text-white'
                      : isDisabled
                      ? 'bg-slate-100 border-slate-200 text-slate-300 line-through cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-500 active:translate-y-0.5 active:border-b-2 border-indigo-800 text-white cursor-pointer shadow-xs'
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          {/* ================= FULL-AREA BATTLE BAG OVERLAY ================= */}
          {bagOpen && !outcome && (
            <div className="absolute inset-0 z-30 rounded-2xl bg-white border-2 border-amber-300 p-3.5 flex flex-col justify-between shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Backpack className="w-4 h-4 text-amber-600" />
                  <h3 className="font-rpg text-sm font-bold text-slate-900">BATTLE BAG</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 flex flex-col justify-center space-y-2.5 my-2">
                <button
                  type="button"
                  disabled={player.potions <= 0 || playerHp >= player.maxHp || turnBusy}
                  onClick={handleDrinkPotion}
                  className="w-full p-3 rounded-2xl border-2 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div>
                    <div className="text-xs font-extrabold text-emerald-950">
                      Healing Potion (+50 HP)
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-700">
                      Restores health immediately without spending a turn
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-xs font-black tabular-nums">
                    x{player.potions}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isBossBattle || player.hintScrolls <= 0 || turnBusy}
                  onClick={handleReadHintScroll}
                  className={`relative overflow-hidden w-full p-3 rounded-2xl border-2 flex items-center justify-between text-left transition-colors ${
                    isBossBattle
                      ? 'border-rose-300 bg-slate-100 opacity-75 cursor-not-allowed'
                      : 'border-sky-200 bg-sky-50 hover:bg-sky-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-950">
                      <ScrollText className="w-3.5 h-3.5 text-sky-600" />
                      <span>Hint Scroll (Eliminate 2 Wrong)</span>
                    </div>
                    <div className="text-[11px] font-semibold text-sky-700">
                      {isBossBattle
                        ? 'Sealed by Boss aura during Boss battles!'
                        : 'Removes two incorrect romaji choices'}
                    </div>
                  </div>

                  {isBossBattle ? (
                    <span className="px-2 py-0.5 rounded-sm bg-rose-600 text-white text-[10px] font-black tracking-wider uppercase flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      SEALED
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-xl bg-sky-600 text-white text-xs font-black tabular-nums">
                      x{player.hintScrolls}
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= BOSS STAGE AHEAD MODAL (AFTER STAGE 4) ================= */}
      {bossAheadModalOpen && (
        <div className="absolute inset-0 z-[60] bg-[#120e36]/90 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 text-center border-2 border-amber-400 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-b from-amber-100 to-rose-100 border-2 border-amber-300 flex items-center justify-center mb-2.5">
              {isWorld2 ? (
                <GolemSprite variant="colossus" size={44} />
              ) : (
                <GoblinSprite role="guardian" paletteId={floor.paletteId} size={44} />
              )}
            </div>
            <span className="inline-block px-3 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold uppercase tracking-wider mb-1">
              FLOOR {floor.floor} · STAGE 5 / 5
            </span>
            <h3 className="font-rpg text-lg font-bold text-indigo-950 tracking-wide mb-1.5">
              BOSS STAGE AHEAD!
            </h3>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed mb-4">
              <strong className="text-slate-900">{floor.bossName}</strong> awaits you in the Throne Room. Hint Scrolls are <strong className="text-rose-600">SEALED</strong>. Ready to advance with {playerHp}/{player.maxHp} HP?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playConfirm();
                  setBossAheadModalOpen(false);
                  onAdvanceStage(floor.floor, 5, playerHp);
                }}
                className="min-h-[44px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-xs font-bold cursor-pointer"
              >
                CHALLENGE BOSS
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setBossAheadModalOpen(false);
                  onReturnToTower();
                }}
                className="min-h-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-rpg text-xs font-bold cursor-pointer"
              >
                RETURN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= RUN CONFIRMATION MODAL ================= */}
      {runConfirmOpen && (
        <div className="absolute inset-0 z-50 bg-[#120e36]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[320px] rounded-3xl bg-white p-5 text-center border-2 border-slate-200 shadow-2xl">
            <h3 className="font-rpg text-base font-bold text-slate-900 mb-1.5">
              RETREAT FROM BATTLE?
            </h3>
            <p className="text-xs font-semibold text-slate-600 mb-4">
              Your current stage progress will be lost and you will return to the realm floor list.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setRunConfirmOpen(false);
                  onReturnToTower();
                }}
                className="min-h-[42px] rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-rpg text-xs font-bold cursor-pointer"
              >
                RETREAT
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setRunConfirmOpen(false);
                }}
                className="min-h-[42px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-rpg text-xs font-bold cursor-pointer"
              >
                STAY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= VICTORY / DEFEAT MODAL ================= */}
      {outcome && (
        <div className="absolute inset-0 z-50 bg-[#120e36]/85 backdrop-blur-xs flex items-center justify-center p-4">
          {outcome.type === 'victory' ? (
            <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 text-center border-2 border-amber-300 shadow-2xl">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 border border-amber-300 text-amber-600 flex items-center justify-center mb-2">
                <Crown className="w-6 h-6" />
              </div>
              <h3 className="font-rpg text-lg font-bold text-indigo-950">STAGE CLEARED!</h3>
              <p className="text-xs font-bold text-slate-600 mt-1">
                Defeated {stageConfig.enemyName}
              </p>

              <div className="my-3 rounded-2xl bg-amber-50 border border-amber-200 p-3 flex flex-col items-center justify-center gap-1.5 text-xs font-extrabold">
                <div className="w-full flex items-center justify-around">
                  <div className="flex items-center gap-1.5 text-amber-800">
                    <span className="w-4 h-4 rounded-full bg-amber-400 border border-amber-600 text-[9px] font-black text-amber-950 flex items-center justify-center">
                      G
                    </span>
                    <span>+{outcome.earnedGold}G</span>
                  </div>
                  <div className="text-indigo-800">+{outcome.earnedXp} XP</div>
                </div>

                {outcome.isRepeatClear && (
                  <span className="text-[10px] font-bold text-slate-500">
                    First-clear bonus claimed · Defeat Bosses for repeat rewards!
                  </span>
                )}
              </div>

              {outcome.leveledUp && (
                <div className="mb-3 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold">
                  LEVEL UP! Reached Level {outcome.newLevel}!
                </div>
              )}

              <div className="space-y-2">
                {stageNumber < 5 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (stageNumber === 4) {
                        audioEngine.playTick();
                        setBossAheadModalOpen(true);
                        return;
                      }
                      audioEngine.playConfirm();
                      onAdvanceStage(floor.floor, stageNumber + 1, playerHp);
                    }}
                    className="w-full min-h-[44px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {stageNumber === 4
                        ? 'PROCEED TO BOSS (5/5)'
                        : `NEXT STAGE (${stageNumber + 1}/5)`}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : floor.floor < activeChapters.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nextFl = floor.floor + 1;
                      const isNextExam = nextFl === 5 || nextFl === 10;
                      audioEngine.playConfirm();
                      onAdvanceStage(nextFl, isNextExam ? 5 : 1, playerHp);
                    }}
                    className="w-full min-h-[44px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {floor.floor + 1 === 5 || floor.floor + 1 === 10
                        ? `ENTER FLOOR ${floor.floor + 1} EXAM`
                        : `NEXT FLOOR (F${floor.floor + 1})`}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTick();
                    onReturnToTower();
                  }}
                  className="w-full min-h-[40px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-rpg text-xs font-bold cursor-pointer"
                >
                  RETURN TO FLOORS
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 text-center border-2 border-rose-300 shadow-2xl">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 border border-rose-300 text-rose-600 flex items-center justify-center mb-2">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-rpg text-lg font-bold text-rose-950">DEFEATED</h3>
              <p className="text-xs font-semibold text-slate-600 mt-1 mb-4">
                {stageConfig.enemyName} overwhelmed you. Rest at camp or review the Study Scroll!
              </p>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playConfirm();
                    onReturnToTower();
                  }}
                  className="w-full min-h-[44px] rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-rpg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>BACK TO FLOORS</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTick();
                    onReturnToCamp();
                  }}
                  className="w-full min-h-[40px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-rpg text-xs font-bold cursor-pointer"
                >
                  RETURN TO CAMP
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          audioSettings={audioSettings}
          onVolumeChange={onVolumeChange}
          onToggleMute={onToggleMute}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}