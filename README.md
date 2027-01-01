<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/0aa6a5a5-a6bc-4c03-acd0-6e17d1d2ccb4

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Routes

| Path | Page |
| --- | --- |
| `/` | Landing — Prometheus Project: Origins (Phase 3.6 "Golden Emblem" redesign) |
| `/lobby` | Voice library / AI casting (`src/pages/LobbyPage.tsx`) |
| `/execution` | Execution agent console + voice chat |
| `/admin/voice/config` | Voice admin |
| `/landing/auth/main/adminpane/auth2/content` | Admin pane (legacy path, kept for compatibility) |
| `/main/admin/auth2/admain/inf` | Population page (legacy path, kept for compatibility) |

The landing's **НАЧАТЬ** button opens `/lobby`. On the landing, the golden
medallion button (bottom-right) toggles a synthesized fire-crackle ambience
(Web Audio, no audio files); the bottom-left assistant FAB appears once the
starfield fills and links to the voice library and voice-admin pages.

Prometheus landing pieces live in `src/components/prometheus/`
(`FireAndStarsCanvas`, `FireAudio`, `AssistantFAB`).

## ⚠️ Known security issue

API keys are currently injected into the browser bundle (`vite.config.ts`
`define` + `VITE_*` vars) and Gemini is called client-side, so any key here
must be treated as **public**. Before production, move AI calls behind a
server-side proxy and keep keys off the client.

## Checks

```bash
npm run lint   # tsc --noEmit
npm run build  # vite build
```
