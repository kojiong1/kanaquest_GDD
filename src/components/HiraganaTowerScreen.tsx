import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  Lock,
  ScrollText,
  ShieldAlert,
  Star,
  Swords,
} from 'lucide-react';
import { CasualBackdrop } from './Hd2dUI';
import { GoblinSprite } from './PixelSprites';
import { StudyScrollModal } from './StudyScrollModal';
import { CHAPTER_1_FLOORS } from '../data/kanaData';
import { PlayerState, TowerFloor } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface HiraganaTowerScreenProps {
  player: PlayerState;
  onBackToLobby: () => void;
  onCompleteStudyScroll: (floorNumber: number) => void;
  onStartBattleStage: (floorNumber: number, stageNumber: number) => void;
}

export function HiraganaTowerScreen({
  player,
  onBackToLobby,
  onCompleteStudyScroll,
  onStartBattleStage,
}: HiraganaTowerScreenProps) {
  const [scrollModalState, setScrollModalState] = useState<{
    floor: TowerFloor;
    mode: 'pre_battle' | 'review';
  } | null>(null);

  const totalStarsEarned = CHAPTER_1_FLOORS.reduce((sum, fl) => {
    const cleared =
      player.floorStagesCleared[fl.floor] ?? (fl.floor <= player.highestFloorCleared ? 5 : 0);
    return sum + Math.min(5, cleared);
  }, 0);

  const handleStageTrigger = (floor: TowerFloor, stageNum: number) => {
    const needsFirstTimeScroll =
      !floor.isTrial &&
      stageNum === 1 &&
      !player.scrollStudiedFloors.includes(floor.floor);

    if (needsFirstTimeScroll) {
      audioEngine.playConfirm();
      setScrollModalState({ floor, mode: 'pre_battle' });
      return;
    }

    audioEngine.playConfirm();
    onStartBattleStage(floor.floor, stageNum);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#2e2773] overflow-hidden">
      <CasualBackdrop />

      {/* Top Navigation Header */}
      <header className="relative z-30 shrink-0 bg-[#251f5e]/95 border-b border-white/15 px-3 py-2.5 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onBackToLobby();
            }}
            className="min-h-[36px] px-3 py-1 rounded-full bg-white text-indigo-950 hover:brightness-95 active:scale-95 flex items-center gap-1.5 text-xs font-extrabold transition-all cursor-pointer shrink-0 shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-indigo-700" />
            <span>LOBBY</span>
          </button>

          <h1 className="font-rpg text-sm font-bold text-amber-300 tracking-wide truncate">
            HIRAGANA TOWER
          </h1>

          <div className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 flex items-center gap-1 text-xs font-extrabold text-amber-200 tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>{totalStarsEarned}/50</span>
          </div>
        </div>
      </header>

      {/* Scrollable 10-Floor Selector */}
      <main className="relative z-20 flex-1 min-h-0 overflow-y-auto kana-scroll px-3 py-3 space-y-3">
        {CHAPTER_1_FLOORS.map((floor) => {
          const isUnlocked = floor.floor <= player.highestFloorCleared + 1;
          const isCleared = floor.floor <= player.highestFloorCleared;
          const rawStagesCleared = player.floorStagesCleared[floor.floor] ?? 0;
          const stagesCleared = isCleared ? 5 : Math.min(5, rawStagesCleared);
          const nextStageNum = Math.min(5, stagesCleared + 1);
          const nextStageConfig = floor.stages[nextStageNum - 1];

          return (
            <div
              key={floor.floor}
              className={`rounded-2xl p-3.5 transition-all shadow-[0_8px_20px_rgba(18,14,62,0.3)] border-2 ${
                !isUnlocked
                  ? 'bg-white/80 border-white/60 text-slate-600 opacity-75'
                  : floor.isTrial
                  ? 'bg-gradient-to-b from-amber-50 to-white border-amber-300 text-slate-900'
                  : isCleared
                  ? 'bg-white border-emerald-300 text-slate-900'
                  : 'bg-white border-white text-slate-900'
              }`}
            >
              {/* Top Row: Goblin Preview + Floor Info + Stars */}
              <div className="flex items-start gap-3">
                <div
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 border ${
                    isUnlocked
                      ? 'bg-indigo-50 border-indigo-200'
                      : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  {isUnlocked ? (
                    <GoblinSprite
                      role={stagesCleared >= 4 ? 'guardian' : 'scout'}
                      paletteId={floor.paletteId}
                      size={42}
                    />
                  ) : (
                    <Lock className="w-5 h-5 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {floor.isTrial && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500 text-[9px] font-extrabold tracking-wider text-white uppercase shrink-0">
                          EXAM
                        </span>
                      )}
                      <h2 className="font-rpg text-sm font-bold text-slate-900 truncate">
                        {floor.name}
                      </h2>
                    </div>

                    {/* Progress Stars (5 stages) */}
                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      aria-label={`${stagesCleared} of 5 stages cleared`}
                    >
                      {[1, 2, 3, 4, 5].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-3.5 h-3.5 ${
                            starIdx <= stagesCleared
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-200 fill-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="font-kana text-xs font-bold text-indigo-700 mt-0.5 truncate">
                    {floor.kanaLabel}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                    {floor.clanLabel} · Boss: {floor.bossName}
                  </p>
                </div>
              </div>

              {/* Unlocked Controls: 5 Stages + Review Scroll + Action */}
              {isUnlocked ? (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-2.5">
                  {/* 5-Stage Selector Grid */}
                  <div className="grid grid-cols-5 gap-1.5">
                    {floor.stages.map((st) => {
                      const stageUnlocked = st.stage <= stagesCleared + 1;
                      const stageDone = st.stage <= stagesCleared;
                      const isCurrentTarget = st.stage === nextStageNum && !isCleared;

                      return (
                        <button
                          key={st.stage}
                          type="button"
                          disabled={!stageUnlocked}
                          onClick={() => handleStageTrigger(floor, st.stage)}
                          className={`min-h-[38px] px-1 py-1 rounded-xl border-2 border-b-4 flex flex-col items-center justify-center text-[10px] font-extrabold transition-all active:translate-y-0.5 active:border-b-2 ${
                            !stageUnlocked
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : isCurrentTarget
                              ? 'bg-orange-500 border-orange-600 text-white cursor-pointer hover:brightness-105'
                              : stageDone
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-800 cursor-pointer hover:bg-emerald-200'
                              : 'bg-indigo-50 border-indigo-200 text-indigo-900 cursor-pointer hover:bg-indigo-100'
                          }`}
                        >
                          <span className="flex items-center gap-0.5 leading-none">
                            {st.isBoss ? (
                              <Crown className="w-3 h-3 text-amber-300" />
                            ) : stageDone ? (
                              <Check className="w-2.5 h-2.5" />
                            ) : null}
                            <span>{st.isBoss ? 'BOSS' : `S${st.stage}`}</span>
                          </span>
                          <span className="text-[8px] font-bold opacity-85 mt-0.5 leading-none">
                            {st.maxHp}HP
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Action Buttons Row */}
                  <div className="flex items-center gap-2">
                    {!floor.isTrial ? (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playTick();
                          setScrollModalState({ floor, mode: 'review' });
                        }}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 border border-sky-300 flex items-center gap-1.5 text-[11px] font-extrabold text-sky-900 cursor-pointer shrink-0 transition-colors"
                      >
                        <ScrollText className="w-3.5 h-3.5 text-blue-600" />
                        <span>SCROLL</span>
                      </button>
                    ) : (
                      <div className="px-2.5 py-1.5 rounded-xl bg-rose-100 border border-rose-200 flex items-center gap-1 text-[10px] font-extrabold text-rose-700 shrink-0">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                        <span>EXAM</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleStageTrigger(floor, isCleared ? 5 : nextStageNum)}
                      className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 hover:brightness-105 active:translate-y-0.5 active:border-b-2 flex items-center justify-center gap-1.5 text-xs font-rpg font-bold tracking-wide text-white cursor-pointer shadow-sm"
                    >
                      <Swords className="w-4 h-4" />
                      <span>
                        {isCleared
                          ? 'REPLAY BOSS'
                          : nextStageNum === 5
                          ? 'CHALLENGE BOSS'
                          : `PLAY ${nextStageConfig.label.toUpperCase()}`}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-2.5 pt-2 border-t border-slate-200 flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Defeat Floor {floor.floor - 1} Boss to unlock</span>
                </div>
              )}
            </div>
          );
        })}
      </main>

      {/* Pre-Battle or Review Study Scroll Modal */}
      {scrollModalState && (
        <StudyScrollModal
          floor={scrollModalState.floor}
          mode={scrollModalState.mode}
          onComplete={() => {
            const targetFloor = scrollModalState.floor;
            const mode = scrollModalState.mode;
            onCompleteStudyScroll(targetFloor.floor);
            setScrollModalState(null);
            if (mode === 'pre_battle') {
              onStartBattleStage(targetFloor.floor, 1);
            }
          }}
          onClose={() => setScrollModalState(null)}
        />
      )}
    </div>
  );
}
