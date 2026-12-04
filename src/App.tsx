import { useCallback, useEffect, useRef, useState } from 'react';
import { FLOORS, makeQuiz, type FloorDef } from './game/kana';
import { XP_PER_LEVEL, type BattleResult, type Player } from './game/types';

type Phase = 'title' | 'map' | 'battle' | 'result' | 'gameover' | 'victory';

type Question = { kana: string; romaji: string; options: string[] };

const STORE_KEY = 'kanaquest.player';

function loadPlayer(): Player | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Player;
    if (typeof p.level !== 'number' || typeof p.xp !== 'number') return null;
    return p;
  } catch {
    return null;
  }
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('title');
  const [player, setPlayer] = useState<Player | null>(null);
  const [floor, setFloor] = useState<FloorDef | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [enemyHp, setEnemyHp] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [shake, setShake] = useState(false);
  const [flash, setFlash] = useState<'hit' | 'miss' | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const resultRef = useRef<BattleResult>(null);

  useEffect(() => {
    const p = loadPlayer();
    if (p) {
      setPlayer(p);
      setPhase('map');
    }
  }, []);

  const persist = useCallback((p: Player) => {
    setPlayer(p);
    localStorage.setItem(STORE_KEY, JSON.stringify(p));
  }, []);

  const newGame = () => {
    const p: Player = {
      name: 'Traveler',
      level: 1,
      xp: 0,
      hp: 5,
      maxHp: 5,
      potions: 2,
      gold: 0,
      highestFloorCleared: 0,
    };
    persist(p);
    setPhase('map');
  };

  const startFloor = (f: FloorDef) => {
    if (f.floor > (player?.highestFloorCleared ?? 0) + 1) return;
    setFloor(f);
    setEnemyHp(f.enemy.hp);
    setSeen(new Set());
    setLog([`${f.enemy.name} blocks your path!`]);
    setQuestion(makeQuiz(f, new Set()));
    resultRef.current = null;
    setPhase('battle');
  };

  const answer = (choice: string) => {
    if (!player || !floor || !question) return;
    const correct = choice === question.romaji;
    let nextHp = player.hp;
    let nextXp = player.xp;
    let nextPotions = player.potions;

    if (correct) {
      const hp = Math.max(0, enemyHp - 1);
      setEnemyHp(hp);
      nextXp += 10;
      setSeen((s) => new Set(s).add(question.kana));
      setLog((l) => [`You strike with 「${question.kana}」 (${question.romaji})!`, ...l]);
      setFlash('hit');
    } else {
      nextHp -= 1;
      setLog((l) => [`Wrong! ${floor.enemy.name} hits you for 1 damage. (Correct: ${question.romaji})`, ...l]);
      setShake(true);
      setFlash('miss');
    }

    let leveled = false;
    let level = player.level;
    while (nextXp >= level * XP_PER_LEVEL) {
      nextXp -= level * XP_PER_LEVEL;
      level += 1;
      leveled = true;
    }
    if (leveled) {
      nextHp += 1;
      nextPotions += 1;
      setLog((l) => [`Level up! You are now level ${level}. +1 max HP, +1 potion.`, ...l]);
    }

    const updated: Player = { ...player, hp: nextHp, xp: nextXp, level, potions: nextPotions };

    setTimeout(() => {
      setFlash(null);
      setShake(false);
      if (nextHp <= 0) {
        resultRef.current = 'lose';
        persist({ ...updated, hp: updated.maxHp });
        setPhase('gameover');
        return;
      }
      if (enemyHp - (correct ? 1 : 0) <= 0) {
        const cleared = Math.max(player.highestFloorCleared, floor.floor);
        const gold = floor.isBoss ? 100 : 20 + floor.floor * 5;
        persist({ ...updated, highestFloorCleared: cleared, gold: updated.gold + gold });
        resultRef.current = 'win';
        setPhase(floor.floor === FLOORS.length ? 'victory' : 'result');
        return;
      }
      persist(updated);
      setQuestion(makeQuiz(floor, new Set([...seen, ...(correct ? [question.kana] : [])])));
    }, 600);
  };

  const usePotion = () => {
    if (!player || player.potions <= 0 || player.hp >= player.maxHp) return;
    persist({ ...player, potions: player.potions - 1, hp: Math.min(player.maxHp, player.hp + 2) });
    setLog((l) => ['You drink a potion. +2 HP.', ...l]);
  };

  const retryFloor = () => {
    persist({ ...player!, hp: player!.maxHp });
    setPhase('map');
  };

  if (phase === 'title') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-8 p-6 text-center">
        <div className="animate-bounce text-7xl">⛩️</div>
        <div>
          <h1 className="font-['Fredoka'] text-6xl font-bold text-amber-400 drop-shadow-[0_4px_0_rgba(0,0,0,0.4)]">
            KanaQuest
          </h1>
          <p className="mt-3 text-lg text-white/70 max-w-md">
            Climb the 10-floor Kana Tower. Learn Hiragana &amp; Katakana through turn-based battles!
          </p>
        </div>
        <button
          onClick={newGame}
          className="rounded-2xl bg-amber-400 px-10 py-4 text-2xl font-bold text-[#231d59] shadow-[0_6px_0_#b45309] transition hover:bg-amber-300 active:translate-y-1 active:shadow-[0_2px_0_#b45309]"
        >
          Start Quest
        </button>
      </div>
    );
  }

  if (phase === 'map') {
    return (
      <div className="min-h-screen p-6 pb-24">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-['Fredoka'] text-3xl font-bold text-amber-400">Kana Tower</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
            <span className="rounded-full bg-white/10 px-4 py-2">Lv {player!.level} · {player!.name}</span>
            <span className="rounded-full bg-red-500/20 px-4 py-2 text-red-300">
              ❤️ {player!.hp}/{player!.maxHp}
            </span>
            <span className="rounded-full bg-emerald-500/20 px-4 py-2 text-emerald-300">🧪 {player!.potions}</span>
            <span className="rounded-full bg-amber-500/20 px-4 py-2 text-amber-300">🪙 {player!.gold}</span>
            <button
              onClick={() => {
                localStorage.removeItem(STORE_KEY);
                setPlayer(null);
                setPhase('title');
              }}
              className="rounded-full bg-white/10 px-4 py-2 text-white/60 transition hover:bg-red-500/20 hover:text-red-300"
            >
              Reset
            </button>
          </div>
        </header>
        <div className="mb-6">
          <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-amber-400 transition-all"
              style={{ width: `${(player!.xp / (player!.level * XP_PER_LEVEL)) * 100}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-white/50">
            XP {player!.xp} / {player!.level * XP_PER_LEVEL}
          </p>
        </div>
        <div className="mx-auto grid max-w-3xl gap-3">
          {FLOORS.map((f) => {
            const unlocked = f.floor <= (player!.highestFloorCleared ?? 0) + 1;
            const cleared = f.floor <= player!.highestFloorCleared;
            return (
              <button
                key={f.floor}
                disabled={!unlocked}
                onClick={() => startFloor(f)}
                className={`flex items-center justify-between rounded-2xl px-5 py-4 text-left transition ${
                  cleared
                    ? 'bg-emerald-600/20 hover:bg-emerald-600/30'
                    : unlocked
                      ? 'bg-white/10 hover:bg-white/20'
                      : 'cursor-not-allowed bg-white/5 opacity-40'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{cleared ? '✅' : f.enemy.emoji}</span>
                  <div>
                    <p className="font-bold">{f.name}</p>
                    <p className="text-sm text-white/60">
                      {f.isBoss ? '👑 BOSS' : 'Enemy'} · {f.enemy.name} · {f.kana.length} kana
                    </p>
                  </div>
                </div>
                {cleared ? (
                  <span className="text-sm text-emerald-300">Cleared</span>
                ) : unlocked ? (
                  <span className="text-amber-300">Enter →</span>
                ) : (
                  <span className="text-white/30">🔒</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (phase === 'battle') {
    return (
      <div className="min-h-screen p-4 pb-10">
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-center justify-between">
            <button
              onClick={() => setPhase('map')}
              className="rounded-full bg-white/10 px-4 py-2 text-sm transition hover:bg-white/20"
            >
              ← Flee
            </button>
            <h2 className="font-['Fredoka'] text-xl font-bold text-amber-400">{floor!.name}</h2>
          </div>

          <div className={`rounded-3xl bg-gradient-to-b from-[#322a75] to-[#231d59] p-6 ${shake ? 'animate-[shake_0.4s]' : ''}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold">Lv {player!.level} {player!.name}</span>
                  <span className="text-sm text-red-300">❤️ {player!.hp}/{player!.maxHp}</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-red-500" style={{ width: `${(player!.hp / player!.maxHp) * 100}%` }} />
                </div>
                <button
                  onClick={usePotion}
                  disabled={player!.potions <= 0}
                  className="mt-2 rounded-full bg-emerald-600/40 px-3 py-1 text-xs font-semibold transition hover:bg-emerald-600/60 disabled:opacity-30"
                >
                  🧪 Potion ({player!.potions})
                </button>
              </div>
              <div className={`text-center ${flash === 'hit' ? 'animate-[hit_0.5s]' : ''}`}>
                <div className="text-6xl">{floor!.enemy.emoji}</div>
                <p className="mt-1 text-sm font-bold">{floor!.enemy.name}</p>
                <div className="mt-1 flex justify-center gap-1">
                  {Array.from({ length: floor!.enemy.hp }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-3 w-3 rounded-full ${i < enemyHp ? 'bg-red-500' : 'bg-white/20'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-black/30 p-4">
              {question && (
                <>
                  <p className="text-center text-xs uppercase tracking-widest text-white/50">
                    What sound does this make?
                  </p>
                  <p className="my-4 text-center font-['Noto_Sans_JP'] text-8xl font-bold">
                    {question.kana}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {question.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => answer(opt)}
                        className="rounded-xl bg-amber-400/90 py-3 text-xl font-bold text-[#231d59] shadow-[0_4px_0_#b45309] transition hover:bg-amber-300 active:translate-y-1 active:shadow-[0_1px_0_#b45309]"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-4 max-h-32 space-y-1 overflow-y-auto rounded-2xl bg-black/30 p-4 text-sm text-white/70">
            {log.map((line, i) => (
              <p key={i} className={i === 0 ? 'font-semibold text-white' : ''}>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center">
        <div className="text-7xl">🎉</div>
        <h2 className="font-['Fredoka'] text-4xl font-bold text-amber-400">Floor Cleared!</h2>
        <p className="text-white/70">The way to the next floor is open.</p>
        <button
          onClick={() => setPhase('map')}
          className="rounded-2xl bg-amber-400 px-10 py-4 text-xl font-bold text-[#231d59] shadow-[0_6px_0_#b45309] transition hover:bg-amber-300 active:translate-y-1 active:shadow-[0_2px_0_#b45309]"
        >
          Back to Tower
        </button>
      </div>
    );
  }

  if (phase === 'gameover') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center">
        <div className="text-7xl">💀</div>
        <h2 className="font-['Fredoka'] text-4xl font-bold text-red-400">Defeated...</h2>
        <p className="text-white/70">You rest and recover. The tower awaits your return.</p>
        <button
          onClick={retryFloor}
          className="rounded-2xl bg-amber-400 px-10 py-4 text-xl font-bold text-[#231d59] shadow-[0_6px_0_#b45309] transition hover:bg-amber-300 active:translate-y-1 active:shadow-[0_2px_0_#b45309]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="text-7xl">👑</div>
      <h2 className="font-['Fredoka'] text-4xl font-bold text-amber-400">Tower Conquered!</h2>
      <p className="max-w-md text-white/70">
        You mastered all 10 floors of Hiragana &amp; Katakana. The Kana Tower bows to you, {player?.name}!
      </p>
      <button
        onClick={() => setPhase('map')}
        className="rounded-2xl bg-amber-400 px-10 py-4 text-xl font-bold text-[#231d59] shadow-[0_6px_0_#b45309] transition hover:bg-amber-300 active:translate-y-1 active:shadow-[0_2px_0_#b45309]"
      >
        Replay Floors
      </button>
    </div>
  );
}
