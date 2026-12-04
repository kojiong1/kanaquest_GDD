import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  ChevronRight,
  Crown,
  Flame,
  Footprints,
  RotateCcw,
  ScrollText,
  Settings,
  Shield,
  Sword,
  Volume2,
  X,
} from 'lucide-react';
import { SettingsModal } from './LobbyModals';
import { GoblinSprite, PixelCoin } from './PixelSprites';
import { CHAPTER_1_FLOORS, FIXED_BASE_ATK, HIRAGANA_ROWS } from '../data/kanaData';
import {
  AudioSettings,
  KanaEntry,
  PlayerState,
  TowerFloor,
  TowerStageConfig,
} from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface BattleScreenProps {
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
  gradient: string;
  glowColor: string;
  pedestalBg: string;
  particleColor: string;
  motif: 'rays' | 'crystals' | 'embers' | 'pillars' | 'sparks' | 'rings' | 'frost' | 'solar' | 'celestial';
}

const BOSS_ARENA_THEMES: Record<number, BossArenaTheme> = {
  1: {
    gradient: 'from-[#063e28] via-[#0c5e3a] to-[#042416]',
    glowColor: 'rgba(74, 222, 128, 0.38)',
    pedestalBg: 'from-[#14532d]/85 via-[#064e3b]/90 to-[#022c22]/95 border-emerald-300/60',
    particleColor: 'bg-emerald-200/70',
    motif: 'rays',
  },
  2: {
    gradient: 'from-[#091c4a] via-[#12388a] to-[#061230]',
    glowColor: 'rgba(96, 165, 250, 0.42)',
    pedestalBg: 'from-[#1e3a8a]/85 via-[#1e293b]/90 to-[#0f172a]/95 border-sky-300/60',
    particleColor: 'bg-sky-200/70',
    motif: 'crystals',
  },
  3: {
    gradient: 'from-[#18181b] via-[#32323a] to-[#0d0d11]',
    glowColor: 'rgba(212, 212, 216, 0.28)',
    pedestalBg: 'from-[#3f3f46]/85 via-[#27272a]/90 to-[#18181b]/95 border-zinc-300/55',
    particleColor: 'bg-orange-300/75',
    motif: 'embers',
  },
  4: {
    gradient: 'from-[#451d05] via-[#7c370b] to-[#260f03]',
    glowColor: 'rgba(251, 191, 36, 0.38)',
    pedestalBg: 'from-[#78350f]/85 via-[#451a03]/90 to-[#290f02]/95 border-amber-300/60',
    particleColor: 'bg-amber-200/70',
    motif: 'pillars',
  },
  5: {
    gradient: 'from-[#4a0c18] via-[#7c1727] to-[#301604]',
    glowColor: 'rgba(250, 204, 21, 0.45)',
    pedestalBg: 'from-[#7f1d1d]/85 via-[#450a0a]/90 to-[#2b0909]/95 border-amber-300/75',
    particleColor: 'bg-amber-300/85',
    motif: 'sparks',
  },
  6: {
    gradient: 'from-[#240a4a] via-[#4c1d95] to-[#14052b]',
    glowColor: 'rgba(192, 132, 252, 0.44)',
    pedestalBg: 'from-[#4c1d95]/85 via-[#2e1065]/90 to-[#1e0845]/95 border-purple-300/65',
    particleColor: 'bg-purple-200/75',
    motif: 'rings',
  },
  7: {
    gradient: 'from-[#450a0a] via-[#881313] to-[#220404]',
    glowColor: 'rgba(248, 113, 113, 0.45)',
    pedestalBg: 'from-[#7f1d1d]/85 via-[#450a0a]/90 to-[#260505]/95 border-rose-300/65',
    particleColor: 'bg-amber-300/85',
    motif: 'embers',
  },
  8: {
    gradient: 'from-[#083344] via-[#0e6b87] to-[#041d29]',
    glowColor: 'rgba(103, 232, 249, 0.44)',
    pedestalBg: 'from-[#155e75]/85 via-[#0e7490]/90 to-[#083344]/95 border-cyan-200/70',
    particleColor: 'bg-cyan-100/85',
    motif: 'frost',
  },
  9: {
    gradient: 'from-[#78350f] via-[#b45309] to-[#3b1502]',
    glowColor: 'rgba(253, 224, 71, 0.48)',
    pedestalBg: 'from-[#92400e]/85 via-[#78350f]/90 to-[#451a03]/95 border-yellow-300/75',
    particleColor: 'bg-yellow-100/85',
    motif: 'solar',
  },
  10: {
    gradient: 'from-[#1a1454] via-[#372985] to-[#382205]',
    glowColor: 'rgba(250, 204, 21, 0.5)',
    pedestalBg: 'from-[#312e81]/85 via-[#1e1b4b]/90 to-[#291804]/95 border-amber-300/80',
    particleColor: 'bg-amber-200/90',
    motif: 'celestial',
  },
};

const ARENA_SQUARES = [
  { left: '9%', top: '16%', size: 32, rotate: '14deg', duration: '9s', delay: '0s' },
  { left: '80%', top: '14%', size: 40, rotate: '-16deg', duration: '11s', delay: '1.1s' },
  { left: '16%', top: '62%', size: 28, rotate: '22deg', duration: '10s', delay: '0.5s' },
  { left: '78%', top: '58%', size: 34, rotate: '-10deg', duration: '9.5s', delay: '1.8s' },
];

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
}: {
  floorNumber: number;
  isBoss: boolean;
}) {
  if (!isBoss) {
    return (
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#1e1b4b] via-[#2e2773] to-[#17143b] z-0"
        aria-hidden="true"
      >
        <div
          className="absolute -top-16 left-1/2 -translate-x-1/2 w-[115%] h-56 rounded-full opacity-35"
          style={{
            background: 'radial-gradient(circle, rgba(167,139,250,0.4) 0%, transparent 70%)',
          }}
        />
        {ARENA_SQUARES.map((sq, idx) => (
          <span
            key={idx}
            className="absolute rounded-2xl border-2 border-white/15 bg-white/[0.05] animate-float-mote"
            style={
              {
                left: sq.left,
                top: sq.top,
                width: sq.size,
                height: sq.size,
                transform: `rotate(${sq.rotate})`,
                '--duration': sq.duration,
                '--delay': sq.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    );
  }

  const theme = BOSS_ARENA_THEMES[floorNumber] ?? BOSS_ARENA_THEMES[1];

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b ${theme.gradient} z-0`}
      aria-hidden="true"
    >
      {/* Radial Elemental Aura */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-64 rounded-full blur-2xl"
        style={{ background: theme.glowColor }}
      />

      {/* Floor-Specific Architectural / Elemental Motifs */}
      {(theme.motif === 'rays' || theme.motif === 'solar') && (
        <>
          <div
            className="absolute -top-12 left-[14%] w-16 h-[130%] rotate-[18deg] opacity-20"
            style={{ background: 'linear-gradient(to bottom, #fef08a, transparent)' }}
          />
          <div
            className="absolute -top-12 right-[16%] w-20 h-[130%] -rotate-[14deg] opacity-15"
            style={{ background: 'linear-gradient(to bottom, #fde68a, transparent)' }}
          />
        </>
      )}

      {theme.motif === 'pillars' && (
        <>
          <div className="absolute inset-y-0 left-3 w-7 bg-gradient-to-r from-amber-200/15 to-transparent border-r border-amber-300/20" />
          <div className="absolute inset-y-0 right-3 w-7 bg-gradient-to-l from-amber-200/15 to-transparent border-l border-amber-300/20" />
        </>
      )}

      {(theme.motif === 'crystals' || theme.motif === 'frost') && (
        <>
          <div className="absolute top-10 left-4 w-10 h-16 rotate-12 bg-white/10 border border-white/25 rounded-sm" />
          <div className="absolute top-14 right-5 w-8 h-14 -rotate-12 bg-white/10 border border-white/25 rounded-sm" />
          <div className="absolute bottom-14 left-8 w-6 h-10 rotate-45 bg-white/10 border border-white/20 rounded-sm" />
        </>
      )}

      {(theme.motif === 'rings' || theme.motif === 'celestial') && (
        <>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border border-white/20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-amber-300/20" />
        </>
      )}

      {/* Floating Sparks / Embers / Frost Dust */}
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

  const sameTypePool = pool.filter((k) => (k.char.length > 1) === isWord);
  const wrongPool = Array.from(
    new Set(sameTypePool.map((k) => k.romaji).filter((r) => r !== target.romaji))
  );

  if (wrongPool.length < 3) {
    const globalFallback = isWord
      ? CHAPTER_1_FLOORS.flatMap((f) => f.wordPool)
      : HIRAGANA_ROWS.flatMap((r) => r.items);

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
  const floor = useMemo(
    () => CHAPTER_1_FLOORS.find((f) => f.floor === floorNumber) ?? CHAPTER_1_FLOORS[0],
    [floorNumber]
  );

  const stageConfig = useMemo(
    () => floor.stages.find((s) => s.stage === stageNumber) ?? floor.stages[0],
    [floor, stageNumber]
  );

  const [enemyHp, setEnemyHp] = useState(stageConfig.maxHp);
  const [playerHp, setPlayerHp] = useState(Math.max(1, player.hp));
  const [monsterTurnCountdown, setMonsterTurnCountdown] = useState(stageConfig.turnInterval);

  const [question, setQuestion] = useState(() => buildQuestion(stageConfig, floor));
  const [disabledChoices, setDisabledChoices] = useState<string[]>([]);
  const [wrongFlashChoice, setWrongFlashChoice] = useState<string | null>(null);
  const [correctFlashChoice, setCorrectFlashChoice] = useState<string | null>(null);
  const [lessonFeedback, setLessonFeedback] = useState<string | null>(null);

  const [enemyHit, setEnemyHit] = useState(false);
  const [monsterLunge, setMonsterLunge] = useState(false);
  const [slashVisible, setSlashVisible] = useState(false);
  const [shake, setShake] = useState(false);
  const [turnBusy, setTurnBusy] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [runConfirmOpen, setRunConfirmOpen] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  const [outcome, setOutcome] = useState<
    | null
    | {
        type: 'victory';
        leveledUp: boolean;
        newLevel: number;
        unlockedKingSlime: boolean;
        unlockedAzureSlime: boolean;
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
    setMonsterLunge(false);
    setSlashVisible(false);
    setShake(false);
    setTurnBusy(false);
    setBagOpen(false);
    setRunConfirmOpen(false);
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
      setMonsterLunge(true);
      audioEngine.playMonsterHit();
      setShake(true);

      const nextPlayerHp = Math.max(0, currentPlayerHp - stageConfig.atk);
      setPlayerHp(nextPlayerHp);

      schedule(() => {
        setMonsterLunge(false);
        setShake(false);
      }, 360);

      if (nextPlayerHp <= 0) {
        schedule(() => {
          onBattleDefeat();
          setOutcome({ type: 'defeat' });
          setTurnBusy(false);
        }, 560);
      } else {
        schedule(() => {
          setMonsterTurnCountdown(stageConfig.turnInterval);
          setWrongFlashChoice(null);
          setCorrectFlashChoice(null);
          setLessonFeedback(null);
          setQuestion((prev) => buildQuestion(stageConfig, floor, prev.target.char));
          setDisabledChoices([]);
          setTurnBusy(false);
        }, 520);
      }
    },
    [floor, onBattleDefeat, schedule, stageConfig]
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
    if (player.hintScrolls <= 0 || turnBusy || outcome) {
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
  const totalBagItems = player.potions + player.hintScrolls;
  const isMonsterImminent = monsterTurnCountdown <= 1;
  const isTwoCharWord = question.target.char.length > 1;
  const totalAtk = FIXED_BASE_ATK + player.attackBonus;

  const bossTheme = BOSS_ARENA_THEMES[floor.floor] ?? BOSS_ARENA_THEMES[1];

  return (
    <div className="relative w-full h-full flex flex-col bg-[#17143b] overflow-hidden">
      {/* ================= FIRST-PERSON BATTLE ARENA (~52% height) ================= */}
      <div
        className={`relative h-[52%] w-full overflow-hidden flex flex-col justify-between z-10 ${
          shake ? 'animate-screen-shake' : ''
        }`}
      >
        <BattleArenaBackdrop floorNumber={floor.floor} isBoss={Boolean(stageConfig.isBoss)} />
        {/* Clean Top Header: Explicit Floor & Stage Location Badge Only */}
        <div className="relative z-20 px-3 pt-3 flex items-center justify-center">
          <div className="px-4 py-1.5 rounded-full bg-[#251f5e]/95 border-2 border-white/25 shadow-md flex items-center gap-1.5">
            {stageConfig.isBoss && <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
            <span className="font-rpg text-xs font-bold tracking-wider text-amber-200 uppercase">
              FLOOR {floor.floor} —{' '}
              {stageConfig.isBoss ? 'BOSS STAGE' : `STAGE ${stageConfig.stage} / 5`}
            </span>
          </div>
        </div>

        {/* Center Stage: Crisp White Enemy Card + Centered Goblin/Guardian Sprite */}
        <div className="relative flex-1 flex flex-col items-center justify-center z-20 pb-8 px-3">
          {/* Enemy Status Box */}
          <div className="bg-white text-slate-900 rounded-2xl px-3.5 py-2 mb-3 w-64 shadow-xl border-2 border-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                {stageConfig.isBoss && (
                  <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span className="text-xs font-extrabold text-slate-900 truncate">
                  {stageConfig.enemyName}
                </span>
                <span className="text-[10px] font-extrabold text-indigo-600 shrink-0 tabular-nums">
                  Lv.{floor.floor}
                </span>
              </div>

              {/* Minimalist Sword Icon + Remaining Turn Count */}
              <div
                aria-label={`Monster acts in ${monsterTurnCountdown} turns`}
                className={`px-2 py-0.5 rounded-full border flex items-center gap-1 text-xs font-extrabold tabular-nums shrink-0 ${
                  isMonsterImminent
                    ? 'bg-rose-500 border-rose-600 text-white animate-pulse shadow-sm'
                    : 'bg-amber-100 border-amber-300 text-amber-900'
                }`}
              >
                <Sword className="w-3.5 h-3.5 shrink-0" />
                <span>{monsterTurnCountdown}</span>
              </div>
            </div>

            {/* Vivid Red Monster HP Bar */}
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-red-500 rounded-full transition-all duration-300"
                  style={{ width: `${enemyHpPct}%` }}
                />
              </div>
              <span className="text-[10px] font-extrabold text-slate-600 tabular-nums shrink-0">
                {enemyHp}/{stageConfig.maxHp}
              </span>
            </div>
          </div>

          {/* Centered Palette-Shifted Goblin / Guardian Sprite + Glowing Pedestal */}
          <div className="relative mx-auto flex flex-col items-center justify-center z-20">
            {/* Glowing Circular Stone/Light Pedestal (with Golden Boss Aura Ring on Stage 5) */}
            {stageConfig.isBoss ? (
              <>
                <div
                  className="pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-40 h-11 rounded-full border-2 border-amber-300/80 shadow-[0_0_24px_rgba(251,191,36,0.55)] animate-pulse"
                  aria-hidden="true"
                />
                <div
                  className={`pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-8 rounded-full bg-gradient-to-b border shadow-inner ${bossTheme.pedestalBg}`}
                  aria-hidden="true"
                />
              </>
            ) : (
              <div
                className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-8 rounded-full bg-gradient-to-b from-indigo-300/30 via-indigo-900/70 to-slate-950/90 border border-indigo-200/45 shadow-[0_0_18px_rgba(165,180,252,0.35)]"
                aria-hidden="true"
              />
            )}

            <div
              className={`relative z-10 transition-transform duration-150 ${
                monsterLunge ? 'scale-125 translate-y-4' : ''
              }`}
            >
              <GoblinSprite
                role={stageConfig.role}
                paletteId={floor.paletteId}
                fillContainer
                hit={enemyHit}
                className={`${stageConfig.isBoss ? 'w-32 h-32' : 'w-28 h-28'} mx-auto z-20`}
              />
            </div>

            {/* Pixel Sword Slash Arc Effect */}
            {slashVisible && (
              <svg
                viewBox="0 0 64 64"
                className="absolute inset-0 w-full h-full z-30 animate-slash pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M10 50 Q 34 26 56 10 L 50 22 Q 30 34 16 54 Z"
                  fill="#fef08a"
                  stroke="#f59e0b"
                  strokeWidth="2"
                />
              </svg>
            )}

            {/* Floating Player Attack Damage */}
            {floatingTexts
              .filter((f) => f.target === 'enemy')
              .map((f) => (
                <span
                  key={f.id}
                  className="absolute -top-4 left-1/2 -translate-x-1/2 z-40 font-rpg text-xl font-extrabold text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap animate-damage-float pointer-events-none"
                >
                  {f.text}
                </span>
              ))}
          </div>
        </div>

        {/* Bottom-Left Brief Kana Lesson Callout on Wrong Answer */}
        {lessonFeedback && (
          <div className="absolute bottom-2.5 left-3 z-30 pointer-events-none">
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-extrabold shadow-lg border-2 border-white">
              {lessonFeedback}
            </div>
          </div>
        )}

        {/* Bottom-Right Player Status Box */}
        <div className="absolute bottom-2.5 right-3 z-30 w-[178px]">
          <div className="relative bg-white text-slate-900 rounded-2xl px-3 py-2 shadow-lg border-2 border-white">
            {floatingTexts
              .filter((f) => f.target === 'player')
              .map((f) => (
                <span
                  key={f.id}
                  className="absolute -top-6 right-2 z-40 font-rpg text-base font-extrabold text-emerald-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] whitespace-nowrap animate-damage-float pointer-events-none"
                >
                  {f.text}
                </span>
              ))}
            <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-900">
              <span className="truncate">{player.registeredUsername ?? 'Traveler'}</span>
              <span className="text-indigo-600 shrink-0 tabular-nums">Lv.{player.level}</span>
            </div>
            <div className="mt-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  playerHpPct > 35
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                    : 'bg-gradient-to-r from-rose-500 to-red-500'
                }`}
                style={{ width: `${playerHpPct}%` }}
              />
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-slate-500 text-right tabular-nums">
              HP {playerHp}/{player.maxHp}
            </div>
          </div>
        </div>
      </div>

      {/* ================= LOWER COMMAND DECK (~48% height) ================= */}
      <div className="relative z-20 h-[48%] w-full bg-[#251f5e]/95 border-t-2 border-white/20 rounded-t-3xl p-3 flex flex-col justify-between shadow-[0_-8px_24px_rgba(12,8,44,0.35)]">
        {/* Prompt Instruction Strip with Player ATK */}
        <div className="flex items-center justify-between text-[11px] font-bold px-1 mb-2 shrink-0">
          <span className="uppercase tracking-wider text-amber-300">
            {isTwoCharWord ? 'Read the 2-Kana Word' : 'Tap the Matching Romaji'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-amber-300/45 font-rpg text-xs font-bold text-amber-200 tabular-nums shrink-0">
            ATK <span className="text-white">{totalAtk}</span>
          </span>
        </div>

        {/* Main Split Deck: Left Crisp White Target Kana Card (~38%) + Right 2x2 Glossy Buttons (~62%) */}
        <div className="flex-1 min-h-0 flex items-stretch gap-2.5">
          {/* LEFT SIDE: White Target Kana Card with Audio Speaker Button */}
          <div className="w-[38%] shrink-0 bg-white text-slate-900 border-2 border-white rounded-2xl flex flex-col items-center justify-between py-2.5 px-2 shadow-xl">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
              READ
            </span>

            <span
              className={`font-kana font-bold leading-none text-slate-950 text-center my-auto ${
                isTwoCharWord ? 'text-4xl tracking-tight' : 'text-5xl'
              }`}
            >
              {question.target.char}
            </span>

            <button
              type="button"
              onClick={() => audioEngine.speakKana(question.target.char)}
              aria-label="Hear Kana pronunciation"
              className="px-3 py-1 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-[10px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer active:scale-95 transition-transform"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Audio</span>
            </button>
          </div>

          {/* RIGHT SIDE: 2x2 Glossy 3D Tactile Answer Buttons */}
          <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-2">
            {question.choices.map((romaji, idx) => {
              const isDisabled = disabledChoices.includes(romaji);
              const isWrong = wrongFlashChoice === romaji;
              const isCorrectReveal = correctFlashChoice === romaji;

              return (
                <button
                  key={`${romaji}-${idx}`}
                  type="button"
                  disabled={isDisabled || turnBusy || Boolean(outcome)}
                  onClick={() => handleAnswer(romaji)}
                  className={`rounded-2xl border-2 border-b-[5px] flex items-center justify-center transition-all shadow-md ${
                    isWrong
                      ? 'bg-rose-500 border-rose-700 text-white scale-[0.98]'
                      : isCorrectReveal
                      ? 'bg-emerald-500 border-emerald-700 text-white'
                      : isDisabled
                      ? 'bg-white/20 border-white/10 text-white/35 opacity-45 cursor-not-allowed'
                      : 'bg-white border-indigo-200 border-b-indigo-300 text-indigo-950 hover:bg-indigo-50 active:translate-y-0.5 active:border-b-2 cursor-pointer'
                  }`}
                >
                  <span className="font-rpg font-bold text-lg px-2 text-center break-words leading-tight">
                    {romaji}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* BOTTOM UTILITY BAR (BAG + RUN + Settings Gear) */}
        <div className="mt-2.5 flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={turnBusy || Boolean(outcome)}
            onClick={() => {
              audioEngine.playTick();
              setBagOpen(true);
            }}
            className="flex-1 min-h-[44px] h-11 rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] hover:brightness-105 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 transition-all border-2 border-[#ea580c] border-b-4 shadow-md flex items-center justify-center gap-2 text-white font-rpg text-sm font-bold tracking-wide cursor-pointer"
          >
            <Backpack className="w-4 h-4 shrink-0" />
            <span>BAG</span>
            <span className="px-2 py-0.5 rounded-full bg-white text-orange-700 text-xs font-extrabold tabular-nums">
              {totalBagItems}
            </span>
          </button>

          <button
            type="button"
            disabled={turnBusy || Boolean(outcome)}
            onClick={() => {
              audioEngine.playTick();
              setRunConfirmOpen(true);
            }}
            className="flex-1 min-h-[44px] h-11 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-600 hover:brightness-105 active:translate-y-0.5 active:border-b-2 disabled:opacity-50 transition-all border-2 border-rose-800 border-b-4 shadow-md flex items-center justify-center gap-2 text-white font-rpg text-sm font-bold tracking-wide cursor-pointer"
          >
            <Footprints className="w-4 h-4 shrink-0" />
            <span>RUN</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              setSettingsOpen(true);
            }}
            aria-label="Battle Settings"
            className="w-11 h-11 shrink-0 rounded-2xl bg-white/15 hover:bg-white/25 border-2 border-white/25 flex items-center justify-center text-white active:scale-95 shadow-md transition-all cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* IN-BATTLE BAG DRAWER */}
        {bagOpen && (
          <div className="absolute inset-0 z-40 bg-white text-slate-900 rounded-t-3xl p-4 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-rpg text-base font-bold text-indigo-950 tracking-wide">
                  BATTLE BAG
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTick();
                    setBagOpen(false);
                  }}
                  aria-label="Close bag"
                  className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={player.potions <= 0 || playerHp >= player.maxHp}
                  onClick={handleDrinkPotion}
                  className={`w-full p-3 rounded-2xl border-2 flex items-center justify-between gap-2 text-left transition-all ${
                    player.potions > 0 && playerHp < player.maxHp
                      ? 'bg-emerald-50 border-emerald-300 hover:bg-emerald-100 cursor-pointer'
                      : 'bg-slate-100 border-slate-200 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <Flame className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        Health Potion ({player.potions})
                      </div>
                      <div className="text-[11px] font-medium text-slate-500">
                        Restore +50 HP without spending your turn
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-xs font-extrabold">
                    USE
                  </span>
                </button>

                <button
                  type="button"
                  disabled={player.hintScrolls <= 0}
                  onClick={handleReadHintScroll}
                  className={`w-full p-3 rounded-2xl border-2 flex items-center justify-between gap-2 text-left transition-all ${
                    player.hintScrolls > 0
                      ? 'bg-sky-50 border-sky-300 hover:bg-sky-100 cursor-pointer'
                      : 'bg-slate-100 border-slate-200 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                      <ScrollText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        Hint Scroll ({player.hintScrolls})
                      </div>
                      <div className="text-[11px] font-medium text-slate-500">
                        Eliminate 2 wrong choices without spending your turn
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-blue-500 text-white text-xs font-extrabold">
                    USE
                  </span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playTick();
                setBagOpen(false);
              }}
              className="w-full min-h-[42px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-slate-700 cursor-pointer"
            >
              Back to Battle
            </button>
          </div>
        )}
      </div>

      {/* ================= MID-BATTLE SETTINGS MODAL ================= */}
      {settingsOpen && (
        <SettingsModal
          audioSettings={audioSettings}
          onVolumeChange={onVolumeChange}
          onToggleMute={onToggleMute}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* ================= RUN CONFIRMATION MODAL ================= */}
      {runConfirmOpen && (
        <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[350px] bg-white text-slate-900 rounded-3xl p-5 text-center shadow-[0_18px_42px_rgba(12,8,44,0.55)] border-2 border-white">
            <h3 className="font-rpg text-base font-bold text-indigo-950 tracking-wide mb-2">
              RETREAT FROM BATTLE
            </h3>
            <p className="text-sm font-medium text-slate-600 leading-relaxed mb-5">
              Are you sure you would like to return to the camp?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playConfirm();
                  setRunConfirmOpen(false);
                  onReturnToCamp();
                }}
                className="min-h-[44px] py-2.5 rounded-2xl bg-rose-500 hover:brightness-105 active:translate-y-0.5 border-2 border-rose-700 border-b-4 text-white font-rpg text-sm font-bold tracking-wide transition-all cursor-pointer"
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setRunConfirmOpen(false);
                }}
                className="min-h-[44px] py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 active:translate-y-0.5 border-2 border-slate-300 border-b-4 text-slate-800 font-rpg text-sm font-bold tracking-wide transition-all cursor-pointer"
              >
                NO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= VICTORY / DEFEAT OVERLAY ================= */}
      {outcome && (
        <div className="absolute inset-0 z-50 bg-[#1a1545]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] bg-white text-slate-900 rounded-3xl p-5 text-center shadow-[0_18px_42px_rgba(12,8,44,0.55)] border-2 border-white">
            {outcome.type === 'victory' ? (
              <>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                  {stageConfig.isBoss
                    ? floor.floor === 10
                      ? 'Hiragana Tower Mastered!'
                      : `Floor ${floor.floor} Cleared!`
                    : `Stage ${stageConfig.stage} / 5 Cleared`}
                </span>
                <h2 className="font-rpg text-2xl font-bold text-indigo-950 tracking-wide mb-3">
                  VICTORY!
                </h2>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 mb-3 space-y-2 text-xs font-bold">
                  <div className="flex items-center justify-between text-slate-700">
                    <span>Gold Earned</span>
                    <span className="flex items-center gap-1 font-extrabold text-amber-600 tabular-nums">
                      <PixelCoin size={14} />+{stageConfig.rewardGold} G
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span>Experience</span>
                    <span className="font-extrabold text-blue-600 tabular-nums">
                      +{stageConfig.rewardXp} XP
                    </span>
                  </div>
                </div>

                {outcome.leveledUp && (
                  <div className="mb-2.5 p-2.5 rounded-xl bg-amber-100 border border-amber-300 text-xs font-extrabold text-amber-900">
                    LEVEL UP! Reached Lv.{outcome.newLevel} (HP Restored to 100)
                  </div>
                )}

                {outcome.unlockedAzureSlime && (
                  <div className="mb-2.5 p-2.5 rounded-xl bg-sky-100 border border-sky-300 text-xs font-extrabold text-sky-900">
                    Avatar Unlocked: Azure Slime!
                  </div>
                )}

                {outcome.unlockedKingSlime && (
                  <div className="mb-2.5 p-2.5 rounded-xl bg-purple-100 border border-purple-300 text-xs font-extrabold text-purple-900">
                    Katakana Unlocked &amp; Boss Avatar Earned!
                  </div>
                )}

                <div className="flex flex-col gap-2 mt-3">
                  {stageConfig.stage < 5 ? (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playConfirm();
                        onAdvanceStage(floor.floor, stageConfig.stage + 1, playerHp);
                      }}
                      className="w-full min-h-[46px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <span>NEXT STAGE ({stageConfig.stage + 1} / 5)</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTick();
                      onReturnToTower();
                    }}
                    className={`w-full min-h-[44px] rounded-2xl border-2 border-b-4 text-xs font-rpg font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      stageConfig.stage === 5
                        ? 'bg-gradient-to-b from-[#ffb703] to-[#f97316] border-[#ea580c] text-white shadow-md'
                        : 'bg-indigo-50 border-indigo-200 text-indigo-900 hover:bg-indigo-100'
                    }`}
                  >
                    <span>
                      {stageConfig.stage === 5 && floor.floor < 10
                        ? `FLOOR ${floor.floor + 1} UNLOCKED · TOWER`
                        : 'HIRAGANA TOWER'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTick();
                      onReturnToCamp();
                    }}
                    className="w-full min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-slate-600 cursor-pointer"
                  >
                    RETURN TO LOBBY
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 text-rose-500 flex items-center justify-center mb-2">
                  <Shield className="w-8 h-8" />
                </div>
                <h2 className="font-rpg text-xl font-bold text-rose-600 tracking-wide mb-1">
                  NICE TRY!
                </h2>
                <p className="text-xs font-medium text-slate-600 mb-4 leading-relaxed">
                  Take a quick breather back in the Lobby and review your Study Scroll!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playConfirm();
                    onReturnToCamp();
                  }}
                  className="w-full min-h-[46px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>RETURN TO LOBBY</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
