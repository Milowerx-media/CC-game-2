# TALON RUINS

A stylized side-scrolling action-platformer set in a destroyed post-collapse city. Play as an armored cockatoo commando blasting and brawling through Rat Henchmen, Shadow Cat Assassins, Clockwork Spider-Beetles, security drones, and the Cat Commander boss.

## Features
- **Custom 8-frame transparent sprite sheets** for the Hero and 4 distinct animated villains
- **Dual combat**: Tactical Plasma Blaster + close-quarters Talon Punch (with laser deflection and hitstop)
- **Full Xbox Controller support** via HTML5 Gamepad API (Left Stick / D-Pad, triggers, face buttons, and Dual-Rumble vibration)
- **3 Continuous City Zones** with parallax ruins, checkpoints, destructible crates, fire hazards, and a multi-phase boss fight
- **Synthesized Web Audio** sound effects and dynamic background soundtrack (zero external audio files)

## Controls

| Action | Keyboard | 3-Button Mouse | Xbox Controller |
| --- | --- | --- | --- |
| Move | `A` / `D` or `←` / `→` | Move Cursor Left / Right | `Left Stick` / `D-Pad` |
| Jump / Double Jump | `Space` / `W` / `↑` | `Middle Click` / `Wheel ↑` | `A` |
| Shoot Blaster | `⌘ Command` / `F` | `Left Click` (hold for rapid fire) | `RT` / `RB` / `Y` |
| Talon Punch | `J` / `Z` | `Right Click` | `X` |
| Boost Dash | `Shift` / `K` | `Wheel ↓` | `B` / `LB` / `LT` |
| Pause / Mute | `P` (or `Esc`) / `M` | HUD Buttons | `Menu` |

## Run Locally
Serve the folder with any static HTTP server:

```bash
python3 -m http.server 8787
```

Then open `http://localhost:8787` in your browser (also works directly on **GitHub Pages** with zero build step!).
