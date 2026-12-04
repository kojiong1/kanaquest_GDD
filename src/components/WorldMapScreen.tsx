import React, { useRef, useState } from 'react';
import { ArrowLeft, Compass, Flame, Lock, Sparkles, Swords } from 'lucide-react';
import { CasualBackdrop } from './Hd2dUI';
import { CHAPTER_1_FLOORS } from '../data/kanaData';
import { PlayerState } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface WorldMapScreenProps {
  player: PlayerState;
  onBackToCamp: () => void;
  onEnterHiraganaTower: () => void;
}

export function WorldMapScreen({
  player,
  onBackToCamp,
  onEnterHiraganaTower,
}: WorldMapScreenProps) {
  const [mapToast, setMapToast] = useState<string | null>(null);
  const [katakanaShakeKey, setKatakanaShakeKey] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const katakanaUnlocked = player.chapter1Cleared || player.highestFloorCleared >= 10;

  const showToast = (msg: string) => {
    setMapToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setMapToast(null);
    }, 3200);
  };

  const handleKatakanaTap = () => {
    if (katakanaUnlocked) {
      audioEngine.playConfirm();
      showToast('Katakana Seal Broken! Practice Katakana in Grimoire while Chapter 2 arrives.');
      return;
    }

    audioEngine.playError();
    setIsShaking(false);
    setKatakanaShakeKey((k) => k + 1);
    window.requestAnimationFrame(() => setIsShaking(true));

    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => {
      setIsShaking(false);
    }, 420);

    showToast('Locked! Complete all 10 floors of the Hiragana Tower to unlock.');
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#2e2773] overflow-hidden">
      <CasualBackdrop />

      <header className="relative z-30 shrink-0 bg-[#251f5e]/95 border-b border-white/15 px-3 py-2.5 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onBackToCamp();
            }}
            className="min-h-[34px] px-3 py-1 rounded-full bg-white text-indigo-950 flex items-center gap-1.5 text-xs font-extrabold cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>LOBBY</span>
          </button>

          <div className="flex items-center gap-1.5 text-amber-300">
            <Compass className="w-4 h-4" />
            <h1 className="font-rpg text-sm font-bold tracking-wide">WORLD MAP</h1>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-extrabold text-white tabular-nums shrink-0">
            {player.highestFloorCleared}/{CHAPTER_1_FLOORS.length}
          </span>
        </div>
      </header>

      <main className="relative flex-1 min-h-0 z-20 p-4 flex flex-col justify-center gap-4">
        <button
          type="button"
          onClick={() => {
            audioEngine.playConfirm();
            onEnterHiraganaTower();
          }}
          className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#ffb703] to-[#f97316] border-2 border-white border-b-4 border-b-[#c2410c] text-white shadow-xl flex items-center gap-3 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-xl bg-white/25 flex items-center justify-center shrink-0">
            <Swords className="w-6 h-6" />
          </div>
          <div className="text-left">
            <div className="font-rpg text-base font-bold">HIRAGANA TOWER</div>
            <div className="text-xs font-bold text-amber-50">Floors 1–10 · OPEN</div>
          </div>
        </button>

        <button
          key={katakanaShakeKey}
          type="button"
          onClick={handleKatakanaTap}
          className={`w-full p-4 rounded-2xl border-2 border-b-4 flex items-center gap-3 shadow-lg cursor-pointer ${
            isShaking ? 'animate-node-shake' : ''
          } ${
            katakanaUnlocked
              ? 'bg-cyan-500 border-white border-b-cyan-700 text-white'
              : 'bg-white/90 border-white border-b-slate-300 text-slate-700'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
            {katakanaUnlocked ? (
              <Sparkles className="w-6 h-6 text-cyan-600" />
            ) : (
              <Lock className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <div className="text-left">
            <div className="font-rpg text-base font-bold">KATAKANA TOWER</div>
            <div className="text-xs font-bold opacity-80">
              {katakanaUnlocked ? 'Unlocked!' : 'Clear Floor 10 to Unlock'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playTick();
            onBackToCamp();
          }}
          className="w-full p-4 rounded-2xl bg-white text-slate-900 border-2 border-white border-b-4 border-b-indigo-200 flex items-center gap-3 shadow-lg cursor-pointer"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-orange-600 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div className="text-left">
            <div className="font-rpg text-base font-bold text-indigo-950">BASE LOBBY</div>
            <div className="text-xs font-bold text-emerald-600">YOU ARE HERE</div>
          </div>
        </button>

        {mapToast && (
          <div className="px-4 py-2.5 rounded-2xl bg-white text-indigo-950 text-xs font-extrabold text-center shadow-xl border-2 border-amber-400">
            {mapToast}
          </div>
        )}
      </main>
    </div>
  );
}
