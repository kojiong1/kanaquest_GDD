import React, { useState } from 'react';
import {
  Backpack,
  BookOpen,
  Check,
  Crown,
  Flame,
  Gift,
  HelpCircle,
  Lock,
  ScrollText,
  Shield,
  ShieldAlert,
  Sparkles,
  Sword,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { HeroSprite, PixelCoin } from './PixelSprites';
import {
  ALL_KANA,
  FIXED_BASE_ATK,
  RANK_ORDER,
  SPRITE_ROSTER,
  computeRank,
  getMasteredKanaCount,
  getXpToNextLevel,
  isSpriteUnlocked,
} from '../data/kanaData';
import { AudioSettings, PlayerState, SpriteId } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

export function RegisterNameModal({
  takenNames,
  onRegister,
  onClose,
}: {
  takenNames: string[];
  onRegister: (name: string) => void;
  onClose: () => void;
}) {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 14);
    setInput(sanitized);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[a-zA-Z0-9]{3,14}$/.test(input)) {
      audioEngine.playError();
      setError('Name must be 3–14 English letters or digits (A-Z, 0-9).');
      return;
    }

    const isTaken = takenNames.some((n) => n.toLowerCase() === input.toLowerCase());
    if (isTaken) {
      audioEngine.playError();
      setError(`"${input}" is already taken! Try another name.`);
      return;
    }

    audioEngine.playConfirm();
    onRegister(input);
  };

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] bg-white text-slate-900 rounded-3xl p-5 shadow-[0_18px_42px_rgba(12,8,44,0.5)] border-2 border-white">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h2 className="font-rpg text-base font-bold text-indigo-950 tracking-wide">
              PLAYER NAME
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Choose your permanent adventurer nickname
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="student-name-input"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              Nickname (A–Z, 0–9 · 3–14 characters)
            </label>
            <input
              id="student-name-input"
              type="text"
              value={input}
              onChange={handleChange}
              placeholder="e.g. Akira07"
              autoFocus
              maxLength={14}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none text-sm font-bold text-slate-900 placeholder:text-slate-400 tracking-wide"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-[11px] leading-relaxed font-medium text-slate-500">
            Note: Your nickname is permanent once confirmed and appears on your profile badge.
          </p>

          <button
            type="submit"
            className="w-full min-h-[46px] py-2.5 px-4 rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-sm font-bold tracking-wider hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer shadow-md"
          >
            CONFIRM NAME
          </button>
        </form>
      </div>
    </div>
  );
}

export function SelectSpriteModal({
  player,
  onSave,
  onClose,
}: {
  player: PlayerState;
  onSave: (spriteId: SpriteId) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<SpriteId>(player.selectedAvatar);

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="w-full max-w-[396px] bg-white text-slate-900 rounded-3xl p-4 max-h-[92dvh] flex flex-col shadow-[0_18px_42px_rgba(12,8,44,0.5)] border-2 border-white">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-rpg text-base font-bold text-indigo-950 tracking-wide">
              CHOOSE AVATAR
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Pick your favorite hero or unlocked character
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2x4 Grid */}
        <div className="grid grid-cols-4 gap-2 overflow-y-auto kana-scroll pr-0.5 py-1">
          {SPRITE_ROSTER.map((sprite) => {
            const unlocked = isSpriteUnlocked(sprite.id, player);
            const selected = draft === sprite.id;

            return (
              <button
                key={sprite.id}
                type="button"
                onClick={() => {
                  if (!unlocked) {
                    audioEngine.playError();
                    return;
                  }
                  audioEngine.playTick();
                  setDraft(sprite.id);
                }}
                className={`relative flex flex-col items-center p-1.5 rounded-2xl border-2 transition-all text-center ${
                  !unlocked
                    ? 'bg-slate-100 border-slate-200 cursor-not-allowed opacity-75'
                    : selected
                    ? 'bg-indigo-50 border-orange-500 shadow-md cursor-pointer'
                    : 'bg-slate-50 border-slate-200 hover:border-indigo-300 cursor-pointer'
                }`}
              >
                <div className="relative h-14 w-full flex items-center justify-center">
                  <HeroSprite
                    spriteId={sprite.id}
                    size={34}
                    locked={!unlocked}
                    animate={selected}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full bg-white/95 border border-slate-300 flex items-center justify-center shadow-xs">
                        <Lock className="w-3.5 h-3.5 text-slate-600" />
                      </div>
                    </div>
                  )}
                  {selected && unlocked && (
                    <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-orange-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <span className="mt-1 text-[10px] font-extrabold leading-tight text-slate-900 line-clamp-1">
                  {sprite.name}
                </span>
                <span className="mt-0.5 text-[9px] font-semibold leading-tight text-slate-500 line-clamp-2 min-h-[22px]">
                  {unlocked ? sprite.subtitle : sprite.unlockRequirement}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playConfirm();
            onSave(draft);
          }}
          className="mt-3 w-full min-h-[46px] py-2.5 rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-sm font-bold tracking-wider hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer shadow-md"
        >
          SAVE AVATAR
        </button>
      </div>
    </div>
  );
}

export function SettingsModal({
  audioSettings,
  onVolumeChange,
  onToggleMute,
  onClose,
}: {
  audioSettings: AudioSettings;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[360px] bg-white text-slate-900 rounded-3xl p-5 shadow-[0_18px_42px_rgba(12,8,44,0.5)] border-2 border-white">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="font-rpg text-base font-bold text-indigo-950 tracking-wide">
            AUDIO SETTINGS
          </h2>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 mb-2">
              <span className="tracking-wide">MASTER VOLUME</span>
              <span className="tabular-nums text-indigo-600">
                {audioSettings.muted ? '0%' : `${audioSettings.volume}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={audioSettings.volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Master Volume"
              className="w-full accent-orange-500 cursor-pointer h-2"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              onToggleMute();
            }}
            className={`w-full min-h-[46px] py-2.5 px-4 rounded-2xl border-2 border-b-4 flex items-center justify-center gap-2 text-sm font-extrabold transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
              audioSettings.muted
                ? 'bg-emerald-500 border-emerald-700 text-white'
                : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
            }`}
          >
            {audioSettings.muted ? (
              <>
                <Volume2 className="w-4 h-4" />
                <span>UNMUTE AUDIO</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-rose-500" />
                <span>MUTE AUDIO</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CampInventoryModal({
  player,
  onClose,
}: {
  player: PlayerState;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'EQUIPMENT' | 'USE'>('EQUIPMENT');

  const upgradeCount = Math.floor(player.attackBonus / 4);
  const totalAtk = FIXED_BASE_ATK + player.attackBonus;

  const equippedWeaponName =
    upgradeCount === 0
      ? "Student's Wooden Blade"
      : upgradeCount === 1
      ? 'Tempered Iron Blade +1'
      : upgradeCount === 2
      ? 'Runed Steel Blade +2'
      : `Astral Kana Blade +${upgradeCount}`;

  const equipmentItems = [
    {
      id: 'active_weapon',
      name: equippedWeaponName,
      atkBadge: `+${player.attackBonus} ATK`,
      equipped: true,
      description:
        upgradeCount > 0
          ? `Upgraded at the Store (${totalAtk} total strike ATK in tower combat).`
          : `Practice blade (${totalAtk} total strike ATK). Upgrade in the Store for +4 ATK per tier.`,
      icon: Sword,
      iconBg: 'bg-amber-100 text-amber-600',
    },
    ...(upgradeCount > 0 && player.starterBladeOwned
      ? [
          {
            id: 'starter_blade',
            name: "Student's Wooden Blade",
            atkBadge: '+0 ATK',
            equipped: false,
            description:
              'Your original practice blade in storage. Can be sold in the Store.',
            icon: Swords,
            iconBg: 'bg-slate-100 text-slate-600',
          },
        ]
      : []),
    {
      id: 'apprentice_gear',
      name: 'Apprentice Academy Cloak',
      atkBadge: '+0 ATK',
      equipped: true,
      description:
        'Lightweight traveler outfit carrying your Kana Grimoire and battle bag.',
      icon: Shield,
      iconBg: 'bg-sky-100 text-sky-600',
    },
  ];

  const consumableItems = [
    {
      id: 'potion',
      name: 'Health Potion',
      qty: player.potions,
      description:
        'Restores +50 HP during tower combat from the BAG drawer without spending your turn.',
      icon: Flame,
      iconBg: 'bg-emerald-100 text-emerald-600',
      qtyColor: 'bg-emerald-100 text-emerald-800',
    },
    {
      id: 'scroll',
      name: 'Hint Scroll',
      qty: player.hintScrolls,
      description:
        'Eliminates 2 incorrect Romaji choices on the current Kana card without spending your turn.',
      icon: ScrollText,
      iconBg: 'bg-sky-100 text-sky-600',
      qtyColor: 'bg-sky-100 text-sky-800',
    },
  ];

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="w-full max-w-[392px] bg-white text-slate-900 rounded-3xl p-4 max-h-[88dvh] flex flex-col shadow-[0_18px_42px_rgba(12,8,44,0.5)] border-2 border-white">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Backpack className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-rpg text-base font-bold text-indigo-950 tracking-wide">
                INVENTORY
              </h2>
              <p className="text-xs font-medium text-slate-500">Gear &amp; battle items</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs: EQUIPMENT & USE */}
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mb-3 shrink-0">
          {(
            [
              { id: 'EQUIPMENT', label: 'EQUIPMENT' },
              { id: 'USE', label: 'USE' },
            ] as const
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setActiveTab(tab.id);
                }}
                className={`min-h-[38px] py-1.5 rounded-lg font-rpg text-xs font-bold tracking-wider transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5 overflow-y-auto kana-scroll pr-0.5">
          {activeTab === 'EQUIPMENT'
            ? equipmentItems.map((gear) => {
                const Icon = gear.icon;
                return (
                  <div
                    key={gear.id}
                    className={`rounded-2xl border-2 p-3 flex items-start gap-3 ${
                      gear.equipped
                        ? 'bg-amber-50/60 border-amber-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${gear.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900 truncate">
                          {gear.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full bg-amber-200 text-[10px] font-extrabold text-amber-950 shrink-0 tabular-nums">
                          {gear.atkBadge}
                        </span>
                      </div>
                      <div className="mt-1">
                        {gear.equipped ? (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-[10px] font-extrabold text-emerald-700 uppercase">
                            EQUIPPED
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-slate-200 text-[10px] font-bold text-slate-600 uppercase">
                            OWNED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-snug mt-1.5 font-medium">
                        {gear.description}
                      </p>
                    </div>
                  </div>
                );
              })
            : consumableItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-3 flex items-start gap-3"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${item.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900 truncate">
                          {item.name}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 tabular-nums ${item.qtyColor}`}
                        >
                          QTY: {item.qty}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-snug mt-1.5 font-medium">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
}

export function HowToPlayModal({ onClose }: { onClose: () => void }) {
  const steps = [
    {
      icon: BookOpen,
      iconBg: 'bg-orange-100 text-orange-600',
      title: '1. Study Scrolls Before Battle',
      text: 'Each teaching floor opens with a Study Scroll showing the characters, mnemonics, audio pronunciation, and a zero-risk 3-prompt warm-up.',
    },
    {
      icon: Sword,
      iconBg: 'bg-indigo-100 text-indigo-600',
      title: '2. Read Kana & Strike!',
      text: 'Pick the matching Romaji for the Japanese card on the left. Every correct answer strikes the Goblin and counts down its attack turn!',
    },
    {
      icon: Crown,
      iconBg: 'bg-cyan-100 text-cyan-600',
      title: '3. Climb All 10 Floors',
      text: 'Defeat 5 stages per floor, pass Approval Trials on Floors 5 & 10, and unseal Katakana Mode!',
    },
  ];

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] bg-white text-slate-900 rounded-3xl p-5 shadow-[0_18px_42px_rgba(12,8,44,0.5)] border-2 border-white">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h2 className="font-rpg text-base font-bold text-indigo-950 tracking-wide">
              HOW TO PLAY
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-start gap-3"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${step.iconBg}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900">{step.title}</h3>
                  <p className="text-xs text-slate-600 font-medium leading-snug mt-0.5">
                    {step.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playConfirm();
            onClose();
          }}
          className="mt-4 w-full min-h-[44px] rounded-2xl bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-blue-700 border-b-4 text-white font-rpg text-sm font-bold tracking-wide hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer"
        >
          GOT IT!
        </button>
      </div>
    </div>
  );
}

export function RankingLeagueModal({
  player,
  onClose,
}: {
  player: PlayerState;
  onClose: () => void;
}) {
  const masteredCount = getMasteredKanaCount(player.kanaMastery);
  const rank = computeRank(player.level, masteredCount, player.chapter1Cleared);
  const xpNeeded = getXpToNextLevel(player.level);
  const xpPct = Math.min(100, Math.round((player.xp / xpNeeded) * 100));

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] bg-white text-slate-900 rounded-3xl p-5 shadow-[0_18px_42px_rgba(12,8,44,0.5)] border-2 border-white">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-rpg text-base font-bold text-indigo-950 tracking-wide">
                RANKING &amp; LEAGUE
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Your Kana mastery &amp; tower rank
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Highlight Card */}
        <div className="rounded-2xl bg-gradient-to-r from-[#3b338c] to-[#5b4fc7] text-white p-4 mb-3 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                Current League Rank
              </span>
              <div className="font-rpg text-3xl font-bold text-amber-300 leading-tight">
                Rank {rank}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-indigo-100">Level {player.level}</div>
              <div className="text-[11px] font-semibold text-amber-200 tabular-nums">
                {player.slimesDefeated} Monsters Defeated
              </div>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-indigo-100 mb-1 tabular-nums">
              <span>XP Progress</span>
              <span>
                {player.xp} / {xpNeeded} XP
              </span>
            </div>
            <div className="h-2.5 bg-black/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-300 to-orange-400 rounded-full transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mastery Summary */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-center">
            <div className="text-[11px] font-bold text-slate-500">Kana Mastered</div>
            <div className="font-rpg text-lg font-bold text-indigo-900 tabular-nums">
              {masteredCount} / {ALL_KANA.length}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-center">
            <div className="text-[11px] font-bold text-slate-500">Tower Floors</div>
            <div className="font-rpg text-lg font-bold text-emerald-600 tabular-nums">
              {player.highestFloorCleared} / 10
            </div>
          </div>
        </div>

        {/* Tier Ladder */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3">
          <div className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
            League Tiers
          </div>
          <div className="grid grid-cols-7 gap-1">
            {RANK_ORDER.map((tier) => {
              const isCurrent = tier === rank;
              return (
                <div
                  key={tier}
                  className={`py-1.5 rounded-xl text-center font-rpg text-xs font-bold ${
                    isCurrent
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-500'
                  }`}
                >
                  {tier}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DailyQuestModal({
  player,
  onClaim,
  onClose,
}: {
  player: PlayerState;
  onClaim: () => void;
  onClose: () => void;
}) {
  const progress = Math.min(5, player.dailyQuestProgress);
  const complete = progress >= 5;
  const pct = Math.round((progress / 5) * 100);

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[360px] bg-white text-slate-900 rounded-3xl p-5 shadow-[0_18px_42px_rgba(12,8,44,0.5)] border-2 border-white">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
              <Crown className="w-5 h-5" />
            </div>
            <h2 className="font-rpg text-base font-bold text-indigo-950 tracking-wide">
              DAILY QUEST
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-4 mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-sm font-extrabold text-slate-900">Defeat 5 Monsters</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold flex items-center gap-1">
              <PixelCoin size={12} /> +50G
            </span>
          </div>

          <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-1.5 text-xs font-bold text-slate-500 text-right tabular-nums">
            {progress} / 5 Monsters Defeated
          </div>
        </div>

        {player.dailyQuestClaimed ? (
          <div className="w-full min-h-[46px] rounded-2xl bg-emerald-100 text-emerald-700 font-rpg text-sm font-bold flex items-center justify-center gap-2">
            <Check className="w-4 h-4 stroke-[3]" />
            <span>REWARD CLAIMED</span>
          </div>
        ) : complete ? (
          <button
            type="button"
            onClick={() => {
              audioEngine.playCoin();
              onClaim();
            }}
            className="w-full min-h-[46px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-sm font-bold tracking-wider hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer shadow-md"
          >
            CLAIM +50 GOLD
          </button>
        ) : (
          <div className="w-full min-h-[44px] rounded-2xl bg-slate-100 text-slate-500 font-bold text-xs flex items-center justify-center">
            Defeat {5 - progress} more monster{5 - progress === 1 ? '' : 's'} in the Tower!
          </div>
        )}
      </div>
    </div>
  );
}

export function DailyChestModal({
  claimedToday,
  dailyStreak,
  onClaim,
  onClose,
}: {
  claimedToday: boolean;
  dailyStreak: number;
  onClaim: () => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 bg-[#1a1545]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[350px] bg-white text-slate-900 rounded-3xl p-5 text-center shadow-[0_18px_42px_rgba(12,8,44,0.5)] border-2 border-white">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 flex items-center justify-center text-white shadow-lg mb-3">
          <Gift className="w-8 h-8" />
        </div>

        <h2 className="font-rpg text-lg font-bold text-indigo-950">DAILY CHEST</h2>
        <p className="text-xs font-bold text-orange-600 mt-0.5">
          Day {dailyStreak} Streak Bonus
        </p>

        <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-center gap-4 text-xs font-extrabold">
          <span className="flex items-center gap-1.5 text-amber-700">
            <PixelCoin size={14} /> +30 Gold
          </span>
          <span className="text-slate-300">·</span>
          <span className="flex items-center gap-1 text-emerald-700">
            <Flame className="w-4 h-4 text-emerald-500" /> +1 Potion
          </span>
        </div>

        {claimedToday ? (
          <div className="mt-4 w-full min-h-[46px] rounded-2xl bg-emerald-100 text-emerald-700 font-rpg text-sm font-bold flex items-center justify-center gap-1.5">
            <Check className="w-4 h-4 stroke-[3]" />
            <span>CLAIMED TODAY</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              audioEngine.playCoin();
              onClaim();
            }}
            className="mt-4 w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-sm font-bold tracking-wider hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>OPEN CHEST</span>
          </button>
        )}
      </div>
    </div>
  );
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function DailyStreakModal({
  dailyStreak,
  onClose,
}: {
  dailyStreak: number;
  onClose: () => void;
}) {
  const jsDay = new Date().getDay();
  const todayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const activeCountThisWeek = Math.min(todayIdx + 1, Math.max(1, dailyStreak));

  return (
    <div className="absolute inset-0 z-50 bg-[#081b4d]/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[360px] bg-white text-slate-900 rounded-3xl p-5 text-center shadow-[0_18px_42px_rgba(8,27,77,0.55)] border-2 border-white">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              onClose();
            }}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-lg mb-3">
          <Flame className="w-9 h-9 fill-yellow-200 text-white" />
        </div>

        <h2 className="font-rpg text-xl font-bold text-indigo-950">
          🔥 {dailyStreak} {dailyStreak === 1 ? 'Day' : 'Days'} Streak!
        </h2>
        <p className="text-xs font-bold text-orange-600 mt-1">
          Keep practicing Japanese Kana every day!
        </p>

        {/* 7-Day Visual Checkmark Tracker (Mon–Sun) */}
        <div className="mt-4 rounded-2xl bg-slate-50 border-2 border-slate-200 p-3">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
            Weekly Practice Tracker
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {WEEK_DAYS.map((day, idx) => {
              const isToday = idx === todayIdx;
              const isChecked =
                dailyStreak >= 7
                  ? idx <= todayIdx
                  : idx <= todayIdx && todayIdx - idx < activeCountThisWeek;

              return (
                <div key={day} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                      isChecked
                        ? isToday
                          ? 'bg-orange-500 border-orange-600 text-white shadow-sm'
                          : 'bg-emerald-500 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 text-slate-300'
                    }`}
                  >
                    {isChecked ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-slate-200" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-extrabold ${
                      isToday
                        ? 'text-orange-600'
                        : isChecked
                        ? 'text-slate-800'
                        : 'text-slate-400'
                    }`}
                  >
                    {day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-3 text-xs font-medium text-slate-600 leading-relaxed">
          Even 5 minutes a day locks in Hiragana and Katakana memory for good. You&apos;ve got this!
        </p>

        <button
          type="button"
          onClick={() => {
            audioEngine.playConfirm();
            onClose();
          }}
          className="mt-4 w-full min-h-[44px] rounded-2xl bg-gradient-to-b from-[#ffb703] to-[#f97316] border-2 border-[#ea580c] border-b-4 text-white font-rpg text-sm font-bold tracking-wider hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer shadow-md"
        >
          KEEP IT UP!
        </button>
      </div>
    </div>
  );
}

