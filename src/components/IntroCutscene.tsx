import React, { useState } from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';
import { CasualBackdrop } from './Hd2dUI';
import { GoblinSprite, HeroSprite, PixelWisp } from './PixelSprites';
import { SpriteId } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface IntroCutsceneProps {
  selectedAvatar: SpriteId;
  onComplete: () => void;
}

const PANELS = [
  {
    id: 1,
    badge: 'Chapter 1 · Awakening',
    title: 'A Mysterious Kana Notebook',
    text: 'On your ride home through Tokyo, glowing Hiragana symbols float up from your notebook—opening a bright portal into the world of KanaQuest!',
  },
  {
    id: 2,
    badge: 'Chapter 2 · The Guiding Wisp',
    title: 'Meet Your Study Companion',
    text: 'A friendly azure wisp greets you beneath the 10-Floor Hiragana Tower. Read each Kana aloud and match its Romaji to power up your attacks!',
  },
  {
    id: 3,
    badge: 'Chapter 3 · Ready to Climb',
    title: 'Defeat the Goblin Clans',
    text: 'Every floor teaches a new Kana row with a risk-free Study Scroll before battle. Clear Floor 10 to unseal the Katakana challenge!',
  },
];

export function IntroCutscene({ selectedAvatar, onComplete }: IntroCutsceneProps) {
  const [panelIdx, setPanelIdx] = useState(0);
  const panel = PANELS[panelIdx];
  const isLast = panelIdx === PANELS.length - 1;

  const handleNext = () => {
    audioEngine.playTick();
    if (isLast) {
      audioEngine.playConfirm();
      onComplete();
    } else {
      setPanelIdx((i) => i + 1);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between bg-[#2e2773] overflow-hidden">
      <CasualBackdrop />

      {/* Top Bar with Skip */}
      <div className="relative z-30 flex items-center justify-between px-4 pt-4 pb-2">
        <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white tabular-nums">
          Story {panelIdx + 1} / {PANELS.length}
        </span>
        <button
          type="button"
          onClick={() => {
            audioEngine.playConfirm();
            onComplete();
          }}
          className="min-h-[38px] px-4 py-1.5 rounded-full bg-white text-indigo-950 text-xs font-extrabold tracking-wide shadow-md hover:brightness-95 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
        >
          SKIP &gt;&gt;
        </button>
      </div>

      {/* Main Clean Illustrated Story Card */}
      <div className="relative flex-1 px-4 flex flex-col justify-center gap-4 z-20">
        {/* Visual Diorama Card */}
        <div className="w-full rounded-3xl bg-white p-3 shadow-[0_16px_36px_rgba(18,14,62,0.45)] border-2 border-white">
          <div className="relative w-full h-52 rounded-2xl bg-gradient-to-b from-indigo-100 via-sky-50 to-amber-50 border border-indigo-100 overflow-hidden flex items-center justify-center">
            {panelIdx === 0 && (
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center gap-3">
                  {['あ', 'い', 'う', 'え', 'お'].map((ch, i) => (
                    <span
                      key={ch}
                      className="w-11 h-11 rounded-xl bg-white border-2 border-indigo-300 shadow-sm flex items-center justify-center font-kana text-2xl font-bold text-indigo-900"
                      style={{ transform: `translateY(${i % 2 === 0 ? '-4px' : '4px'})` }}
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <HeroSprite spriteId={selectedAvatar} size={62} />
              </div>
            )}

            {panelIdx === 1 && (
              <div className="flex items-center justify-center gap-6">
                <HeroSprite spriteId={selectedAvatar} size={66} />
                <div className="flex flex-col items-center gap-2">
                  <PixelWisp size={48} />
                  <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold shadow-sm flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Tap &amp; Match!</span>
                  </span>
                </div>
              </div>
            )}

            {panelIdx === 2 && (
              <div className="flex items-end justify-center gap-7">
                <HeroSprite spriteId={selectedAvatar} size={64} />
                <div className="pb-10 font-rpg text-lg font-extrabold text-orange-500">VS</div>
                <GoblinSprite role="guardian" paletteId="moss" size={96} />
              </div>
            )}
          </div>

          <div className="px-2 pt-3 pb-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
              {panel.badge}
            </span>
            <h2 className="font-rpg text-lg font-bold text-slate-900 mb-1.5">
              {panel.title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 font-medium">{panel.text}</p>
          </div>
        </div>
      </div>

      {/* Bottom Next Action */}
      <div className="relative z-20 px-4 pb-6 pt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {PANELS.map((p, idx) => (
            <span
              key={p.id}
              className={`h-2.5 rounded-full transition-all ${
                idx === panelIdx ? 'w-7 bg-amber-400' : 'w-2.5 bg-white/30'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-white/90 border-b-4 border-b-[#c2410c] text-white font-rpg text-sm font-bold tracking-wide flex items-center gap-1.5 shadow-lg hover:brightness-105 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
        >
          <span>{isLast ? 'Enter Lobby' : 'Continue'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
