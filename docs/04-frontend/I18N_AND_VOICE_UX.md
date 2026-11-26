# Trilingual I18n & Voice UX (`I18N_AND_VOICE_UX.md`)

## 1. 3-Way Language Switcher
Located in `Navbar.tsx`:
- `EN` (`"en"`)
- `हिं` (`"hi"`) — Devanagari Hindi
- `Hinglish` (`"hi-Latn"`) — Conversational Romanized Hindi

Changing the language updates `localStorage` (`jatayu_lang_v1`) and triggers `/api/plan` so all routine blocks, IAQ hacks, swaps, and wellness tips regenerate natively in the selected language.

## 2. Hands-Free Voice Input
- `WhatIfChatBar` includes a `VoiceMicButton` powered by `useVoiceInput`.
- Requires **zero external paid speech APIs**.
- Transcribed speech populates the query input immediately so seniors or non-typing users can simulate scenarios naturally.
