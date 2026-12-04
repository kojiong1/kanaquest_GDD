import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ScrollText, Sparkles, Volume2, X } from 'lucide-react';
import { StudyKanaItem, TowerFloor } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface StudyScrollModalProps {
  floor: TowerFloor;
  mode: 'pre_battle' | 'review';
  onComplete: () => void;
  onClose: () => void;
}

interface WarmUpPrompt {
  target: StudyKanaItem;
  options: StudyKanaItem[];
}

function buildWarmUpPrompts(items: StudyKanaItem[]): WarmUpPrompt[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const targets = shuffled.slice(0, Math.min(3, shuffled.length));

  return targets.map((target) => {
    const distractors = items.filter((item) => item.char !== target.char);
    for (let i = distractors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [distractors[i], distractors[j]] = [distractors[j], distractors[i]];
    }
    const options = [target, ...distractors.slice(0, 3)];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { target, options };
  });
}

export function StudyScrollModal({
  floor,
  mode,
  onComplete,
  onClose,
}: StudyScrollModalProps) {
  const [step, setStep] = useState<'cards' | 'warmup'>('cards');
  const [promptIndex, setPromptIndex] = useState(0);
  const [wrongChar, setWrongChar] = useState<string | null>(null);
  const [correctChar, setCorrectChar] = useState<string | null>(null);
  const [warmUpHint, setWarmUpHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const prompts = useMemo(() => buildWarmUpPrompts(floor.studyItems), [floor]);
  const currentPrompt = prompts[promptIndex];

  useEffect(() => {
    if (step === 'warmup' && currentPrompt) {
      const t = window.setTimeout(() => {
        audioEngine.speakKana(currentPrompt.target.char, promptIndex);
      }, 150);
      return () => clearTimeout(t);
    }
  }, [step, promptIndex, currentPrompt]);

  const handleSelectWarmUpOption = (choice: StudyKanaItem) => {
    if (busy || !currentPrompt) return;

    if (choice.char === currentPrompt.target.char) {
      setBusy(true);
      setWrongChar(null);
      setWarmUpHint(null);
      setCorrectChar(choice.char);
      audioEngine.playConfirm();
      audioEngine.speakKana(choice.char, promptIndex);

      window.setTimeout(() => {
        setCorrectChar(null);
        if (promptIndex + 1 >= prompts.length) {
          setBusy(false);
          onComplete();
        } else {
          setPromptIndex((idx) => idx + 1);
          setBusy(false);
        }
      }, 620);
    } else {
      audioEngine.playError();
      setWrongChar(choice.char);
      setWarmUpHint(
        `"${choice.char}" reads as "${choice.romaji}" — find "${currentPrompt.target.romaji}"!`
      );
      window.setTimeout(() => {
        setWrongChar(null);
      }, 450);
    }
  };

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/82 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="w-full max-w-[398px] bg-white text-slate-900 rounded-3xl p-4 max-h-[92dvh] flex flex-col shadow-[0_18px_42px_rgba(12,8,44,0.55)] border-2 border-white">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-orange-600 flex items-center justify-center shrink-0">
              <ScrollText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-rpg text-sm font-bold text-indigo-950 tracking-wide truncate">
                STUDY SCROLL · FLOOR {floor.floor}
              </h2>
              <p className="text-xs font-semibold text-slate-500 truncate">
                {step === 'cards'
                  ? 'Step 1: Tap any card to hear pronunciation'
                  : `Step 2: Quick Warm-Up (${promptIndex + 1} / ${prompts.length})`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close Study Scroll"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator Pills */}
        <div className="grid grid-cols-2 gap-2 mb-3 shrink-0">
          <div
            className={`px-2.5 py-2 rounded-xl text-[11px] font-extrabold uppercase tracking-wide flex items-center justify-center gap-1.5 ${
              step === 'cards'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {step === 'warmup' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <BookOpen className="w-3.5 h-3.5" />
            )}
            <span>1. Study Cards</span>
          </div>
          <div
            className={`px-2.5 py-2 rounded-xl text-[11px] font-extrabold uppercase tracking-wide flex items-center justify-center gap-1.5 ${
              step === 'warmup'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>2. Warm-Up</span>
          </div>
        </div>

        {step === 'cards' ? (
          <>
            <div className="space-y-2 overflow-y-auto kana-scroll pr-1 flex-1 min-h-0">
              {floor.studyItems.map((item, idx) => (
                <button
                  key={item.char}
                  type="button"
                  onClick={() => audioEngine.speakKana(item.char, idx)}
                  className="w-full bg-slate-50 hover:bg-indigo-50/70 active:scale-[0.99] rounded-2xl border-2 border-slate-200 hover:border-blue-400 p-2.5 flex items-center gap-3 text-left transition-all cursor-pointer shadow-xs"
                >
                  <div className="w-13 h-13 bg-white border-2 border-indigo-200 rounded-xl flex items-center justify-center shrink-0 shadow-xs">
                    <span className="font-kana text-3xl font-bold text-slate-950 leading-none">
                      {item.char}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-rpg text-sm font-bold tracking-wide">
                        {item.romaji}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-blue-500 text-white flex items-center gap-1 text-[10px] font-extrabold shadow-xs">
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 leading-snug mt-1">
                      {item.mnemonic}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playConfirm();
                setPromptIndex(0);
                setWrongChar(null);
                setWarmUpHint(null);
                setStep('warmup');
              }}
              className="mt-3 w-full min-h-[48px] py-2.5 rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-sm font-bold tracking-wide hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer shrink-0 shadow-md"
            >
              START 3-STEP WARM-UP
            </button>
          </>
        ) : (
          currentPrompt && (
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <div className="bg-[#2e2773] text-white rounded-2xl p-4 text-center mb-3 shadow-md">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-[10px] font-extrabold uppercase tracking-wider mb-2">
                    ZERO-RISK PRACTICE · NO HP LOSS
                  </span>
                  <p className="text-xs font-semibold text-indigo-100 mb-1">
                    Tap the Hiragana that matches:
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <span className="font-rpg text-3xl font-bold text-amber-300 tracking-wide">
                      &ldquo;{currentPrompt.target.romaji}&rdquo;
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        audioEngine.speakKana(currentPrompt.target.char, promptIndex)
                      }
                      aria-label="Hear pronunciation"
                      className="w-10 h-10 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center text-white shadow-md cursor-pointer active:scale-95 transition-transform"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {warmUpHint && (
                  <div className="mb-2.5 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 text-center">
                    {warmUpHint}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  {currentPrompt.options.map((opt) => {
                    const isWrong = wrongChar === opt.char;
                    const isRight = correctChar === opt.char;
                    return (
                      <button
                        key={opt.char}
                        type="button"
                        disabled={busy}
                        onClick={() => handleSelectWarmUpOption(opt)}
                        className={`min-h-[74px] rounded-2xl border-2 border-b-4 flex items-center justify-center transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                          isRight
                            ? 'bg-emerald-500 border-emerald-700 text-white'
                            : isWrong
                            ? 'bg-rose-500 border-rose-700 text-white'
                            : 'bg-slate-50 border-indigo-200 border-b-indigo-300 text-slate-950 hover:bg-indigo-50'
                        }`}
                      >
                        <span className="font-kana text-4xl font-bold leading-none">
                          {opt.char}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTick();
                    setStep('cards');
                  }}
                  className="px-3.5 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-slate-700 cursor-pointer"
                >
                  Back to Cards
                </button>
                <span className="text-[11px] font-bold text-slate-500">
                  {mode === 'pre_battle'
                    ? 'Complete 3 matches to battle!'
                    : 'Complete 3 matches to finish'}
                </span>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
