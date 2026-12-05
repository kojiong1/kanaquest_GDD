import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Clock, Minus, RefreshCw, Trophy } from 'lucide-react';
import { HeroPortrait } from './PixelSprites';
import { PlayerState, SpriteId } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface LeaderboardViewProps {
  player: PlayerState;
}

interface LeaderboardEntry {
  id: string;
  username: string;
  avatar: SpriteId;
  level: number;
  trophies: number;
  rankDelta: number; // > 0 moved up, < 0 moved down, 0 unchanged
  isCurrentUser?: boolean;
}

// Seeded online rival pool (sorted dynamically by trophies every 30-min cycle)
const RIVAL_STUDENTS: Omit<LeaderboardEntry, 'isCurrentUser'>[] = [
  { id: 'r1', username: 'SakuraKana', avatar: 'sage_of_kana', level: 18, trophies: 1600, rankDelta: 1 },
  { id: 'r2', username: 'KenjiSensei', avatar: 'tower_vanguard', level: 16, trophies: 1560, rankDelta: -1 },
  { id: 'r3', username: 'AoiChan', avatar: 'academy_girl', level: 14, trophies: 999, rankDelta: 1 },
  { id: 'r4', username: 'RyuBlade', avatar: 'astral_blade', level: 13, trophies: 944, rankDelta: -1 },
  { id: 'r5', username: 'MinaScroll', avatar: 'arcane_scholar', level: 12, trophies: 850, rankDelta: 0 },
  { id: 'r6', username: 'HiroTokyo', avatar: 'tokyo_student', level: 11, trophies: 782, rankDelta: 3 },
  { id: 'r7', username: 'YukiFrost', avatar: 'academy_girl', level: 10, trophies: 640, rankDelta: 2 },
  { id: 'r8', username: 'TaroQuest', avatar: 'tower_vanguard', level: 9, trophies: 510, rankDelta: -2 },
  { id: 'r9', username: 'NoriKatakana', avatar: 'arcane_scholar', level: 8, trophies: 390, rankDelta: 1 },
  { id: 'r10', username: 'SoraKana', avatar: 'tokyo_student', level: 7, trophies: 275, rankDelta: 0 },
  { id: 'r11', username: 'RenNovice', avatar: 'tokyo_student', level: 5, trophies: 140, rankDelta: 4 },
  { id: 'r12', username: 'KiraStarter', avatar: 'academy_girl', level: 3, trophies: 45, rankDelta: -1 },
];

const THIRTY_MIN_MS = 30 * 60 * 1000;

function getSecondsUntilNextHalfHour(): number {
  const now = Date.now();
  const nextBoundary = Math.ceil(now / THIRTY_MIN_MS) * THIRTY_MIN_MS;
  return Math.max(1, Math.floor((nextBoundary - now) / 1000));
}

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}M ${String(secs).padStart(2, '0')}S`;
}

export function LeaderboardView({ player }: LeaderboardViewProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => getSecondsUntilNextHalfHour());
  const [syncCycle, setSyncCycle] = useState<number>(() => Math.floor(Date.now() / THIRTY_MIN_MS));
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const remaining = getSecondsUntilNextHalfHour();
      setSecondsLeft(remaining);
      const currentCycle = Math.floor(Date.now() / THIRTY_MIN_MS);
      if (currentCycle !== syncCycle) {
        setSyncCycle(currentCycle);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [syncCycle]);

  const playerTrophies = player.trophies ?? 0;

  const { topFive, currentUserEntry, currentUserRank } = useMemo(() => {
    // Subtle 30-min cycle activity fluctuation for online rivals
    const cycleShift = (syncCycle % 3) - 1;
    const adjustedRivals: LeaderboardEntry[] = RIVAL_STUDENTS.map((rival, idx) => {
      const trophyJitter = idx === 0 ? 0 : ((syncCycle + idx) % 3) * 5;
      const deltaShift = ((syncCycle + idx) % 3) - 1;
      return {
        ...rival,
        trophies: Math.max(10, rival.trophies + trophyJitter),
        rankDelta: rival.rankDelta === 0 ? deltaShift : rival.rankDelta + cycleShift,
      };
    });

    const userEntry: LeaderboardEntry = {
      id: 'current_player',
      username: player.registeredUsername || 'You',
      avatar: player.selectedAvatar,
      level: player.level,
      trophies: playerTrophies,
      rankDelta: playerTrophies > 0 ? 1 : 0,
      isCurrentUser: true,
    };

    const combined = [...adjustedRivals, userEntry].sort((a, b) => {
      if (b.trophies !== a.trophies) return b.trophies - a.trophies;
      return b.level - a.level;
    });

    const userIdx = combined.findIndex((item) => item.isCurrentUser);
    // If player has 0 trophies and is below the seeded pool, show realistic global rank
    const computedRank =
      playerTrophies === 0 && userIdx === combined.length - 1 ? 1248 : userIdx + 1;

    return {
      topFive: combined.slice(0, 5),
      currentUserEntry: userEntry,
      currentUserRank: computedRank,
    };
  }, [player.registeredUsername, player.selectedAvatar, player.level, playerTrophies, syncCycle]);

  const isPlayerInTopFive = currentUserRank <= 5;

  const handleManualSync = () => {
    audioEngine.playTick();
    setIsRefreshing(true);
    setSyncCycle((prev) => prev + 1);
    window.setTimeout(() => setIsRefreshing(false), 450);
  };

  const renderDeltaBadge = (delta: number) => {
    if (delta > 0) {
      return (
        <div className="flex flex-col items-center justify-center w-6 shrink-0 text-emerald-600 font-black text-[10px] leading-none">
          <ArrowUp className="w-3.5 h-3.5 stroke-[3]" />
          <span>{Math.abs(delta)}</span>
        </div>
      );
    }
    if (delta < 0) {
      return (
        <div className="flex flex-col items-center justify-center w-6 shrink-0 text-rose-600 font-black text-[10px] leading-none">
          <ArrowDown className="w-3.5 h-3.5 stroke-[3]" />
          <span>{Math.abs(delta)}</span>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center w-6 shrink-0 text-slate-400 font-black text-xs">
        <Minus className="w-3.5 h-3.5 stroke-[3]" />
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col px-2.5 pt-1 pb-2 overflow-hidden">
      {/* Top Folder Tab Row (Connected seamlessly to the panel below) */}
      <div className="shrink-0 flex items-end px-0">
        <div className="px-4 py-2 rounded-t-2xl bg-gradient-to-b from-[#5c7cfa] to-[#3b5bdb] border-t-2 border-x-2 border-[#91a7ff] shadow-xs flex items-center gap-1.5 relative z-10 -mb-[2px]">
          <Trophy className="w-4 h-4 text-amber-300 fill-amber-300 shrink-0" />
          <h2 className="font-rpg text-xs font-bold text-white tracking-wide drop-shadow-xs">
            TOP STUDENTS GLOBAL
          </h2>
        </div>
      </div>

      {/* Unified Solid Ranking Container (Covers from Top Header down to Player Position) */}
      <div className="flex-1 min-h-0 rounded-2xl rounded-tl-none bg-gradient-to-b from-[#3b5bdb] via-[#364fc7] to-[#2b44b5] border-2 border-[#91a7ff] p-2.5 flex flex-col justify-between shadow-[0_8px_24px_rgba(4,12,38,0.65)] overflow-hidden">
        {/* 30-Minute Online Ranking Refresh Timer + LIVE Button inside the panel */}
        <div className="shrink-0 mb-2 flex items-center gap-1.5">
          <div className="flex-1 px-3 py-1.5 rounded-xl bg-[#18286b]/90 border border-[#748ffc]/50 flex items-center justify-between text-[11px] font-extrabold shadow-inner">
            <span className="flex items-center gap-1.5 text-indigo-100">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>NEXT UPDATE IN:</span>
            </span>
            <span className="font-rpg text-amber-300 tabular-nums tracking-wider">
              {formatCountdown(secondsLeft)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleManualSync}
            title="Sync Leaderboard"
            className="px-2.5 py-1.5 rounded-xl bg-[#18286b]/90 hover:bg-[#1e338a] border border-[#748ffc]/60 text-[10px] font-extrabold text-sky-200 flex items-center gap-1 cursor-pointer active:scale-95 transition-all shrink-0 shadow-inner"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-300' : 'text-emerald-400'}`} />
            <span>LIVE</span>
          </button>
        </div>

        {/* Top 5 Ranked List */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-0.5">
          {topFive.map((entry, idx) => {
            const rankNum = idx + 1;
            const isFirst = rankNum === 1;
            const isSecond = rankNum === 2;
            const isThird = rankNum === 3;

            const badgeGradient = isFirst
              ? 'from-amber-400 to-orange-500 text-amber-950'
              : isSecond
              ? 'from-slate-200 to-slate-400 text-slate-900'
              : isThird
              ? 'from-amber-600 to-amber-800 text-amber-100'
              : 'from-fuchsia-600 to-purple-800 text-white';

            return (
              <div
                key={entry.id}
                className={`rounded-2xl border-2 overflow-hidden flex items-stretch shadow-sm transition-all ${
                  entry.isCurrentUser
                    ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300/60'
                    : 'bg-white border-indigo-200/90'
                }`}
              >
                {/* Left Rank Number Ribbon */}
                <div
                  className={`w-10 shrink-0 bg-gradient-to-b ${badgeGradient} flex items-center justify-center font-rpg text-sm font-black shadow-inner`}
                >
                  {rankNum}
                </div>

                {/* Rank Up/Down Direction Arrow */}
                <div className="flex items-center pl-1.5">
                  {renderDeltaBadge(entry.rankDelta)}
                </div>

                {/* Avatar + Name + Level */}
                <div className="flex-1 min-w-0 py-1.5 px-2 flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-amber-400 flex items-center justify-center shrink-0 shadow-xs">
                    <HeroPortrait spriteId={entry.avatar} size={28} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-black text-slate-900 truncate">
                        {entry.username}
                      </span>
                      {entry.isCurrentUser && (
                        <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-white text-[8px] font-black uppercase">
                          YOU
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[10px] font-extrabold tabular-nums">
                      LV.{entry.level}
                    </div>
                  </div>
                </div>

                {/* Right Trophy Count */}
                <div className="shrink-0 pr-2.5 py-1.5 flex flex-col items-center justify-center">
                  <Trophy className="w-4 h-4 text-amber-500 fill-amber-400 drop-shadow-xs" />
                  <span className="mt-0.5 px-2 py-0.2 rounded-full bg-indigo-950 text-amber-200 text-[10px] font-black tabular-nums">
                    {entry.trophies.toLocaleString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pinned Current Player Row (Anchored inside the bottom of the panel) */}
        {!isPlayerInTopFive && (
          <div className="shrink-0 mt-2 pt-2 border-t border-white/25">
            <div className="rounded-2xl bg-gradient-to-r from-emerald-100 via-teal-50 to-emerald-100 border-2 border-emerald-400 overflow-hidden flex items-stretch shadow-md">
              <div className="px-2.5 min-w-[44px] shrink-0 bg-gradient-to-b from-teal-500 to-emerald-700 text-white flex items-center justify-center font-rpg text-xs font-black">
                {currentUserRank > 999 ? '999+' : `#${currentUserRank}`}
              </div>

              <div className="flex items-center pl-1">
                {renderDeltaBadge(currentUserEntry.rankDelta)}
              </div>

              <div className="flex-1 min-w-0 py-1.5 px-2 flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-white border-2 border-emerald-500 flex items-center justify-center shrink-0 shadow-xs">
                  <HeroPortrait spriteId={currentUserEntry.avatar} size={28} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-emerald-950 truncate">
                    {currentUserEntry.username}
                  </div>
                  <div className="mt-0.5 inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-200/80 text-emerald-950 text-[10px] font-extrabold tabular-nums">
                    LV.{currentUserEntry.level}
                  </div>
                </div>
              </div>

              <div className="shrink-0 pr-2.5 py-1.5 flex flex-col items-center justify-center">
                <Trophy className="w-4 h-4 text-amber-500 fill-amber-400 drop-shadow-xs" />
                <span className="mt-0.5 px-2 py-0.2 rounded-full bg-emerald-900 text-amber-200 text-[10px] font-black tabular-nums">
                  {currentUserEntry.trophies.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
        }