# Captain Cockatoo — Steam & Desktop Wrapper (PC / macOS / Steam Deck)

Packages the exact shared `CC-game-2` codebase (`../index.html`, `../js/`, `../assets/`, `../style.css`) into a standalone native desktop app with:
- **Fullscreen 4K/HiDPI launch** out of the box (ideal for 50" TVs & Steam Big Picture Mode)
- **Native Xbox, PlayStation (DualSense/DualShock), & Steam Deck** controller support
- **Steam Cloud Auto-Cloud ready saves** (`saves/campaign_slot_1.json` in OS User Data folder, wired automatically to `js/save.js` via `window.steamBridge`)
- **Native `⏻ QUIT TO DESKTOP`** buttons automatically unlocked on Title & Pause menus

## Quick Start (Requires Node.js 18+)
```bash
cd steam-wrapper
npm install
npm start
```

## Build Standalone Installers
- **macOS (`.dmg`):** `npm run build:mac`
- **Windows (`.exe` / Portable):** `npm run build:win`
- **Linux / Steam Deck (`AppImage`):** `npm run build:linux`

## Steamworks Steam Cloud Auto-Cloud Path
Point Steamworks Auto-Cloud at:
- **Windows:** `%APPDATA%/Captain Cockatoo/saves/*.json`
- **macOS:** `~/Library/Application Support/Captain Cockatoo/saves/*.json`
- **Steam Deck / Linux:** `~/.config/Captain Cockatoo/saves/*.json`
