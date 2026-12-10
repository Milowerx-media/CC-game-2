# Captain Cockatoo and the Feathered Freedom Fighters (`CC-game`)

**Current Version:** `v1.0.57`

A 5-level cinematic side-scrolling action game with **walkable 3/4 building interiors**, **live tag-team hero swapping**, **signature Super Moves**, a **Fallout Pip-Boy 3000 scavenge & merchant system**, and **full Xbox Controller, Keyboard, and 3-Button Mouse support**—built as a zero-dependency HTML5 Canvas ES-module web app ready for **GitHub Pages**.

---

## Playable Heroes (Live Tag-Team Squad)
Swap heroes on the fly anytime during combat with **Xbox `LB`** or **`Tab`**:

- **Captain Cockatoo** (`1`) — Balanced Tactical Brawler • `8 HP` • Cyan Plasma Rifle • **Super Move:** *Feather-Storm Barrage* (11 piercing bolts sweeping ground & sky)
- **Petra** (`2`) — Agile Spy Striker • `8 HP` • Fast Sprint, High Jump & Rapid Pink Blaster • **Super Move:** *Phantom Blade Blitz* (invincible slicing rush)
- **Sergeant Socrates** (`3`) — Crotchety Ex-Military Vet • `10 HP` • Heavy Brass Cannon • **Detachable Bionic Rocket Punch** (`X` / `J`) • **Brass Peg-Leg Rocket Flight** (hold Jump in midair to soar right over giant bosses!) • **Super Move:** *Orbital Brass Mortar* (5 explosive artillery shells)

---

## 5-Level Story Campaign
Every level opens with a full-screen **Mission Crisis Cutscreen** explaining **The Problem** and **Mission Objective**, and ends with a story debrief:

1. **Level 1 — Ashes of Sector 07**: Fight down a continuous 15-landmark post-nuclear boulevard (*Fast Food & Burgers, Coffee Shop, Supply & Trade, Cinema, County Hospital, Supermarket, Hillside School, Sunrise Retirement Home, Stadium, Scrap & Repair, Warehouse, Oakwood Cemetery, Radio Free Wasteland, Factory*), topple **Ratini's Colossal 3-Phase Titan Scrap-Mech**, and defeat **Mecha-Caliban MK-IV**.
2. **Level 2 — The Flooded Subways**: Night-metro assault through the **Underground Grand Bazaar** & **Subway Armory**, stopping Ratini's **Tunnel Crusher** and **Subway Drill-Titan**.
3. **Level 3 — Shadow-Cat Docks**: Stormy midnight rain battle through the **Dockside Rusty Tap** & **Harbor Scrap & Repair**, sinking the **Syndicate Ironclad Gunboat Mech**.
4. **Level 4 — The Clockwork Factory**: Reclaim Socrates's stolen Feather-Corps foundry and dismantle the **Iron Mantis** and **Clockwork Titan Golem**.
5. **Level 5 — Caliban's Sky-Fortress**: Final twilight lightning-storm showdown against the **Royal Guard** and **Emperor Caliban — Final Exo-Titan**.

---

## Key Features
- **Real Photographic Streets & Foreground Parallax**: Heroes, enemies, bosses, and strolling sidewalk townsfolk walk directly on the real cracked asphalt and sidewalks of 15 ruined landmark exteriors, with multi-speed foreground parallax overlays (utility cables, barriers, fire hydrants, dust wisps).
- **8 Unique Walkable 3/4 Interiors**: Enter **The Rusty Tap**, **Metro Supply & Trade**, **Clinic & Chems**, **Scrap & Repair Garage**, **Armory & Ammo Vault**, **The Grand Wasteland Bazaar**, **Brick Safehouse**, and **Trader Warehouse**. Every character inside strolls around, gestures while speaking, and features a live blinking & head-tilting close-up dialogue portrait.
- **Pip-Boy 3000 CRT Merchant & Scavenge System**: Smash wooden crates outdoors to scavenge **Bottle Caps (`c`)** and collectible **Junk, Weapons, Aid, and Armor** items. Open the green CRT **Pip-Boy Trader** inside any store (`📟 TRADE` / `I` / `T`) to sell junk in one click or buy shields, stimpaks, overdrive coils, and permanent damage/armor upgrades.
- **Dynamic Audio & Combat Quips**: Studio-grade synthesized Web Audio SFX and music, comic speech-bubble hero quips, toggleable voices (`V` / `🗣`), and optional custom recorded MP3 voice clips (`assets/voices/`).
- **Collectibles & Hall of Fame**: 5 Golden Feathered Freedom Badges (`🪶`) per level, chain-reaction TNT fuel barrels, ally health-pack rescue cameos, and a saved local High-Score Hall of Fame.

---

## Controls

| Action | Keyboard | 3-Button Mouse | Xbox Controller |
| --- | --- | --- | --- |
| Move Left / Right | `A` / `D` or `←` / `→` | Hold `Left Click` / `Right Click` | `Left Stick` / `D-Pad` |
| Jump / Double Jump | `W` / `↑` | `Middle Click` / `Wheel ↑` | `A` |
| **Socrates Peg-Jet Flight** | Hold `W` / `↑` (or `Shift`) in air | Hold `Middle Click` in air | Hold `A` (or `B`) in air |
| Shoot Gun | `Space` / `⌘ Command` / `F` | `Space` | `RT` / `RB` |
| Stand & Aim Without Moving | Hold `Alt` + Direction / `Q` Up | `Q` Aim Straight Up | Hold `LT` + Stick / `R-Stick` |
| Punch / Rocket Punch | `J` / `Z` / `X` | `J` / `Z` | `X` |
| Boost Dash | `Shift` / `K` / `C` | `Wheel ↓` | `B` |
| Enter Building / Talk | `Y` / `E` | Click Door / NPC | `Y` (Enter) / `A` (Talk) |
| Live Tag-Team Hero Swap | `Tab` | — | `LB` |
| Signature Super Move | `R` / `U` | — | `Y` (away from door) |
| Pip-Boy Pack / Trader | `I` (or `T` inside stores) | Click `📟` Caps / `TRADE` | — |
| Toggle Voices / Mute / Pause | `V` / `M` / `P` (or `Esc`) | HUD Buttons | `Menu` (Pause) |

---

## Run Locally
Serve the project folder with any static HTTP server:

```bash
python3 -m http.server 8787
```

Then open `http://localhost:8787` in your browser.

## Deploy to GitHub Pages (`CC-game`)
This repository includes `.nojekyll` and uses 100% relative asset paths—zero build step required:

1. Push all files (`index.html`, `style.css`, `js/`, `assets/`, `.nojekyll`, `README.md`) to your **`CC-game`** GitHub repository on branch `main`.
2. In GitHub, open **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main`, `/ (root)`)**.
3. Play live at `https://<your-username>.github.io/CC-game/`.
