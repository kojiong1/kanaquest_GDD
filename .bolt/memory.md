# Project memory

## Product intent & audience

- **KanaQuest**: a Japanese kana learning game built as a Vite + React app.
- Target: beginners learning Hiragana/Katakana; game-based motivation (RPG-style progression).
- Core flow: TitleScreen → IntroCutscene (3-panel story for new players) → LobbyScreen → WorldMapScreen → HiraganaTowerScreen → BattleScreen.
- Tower has 10 floors with 5 stages each, including study scrolls and boss stages; floors unlock sequentially.
- A locked Katakana Tower exists on the world map alongside the Hiragana Tower.

## Brand personality & voice

- Playful, adventure-themed educational game (quest/RPG framing: "Start Quest", floor map, boss battles).

## Visual design & UX direction

- Mobile-first: root layout in `App.tsx` locked to a centered smartphone frame (`max-w-[430px] w-full h-[100dvh] mx-auto relative overflow-hidden shadow-2xl flex flex-col`) over a dark indigo backdrop (`bg-[#16123b]`) on desktop — no widescreen stretching; shared phone-frame wrapper applied to every screen branch.
- Title screen with animated torii gate and Start/Continue button plus replay-intro option.
- World map screen showing towers with locked/unlocked states; tower map shows all floors.
- Battle screen: turn-based kana quizzes with player HP, potion use, and hint scrolls.
- Feedback via screen shake on wrong answers; hearts used for HP.
- Progression UI: XP bar, levels, potions, gold, win/defeat screens, final victory celebration.
- Lobby has camp, grimoire, inventory, and shop tabs (ShopView with buy/sell callbacks; sell price passed as argument).
- `lucide-react` used for icons.

## Decisions, constraints & rationale

- Framework: Vite + React (TypeScript); type check and production build must pass.
- Originally the entire `src/` directory was missing; the app was rebuilt, and real screen components in `src/components` later discovered and wired into `App.tsx` (which had been a simplified inline placeholder). `src/main.tsx` correctly mounts `App.tsx` and needed no changes.
- Progress (level, gold, floors cleared, daily streaks, mastered kana) auto-saves to localStorage via save persistence in `App.tsx`.
- Shop purchases (potions, scrolls, blade upgrades) spend gold correctly; gold economy is functional.
- App root was restructured to enforce the phone frame on all screens (title, intro, lobby, world map, tower, battle); build passes.
- Note: long-running dev servers can't be restarted from the assistant's side; Vite hot-reload/preview refresh handles updates.

## Open questions & assumptions

- Gameplay details beyond the rebuilt components remain inferred from project metadata and existing source files.
- Save persistence uses localStorage; no backend assumed.