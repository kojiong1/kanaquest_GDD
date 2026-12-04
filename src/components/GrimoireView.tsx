import React, { useState } from 'react';
import { BookOpen, Volume2 } from 'lucide-react';
import { ALL_KANA, HIRAGANA_ROWS, KATAKANA_ROWS, getMasteredKanaCount } from '../data/kanaData';
import { audioEngine } from '../utils/audioEngine';

interface GrimoireViewProps {
  kanaMastery: Record<string, number>;
}

export function GrimoireView({ kanaMastery }: GrimoireViewProps) {
  const [script, setScript] = useState<'hiragana' | 'katakana'>('hiragana');
  const [activeKana, setActiveKana] = useState<{ char: string; romaji: string } | null>(null);

  const rows = script === 'hiragana' ? HIRAGANA_ROWS : KATAKANA_ROWS;
  const totalMastered = getMasteredKanaCount(kanaMastery);

  return (
    <div className="w-full h-full flex flex-col px-3 pt-2 pb-2 overflow-hidden relative z-10">
      {/* Header + Segmented Pill Switch */}
      <div className="bg-white text-slate-900 rounded-2xl p-3 mb-2.5 shadow-[0_8px_20px_rgba(18,14,62,0.3)] border-2 border-white shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-rpg text-sm font-bold text-slate-900 tracking-wide">
                KANA GRIMOIRE
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
                Tap any tile to listen · Mastered {totalMastered} / {ALL_KANA.length}
              </p>
            </div>
          </div>

          {activeKana && (
            <div className="px-2.5 py-1 rounded-xl bg-indigo-50 border border-indigo-200 text-xs flex items-center gap-1.5 shrink-0">
              <Volume2 className="w-3.5 h-3.5 text-blue-600" />
              <span className="font-kana text-base font-bold text-indigo-950">
                {activeKana.char}
              </span>
              <span className="text-slate-700 font-bold">{activeKana.romaji}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              setScript('hiragana');
            }}
            className={`min-h-[38px] py-1.5 rounded-lg text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
              script === 'hiragana'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hiragana (あ)
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              setScript('katakana');
            }}
            className={`min-h-[38px] py-1.5 rounded-lg text-xs font-extrabold tracking-wide transition-all cursor-pointer ${
              script === 'katakana'
                ? 'bg-cyan-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Katakana (ア)
          </button>
        </div>
      </div>

      {/* Scrollable White Row Cards */}
      <div className="flex-1 overflow-y-auto kana-scroll space-y-2.5 pr-1 pb-2">
        {rows.map((row) => {
          const masteredInRow = row.items.filter((it) => (kanaMastery[it.char] ?? 0) >= 1).length;
          const pct = Math.round((masteredInRow / row.items.length) * 100);

          return (
            <div
              key={row.id}
              className="bg-white text-slate-900 rounded-2xl p-3 shadow-[0_6px_16px_rgba(18,14,62,0.22)] border border-white/90"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-extrabold tracking-wide text-indigo-900">
                  {row.label}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                    {masteredInRow}/{row.items.length}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {row.items.map((item, idx) => {
                  const hits = kanaMastery[item.char] ?? 0;
                  const mastered = hits >= 1;
                  const isActive = activeKana?.char === item.char;

                  return (
                    <button
                      key={item.char}
                      type="button"
                      onClick={() => {
                        audioEngine.speakKana(item.char, idx);
                        setActiveKana({ char: item.char, romaji: item.romaji });
                      }}
                      className={`min-h-[58px] py-1.5 px-1 rounded-xl border-2 border-b-4 flex flex-col items-center justify-center transition-all cursor-pointer relative active:translate-y-0.5 active:border-b-2 ${
                        isActive
                          ? 'bg-indigo-600 border-indigo-700 text-white shadow-md'
                          : mastered
                          ? 'bg-emerald-50 border-emerald-300 text-slate-900 hover:bg-emerald-100'
                          : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-indigo-300 hover:bg-indigo-50/50'
                      }`}
                    >
                      <span
                        className={`font-kana text-xl font-bold leading-none ${
                          isActive ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {item.char}
                      </span>
                      <span
                        className={`mt-1 text-[11px] font-bold ${
                          isActive ? 'text-amber-200' : 'text-slate-500'
                        }`}
                      >
                        {item.romaji}
                      </span>
                      {mastered && !isActive && (
                        <span
                          className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500"
                          aria-hidden="true"
                        />
                      )}
                      {isActive && (
                        <Volume2 className="absolute top-1 left-1 w-2.5 h-2.5 text-amber-200" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
