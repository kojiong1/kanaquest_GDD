import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { TitleScreen } from './components/TitleScreen';
import { IntroCutscene } from './components/IntroCutscene';
import { LobbyScreen } from './components/LobbyScreen';
import { WorldMapScreen } from './components/WorldMapScreen';
import { HiraganaTowerScreen } from './components/HiraganaTowerScreen';
import { BattleScreen } from './components/BattleScreen';
import {
  DEFAULT_PLAYER_STATE,
  FIXED_MAX_HP,
  getXpToNextLevel,
  PRESEEDED_TAKEN_NAMES,
} from './data/kanaData';
import { AudioSettings, PlayerState, SpriteId, TowerFloor, TowerStageConfig } from './types/game';

type Screen = 'TITLE' | 'INTRO' | 'LOBBY' | 'WORLD_MAP' | 'HIRAGANA_TOWER' | 'BATTLE';

const STORE_KEY = 'kanaquest.player.v2';
const AUDIO_KEY = 'kanaquest.audio';

function loadAudioSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(AUDIO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AudioSettings;
      if (typeof parsed.volume === 'number' && typeof parsed.muted === 'boolean') return parsed;
    }
  } catch {
    // fall through to defaults
  }
  return { volume: 70, muted: false };
}

function loadPlayer(): PlayerState | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as PlayerState;
    if (typeof p.level !== 'number' || typeof p.xp !== 'number' || typeof p.hp !== 'number') {
      return null;
    }
    return { ...DEFAULT_PLAYER_STATE, ...p };
  } catch {
    return null;
  }
}

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] w-full bg-[#16123b] flex justify-center">
      <div className="max-w-[430px] w-full h-[100dvh] mx-auto relative overflow-hidden shadow-2xl flex flex-col">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('TITLE');
  const [player, setPlayer] = useState<PlayerState | null>(() => loadPlayer());
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => loadAudioSettings());
  const [battle, setBattle] = useState<{ floor: number; stage: number } | null>(null);

  useEffect(() => {
    if (player) {
      localStorage.setItem(STORE_KEY, JSON.stringify(player));
    }
  }, [player]);

  useEffect(() => {
    localStorage.setItem(AUDIO_KEY, JSON.stringify(audioSettings));
  }, [audioSettings]);

  const takenNames = [...PRESEEDED_TAKEN_NAMES];

  const startNewGame = () => {
    setPlayer({ ...DEFAULT_PLAYER_STATE, lastActiveDate: new Date().toISOString().slice(0, 10) });
    setScreen('INTRO');
  };

  const continueGame = () => {
    if (player) setScreen('LOBBY');
  };

  const updatePlayer = useCallback((patch: Partial<PlayerState>) => {
    setPlayer((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const handleStageVictory = useCallback(
    (
      floor: TowerFloor,
      stage: TowerStageConfig,
      remainingPlayerHp: number
    ): {
      leveledUp: boolean;
      newLevel: number;
      unlockedKingSlime: boolean;
      unlockedAzureSlime: boolean;
    } => {
      const current = player ?? DEFAULT_PLAYER_STATE;

      let xp = current.xp + stage.rewardXp;
      let level = current.level;
      let leveledUp = false;
      while (xp >= getXpToNextLevel(level)) {
        xp -= getXpToNextLevel(level);
        level += 1;
        leveledUp = true;
      }

      const stageKey = floor.floor;
      const prevStages = current.floorStagesCleared[stageKey] ?? 0;
      const nextStages = Math.max(prevStages, stage.stage);
      const floorComplete = nextStages >= 5;

      const nextFloorCleared = floorComplete
        ? Math.max(current.highestFloorCleared, floor.floor)
        : current.highestFloorCleared;
      const chapter1Cleared = current.chapter1Cleared || nextFloorCleared >= 10;

      const prevDefeats = current.slimesDefeated;
      const unlockedAzureSlime = prevDefeats < 5 && prevDefeats + 1 >= 5;
      const unlockedKingSlime = !current.chapter1Cleared && chapter1Cleared;

      setPlayer({
        ...current,
        level,
        xp,
        gold: current.gold + stage.rewardGold,
        hp: leveledUp ? FIXED_MAX_HP : Math.max(1, remainingPlayerHp),
        slimesDefeated: prevDefeats + 1,
        highestFloorCleared: nextFloorCleared,
        floorStagesCleared: { ...current.floorStagesCleared, [stageKey]: nextStages },
        chapter1Cleared,
      });

      return { leveledUp, newLevel: level, unlockedKingSlime, unlockedAzureSlime };
    },
    [player]
  );

  if (!player) {
    return (
      <PhoneFrame>
        <TitleScreen
          hasExistingSave={false}
          onStart={startNewGame}
          onReplayIntro={() => setScreen('INTRO')}
        />
      </PhoneFrame>
    );
  }

  if (screen === 'INTRO') {
    return (
      <PhoneFrame>
        <IntroCutscene
          selectedAvatar={player.selectedAvatar as SpriteId}
          onComplete={() => setScreen('LOBBY')}
        />
      </PhoneFrame>
    );
  }

  if (screen === 'WORLD_MAP') {
    return (
      <PhoneFrame>
        <WorldMapScreen
          player={player}
          onBackToCamp={() => setScreen('LOBBY')}
          onEnterHiraganaTower={() => setScreen('HIRAGANA_TOWER')}
        />
      </PhoneFrame>
    );
  }

  if (screen === 'HIRAGANA_TOWER') {
    return (
      <PhoneFrame>
        <HiraganaTowerScreen
          player={player}
          onBackToLobby={() => setScreen('LOBBY')}
          onCompleteStudyScroll={(floorNumber) => {
            const current = player;
            if (!current.scrollStudiedFloors.includes(floorNumber)) {
              updatePlayer({
                scrollStudiedFloors: [...current.scrollStudiedFloors, floorNumber],
              });
            }
          }}
          onStartBattleStage={(floorNumber, stageNumber) => {
            setBattle({ floor: floorNumber, stage: stageNumber });
            setScreen('BATTLE');
          }}
        />
      </PhoneFrame>
    );
  }

  if (screen === 'BATTLE' && battle) {
    return (
      <PhoneFrame>
        <BattleScreen
          key={`${battle.floor}-${battle.stage}`}
          floorNumber={battle.floor}
          stageNumber={battle.stage}
          player={player}
          audioSettings={audioSettings}
          onVolumeChange={(val) => setAudioSettings((s) => ({ ...s, volume: val }))}
          onToggleMute={() => setAudioSettings((s) => ({ ...s, muted: !s.muted }))}
          onUsePotion={() => {
            if (player.potions > 0) {
              updatePlayer({ potions: player.potions - 1 });
            }
          }}
          onUseScroll={() => {
            if (player.hintScrolls > 0) {
              updatePlayer({ hintScrolls: player.hintScrolls - 1 });
            }
          }}
          onKanaSuccess={(kanaChar) => {
            updatePlayer({
              kanaMastery: {
                ...player.kanaMastery,
                [kanaChar]: (player.kanaMastery[kanaChar] ?? 0) + 1,
              },
              dailyQuestProgress: Math.min(5, player.dailyQuestProgress + 1),
            });
          }}
          onStageVictory={handleStageVictory}
          onBattleDefeat={() => {
            updatePlayer({ hp: FIXED_MAX_HP });
          }}
          onAdvanceStage={(nextFloor, nextStage, carryHp) => {
            updatePlayer({ hp: Math.max(1, carryHp) });
            setBattle({ floor: nextFloor, stage: nextStage });
          }}
          onReturnToTower={() => setScreen('HIRAGANA_TOWER')}
          onReturnToCamp={() => setScreen('LOBBY')}
        />
      </PhoneFrame>
    );
  }

  return (
    <PhoneFrame>
      <LobbyScreen
        player={player}
        takenNames={takenNames}
        audioSettings={audioSettings}
        dailyChestClaimedToday={player.dailyChestClaimedDate === new Date().toISOString().slice(0, 10)}
        onRegisterUsername={(name) => updatePlayer({ registeredUsername: name })}
        onSaveAvatar={(spriteId) => updatePlayer({ selectedAvatar: spriteId })}
        onVolumeChange={(val) => setAudioSettings((s) => ({ ...s, volume: val }))}
        onToggleMute={() => setAudioSettings((s) => ({ ...s, muted: !s.muted }))}
        onClaimDailyQuest={() => {
          if (!player.dailyQuestClaimed && player.dailyQuestProgress >= 5) {
            updatePlayer({
              dailyQuestClaimed: true,
              gold: player.gold + 60,
            });
          }
        }}
        onClaimDailyChest={() => {
          if (player.dailyChestClaimedDate !== new Date().toISOString().slice(0, 10)) {
            updatePlayer({
              dailyChestClaimedDate: new Date().toISOString().slice(0, 10),
              dailyStreak: player.dailyStreak + 1,
              gold: player.gold + 40,
              potions: player.potions + 1,
            });
          }
        }}
        onKanaSuccess={(kanaChar) => {
          updatePlayer({
            kanaMastery: {
              ...player.kanaMastery,
              [kanaChar]: (player.kanaMastery[kanaChar] ?? 0) + 1,
            },
          });
        }}
        onBuyPotion={() => {
          if (player.gold >= 30) {
            updatePlayer({ gold: player.gold - 30, potions: player.potions + 1 });
          }
        }}
        onBuyScroll={() => {
          if (player.gold >= 45) {
            updatePlayer({ gold: player.gold - 45, hintScrolls: player.hintScrolls + 1 });
          }
        }}
        onBuyBladeUpgrade={(cost) => {
          if (player.gold >= cost) {
            updatePlayer({ gold: player.gold - cost, attackBonus: player.attackBonus + 5 });
          }
        }}
        onSellPotion={(sellPrice) => {
          if (player.potions > 0) {
            updatePlayer({ potions: player.potions - 1, gold: player.gold + sellPrice });
          }
        }}
        onSellScroll={(sellPrice) => {
          if (player.hintScrolls > 0) {
            updatePlayer({ hintScrolls: player.hintScrolls - 1, gold: player.gold + sellPrice });
          }
        }}
        onSellStarterBlade={(sellPrice) => {
          if (player.starterBladeOwned) {
            updatePlayer({ starterBladeOwned: false, gold: player.gold + sellPrice });
          }
        }}
        onOpenTower={() => setScreen('WORLD_MAP')}
      />
    </PhoneFrame>
  );
}
