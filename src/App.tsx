import React, { useEffect, useState } from 'react';
import { TitleScreen } from './components/TitleScreen';
import { IntroCutscene } from './components/IntroCutscene';
import { LobbyScreen } from './components/LobbyScreen';
import { WorldMapScreen } from './components/WorldMapScreen';
import { HiraganaTowerScreen } from './components/HiraganaTowerScreen';
import { BattleScreen } from './components/BattleScreen';
import {
  DEFAULT_PLAYER_STATE,
  FIXED_MAX_HP,
  PRESEEDED_TAKEN_NAMES,
  getXpToNextLevel,
} from './data/kanaData';
import {
  AudioSettings,
  PlayerState,
  ScreenId,
  SpriteId,
  TowerFloor,
  TowerStageConfig,
  WorldId,
} from './types/game';
import { audioEngine } from './utils/audioEngine';

const PLAYER_STORAGE_KEY = 'kanaquest_player_v1';
const TAKEN_NAMES_KEY = 'kanaquest_taken_names_v1';
const INTRO_SEEN_KEY = 'kanaquest_intro_seen_v1';

function getDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getDateKey(d);
}

function loadPlayerState(): PlayerState {
  const today = getDateKey();
  const yesterday = getYesterdayKey();

  try {
    const raw = localStorage.getItem(PLAYER_STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_PLAYER_STATE,
        dailyStreak: 1,
        lastActiveDate: today,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PlayerState>;

    let nextStreak = parsed.dailyStreak ?? 1;
    let dailyQuestProgress = parsed.dailyQuestProgress ?? 0;
    let dailyQuestClaimed = parsed.dailyQuestClaimed ?? false;

    if (parsed.lastActiveDate !== today) {
      if (parsed.lastActiveDate === yesterday) {
        nextStreak = Math.max(1, nextStreak + 1);
      } else {
        nextStreak = 1;
      }
      dailyQuestProgress = 0;
      dailyQuestClaimed = false;
    }

    return {
      ...DEFAULT_PLAYER_STATE,
      ...parsed,
      trophies: parsed.trophies ?? 0,
      maxHp: FIXED_MAX_HP,
      hp: FIXED_MAX_HP,
      starterBladeOwned: parsed.starterBladeOwned ?? true,
      floorStagesCleared: parsed.floorStagesCleared ?? {},
      scrollStudiedFloors: parsed.scrollStudiedFloors ?? [],
      chapter2Cleared: parsed.chapter2Cleared ?? false,
      world2HighestFloorCleared: parsed.world2HighestFloorCleared ?? 0,
      world2FloorStagesCleared: parsed.world2FloorStagesCleared ?? {},
      world2ScrollStudiedFloors: parsed.world2ScrollStudiedFloors ?? [],
      dailyStreak: nextStreak,
      lastActiveDate: today,
      dailyChestClaimedDate: parsed.dailyChestClaimedDate ?? null,
      dailyQuestProgress,
      dailyQuestClaimed,
      kanaMastery: parsed.kanaMastery ?? {},
    };
  } catch {
    return {
      ...DEFAULT_PLAYER_STATE,
      dailyStreak: 1,
      lastActiveDate: today,
    };
  }
}

function loadTakenNames(): string[] {
  try {
    const raw = localStorage.getItem(TAKEN_NAMES_KEY);
    if (!raw) {
      localStorage.setItem(TAKEN_NAMES_KEY, JSON.stringify(PRESEEDED_TAKEN_NAMES));
      return PRESEEDED_TAKEN_NAMES;
    }
    const parsed = JSON.parse(raw) as string[];
    return Array.from(new Set([...PRESEEDED_TAKEN_NAMES, ...parsed]));
  } catch {
    return PRESEEDED_TAKEN_NAMES;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('TITLE');
  const [player, setPlayer] = useState<PlayerState>(loadPlayerState);
  const [takenNames, setTakenNames] = useState<string[]>(loadTakenNames);
  const [activeFloor, setActiveFloor] = useState<number>(1);
  const [activeStage, setActiveStage] = useState<number>(1);
  const [activeWorld, setActiveWorld] = useState<WorldId>('world1');
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    audioEngine.getSettings()
  );

  const todayKey = getDateKey();
  const dailyChestClaimedToday = player.dailyChestClaimedDate === todayKey;

  useEffect(() => {
    try {
      localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
    } catch {
      // Ignore storage quota errors
    }
  }, [player]);

  useEffect(() => {
    if (screen === 'TITLE' || screen === 'INTRO') {
      audioEngine.startAmbience('title');
    } else if (screen === 'LOBBY' || screen === 'WORLD_MAP' || screen === 'HIRAGANA_TOWER') {
      audioEngine.startAmbience('camp');
    } else if (screen === 'BATTLE') {
      audioEngine.startAmbience('battle');
    }
  }, [screen]);

  const handleStartFromTitle = () => {
    const introSeen = localStorage.getItem(INTRO_SEEN_KEY) === 'true';
    if (player.registeredUsername || introSeen) {
      setScreen('LOBBY');
    } else {
      setScreen('INTRO');
    }
  };

  const handleCompleteIntro = () => {
    try {
      localStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {
      // Ignore
    }
    setScreen('LOBBY');
  };

  const handleRegisterUsername = (name: string) => {
    setPlayer((prev) => ({
      ...prev,
      registeredUsername: name,
    }));
    setTakenNames((prev) => {
      const next = Array.from(new Set([...prev, name]));
      try {
        localStorage.setItem(TAKEN_NAMES_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const handleSaveAvatar = (spriteId: SpriteId) => {
    setPlayer((prev) => ({
      ...prev,
      selectedAvatar: spriteId,
    }));
  };

  const handleVolumeChange = (val: number) => {
    audioEngine.setVolume(val);
    setAudioSettings(audioEngine.getSettings());
  };

  const handleToggleMute = () => {
    const next = audioEngine.toggleMute();
    setAudioSettings(next);
  };

  const handleClaimDailyQuest = () => {
    setPlayer((prev) => {
      if (prev.dailyQuestClaimed || prev.dailyQuestProgress < 5) return prev;
      return {
        ...prev,
        gold: prev.gold + 50,
        dailyQuestClaimed: true,
      };
    });
  };

  const handleClaimDailyChest = () => {
    const today = getDateKey();
    setPlayer((prev) => {
      if (prev.dailyChestClaimedDate === today) return prev;
      return {
        ...prev,
        gold: prev.gold + 30,
        potions: prev.potions + 1,
        dailyChestClaimedDate: today,
      };
    });
  };

  const handleBuyPotion = () => {
    setPlayer((prev) => {
      if (prev.gold < 25) return prev;
      return { ...prev, gold: prev.gold - 25, potions: prev.potions + 1 };
    });
  };

  const handleBuyScroll = () => {
    setPlayer((prev) => {
      if (prev.gold < 30) return prev;
      return { ...prev, gold: prev.gold - 30, hintScrolls: prev.hintScrolls + 1 };
    });
  };

  const handleBuyBladeUpgrade = (cost: number) => {
    setPlayer((prev) => {
      if (prev.gold < cost) return prev;
      return { ...prev, gold: prev.gold - cost, attackBonus: prev.attackBonus + 4 };
    });
  };

  const handleSellPotion = (sellPrice: number) => {
    setPlayer((prev) => {
      if (prev.potions <= 0) return prev;
      return { ...prev, potions: prev.potions - 1, gold: prev.gold + sellPrice };
    });
  };

  const handleSellScroll = (sellPrice: number) => {
    setPlayer((prev) => {
      if (prev.hintScrolls <= 0) return prev;
      return { ...prev, hintScrolls: prev.hintScrolls - 1, gold: prev.gold + sellPrice };
    });
  };

  const handleSellStarterBlade = (sellPrice: number) => {
    setPlayer((prev) => {
      if (prev.attackBonus <= 0 || !prev.starterBladeOwned) return prev;
      return { ...prev, starterBladeOwned: false, gold: prev.gold + sellPrice };
    });
  };

  const handleCompleteStudyScroll = (floorNumber: number, worldId: WorldId = 'world1') => {
    setPlayer((prev) => {
      if (worldId === 'world2') {
        const list = prev.world2ScrollStudiedFloors ?? [];
        if (list.includes(floorNumber)) return prev;
        return {
          ...prev,
          world2ScrollStudiedFloors: [...list, floorNumber],
        };
      }

      if (prev.scrollStudiedFloors.includes(floorNumber)) return prev;
      return {
        ...prev,
        scrollStudiedFloors: [...prev.scrollStudiedFloors, floorNumber],
      };
    });
  };

  const handleStartBattleStage = (
    floorNum: number,
    stageNum: number,
    worldId: WorldId = activeWorld
  ) => {
    setPlayer((prev) => ({
      ...prev,
      maxHp: FIXED_MAX_HP,
      hp: FIXED_MAX_HP,
    }));
    setActiveWorld(worldId);
    setActiveFloor(floorNum);
    setActiveStage(stageNum);
    setScreen('BATTLE');
  };

  const handleKanaSuccess = (kanaChar: string) => {
    setPlayer((prev) => ({
      ...prev,
      kanaMastery: {
        ...prev.kanaMastery,
        [kanaChar]: (prev.kanaMastery[kanaChar] ?? 0) + 1,
      },
    }));
  };

  const handleStageVictory = (
    floor: TowerFloor,
    stage: TowerStageConfig,
    remainingHp: number
  ) => {
    const isWorld2 = floor.worldId === 'world2' || activeWorld === 'world2';
    const prevStagesMap = isWorld2
      ? player.world2FloorStagesCleared ?? {}
      : player.floorStagesCleared;
    const prevHighestFloor = isWorld2
      ? player.world2HighestFloorCleared ?? 0
      : player.highestFloorCleared;

    const prevFloorStages = prevStagesMap[floor.floor] ?? 0;
    const isFloorAlreadyCleared = floor.floor <= prevHighestFloor;
    const isStageAlreadyCleared =
      isFloorAlreadyCleared || prevFloorStages >= stage.stage;

    const grantsRewards = Boolean(stage.isBoss) || !isStageAlreadyCleared;
    const earnedGold = grantsRewards ? stage.rewardGold : 0;
    const earnedXp = grantsRewards ? stage.rewardXp : 0;

    let leveledUp = false;
    let newLevel = player.level;
    let xp = player.xp + earnedXp;

    while (xp >= getXpToNextLevel(newLevel)) {
      xp -= getXpToNextLevel(newLevel);
      newLevel += 1;
      leveledUp = true;
    }

    const nextDefeatedCount = player.slimesDefeated + 1;
    const unlockedAzureSlime = player.slimesDefeated < 5 && nextDefeatedCount >= 5;
    const completedWorld1 = !isWorld2 && Boolean(stage.isBoss) && floor.floor === 10;
    const completedWorld2 = isWorld2 && Boolean(stage.isBoss) && floor.floor === 10;
    const unlockedKingSlime = !player.chapter1Cleared && completedWorld1;

    const trophiesEarned = stage.isBoss ? 1 : 0;

    setPlayer((prev) => {
      if (isWorld2) {
        const currentW2Stages = (prev.world2FloorStagesCleared ?? {})[floor.floor] ?? 0;
        const updatedW2Stages = Math.max(currentW2Stages, stage.stage);

        return {
          ...prev,
          level: newLevel,
          xp,
          maxHp: FIXED_MAX_HP,
          hp: Math.min(FIXED_MAX_HP, Math.max(1, remainingHp)),
          gold: prev.gold + earnedGold,
          trophies: (prev.trophies ?? 0) + trophiesEarned,
          slimesDefeated: prev.slimesDefeated + 1,
          world2FloorStagesCleared: {
            ...(prev.world2FloorStagesCleared ?? {}),
            [floor.floor]: updatedW2Stages,
          },
          world2HighestFloorCleared: stage.isBoss
            ? Math.max(prev.world2HighestFloorCleared ?? 0, floor.floor)
            : prev.world2HighestFloorCleared ?? 0,
          chapter2Cleared: prev.chapter2Cleared || completedWorld2,
          dailyQuestProgress: Math.min(5, prev.dailyQuestProgress + 1),
        };
      }

      const currentFloorStages = prev.floorStagesCleared[floor.floor] ?? 0;
      const updatedFloorStages = Math.max(currentFloorStages, stage.stage);

      return {
        ...prev,
        level: newLevel,
        xp,
        maxHp: FIXED_MAX_HP,
        hp: Math.min(FIXED_MAX_HP, Math.max(1, remainingHp)),
        gold: prev.gold + earnedGold,
        trophies: (prev.trophies ?? 0) + trophiesEarned,
        slimesDefeated: prev.slimesDefeated + 1,
        floorStagesCleared: {
          ...prev.floorStagesCleared,
          [floor.floor]: updatedFloorStages,
        },
        highestFloorCleared: stage.isBoss
          ? Math.max(prev.highestFloorCleared, floor.floor)
          : prev.highestFloorCleared,
        chapter1Cleared: prev.chapter1Cleared || completedWorld1,
        dailyQuestProgress: Math.min(5, prev.dailyQuestProgress + 1),
      };
    });

    return {
      leveledUp,
      newLevel,
      unlockedKingSlime,
      unlockedAzureSlime,
      earnedGold,
      earnedXp,
      isRepeatClear: !grantsRewards,
    };
  };

  const handleBattleDefeat = () => {
    setPlayer((prev) => ({
      ...prev,
      hp: FIXED_MAX_HP,
    }));
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#231d59] flex items-center justify-center">
      {/* VIEWPORT LOCK (NO PC STRETCH): Handheld mobile frame */}
      <div className="max-w-[430px] w-full h-[100dvh] mx-auto relative overflow-hidden bg-[#2e2773] shadow-2xl flex flex-col border-x border-white/15">
        {screen === 'TITLE' && (
          <TitleScreen
            hasExistingSave={Boolean(player.registeredUsername)}
            onStart={handleStartFromTitle}
            onReplayIntro={() => setScreen('INTRO')}
          />
        )}

        {screen === 'INTRO' && (
          <IntroCutscene
            selectedAvatar={player.selectedAvatar}
            onComplete={handleCompleteIntro}
          />
        )}

        {screen === 'LOBBY' && (
          <LobbyScreen
            player={player}
            takenNames={takenNames}
            audioSettings={audioSettings}
            dailyChestClaimedToday={dailyChestClaimedToday}
            onRegisterUsername={handleRegisterUsername}
            onSaveAvatar={handleSaveAvatar}
            onVolumeChange={handleVolumeChange}
            onToggleMute={handleToggleMute}
            onClaimDailyQuest={handleClaimDailyQuest}
            onClaimDailyChest={handleClaimDailyChest}
            onKanaSuccess={handleKanaSuccess}
            onBuyPotion={handleBuyPotion}
            onBuyScroll={handleBuyScroll}
            onBuyBladeUpgrade={handleBuyBladeUpgrade}
            onSellPotion={handleSellPotion}
            onSellScroll={handleSellScroll}
            onSellStarterBlade={handleSellStarterBlade}
            onOpenTower={() => setScreen('WORLD_MAP')}
          />
        )}

        {screen === 'WORLD_MAP' && (
          <WorldMapScreen
            player={player}
            onBackToCamp={() => {
              setPlayer((prev) => ({ ...prev, hp: FIXED_MAX_HP }));
              setScreen('LOBBY');
            }}
            onEnterHiraganaTower={() => {
              setActiveWorld('world1');
              setScreen('HIRAGANA_TOWER');
            }}
            onEnterKatakanaCitadel={() => {
              setActiveWorld('world2');
              setScreen('HIRAGANA_TOWER');
            }}
          />
        )}

        {screen === 'HIRAGANA_TOWER' && (
          <HiraganaTowerScreen
            worldId={activeWorld}
            player={player}
            onBackToLobby={() => {
              setPlayer((prev) => ({ ...prev, hp: FIXED_MAX_HP }));
              setScreen('WORLD_MAP');
            }}
            onCompleteStudyScroll={handleCompleteStudyScroll}
            onStartBattleStage={handleStartBattleStage}
          />
        )}

        {screen === 'BATTLE' && (
          <BattleScreen
            worldId={activeWorld}
            floorNumber={activeFloor}
            stageNumber={activeStage}
            player={player}
            audioSettings={audioSettings}
            onVolumeChange={handleVolumeChange}
            onToggleMute={handleToggleMute}
            onUsePotion={() =>
              setPlayer((prev) => ({ ...prev, potions: Math.max(0, prev.potions - 1) }))
            }
            onUseScroll={() =>
              setPlayer((prev) => ({
                ...prev,
                hintScrolls: Math.max(0, prev.hintScrolls - 1),
              }))
            }
            onKanaSuccess={handleKanaSuccess}
            onStageVictory={handleStageVictory}
            onBattleDefeat={handleBattleDefeat}
            onAdvanceStage={(nextFloor, nextStage, carryHp) => {
              setPlayer((prev) => ({
                ...prev,
                maxHp: FIXED_MAX_HP,
                hp: Math.min(FIXED_MAX_HP, Math.max(1, carryHp)),
              }));
              setActiveFloor(nextFloor);
              setActiveStage(nextStage);
            }}
            onReturnToTower={() => {
              setPlayer((prev) => ({ ...prev, hp: FIXED_MAX_HP }));
              setScreen('HIRAGANA_TOWER');
            }}
            onReturnToCamp={() => {
              setPlayer((prev) => ({ ...prev, hp: FIXED_MAX_HP }));
              setScreen('LOBBY');
            }}
          />
        )}
      </div>
    </div>
  );
}