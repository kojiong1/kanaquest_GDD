import React, { useState } from 'react';
import {
  Backpack,
  BookOpen,
  Crown,
  Flame,
  Home,
  Settings,
  ShoppingBag,
  Star,
  Trophy,
} from 'lucide-react';
import { HeroPortrait, PixelCoin } from './PixelSprites';
import { LobbyCampView } from './LobbyCampView';
import { GrimoireView } from './GrimoireView';
import { InventoryView } from './InventoryView';
import { ShopView } from './ShopView';
import { LeaderboardView } from './LeaderboardView';
import { FlashReviewModal } from './FlashReviewModal';
import { AudioDrillModal } from './AudioDrillModal';
import {
  DailyChestModal,
  DailyQuestModal,
  DailyStreakModal,
  HowToPlayModal,
  RankingLeagueModal,
  RegisterNameModal,
  SelectSpriteModal,
  SettingsModal,
} from './LobbyModals';
import { computeRank, getMasteredKanaCount } from '../data/kanaData';
import { AudioSettings, LobbyTab, PlayerState, SpriteId } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface LobbyScreenProps {
  player: PlayerState;
  takenNames: string[];
  audioSettings: AudioSettings;
  dailyChestClaimedToday: boolean;
  onRegisterUsername: (name: string) => void;
  onSaveAvatar: (spriteId: SpriteId) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onClaimDailyQuest: () => void;
  onClaimDailyChest: () => void;
  onKanaSuccess: (kanaChar: string) => void;
  onBuyPotion: () => void;
  onBuyScroll: () => void;
  onBuyBladeUpgrade: (cost: number) => void;
  onSellPotion: (sellPrice: number) => void;
  onSellScroll: (sellPrice: number) => void;
  onSellStarterBlade: (sellPrice: number) => void;
  onOpenTower: () => void;
}

export function LobbyScreen({
  player,
  takenNames,
  audioSettings,
  dailyChestClaimedToday,
  onRegisterUsername,
  onSaveAvatar,
  onVolumeChange,
  onToggleMute,
  onClaimDailyQuest,
  onClaimDailyChest,
  onKanaSuccess,
  onBuyPotion,
  onBuyScroll,
  onBuyBladeUpgrade,
  onSellPotion,
  onSellScroll,
  onSellStarterBlade,
  onOpenTower,
}: LobbyScreenProps) {
  const [activeTab, setActiveTab] = useState<LobbyTab>('CAMP');
  const [showRegisterModal, setShowRegisterModal] = useState(!player.registeredUsername);
  const [showSpriteModal, setShowSpriteModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHowToPlayModal, setShowHowToPlayModal] = useState(false);
  const [showRankingModal, setShowRankingModal] = useState(false);
  const [showDailyQuestModal, setShowDailyQuestModal] = useState(false);
  const [showDailyChestModal, setShowDailyChestModal] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showAudioDrillModal, setShowAudioDrillModal] = useState(false);
  const [lobbyToast, setLobbyToast] = useState<string | null>(null);

  const masteredCount = getMasteredKanaCount(player.kanaMastery);
  const rank = computeRank(player.level, masteredCount, player.chapter1Cleared);
  const dailyComplete = player.dailyQuestProgress >= 5;

  // XP bar percentage within current level
  const xpForNextLevel = player.level * 100;
  const xpPct = Math.max(8, Math.min(100, Math.round(((player.xp % xpForNextLevel) / xpForNextLevel) * 100)));

  const triggerToast = (msg: string) => {
    setLobbyToast(msg);
    window.setTimeout(() => setLobbyToast(null), 2600);
  };

  const ensureRegistered = (action: () => void) => {
    if (!player.registeredUsername) {
      setShowRegisterModal(true);
      return;
    }
    action();
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-gradient-to-b from-[#0b2566] via-[#10348a] to-[#081b4d] overflow-hidden">
      {/* Subtle Diagonal Diamond / Grid Pattern Texture for Royal-Sapphire Lobby */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-20"
        aria-hidden="true"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 28px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 28px)',
        }}
      />

      {/* ================= SOLID TOP HEADER BANNER ================= */}
      <header className="relative z-30 shrink-0 w-full bg-gradient-to-b from-[#1746a2] via-[#10337d] to-[#0a225c] border-b-2 border-[#3b82f6]/50 px-2.5 py-2 shadow-[0_6px_16px_rgba(4,12,38,0.65)] flex items-center justify-between gap-2">
        {/* Left: Framed Portrait (No Rank Badge) */}
        <button
          type="button"
          onClick={() => {
            audioEngine.playTick();
            setShowSpriteModal(true);
          }}
          aria-label="Change Avatar"
          className="w-11 h-11 rounded-lg bg-[#e2e8f0] border-2 border-white shadow-[0_2px_6px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0 hover:scale-105 transition-transform cursor-pointer"
        >
          <HeroPortrait spriteId={player.selectedAvatar} size={32} />
        </button>

        {/* Center-Left: Player Name stacked directly above Level Star + XP Bar */}
        <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
          <span className="text-xs font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] truncate leading-tight pl-1">
            {player.registeredUsername ?? 'Your Name'}
          </span>

          <div className="relative flex items-center w-full max-w-[95px]">
            <div className="relative z-10 w-8 h-8 flex items-center justify-center shrink-0 -mr-2.5">
              <Star className="w-8 h-8 text-amber-400 fill-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]" />
              <span className="absolute text-[11px] font-black text-amber-950 tabular-nums pt-0.5">
                {player.level}
              </span>
            </div>
            <div className="flex-1 h-4 rounded-r-lg bg-[#061338] border border-blue-300/40 p-0.5 shadow-inner overflow-hidden">
              <div
                className="h-full rounded-r-sm bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-300 transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Currency & Streak Capsules + Settings */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="h-7 px-2 rounded-md bg-[#061338]/95 border border-blue-300/30 flex items-center gap-1 text-[11px] font-extrabold text-white tabular-nums shadow-inner">
            <PixelCoin size={14} />
            <span>{player.gold.toLocaleString()}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              setShowStreakModal(true);
            }}
            aria-label="View Daily Streak"
            className="h-7 px-2 rounded-md bg-[#061338]/95 hover:bg-[#0d2463] border border-blue-300/30 flex items-center gap-1 text-[11px] font-extrabold text-orange-300 tabular-nums shadow-inner active:scale-95 transition-all cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
            <span>{player.dailyStreak}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTick();
              setShowSettingsModal(true);
            }}
            aria-label="Audio Settings"
            className="w-8 h-8 rounded-lg bg-[#061338]/90 hover:bg-[#0d2463] border border-blue-300/35 flex items-center justify-center text-white active:scale-95 transition-all cursor-pointer shrink-0 shadow-inner"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ================= SUB-HEADER RIBBONS (2 PILL BUTTONS) ================= */}
      <div className="relative z-20 shrink-0 px-3 pt-2 pb-1.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            audioEngine.playTick();
            setShowRankingModal(true);
          }}
          className="min-h-[36px] px-3 py-1 rounded-full bg-[#081b4d]/90 hover:bg-[#133894] border border-white/20 flex items-center justify-between gap-1.5 text-white transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <span className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-wide truncate">
            <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>RANKING / LEAGUE</span>
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[9px] font-extrabold shrink-0">
            {rank}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playTick();
            setShowDailyQuestModal(true);
          }}
          className="relative min-h-[36px] px-3 py-1 rounded-full bg-[#081b4d]/90 hover:bg-[#133894] border border-white/20 flex items-center justify-between gap-1.5 text-white transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <span className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-wide truncate">
            <Crown className="w-3.5 h-3.5 text-purple-300 shrink-0" />
            <span>DAILY QUEST</span>
          </span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold shrink-0 tabular-nums ${
              player.dailyQuestClaimed
                ? 'bg-emerald-400 text-emerald-950'
                : dailyComplete
                ? 'bg-amber-400 text-amber-950 animate-pulse'
                : 'bg-white/15 text-blue-100'
            }`}
          >
            {player.dailyQuestClaimed ? 'DONE' : `${Math.min(5, player.dailyQuestProgress)}/5`}
          </span>
        </button>
      </div>

      {/* ================= MAIN TAB CONTENT ================= */}
      <main className="flex-1 min-h-0 relative overflow-hidden z-10">
        {activeTab === 'CAMP' && (
          <LobbyCampView
            player={player}
            dailyChestClaimedToday={dailyChestClaimedToday}
            onOpenHowToPlay={() => setShowHowToPlayModal(true)}
            onOpenDailyChest={() => setShowDailyChestModal(true)}
            onOpenTower={() => ensureRegistered(onOpenTower)}
            onOpenReview={() => ensureRegistered(() => setShowReviewModal(true))}
            onOpenAudioDrill={() => ensureRegistered(() => setShowAudioDrillModal(true))}
          />
        )}
        {activeTab === 'GRIMOIRE' && <GrimoireView kanaMastery={player.kanaMastery} />}
        {activeTab === 'INVENTORY' && <InventoryView player={player} />}
        {activeTab === 'SHOP' && (
          <ShopView
            player={player}
            onBuyPotion={onBuyPotion}
            onBuyScroll={onBuyScroll}
            onBuyBladeUpgrade={onBuyBladeUpgrade}
            onSellPotion={onSellPotion}
            onSellScroll={onSellScroll}
            onSellStarterBlade={onSellStarterBlade}
          />
        )}
        {activeTab ==='LEADERBOARD' && <LeaderboardView player={player} />}

        {lobbyToast && (
          <div className="absolute top-2 left-3 right-3 z-40 flex justify-center pointer-events-none">
            <div className="px-4 py-2 rounded-2xl bg-white text-indigo-950 text-xs font-extrabold shadow-xl border-2 border-amber-400 text-center">
              {lobbyToast}
            </div>
          </div>
        )}
      </main>

      {/* ================= BALANCED 5-TAB BOTTOM NAVIGATION BAR ================= */}
      <nav
        aria-label="Main Navigation"
        className="h-[68px] shrink-0 bg-[#081b4d]/95 border-t border-white/15 grid grid-cols-5 px-1.5 items-center gap-1 z-30"
      >
        {(
          [
            { id: 'GRIMOIRE', label: 'GRIMOIRE', icon: BookOpen, isLobby: false },
            { id: 'CAMP', label: 'LOBBY', icon: Home, isLobby: true },
            { id: 'INVENTORY', label: 'INVENTORY', icon: Backpack, isLobby: false },
            { id: 'SHOP', label: 'STORE', icon: ShoppingBag, isLobby: false },
            { id: 'LEADERBOARD', label: 'RANKING', icon: Trophy, isLobby: false },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          if (tab.isLobby) {
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioEngine.playTick();
                  setActiveTab('CAMP');
                }}
                className={`h-[56px] rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer shadow-md ${
                  active
                    ? 'bg-gradient-to-b from-sky-400 to-blue-600 border-white text-white -mt-1.5 shadow-lg'
                    : 'bg-[#10348a]/70 border-white/25 text-blue-100 hover:brightness-110'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-extrabold tracking-tight">{tab.label}</span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                audioEngine.playTick();
                setActiveTab(tab.id);
              }}
              className={`h-14 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                active
                  ? 'bg-sky-500/25 border border-sky-300/60 text-amber-300'
                  : 'text-blue-100/80 hover:text-white'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[9px] font-extrabold tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ================= MODALS ================= */}
      {showRegisterModal && (
        <RegisterNameModal
          takenNames={takenNames}
          onRegister={(name) => {
            onRegisterUsername(name);
            setShowRegisterModal(false);
          }}
          onClose={() => setShowRegisterModal(false)}
        />
      )}

      {showSpriteModal && (
        <SelectSpriteModal
          player={player}
          onSave={(spriteId) => {
            onSaveAvatar(spriteId);
            setShowSpriteModal(false);
          }}
          onClose={() => setShowSpriteModal(false)}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          audioSettings={audioSettings}
          onVolumeChange={onVolumeChange}
          onToggleMute={onToggleMute}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {showHowToPlayModal && (
        <HowToPlayModal onClose={() => setShowHowToPlayModal(false)} />
      )}

      {showRankingModal && (
        <RankingLeagueModal
          player={player}
          onClose={() => setShowRankingModal(false)}
        />
      )}

      {showDailyQuestModal && (
        <DailyQuestModal
          player={player}
          onClaim={onClaimDailyQuest}
          onClose={() => setShowDailyQuestModal(false)}
        />
      )}

      {showDailyChestModal && (
        <DailyChestModal
          claimedToday={dailyChestClaimedToday}
          dailyStreak={player.dailyStreak}
          onClaim={onClaimDailyChest}
          onClose={() => setShowDailyChestModal(false)}
        />
      )}

      {showStreakModal && (
        <DailyStreakModal
          dailyStreak={player.dailyStreak}
          onClose={() => setShowStreakModal(false)}
        />
      )}

      {showReviewModal && (
        <FlashReviewModal
          player={player}
          onKanaSuccess={onKanaSuccess}
          onClose={() => setShowReviewModal(false)}
        />
      )}

      {showAudioDrillModal && (
        <AudioDrillModal
          player={player}
          onKanaSuccess={onKanaSuccess}
          onClose={() => setShowAudioDrillModal(false)}
        />
      )}
    </div>
  );
}