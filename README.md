# Captain Cockatoo and the Feathered Freedom Fighters

A stylized side-scrolling action-platformer (with 3/4 top-down enterable buildings!) set in a post-nuclear destroyed city. Choose between **Captain Cockatoo** and **Petra** to climb ladders, explore safe-zone bars and bunkers, and blast and brawl through **Ratini**, Clockwork Spider-Beetles, Shadow Cat Assassins, **Caliban's** Enforcers, security drones, and **Caliban** himself in the Crater Plaza boss fight.

## Features
- **2 Playable Heroes**: Choose **Captain Cockatoo** (heavy tactical brawler) or **Petra** (agile spy striker with faster sprint, higher jump, and rapid crimson-gold blaster) on the opening screen
- **Custom 8-frame transparent sprite sheets** for both playable heroes and 4 distinct animated villains
- **Dual combat**: Tactical Plasma Blaster + close-quarters Talon Punch (with laser deflection and hitstop)
- **Full Xbox Controller support** via HTML5 Gamepad API (Left Stick / D-Pad, triggers, face buttons, and Dual-Rumble vibration)
- **3 Continuous City Zones** with parallax ruins, checkpoints, destructible crates, fire hazards, and a multi-phase boss fight
- **Synthesized Web Audio** sound effects and dynamic background soundtrack (zero external audio files)

## Controls

| Action | Keyboard | 3-Button Mouse | Xbox Controller |
| --- | --- | --- | --- |
| Move Left / Right | `A` / `D` or `←` / `→` | Hold `Left Click` / `Right Click` | `Left Stick` / `D-Pad` |
| Jump / Double Jump | `W` / `↑` | `Middle Click` / `Wheel ↑` | `A` |
| Shoot Gun | `Space` / `⌘ Command` / `F` | `Space` | `RT` / `RB` / `Y` |
| Talon Punch | `J` / `Z` | `J` / `Z` | `X` |
| Boost Dash | `Shift` / `K` | `Wheel ↓` | `B` / `LB` / `LT` |
| Pause / Mute | `P` (or `Esc`) / `M` | HUD Buttons | `Menu` |

## Run Locally
Serve the folder with any static HTTP server:

```bash
python3 -m http.server 8787
```

Then open `http://localhost:8787` in your browser (also works directly on **GitHub Pages** with zero build step!).
