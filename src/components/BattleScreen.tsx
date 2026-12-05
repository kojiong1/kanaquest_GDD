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
    pedestalBg: 'from-[#1e3a8a]/85 via-[#1e292b]/90 to-[#0f172a]/95 border-sky-300/60',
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
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-64 rounded-full blur-2xl"
        style={{ background: theme.glowColor }}
      />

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
  const [monsterLunge, setMonsterLunge] = useState(false);
  const [slashVisible, setSlashVisible] = useState(false);
  const [shake, setShake] = useState(false);
  const [turnBusy, setTurnBusy] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [runConfirmOpen, setRunConfirmOpen] = useState(false);
  const [bossWarningOpen, setBossWarningOpen] = useState(false);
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
    setBossWarningOpen(false);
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
  const totalBagItems = player.potions + (isBossBattle ? 0 : player.hintScrolls);
  const isMonsterImminent = monsterTurnCountdown <= 1;
  const isTwoCharWord = question.target.char.length > 1;
  const totalAtk = FIXED_BASE_ATK + player.attackBonus;

  const bossTheme = BOSS_ARENA_THEMES[floor.floor] ?? BOSS_ARENA_THEMES[1];

  return (
    <div className="relative w-full h-full flex flex-col bg-[#17143b] overflow-hidden">
      {/* ================= UPPER BATTLE STAGE (~52% height) ================= */}
      <div
        className={`relative h-[52%] w-full overflow-hidden flex flex-col justify-between z-10 ${
          shake ? 'animate-screen-shake' : ''
        }`}
      >
        <BattleArenaBackdrop floorNumber={floor.floor} isBoss={isBossBattle} />

        {/* Top Battle Pill Bar */}
        <div className="relative z-20 flex items-center justify-between px-3 pt-2.5">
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
        <div className="relative z-20 px-3 mt-1.5">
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
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center pb-2">
          <div
            className={`relative transition-transform duration-200 ${
              enemyHit ? 'scale-90 brightness-150' : ''
            } ${monsterLunge ? 'translate-y-4 scale-110' : ''}`}
          >
            <div className="relative z-10">
              <GoblinSprite
                role={stageConfig.role}
                paletteId={floor.paletteId}
                size={isBossBattle ? 118 : 96}
              />
            </div>

            {/* Slash / Scratch Effect explicitly rendered ABOVE monster sprite */}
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

          {/* Arena Pedestal */}
          <div
            className={`w-36 h-4 -mt-2 rounded-full bg-gradient-to-b border shadow-md ${
              isBossBattle
                ? bossTheme.pedestalBg
                : 'from-indigo-900/80 to-slate-950/90 border-indigo-400/40'
            }`}
          />
        </div>
      </div>

      {/* ================= LOWER COMBAT DECK (~48% height) ================= */}
      <div className="relative z-20 flex-1 min-h-0 bg-white rounded-t-3xl border-t-4 border-indigo-200 px-3.5 pt-3 pb-3 flex flex-col justify-between shadow-[0_-10px_30px_rgba(10,8,38,0.45)]">
        {/* Player Status Strip */}
        <div className="relative z-20 flex items-center justify-between gap-2 bg-slate-100 rounded-2xl px-3 py-2 border border-slate-200">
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
                className="pointer-events-none absolute -top-5 right-6 font-rpg text-base font-black text-emerald-500 drop-shadow-xs animate-bounce"
              >
                {f.text}
              </span>
            ))}
        </div>

        {/* Interactive Area (Kana Prompt + Choices OR Full-Cover Battle Bag) */}
        <div className="relative flex-1 min-h-0 flex flex-col justify-between mt-2">
          {/* Kana Prompt Card */}
          <div className="mb-2 flex-1 min-h-0 rounded-2xl bg-gradient-to-b from-indigo-50 to-white border-2 border-indigo-200 flex flex-col items-center justify-center px-3 py-2 relative">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-500 mb-0.5">
              {isTwoCharWord ? 'READ THE WORD' : 'READ THE HIRAGANA'}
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

          {/* 4 Romaji Choice Buttons */}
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
                {/* Healing Potion */}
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

                {/* Hint Scroll (Sealed in Boss Battle) */}
                <button
                  type="button"
                  disabled={isBossBattle || player.hintScrolls <= 0 || turnBusy}
                  onClick={() => {
                    if (isBossBattle) {
                      setBossWarningOpen(true);
                      return;
                    }
                    handleReadHintScroll();
                  }}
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
                        ? 'Sealed by Boss aura during Stage 5!'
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

      {/* ================= RUN CONFIRMATION MODAL ================= */}
      {runConfirmOpen && (
        <div className="absolute inset-0 z-50 bg-[#120e36]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[320px] rounded-3xl bg-white p-5 text-center border-2 border-slate-200 shadow-2xl">
            <h3 className="font-rpg text-base font-bold text-slate-900 mb-1.5">
              RETREAT FROM BATTLE?
            </h3>
            <p className="text-xs font-semibold text-slate-600 mb-4">
              Your current stage progress will be lost and you will return to the Hiragana Tower.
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

              <div className="my-3 rounded-2xl bg-amber-50 border border-amber-200 p-3 flex items-center justify-around text-xs font-extrabold">
                <div className="flex items-center gap-1.5 text-amber-800">
                  <span className="w-4 h-4 rounded-full bg-amber-400 border border-amber-600 text-[9px] font-black text-amber-950 flex items-center justify-center">
                    G
                  </span>
                  <span>+{stageConfig.rewardGold}G</span>
                </div>
                <div className="text-indigo-800">+{stageConfig.rewardXp} XP</div>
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
                      audioEngine.playConfirm();
                      onAdvanceStage(floor.floor, stageNumber + 1, playerHp);
                    }}
                    className="w-full min-h-[44px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>NEXT STAGE ({stageNumber + 1}/5)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : floor.floor < CHAPTER_1_FLOORS.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playConfirm();
                      onAdvanceStage(floor.floor + 1, 1, playerHp);
                    }}
                    className="w-full min-h-[44px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>NEXT FLOOR (F{floor.floor + 1})</span>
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
                  RETURN TO TOWER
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
                  <span>BACK TO TOWER</span>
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