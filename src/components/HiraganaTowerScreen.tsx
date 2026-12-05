import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  Flame,
  Heart,
  Lock,
  ScrollText,
  ShieldAlert,
  Star,
  Sword,
  Swords,
} from 'lucide-react';
import { CasualBackdrop } from './Hd2dUI';
import { GoblinSprite, GolemSprite } from './PixelSprites';
import { StudyScrollModal } from './StudyScrollModal';
import { CHAPTER_1_FLOORS, CHAPTER_2_FLOORS } from '../data/kanaData';
import { PlayerState, TowerFloor, WorldId } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface HiraganaTowerScreenProps {
  worldId: WorldId;
  player: PlayerState;
  onBackToLobby: () => void;
  onCompleteStudyScroll: (floorNumber: number, worldId: WorldId) => void;
  onStartBattleStage: (floorNumber: number, stageNumber: number, worldId: WorldId) => void;
}

export function HiraganaTowerScreen({
  worldId,
  player,
  onBackToLobby,
  onCompleteStudyScroll,
  onStartBattleStage,
}: HiraganaTowerScreenProps) {
  const [scrollModalState, setScrollModalState] = useState<{
    floor: TowerFloor;
    mode: 'pre_battle' | 'review';
  } | null>(null);

  const [bossConfirmFloor, setBossConfirmFloor] = useState<TowerFloor | null>(null);

  const isWorld2 = worldId === 'world2';
  const floors = isWorld2 ? CHAPTER_2_FLOORS : CHAPTER_1_FLOORS;
  const highestFloorCleared = isWorld2
    ? player.world2HighestFloorCleared ?? 0
    : player.highestFloorCleared;
  const floorStagesClearedMap = isWorld2
    ? player.world2FloorStagesCleared ?? {}
    : player.floorStagesCleared;
  const scrollStudiedList = isWorld2
    ? player.world2ScrollStudiedFloors ?? []
    : player.scrollStudiedFloors;

  const totalStarsEarned = floors.reduce((sum, fl) => {
    const isFloorCleared = fl.floor <= highestFloorCleared;
    const cleared = isFloorCleared ? 5 : floorStagesClearedMap[fl.floor] ?? 0;
    return sum + Math.min(5, cleared);
  }, 0);

  const handleStageTrigger = (floor: TowerFloor, stageNum: number) => {
    const targetStage = floor.stages.find((s) => s.stage === stageNum);
    if (floor.isTrial || targetStage?.isBoss || stageNum === 5) {
      audioEngine.playTick();
      setBossConfirmFloor(floor);
      return;
    }

    const needsFirstTimeScroll =
      !floor.isTrial &&
      stageNum === 1 &&
      !scrollStudiedList.includes(floor.floor);

    if (needsFirstTimeScroll) {
      audioEngine.playConfirm();
      setScrollModalState({ floor, mode: 'pre_battle' });
      return;
    }

    audioEngine.playConfirm();
    onStartBattleStage(floor.floor, stageNum, worldId);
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
            <span>WORLDS</span>
          </button>

          <h1
            className={`font-rpg text-sm font-bold tracking-wide truncate ${
              isWorld2 ? 'text-sky-300' : 'text-amber-300'
            }`}
          >
            {isWorld2 ? 'KATAKANA CITADEL' : 'GOBLIN CAVERN'}
          </h1>

          <div className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 flex items-center gap-1 text-xs font-extrabold text-amber-200 tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>{totalStarsEarned}/50</span>
          </div>
        </div>
      </header>

      {/* Scrollable 10-Floor Selector */}
      <main className="relative z-20 flex-1 min-h-0 overflow-y-auto kana-scroll px-3 py-3 space-y-3">
        {floors.map((floor) => {
          const isUnlocked = floor.floor <= highestFloorCleared + 1;
          const isCleared = floor.floor <= highestFloorCleared;
          const rawStagesCleared = floorStagesClearedMap[floor.floor] ?? 0;
          const stagesCleared = isCleared ? 5 : Math.min(5, rawStagesCleared);
          const nextStageNum = floor.isTrial ? 5 : Math.min(5, stagesCleared + 1);
          const nextStageConfig = floor.stages[nextStageNum - 1] ?? floor.stages[0];
          const bossStageConfig = floor.stages[floor.stages.length - 1];

          // ================= SPECIAL EXAM / CHALLENGE FLOOR CARD (FLOORS 5 & 10) =================
          if (floor.isTrial) {
            return (
              <div
                key={floor.floor}
                className={`relative overflow-hidden rounded-2xl p-4 transition-all shadow-[0_10px_24px_rgba(12,6,36,0.55)] border-2 ${
                  !isUnlocked
                    ? 'bg-gradient-to-b from-[#251338] to-[#170b24] border-purple-900/60 text-purple-200/75 opacity-80'
                    : isCleared
                    ? 'bg-gradient-to-br from-[#3b0d2e] via-[#260b2e] to-[#190824] border-amber-400 text-white'
                    : 'bg-gradient-to-br from-[#4a0e2e] via-[#2b0c36] to-[#1a0726] border-amber-400/90 text-white'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-10"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(-45deg, #fbbf24 0px, #fbbf24 2px, transparent 2px, transparent 14px)',
                  }}
                />

                <div className="relative z-10 flex items-start gap-3">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border-2 shadow-inner ${
                      isUnlocked
                        ? 'bg-gradient-to-b from-amber-500/25 to-rose-900/50 border-amber-300/80'
                        : 'bg-black/40 border-white/15'
                    }`}
                  >
                    {isUnlocked ? (
                      isWorld2 ? (
                        <GolemSprite variant="colossus" size={46} />
                      ) : (
                        <GoblinSprite
                          role="guardian"
                          paletteId={floor.paletteId}
                          size={46}
                        />
                      )
                    ) : (
                      <Lock className="w-5 h-5 text-amber-300/60" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-orange-500 text-[9px] font-black tracking-widest text-slate-950 uppercase flex items-center gap-1 shrink-0 shadow-xs">
                        <Crown className="w-3 h-3 text-slate-950" />
                        <span>PROMOTION EXAM</span>
                      </span>

                      <span className="text-[10px] font-extrabold text-amber-300/90 uppercase tracking-wider shrink-0">
                        {isCleared ? 'CLEARED ★' : 'DIRECT BOSS'}
                      </span>
                    </div>

                    <h2 className="font-rpg text-base font-bold text-amber-200 mt-1 truncate">
                      {floor.name}
                    </h2>
                    <p className="font-kana text-xs font-bold text-rose-200 truncate">
                      {floor.kanaLabel}
                    </p>
                    <p className="text-[11px] font-semibold text-purple-200/85 mt-0.5 truncate">
                      Guardian: <strong className="text-white">{floor.bossName}</strong>
                    </p>
                  </div>
                </div>

                {isUnlocked ? (
                  <div className="relative z-10 mt-3 pt-3 border-t border-amber-300/20 space-y-2.5">
                    <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-black/40 border border-amber-300/25 px-2.5 py-1.5 text-center">
                      <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold text-rose-300">
                        <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
                        <span>{bossStageConfig.maxHp} HP</span>
                      </div>
                      <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold text-amber-300 border-x border-white/10">
                        <Sword className="w-3 h-3 text-amber-400" />
                        <span>{bossStageConfig.atk} DMG</span>
                      </div>
                      <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold text-sky-300">
                        <Flame className="w-3 h-3 text-sky-400" />
                        <span>{bossStageConfig.turnInterval} TURNS</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStageTrigger(floor, 5)}
                      className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-2 border-amber-100 border-b-4 hover:brightness-105 active:translate-y-0.5 active:border-b-2 flex items-center justify-center gap-2 text-xs font-rpg font-black tracking-wider text-slate-950 cursor-pointer shadow-[0_6px_18px_rgba(245,158,11,0.45)]"
                    >
                      <Swords className="w-4 h-4 text-slate-950" />
                      <span>{isCleared ? 'CHALLENGE BOSS AGAIN' : 'CHALLENGE BOSS'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="relative z-10 mt-3 pt-2.5 border-t border-white/10 flex items-center gap-1.5 text-xs font-bold text-amber-200/75">
                    <Lock className="w-3.5 h-3.5 text-amber-300/75" />
                    <span>Defeat Floor {floor.floor - 1} Boss to unlock Exam</span>
                  </div>
                )}
              </div>
            );
          }

          // ================= STANDARD 5-STAGE FLOOR CARD =================
          const previewGolemVariant =
            stagesCleared >= 4
              ? 'colossus'
              : stagesCleared === 3
              ? 'magma'
              : stagesCleared === 2
              ? 'cobalt'
              : stagesCleared === 1
              ? 'copper'
              : 'granite';

          return (
            <div
              key={floor.floor}
              className={`rounded-2xl p-3.5 transition-all shadow-[0_8px_20px_rgba(18,14,62,0.3)] border-2 ${
                !isUnlocked
                  ? 'bg-white/80 border-white/60 text-slate-600 opacity-75'
                  : isCleared
                  ? 'bg-white border-emerald-300 text-slate-900'
                  : 'bg-white border-white text-slate-900'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 border ${
                    isUnlocked
                      ? isWorld2
                        ? 'bg-sky-50 border-sky-200'
                        : 'bg-indigo-50 border-indigo-200'
                      : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  {isUnlocked ? (
                    isWorld2 ? (
                      <GolemSprite variant={previewGolemVariant} size={42} />
                    ) : (
                      <GoblinSprite
                        role={stagesCleared >= 4 ? 'guardian' : 'scout'}
                        paletteId={floor.paletteId}
                        size={42}
                      />
                    )
                  ) : (
                    <Lock className="w-5 h-5 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-rpg text-sm font-bold text-slate-900 truncate">
                      {floor.name}
                    </h2>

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

                  <p
                    className={`font-kana text-xs font-bold mt-0.5 truncate ${
                      isWorld2 ? 'text-sky-700' : 'text-indigo-700'
                    }`}
                  >
                    {floor.kanaLabel}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">
                    {floor.clanLabel} · Boss: {floor.bossName}
                  </p>
                </div>
              </div>

              {isUnlocked ? (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-2.5">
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

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playTick();
                        setScrollModalState({ floor, mode: 'review' });
                      }}
                      title="Review Floor Study Scroll"
                      className="relative overflow-hidden min-h-[40px] px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-[11px] font-extrabold shrink-0 transition-colors bg-sky-100 hover:bg-sky-200 border-sky-300 text-sky-900 cursor-pointer"
                    >
                      <ScrollText className="w-3.5 h-3.5 text-blue-600" />
                      <span>SCROLL</span>
                    </button>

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
            onCompleteStudyScroll(targetFloor.floor, worldId);
            setScrollModalState(null);
            if (mode === 'pre_battle') {
              onStartBattleStage(targetFloor.floor, 1, worldId);
            }
          }}
          onClose={() => setScrollModalState(null)}
        />
      )}

      {/* Boss Stage Readiness Confirmation Modal */}
      {bossConfirmFloor && (
        <div className="absolute inset-0 z-50 bg-[#1a1545]/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[350px] bg-white text-slate-900 rounded-3xl p-5 text-center shadow-[0_18px_42px_rgba(12,8,44,0.65)] border-2 border-amber-400">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-b from-amber-100 to-rose-100 border-2 border-amber-300 flex items-center justify-center mb-2.5">
              {isWorld2 ? (
                <GolemSprite variant="colossus" size={44} />
              ) : (
                <GoblinSprite
                  role="guardian"
                  paletteId={bossConfirmFloor.paletteId}
                  size={44}
                />
              )}
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold uppercase tracking-wider mb-1">
              <ShieldAlert className="w-3 h-3" />
              <span>
                {bossConfirmFloor.isTrial
                  ? `FLOOR ${bossConfirmFloor.floor} · PROMOTION EXAM`
                  : `FLOOR ${bossConfirmFloor.floor} · STAGE 5 / 5`}
              </span>
            </span>
            <h3 className="font-rpg text-lg font-bold text-indigo-950 tracking-wide mb-1.5">
              BOSS STAGE AHEAD!
            </h3>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed mb-4">
              You are about to face{' '}
              <strong className="text-slate-900">{bossConfirmFloor.bossName}</strong>. Hint
              Scrolls are <strong className="text-rose-600">SEALED</strong> during Boss battles.
              Are you prepared to fight?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const floorNum = bossConfirmFloor.floor;
                  audioEngine.playConfirm();
                  setBossConfirmFloor(null);
                  onStartBattleStage(floorNum, 5, worldId);
                }}
                className="min-h-[44px] py-2.5 rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] hover:brightness-105 active:translate-y-0.5 border-2 border-[#ea580c] border-b-4 text-white font-rpg text-xs font-bold tracking-wide transition-all cursor-pointer shadow-sm"
              >
                CHALLENGE
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setBossConfirmFloor(null);
                }}
                className="min-h-[44px] py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 active:translate-y-0.5 border-2 border-slate-300 border-b-4 text-slate-800 font-rpg text-xs font-bold tracking-wide transition-all cursor-pointer"
              >
                RETREAT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}