import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Flame, Headphones, RefreshCw, X } from 'lucide-react';
import { CHAPTER_1_FLOORS, HIRAGANA_ROWS } from '../data/kanaData';
import { KanaEntry, PlayerState } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface AudioDrillModalProps {
  player: PlayerState;
  onKanaSuccess: (kanaChar: string) => void;
  onClose: () => void;
}

function buildDrillPool(player: PlayerState): KanaEntry[] {
  const maxFloor = Math.min(10, Math.max(1, player.highestFloorCleared + 1));
  const floorChars = CHAPTER_1_FLOORS.filter((f) => f.floor <= maxFloor && !f.isTrial).flatMap(
    (f) => f.kanaPool
  );
  const allSingle = HIRAGANA_ROWS.flatMap((r) => r.items);
  const masteredChars = allSingle.filter((item) => (player.kanaMastery[item.char] ?? 0) >= 1);

  const uniqueMap = new Map<string, KanaEntry>();
  [...floorChars, ...masteredChars].forEach((entry) => {
    if (entry.char.length === 1) {
      uniqueMap.set(entry.char, entry);
    }
  });
  const list = Array.from(uniqueMap.values());
  return list.length > 0 ? list : HIRAGANA_ROWS[0].items;
}

function buildQuestion(pool: KanaEntry[], prevChar?: string): { target: KanaEntry; choices: string[] } {
  const candidates = pool.length > 1 && prevChar ? pool.filter((k) => k.char !== prevChar) : pool;
  const target = candidates[Math.floor(Math.random() * candidates.length)];

  const wrongSet = Array.from(
    new Set(pool.map((k) => k.char).filter((c) => c !== target.char))
  );
  if (wrongSet.length < 3) {
    const allSingle = HIRAGANA_ROWS.flatMap((r) => r.items);
    for (const item of allSingle) {
      if (item.char !== target.char && !wrongSet.includes(item.char)) {
        wrongSet.push(item.char);
        if (wrongSet.length >= 6) break;
      }
    }
  }

  for (let i = wrongSet.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wrongSet[i], wrongSet[j]] = [wrongSet[j], wrongSet[i]];
  }

  const choices = [target.char, ...wrongSet.slice(0, 3)];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }

  return { target, choices };
}

export function AudioDrillModal({ player, onKanaSuccess, onClose }: AudioDrillModalProps) {
  const pool = useMemo(() => buildDrillPool(player), [player]);
  const [question, setQuestion] = useState(() => buildQuestion(pool));
  const [streak, setStreak] = useState(0);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [rightChoice, setRightChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const speak = useCallback((char: string) => {
    audioEngine.speakKana(char);
  }, []);

  useEffect(() => {
    speak(question.target.char);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.target.char]);

  const handleSelect = (char: string) => {
    if (busy) return;
    if (char === question.target.char) {
      setBusy(true);
      setRightChoice(char);
      setWrongChoice(null);
      setStreak((s) => s + 1);
      onKanaSuccess(question.target.char);
      speak(question.target.char);

      window.setTimeout(() => {
        setRightChoice(null);
        setQuestion((prev) => buildQuestion(pool, prev.target.char));
        setBusy(false);
      }, 480);
    } else {
      audioEngine.playError();
      setStreak(0);
      setWrongChoice(char);
      window.setTimeout(() => setWrongChoice(null), 420);
    }
  };

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/80 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="w-full max-w-[392px] bg-[#2f2878] text-white rounded-3xl p-4 shadow-[0_18px_42px_rgba(12,8,44,0.55)] border-2 border-white/25">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-cyan-500 flex items-center justify-center shadow-sm">
              <Headphones className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-rpg text-base font-bold text-white tracking-wide">AUDIO DRILL</h2>
              <p className="text-[11px] font-semibold text-indigo-200">
                Listen &amp; match · Zero HP risk
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-extrabold text-amber-300 flex items-center gap-1 tabular-nums">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              {streak}
            </span>
            <button
              type="button"
              onClick={() => {
                audioEngine.playTick();
                onClose();
              }}
              aria-label="Close Audio Drill"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Listen Prompt Card: sound only, no kana shown */}
        <div className="bg-white text-slate-900 rounded-2xl p-5 text-center shadow-lg mb-3">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-700 text-[10px] font-extrabold uppercase tracking-wider mb-2">
            WHICH KANA DO YOU HEAR?
          </span>
          <button
            type="button"
            onClick={() => speak(question.target.char)}
            aria-label="Play kana pronunciation"
            className="mt-1 mx-auto w-20 h-20 rounded-full bg-gradient-to-b from-cyan-400 to-blue-600 hover:brightness-105 border-4 border-white shadow-lg flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
          >
            <Headphones className="w-9 h-9 text-white" />
          </button>
          <button
            type="button"
            onClick={() => speak(question.target.char)}
            className="mt-3 mx-auto px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Play Again</span>
          </button>
        </div>

        {/* 2x2 Glossy 3D Answer Buttons (kana characters) */}
        <div className="grid grid-cols-2 gap-2.5">
          {question.choices.map((char, idx) => {
            const isWrong = wrongChoice === char;
            const isRight = rightChoice === char;

            return (
              <button
                key={`${char}-${idx}`}
                type="button"
                disabled={busy}
                onClick={() => handleSelect(char)}
                className={`min-h-[60px] rounded-2xl border-2 border-b-4 font-kana text-3xl font-bold transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                  isRight
                    ? 'bg-emerald-500 border-emerald-700 text-white'
                    : isWrong
                    ? 'bg-rose-500 border-rose-700 text-white'
                    : 'bg-white border-indigo-200 border-b-indigo-300 text-indigo-950 hover:bg-indigo-50'
                }`}
              >
                {char}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
