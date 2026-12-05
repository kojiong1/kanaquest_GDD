import React from 'react';
import { Compass, Gift, HelpCircle, Headphones, Zap } from 'lucide-react';
import { PlayerState } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface LobbyCampViewProps {
  player: PlayerState;
  dailyChestClaimedToday: boolean;
  onOpenHowToPlay: () => void;
  onOpenDailyChest: () => void;
  onOpenTower: () => void;
  onOpenReview: () => void;
  onOpenAudioDrill: () => void;
}

const TITLE_LETTERS: Array<{ char: string; color: string }> = [
  { char: 'K', color: 'text-[#fde047]' },
  { char: 'A', color: 'text-[#fb923c]' },
  { char: 'N', color: 'text-[#38bdf8]' },
  { char: 'A', color: 'text-[#4ade80]' },
  { char: 'Q', color: 'text-[#fde047]' },
  { char: 'U', color: 'text-[#fb7185]' },
  { char: 'E', color: 'text-[#c084fc]' },
  { char: 'S', color: 'text-[#38bdf8]' },
  { char: 'T', color: 'text-[#fbbf24]' },
];

export function LobbyCampView({
  player,
  dailyChestClaimedToday,
  onOpenHowToPlay,
  onOpenDailyChest,
  onOpenTower,
  onOpenReview,
  onOpenAudioDrill,
}: LobbyCampViewProps) {
  return (
    <div className="relative w-full h-full flex flex-col justify-between px-3 pt-3 pb-5 overflow-y-auto kana-scroll z-10">
      {/* Side Quick-Icons + Centered Glossy Multi-Colored KANAQUEST Emblem */}
      <div className="flex items-center justify-between gap-2 pt-1">
        {/* Left Quick-Icon: HOW TO PLAY */}
        <button
          type="button"
          onClick={() => {
            audioEngine.playTick();
            onOpenHowToPlay();
          }}
          className="w-[70px] py-2 px-1.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 flex flex-col items-center justify-center gap-1 text-white transition-all active:scale-95 cursor-pointer shrink-0 shadow-sm"
        >
          <div className="w-8 h-8 rounded-xl bg-sky-400/90 flex items-center justify-center text-white shadow-xs">
            <HelpCircle className="w-4 h-4" />
          </div>
          <span className="text-[9px] font-extrabold leading-tight tracking-wide text-center">
            HOW TO
            <br />
            PLAY
          </span>
        </button>

        {/* Center Glossy KANAQUEST Logo */}
        <div className="flex flex-col items-center text-center px-1">
          <div className="px-4 py-2.5 rounded-2xl bg-[#081b4d]/85 border-2 border-white/35 shadow-xl">
            <h1
              className="font-rpg text-[24px] leading-none font-bold tracking-wider flex items-center justify-center drop-shadow-[0_2px_0_rgba(8,27,77,0.95)]"
              aria-label="KanaQuest"
            >
              {TITLE_LETTERS.map((item, idx) => (
                <span key={idx} className={item.color}>
                  {item.char}
                </span>
              ))}
            </h1>
          </div>
        </div>

        {/* Right Quick-Icon: DAILY CHEST */}
        <button
          type="button"
          onClick={() => {
            audioEngine.playTick();
            onOpenDailyChest();
          }}
          className="relative w-[70px] py-2 px-1.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 flex flex-col items-center justify-center gap-1 text-white transition-all active:scale-95 cursor-pointer shrink-0 shadow-sm"
        >
          {!dailyChestClaimedToday && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-white animate-pulse" />
          )}
          <div className="w-8 h-8 rounded-xl bg-amber-400 flex items-center justify-center text-amber-950 shadow-xs">
            <Gift className="w-4 h-4" />
          </div>
          <span className="text-[9px] font-extrabold leading-tight tracking-wide text-center">
            DAILY
            <br />
            CHEST
          </span>
        </button>
      </div>

      {/* Centered Golden ADVENTURE Button + Secondary Mode Cards Below */}
      <div className="my-auto py-4 space-y-3">
        {/* Primary: Wide Glossy Golden-Orange ADVENTURE Button */}
        <button
          type="button"
          onClick={() => {
            audioEngine.playConfirm();
            onOpenTower();
          }}
          className="w-full py-5 rounded-2xl bg-gradient-to-r from-[#ffb703] via-[#fb8500] to-[#f97316] border-2 border-white/85 border-b-[6px] border-b-[#c2410c] shadow-xl hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all flex items-center justify-center gap-3.5 text-white cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-white/25 border border-white/40 flex items-center justify-center shadow-inner shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div className="text-left">
            <div className="font-rpg text-xl font-bold tracking-widest leading-none">
              ADVENTURE
            </div>
            <div className="text-[11px] font-bold text-amber-50/95 mt-1.5">
              Conquer the Word Realms
            </div>
          </div>
        </button>

        {/* Secondary Practice Modes: 2-Column Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Left Card: Purple QUICK REVIEW */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playConfirm();
              onOpenReview();
            }}
            className="rounded-2xl bg-[#8b5cf6] border-2 border-white/85 border-b-[5px] border-b-[#6d28d9] p-3.5 flex flex-col items-center justify-between min-h-[132px] text-white shadow-xl hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer"
          >
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shadow-inner">
              <Zap className="w-6 h-6 text-amber-200 fill-amber-200" />
            </div>
            <div className="text-center mt-2">
              <div className="font-rpg text-xs font-bold tracking-wide">QUICK REVIEW</div>
              <div className="text-[10px] font-bold text-purple-100 mt-1">
                Flash-Practice Learned Kana
              </div>
            </div>
          </button>

          {/* Right Card: Teal/Cyan AUDIO DRILL */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playConfirm();
              onOpenAudioDrill();
            }}
            className="rounded-2xl bg-[#06b6d4] border-2 border-white/85 border-b-[5px] border-b-[#0e7490] p-3.5 flex flex-col items-center justify-between min-h-[132px] text-white shadow-xl hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer"
          >
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shadow-inner">
              <Headphones className="w-6 h-6 text-white" />
            </div>
            <div className="text-center mt-2">
              <div className="font-rpg text-xs font-bold tracking-wide">AUDIO DRILL</div>
              <div className="text-[10px] font-bold text-cyan-100 mt-1">
                Listen &amp; Match the Kana
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Subtle Bottom Spacer to keep cards visually centered */}
      <div className="h-4 shrink-0" aria-hidden="true" />
    </div>
  );
}