import React from 'react';
import { Play, Sparkles } from 'lucide-react';
import { CasualBackdrop } from './Hd2dUI';
import { GoblinSprite, HeroSprite, PixelWisp } from './PixelSprites';
import { audioEngine } from '../utils/audioEngine';

interface TitleScreenProps {
  hasExistingSave: boolean;
  onStart: () => void;
  onReplayIntro: () => void;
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

export function TitleScreen({ hasExistingSave, onStart, onReplayIntro }: TitleScreenProps) {
  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-[#2e2773]">
      <CasualBackdrop />

      {/* Top Multi-Colored Glossy KANAQUEST Emblem */}
      <div className="relative z-20 pt-12 px-5 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 border border-white/30 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200 shadow-sm mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Japanese Kana Adventure</span>
        </div>

        <div className="px-5 py-3 rounded-3xl bg-[#251f5e]/80 border-2 border-white/35 shadow-[0_12px_30px_rgba(16,12,48,0.45)]">
          <h1
            className="font-rpg text-[38px] leading-none font-bold tracking-wider flex items-center justify-center drop-shadow-[0_3px_0_rgba(20,16,58,0.9)]"
            aria-label="KanaQuest"
          >
            {TITLE_LETTERS.map((item, idx) => (
              <span key={idx} className={item.color}>
                {item.char}
              </span>
            ))}
          </h1>
        </div>

        <div className="mt-3 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white text-indigo-950 font-bold text-xs shadow-md">
          <span className="font-kana text-base text-orange-600">あ</span>
          <span className="text-slate-400">·</span>
          <span>Learn Hiragana &amp; Katakana</span>
          <span className="text-slate-400">·</span>
          <span className="font-kana text-base text-cyan-600">ア</span>
        </div>
      </div>

      {/* Center Casual Arcade Showcase Stage */}
      <div className="relative z-20 px-6 flex flex-col items-center justify-center">
        <div className="w-full max-w-[330px] rounded-3xl bg-white/15 backdrop-blur-xs border-2 border-white/30 px-5 py-6 shadow-[0_16px_36px_rgba(18,14,62,0.4)] flex items-end justify-around">
          <div className="flex flex-col items-center">
            <HeroSprite spriteId="tokyo_student" size={66} />
            <span className="mt-2 px-2.5 py-0.5 rounded-full bg-white text-indigo-950 text-[10px] font-extrabold shadow-sm">
              HERO
            </span>
          </div>

          <div className="flex flex-col items-center pb-6">
            <PixelWisp size={36} />
            <div className="mt-2 px-3 py-1 rounded-xl bg-white text-slate-900 font-kana text-xl font-bold shadow-md border-2 border-amber-300">
              あ = a
            </div>
          </div>

          <div className="flex flex-col items-center">
            <GoblinSprite role="scout" paletteId="moss" size={76} />
            <span className="mt-2 px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-[10px] font-extrabold shadow-sm">
              GOBLIN
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Glossy 3D Tactile CTA */}
      <div className="relative z-20 pb-10 px-6 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => {
            audioEngine.playConfirm();
            onStart();
          }}
          className="w-full min-h-[56px] py-3.5 px-6 rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all border-2 border-white/90 border-b-[6px] border-b-[#c2410c] text-white font-rpg text-lg font-bold tracking-wider shadow-[0_12px_26px_rgba(16,12,48,0.45)] flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
        >
          <Play className="w-5 h-5 fill-white" />
          <span>{hasExistingSave ? 'CONTINUE ADVENTURE' : 'START ADVENTURE'}</span>
        </button>

        {hasExistingSave && (
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onReplayIntro();
            }}
            className="min-h-[40px] px-4 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-indigo-100 transition-colors cursor-pointer"
          >
            Replay Intro Story
          </button>
        )}
      </div>
    </div>
  );
}
