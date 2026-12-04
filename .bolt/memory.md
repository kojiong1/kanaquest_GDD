# Project memory

## Product intent & audience

- **KanaQuest**: a Japanese kana learning game built as a Vite + React app.
- Target: beginners learning Hiragana/Katakana; game-based motivation (RPG-style progression).
- Core structure: a tower of 10 floors — floors 1–6 Hiragana, floors 7–10 Katakana; floors unlock sequentially; boss floors at 5 and 10.

## Brand personality & voice

- Playful, adventure-themed educational game (quest/RPG framing: "Start Quest", floor map, boss battles).

## Visual design & UX direction

- Title screen with animated torii gate.
- Tower map screen showing all 10 floors with locked/unlocked states.
- Battle screen: large kana character displayed, player picks correct romaji from 4 multiple-choice options.
- Feedback via screen shake on wrong answers; hearts used for player HP.
- Progression UI: XP bar, levels (level-up grants +max HP and a potion), potions, gold, win/defeat screens, final victory celebration after floor 10.
- `lucide-react` used for icons.

## Decisions, constraints & rationale

- Framework: Vite + React (TypeScript); type check and production build must pass.
- Originally the entire `src/` directory was missing (blank preview); the app was rebuilt from scratch based on project metadata (KanaQuest).
- Missing `lucide-react` dependency was installed.
- Progress is auto-saved to localStorage so players can continue across sessions.

## Open questions & assumptions

- App structure was inferred from project metadata/README since no original source existed — exact intended gameplay details beyond what was rebuilt are unknown.
- Save persistence uses localStorage; no backend assumed.