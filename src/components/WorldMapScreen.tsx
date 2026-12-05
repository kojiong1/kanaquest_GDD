import React, { useRef, useState } from 'react';
import { ArrowLeft, Compass, Crown, Lock } from 'lucide-react';
import { CasualBackdrop } from './Hd2dUI';
import { GoblinSprite, GolemSprite } from './PixelSprites';
import { CHAPTER_1_FLOORS, CHAPTER_2_FLOORS } from '../data/kanaData';
import { PlayerState } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface WorldMapScreenProps {
  player: PlayerState;
  onBackToCamp: () => void;
  onEnterHiraganaTower: () => void;
  onEnterKatakanaCitadel: () => void;
}

export function WorldMapScreen({
  player,
  onBackToCamp,
  onEnterHiraganaTower,
  onEnterKatakanaCitadel,
}: WorldMapScreenProps) {
  const [mapToast, setMapToast] = useState<string | null>(null);
  const [shakeWorldId, setShakeWorldId] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const world1Cleared = player.chapter1Cleared || player.highestFloorCleared >= 10;
  const world2Cleared =
    player.chapter2Cleared || (player.world2HighestFloorCleared ?? 0) >= 10;
  const world2FloorsCleared = player.world2HighestFloorCleared ?? 0;

  const world1ProgressPct = Math.min(
    100,
    Math.round((player.highestFloorCleared / CHAPTER_1_FLOORS.length) * 100)
  );
  const world2ProgressPct = Math.min(
    100,
    Math.round((world2FloorsCleared / CHAPTER_2_FLOORS.length) * 100)
  );

  const showToast = (msg: string) => {
    setMapToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setMapToast(null);
    }, 3200);
  };

  const triggerLockedShake = (worldId: string, msg: string) => {
    audioEngine.playError();
    setShakeWorldId(null);
    window.requestAnimationFrame(() => setShakeWorldId(worldId));
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShakeWorldId(null), 420);
    showToast(msg);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#2e2773] overflow-hidden">
      <CasualBackdrop />

      {/* Top Header */}
      <header className="relative z-30 shrink-0 bg-[#251f5e]/95 border-b border-white/15 px-3 py-2.5 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onBackToCamp();
            }}
            className="min-h-[36px] px-3 py-1 rounded-full bg-white text-indigo-950 hover:brightness-95 active:scale-95 flex items-center gap-1.5 text-xs font-extrabold cursor-pointer shrink-0 shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-indigo-700" />
            <span>LOBBY</span>
          </button>

          <div className="flex items-center gap-1.5 text-amber-300">
            <Compass className="w-4 h-4" />
            <h1 className="font-rpg text-sm font-bold tracking-wide">WORLD REALMS</h1>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-extrabold text-amber-200 tabular-nums shrink-0">
            {(world1Cleared ? 1 : 0) + (world2Cleared ? 1 : 0)}/4
          </span>
        </div>
      </header>

      {/* Scrollable Sequential Worlds List */}
      <main className="relative flex-1 min-h-0 z-20 overflow-y-auto kana-scroll px-3.5 py-3.5 space-y-3.5">
        {/* ================= WORLD 1: GOBLIN CAVERN (PANORAMIC DARK FANTASY BANNER) ================= */}
        <div
          onClick={() => {
            audioEngine.playConfirm();
            onEnterHiraganaTower();
          }}
          className="group relative overflow-hidden rounded-[26px] border-2 border-amber-300/75 bg-[#09121a] p-4 shadow-[0_14px_30px_rgba(6,10,24,0.75)] cursor-pointer transition-transform active:scale-[0.99]"
        >
          {/* Full-Bleed Illustrated Cavern Art Backdrop */}
          <svg
            viewBox="0 0 400 230"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <defs>
              <radialGradient id="w1TunnelGlow" cx="32%" cy="42%" r="55%">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
                <stop offset="45%" stopColor="#065f46" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#070d14" stopOpacity="0.96" />
              </radialGradient>
              <radialGradient id="w1PurpleMist" cx="85%" cy="35%" r="50%">
                <stop offset="0%" stopColor="#7e22ce" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#070d14" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="w1BottomShade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#05080f" stopOpacity="0.1" />
                <stop offset="55%" stopColor="#060b14" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#04070d" stopOpacity="0.96" />
              </linearGradient>
            </defs>

            <rect width="400" height="230" fill="#070c14" />
            <rect width="400" height="230" fill="url(#w1TunnelGlow)" />
            <rect width="400" height="230" fill="url(#w1PurpleMist)" />

            {/* Deep Cavern Tunnel Rings */}
            <ellipse cx="122" cy="96" rx="78" ry="62" fill="#0b1f1c" opacity="0.85" />
            <ellipse cx="122" cy="96" rx="54" ry="44" fill="#061412" opacity="0.92" />
            <ellipse cx="122" cy="96" rx="30" ry="25" fill="#020807" />

            {/* Ceiling Stalactites */}
            <polygon points="0,0 45,0 20,56" fill="#0c131f" />
            <polygon points="150,0 185,0 166,48" fill="#0d1524" />
            <polygon points="182,0 212,0 196,62" fill="#090e17" />
            <polygon points="245,0 285,0 264,38" fill="#131126" />

            {/* Glowing Emerald Crystals */}
            <g transform="translate(152, 86)">
              <polygon points="10,28 16,2 22,28" fill="#34d399" />
              <polygon points="16,2 22,28 16,28" fill="#059669" />
              <polygon points="3,28 8,12 13,28" fill="#6ee7b7" />
            </g>
            <g transform="translate(242, 108)">
              <polygon points="8,24 14,4 20,24" fill="#38bdf8" />
              <polygon points="14,4 20,24 14,24" fill="#0284c7" />
            </g>

            {/* Right Rocky Cliff Pedestal for Goblin Guardian */}
            <polygon
              points="284,230 296,126 325,118 368,120 400,112 400,230"
              fill="#111726"
            />
            <polygon
              points="296,126 330,117 375,120 364,132 310,134"
              fill="#1e293b"
            />

            {/* Bottom Readability Gradient & Mystical Energy Wisps */}
            <rect width="400" height="230" fill="url(#w1BottomShade)" />
            <path
              d="M -10 205 Q 130 175 260 202 T 410 185"
              fill="none"
              stroke="#34d399"
              strokeWidth="2.5"
              opacity="0.35"
            />
            <path
              d="M 40 222 Q 190 192 395 212"
              fill="none"
              stroke="#6ee7b7"
              strokeWidth="1.5"
              opacity="0.28"
            />

            {/* Floating Fireflies / Spores */}
            <circle cx="44" cy="64" r="1.8" fill="#a7f3d0" opacity="0.8" />
            <circle cx="88" cy="34" r="1.5" fill="#6ee7b7" opacity="0.7" />
            <circle cx="218" cy="76" r="2" fill="#34d399" opacity="0.75" />
            <circle cx="272" cy="154" r="1.6" fill="#a7f3d0" opacity="0.8" />
          </svg>

          {/* Goblin Guardian Perched on Right Cliff */}
          <div className="pointer-events-none absolute right-3 top-6 z-10 drop-shadow-[0_8px_14px_rgba(0,0,0,0.9)]">
            <GoblinSprite role="guardian" paletteId="moss" size={76} />
          </div>

          {/* Foreground Banner Content */}
          <div className="relative z-20 flex flex-col justify-between min-h-[168px]">
            {/* Top Tag Pill */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 border border-amber-300/45 backdrop-blur-xs text-[10px] font-extrabold tracking-widest text-amber-100 uppercase shadow-sm">
                <span>WORLD 1 · HIRAGANA</span>
              </span>
              {world1Cleared && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-300/60 text-[9px] font-black tracking-wider text-emerald-200 uppercase">
                  CLEARED ★
                </span>
              )}
            </div>

            {/* Title + Subtitle + Gold Diamond Divider */}
            <div className="mt-7 pr-20">
              <h2 className="font-rpg text-[22px] leading-tight font-black tracking-wide text-white drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)]">
                GOBLIN CAVERN
              </h2>
              <p className="text-[11px] font-semibold text-slate-200/90 mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                Subterranean depths guarded by Goblin clans (あ–ん)
              </p>
            </div>

            {/* Gold Thin Divider Line with Center Diamond */}
            <div className="relative my-2.5 flex items-center">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-amber-300/60 via-amber-200/40 to-transparent" />
              <div className="mx-2 w-1.5 h-1.5 rotate-45 bg-amber-300 shadow-[0_0_6px_#fde047]" />
              <div className="h-[1px] flex-1 bg-gradient-to-l from-amber-300/60 via-amber-200/40 to-transparent" />
            </div>

            {/* Bottom Progress Bar + Glossy Pill ENTER Button */}
            <div className="flex items-end justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-extrabold text-slate-200 tabular-nums mb-1.5">
                  {player.highestFloorCleared} / {CHAPTER_1_FLOORS.length} Floors
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/15 border border-white/15 overflow-hidden p-[1px]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300 shadow-[0_0_10px_rgba(251,146,60,0.8)] transition-all duration-300"
                    style={{ width: `${Math.max(6, world1ProgressPct)}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  audioEngine.playConfirm();
                  onEnterHiraganaTower();
                }}
                className="shrink-0 min-w-[94px] min-h-[38px] px-5 rounded-full bg-gradient-to-b from-[#fde047] via-[#fb923c] to-[#ea580c] border border-amber-100/90 text-slate-950 font-rpg text-xs font-black tracking-wider shadow-[0_0_18px_rgba(251,146,60,0.65)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                ENTER
              </button>
            </div>
          </div>
        </div>

        {/* ================= WORLD 2: KATAKANA CITADEL (PANORAMIC DARK FANTASY BANNER) ================= */}
        <div
          onClick={() => {
            if (world1Cleared) {
              audioEngine.playConfirm();
              onEnterKatakanaCitadel();
            } else {
              triggerLockedShake(
                'world2',
                'Locked! Defeat Floor 10 Boss of Goblin Cavern to unlock World 2.'
              );
            }
          }}
          className={`group relative overflow-hidden rounded-[26px] border-2 p-4 shadow-[0_14px_30px_rgba(6,10,24,0.75)] cursor-pointer transition-all active:scale-[0.99] ${
            shakeWorldId === 'world2' ? 'animate-node-shake' : ''
          } ${
            world1Cleared
              ? 'border-sky-300/80 bg-[#081024]'
              : 'border-indigo-400/40 bg-[#090d1c]'
          }`}
        >
          {/* Full-Bleed Illustrated Moonlit Citadel Art Backdrop */}
          <svg
            viewBox="0 0 400 230"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <defs>
              <radialGradient id="w2MoonGlow" cx="62%" cy="32%" r="45%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
                <stop offset="45%" stopColor="#1d4ed8" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#060b19" stopOpacity="0.96" />
              </radialGradient>
              <radialGradient id="w2Nebula" cx="18%" cy="38%" r="50%">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#060b19" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="w2BottomShade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#050814" stopOpacity="0.1" />
                <stop offset="55%" stopColor="#060b1a" stopOpacity="0.68" />
                <stop offset="100%" stopColor="#040712" stopOpacity="0.97" />
              </linearGradient>
            </defs>

            <rect width="400" height="230" fill="#060b19" />
            <rect width="400" height="230" fill="url(#w2MoonGlow)" />
            <rect width="400" height="230" fill="url(#w2Nebula)" />

            {/* Luminous Sapphire Moon */}
            <circle cx="242" cy="68" r="36" fill="#7dd3fc" opacity="0.22" />
            <circle cx="242" cy="68" r="26" fill="#bae6fd" opacity="0.85" />
            <circle cx="234" cy="62" r="5" fill="#7dd3fc" opacity="0.45" />
            <circle cx="250" cy="74" r="7" fill="#7dd3fc" opacity="0.35" />

            {/* Distant Citadel Towers & Spires Silhouette */}
            <g fill="#0c1630">
              <rect x="195" y="76" width="16" height="68" />
              <polygon points="193,76 203,54 213,76" />
              <rect x="216" y="64" width="22" height="80" />
              <polygon points="214,64 227,36 240,64" />
              <rect x="242" y="72" width="18" height="72" />
              <polygon points="240,72 251,48 262,72" />
              <rect x="264" y="84" width="24" height="60" />
              <polygon points="262,84 276,62 290,84" />
            </g>

            {/* Glowing Citadel Windows */}
            <rect x="225" y="74" width="3" height="7" fill="#38bdf8" />
            <rect x="225" y="86" width="3" height="7" fill="#38bdf8" />
            <rect x="202" y="84" width="2.5" height="6" fill="#7dd3fc" />
            <rect x="250" y="82" width="2.5" height="6" fill="#7dd3fc" />

            {/* Right Fortress Battlement Pedestal for Colossus Guardian */}
            <polygon
              points="286,230 298,128 332,120 374,122 400,115 400,230"
              fill="#0f172a"
            />
            <polygon
              points="298,128 334,120 376,122 365,134 312,135"
              fill="#1e293b"
            />

            {/* Bottom Readability Gradient & Arcane Energy Streams */}
            <rect width="400" height="230" fill="url(#w2BottomShade)" />
            <path
              d="M -10 206 Q 140 176 270 202 T 410 184"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              opacity="0.38"
            />
            <path
              d="M 55 222 Q 205 194 395 212"
              fill="none"
              stroke="#818cf8"
              strokeWidth="1.5"
              opacity="0.32"
            />

            {/* Floating Rune Sparks */}
            <circle cx="52" cy="58" r="1.6" fill="#bae6fd" opacity="0.8" />
            <circle cx="132" cy="42" r="1.5" fill="#7dd3fc" opacity="0.7" />
            <circle cx="176" cy="84" r="1.8" fill="#38bdf8" opacity="0.75" />
          </svg>

          {/* Colossus Core Guardian Perched on Right Fortress Ledge */}
          <div className="pointer-events-none absolute right-2.5 top-5 z-10 drop-shadow-[0_8px_14px_rgba(0,0,0,0.95)]">
            <GolemSprite variant="colossus" size={78} locked={!world1Cleared} />
          </div>

          {/* Foreground Banner Content */}
          <div className="relative z-20 flex flex-col justify-between min-h-[168px]">
            {/* Top Tag Pill */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 border border-sky-300/45 backdrop-blur-xs text-[10px] font-extrabold tracking-widest text-sky-100 uppercase shadow-sm">
                <span>WORLD 2 · KATAKANA</span>
              </span>
              {!world1Cleared && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/65 border border-white/20 text-[9px] font-black tracking-wider text-slate-300 uppercase">
                  <Lock className="w-2.5 h-2.5 text-amber-300" />
                  <span>SEALED</span>
                </span>
              )}
            </div>

            {/* Title + Subtitle */}
            <div className="mt-7 pr-20">
              <h2 className="font-rpg text-[21px] leading-tight font-black tracking-wide text-white drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)]">
                KATAKANA CITADEL
              </h2>
              <p className="text-[11px] font-semibold text-slate-200/90 mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                {world1Cleared
                  ? 'Ancient stone fortress ruled by Golem Guardians (ア–ン)'
                  : 'Defeat Floor 10 Boss of Goblin Cavern to break the seal'}
              </p>
            </div>

            {/* Gold/Cyan Thin Divider Line with Center Diamond */}
            <div className="relative my-2.5 flex items-center">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-sky-300/60 via-amber-200/40 to-transparent" />
              <div className="mx-2 w-1.5 h-1.5 rotate-45 bg-sky-300 shadow-[0_0_6px_#38bdf8]" />
              <div className="h-[1px] flex-1 bg-gradient-to-l from-sky-300/60 via-amber-200/40 to-transparent" />
            </div>

            {/* Bottom Progress Bar + Glossy Pill Action Button */}
            <div className="flex items-end justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-extrabold text-slate-200 tabular-nums mb-1.5">
                  {world2FloorsCleared} / {CHAPTER_2_FLOORS.length} Floors
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/15 border border-white/15 overflow-hidden p-[1px]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-300 shadow-[0_0_10px_rgba(56,189,248,0.8)] transition-all duration-300"
                    style={{
                      width: `${world1Cleared ? Math.max(6, world2ProgressPct) : 0}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (world1Cleared) {
                    audioEngine.playConfirm();
                    onEnterKatakanaCitadel();
                  } else {
                    triggerLockedShake(
                      'world2',
                      'Locked! Defeat Floor 10 Boss of Goblin Cavern to unlock World 2.'
                    );
                  }
                }}
                className={`shrink-0 min-w-[94px] min-h-[38px] px-4 rounded-full font-rpg text-xs font-black tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  world1Cleared
                    ? 'bg-gradient-to-b from-[#7dd3fc] via-[#38bdf8] to-[#0284c7] border border-sky-100/90 text-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.65)] hover:brightness-110 active:scale-95'
                    : 'bg-white/15 border border-white/25 text-slate-300'
                }`}
              >
                {world1Cleared ? (
                  <span>ENTER</span>
                ) : (
                  <>
                    <Lock className="w-3 h-3" />
                    <span>LOCKED</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ================= WORLD 3: DAKUTEN MIRE (UNCHANGED) ================= */}
        <div
          className={`rounded-3xl p-4 bg-white/75 border-2 border-white/60 opacity-75 shadow-md ${
            shakeWorldId === 'world3' ? 'animate-node-shake' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-slate-200 border border-slate-300 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-slate-500" />
              </div>
              <div className="min-w-0">
                <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[9px] font-black uppercase tracking-wider">
                  WORLD 3 · DAKUTEN &amp; HANDAKUTEN
                </span>
                <h3 className="font-rpg text-sm font-bold text-slate-800 mt-0.5 truncate">
                  Dakuten Mire
                </h3>
                <p className="text-[11px] font-semibold text-slate-500 truncate">
                  Voiced Kana (がぎぐげご · ぱぴぷぺぽ)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                triggerLockedShake(
                  'world3',
                  'Locked! Complete Katakana Citadel (World 2) first.'
                )
              }
              className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-600 text-[10px] font-extrabold shrink-0 cursor-pointer"
            >
              LOCKED
            </button>
          </div>
        </div>

        {/* ================= WORLD 4: KANJI SANCTUARY (UNCHANGED) ================= */}
        <div
          className={`rounded-3xl p-4 bg-white/70 border-2 border-white/50 opacity-70 shadow-md ${
            shakeWorldId === 'world4' ? 'animate-node-shake' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-amber-100/70 border border-amber-200 flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5 text-amber-500" />
              </div>
              <div className="min-w-0">
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-black uppercase tracking-wider">
                  WORLD 4 · WORDS &amp; KANJI
                </span>
                <h3 className="font-rpg text-sm font-bold text-slate-800 mt-0.5 truncate">
                  Kanji Sanctuary
                </h3>
                <p className="text-[11px] font-semibold text-slate-500 truncate">
                  Core Vocabulary, Phrases &amp; First Kanji
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                triggerLockedShake(
                  'world4',
                  'Locked! Conquer the earlier Word Realms to reach Kanji Sanctuary.'
                )
              }
              className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-600 text-[10px] font-extrabold shrink-0 cursor-pointer"
            >
              LOCKED
            </button>
          </div>
        </div>

        {mapToast && (
          <div className="sticky bottom-2 z-40 px-4 py-2.5 rounded-2xl bg-indigo-950 text-amber-200 text-xs font-extrabold text-center shadow-xl border-2 border-amber-400">
            {mapToast}
          </div>
        )}
      </main>
    </div>
  );
}