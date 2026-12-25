import { buildFurniture, perchVillains } from "./furniture.js?v=163";
// 5-Chapter Story Campaign for Captain Cockatoo & the Feathered Freedom Fighters!
// Includes Golden Feathered Freedom Badges (5 per level), Explosive Fuel Barrels,
// Enterable Safe-Zone Buildings, Giant Mid-Level Mini-Bosses, and Final Boss Arenas!

export const WORLD_WIDTH = 16800;
export const GROUND_Y = 636;

export const MINIBOSS_TRIGGER_X = 7880;
export const MINIBOSS_ARENA_LEFT = 7620;
export const MINIBOSS_ARENA_RIGHT = 8900;

export const BOSS_TRIGGER_X = 15520;
export const ARENA_LEFT = 15280;
export const ARENA_RIGHT = 16560;

export const ZONES = [
  { startX: 0, name: "LEVEL 1 // GROUND ZERO BOULEVARD", title: "GROUND ZERO BOULEVARD" },
  { startX: 2560, name: "LEVEL 1 // FALLOUT OVERPASS", title: "FALLOUT OVERPASS" },
  { startX: 5620, name: "LEVEL 1 // IRON RAILYARD", title: "IRON RAILYARD" },
  { startX: 9040, name: "LEVEL 1 // SCRAPYARD FREIGHT LINE", title: "SCRAPYARD FREIGHT LINE" },
  { startX: 12120, name: "LEVEL 1 // REACTOR CORE APPROACH", title: "REACTOR CORE APPROACH" },
  { startX: 15000, name: "LEVEL 1 // CRATER CITADEL", title: "CRATER CITADEL" }
];

export const CAMPAIGN_LEVELS = [
  {
    id: 0,
    num: 1,
    code: "LEVEL 1",
    title: "ASHES OF SECTOR 07",
    shortTitle: "Sector 07",
    subtitle: "POST-NUCLEAR DOWNTOWN",
    theme: "city",
    accent: "#ff9f2e",
    problem: "Caliban's Syndicate detonated a solar-fission bomb in downtown Sector 07 and put Ratini and his giant Scrap-Mech in charge of the boulevard!",
    objective: "Fight east through the ruins, resupply inside The Rusty Tap, Metro Supply, Clinic & Chems, and Scrap & Repair, and scrap Ratini's Titan Mech at the end of the road!",
    threatTag: "THREAT: RATINI'S GIANT SCRAP-MECH",
    miniBossName: "⚠ RATINI — COLOSSAL TITAN SCRAP-MECH",
    miniBossBannerSub: "LEVEL 1 FINAL BOSS",
    miniBossBannerMain: "COLOSSAL RATINI MECH — FLY OVER WITH SOCRATES'S PEG-JET!",
    miniBossHp: 105,
    bossName: "⚠ RATINI — COLOSSAL TITAN SCRAP-MECH",
    bossBannerSub: "LEVEL 1 FINAL BOSS",
    bossBannerMain: "COLOSSAL RATINI MECH!",
    bossHp: 110,
    introStory: [
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "THE LEGEND",
        text: "They say giants built this city. Humans. Nobody's ever seen one, but somebody left behind doors we can't reach and chairs we have to climb."
      },
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 1 OF 8 // THE CRISIS",
        text: "Caliban's Syndicate bombed Sector 07 into rubble. Hostile gangs own the streets — time to clean house!"
      },
      {
        speaker: "petra",
        speakerName: "AGENT PETRA",
        eyebrow: "SHOPS & SAFES",
        text: "Step inside shops for gear and trade, or raid infested buildings and crack Syndicate Safes for big loot!"
      },
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "MISSION ORDERS",
        text: "Fight your way down the boulevard and scrap Ratini's giant Mech! Move out!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "BETTO'S FIELD WISDOM",
        text: "Remember, team: if you stand behind a wall, the bad guys can't see you — and neither can you! Let's go!"
      }
    ],
    outroStory: [
      {
        speaker: "petra",
        speakerName: "AGENT PETRA",
        eyebrow: "LEVEL 1 COMPLETE",
        text: "Ratini ran off to the Flooded Subways beneath Ellay. That's where Caliban's Syndicate is digging in!"
      },
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "⚡ POCKET WARP-BEACON UNLOCKED",
        text: "Take my Pocket Warp-Beacon! Open the ELLAY MAP on your phone anytime to teleport back and trade."
      },
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "NEXT: LEVEL 2 — SUBWAYS",
        text: "Phone teleportation?! You're the best, Sarge! Let's drop into the Subways!"
      }
    ]
  },
  {
    id: 1,
    num: 2,
    code: "LEVEL 2",
    title: "THE FLOODED SUBWAYS",
    shortTitle: "Subways",
    subtitle: "NEON METRO & TOXIC TUNNELS",
    theme: "subway",
    accent: "#45e6a8",
    problem: "Sludge Gator flooded the Under-City Metro with glowing radioactive runoff and is pumping toxic ooze straight toward the underground civilian shelters!",
    objective: "Fight through the flooded tunnels, gear up at the Underground Grand Bazaar and Subway Armory, zap CABLE-WHIP TARANTULA, and topple SLUDGE GATOR!",
    threatTag: "THREAT: CABLE-WHIP TARANTULA & SLUDGE GATOR",
    miniBossName: "⚠ CABLE-WHIP TARANTULA — HIGH-VOLTAGE SUBWAY BRUTE",
    miniBossBannerSub: "LEVEL 2 MID-BOSS // LIVE POWER CABLES",
    miniBossBannerMain: "CABLE-WHIP TARANTULA — WATCH THE VOLT ARCS!",
    miniBossHp: 118,
    bossName: "⚠ SLUDGE GATOR — TOXIC SEWER WARLORD",
    bossBannerSub: "LEVEL 2 FINAL BOSS // RADIOACTIVE SURGE",
    bossBannerMain: "SLUDGE GATOR — WATCH THE TOXIC WAVES!",
    bossHp: 130,
    introStory: [
      {
        speaker: "petra",
        speakerName: "AGENT PETRA",
        eyebrow: "LEVEL 2 OF 8 // THE CRISIS",
        text: "Disaster down in the Under-City Metro! Caliban's mutant warlord SLUDGE GATOR burst the cooling mains to flood the tunnels with glowing radioactive ooze!"
      },
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "LEVEL 2 MISSION ORDERS",
        text: "Stock up at the Underground Grand Bazaar and Subway Armory, scrap Ratini's Tunnel Crusher, and blast Sludge Gator's pressurized toxic tanks!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "BETTO'S SUBWAY WISDOM",
        text: "Remember, team: if you miss your train in an abandoned subway, wait twenty years and still no train comes! Watch the glowing puddles!"
      }
    ],
    outroStory: [
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 2 COMPLETE // SLUDGE GATOR SUNK!",
        text: "Sludge Gator's tanks are busted and the underground shelters are safe! Wait — intercepted radar shows GENERAL FANG fortifying Midnight Harbor Docks!"
      }
    ]
  },
  {
    id: 2,
    num: 3,
    code: "LEVEL 3",
    title: "SHADOW-CAT DOCKS",
    shortTitle: "Scrap Harbor",
    subtitle: "MIDNIGHT STORM SHIPYARD",
    theme: "docks",
    accent: "#5ceeff",
    problem: "Under cover of a midnight hurricane at Scrap Harbor, cybernetic warlord GENERAL FANG is directing naval airstrikes and arming Caliban's Syndicate fleet!",
    objective: "Storm the rain-soaked piers, regroup at the Dockside Rusty Tap and Harbor Armory, ground SPARKS-WELDER WASP, and defeat GENERAL FANG!",
    threatTag: "THREAT: SPARKS-WELDER WASP & GENERAL FANG",
    miniBossName: "⚠ SPARKS-WELDER WASP — AERIAL SHIPYARD TORCH BOSS",
    miniBossBannerSub: "LEVEL 3 MID-BOSS // AERIAL PLASMA BLOWTORCH",
    miniBossBannerMain: "SPARKS-WELDER WASP — AIM HIGH & DODGE TORCH BOMBS!",
    miniBossHp: 124,
    bossName: "⚠ GENERAL FANG — CYBERNETIC WARLORD",
    bossBannerSub: "LEVEL 3 FINAL BOSS // NAVAL AIRSTRIKE COMMANDER",
    bossBannerMain: "GENERAL FANG — DODGE THE AIRSTRIKE FLARES!",
    bossHp: 140,
    introStory: [
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "LEVEL 3 OF 8 // THE CRISIS",
        text: "Midnight hurricane at Scrap Harbor! Caliban's ruthless cyber-tiger GENERAL FANG has locked down the piers with jetpack squads and naval flare airstrikes!"
      },
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 3 MISSION ORDERS",
        text: "Hit the Dockside Rusty Tap and Harbor Armory for gear — then watch the skies when General Fang fires those red airstrike flares and stay clear of his Plasma Claw!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "BETTO'S HARBOR WISDOM",
        text: "Ancient sailor secret: boats float on top of the water because the bottom of the water is already taken! Let's sink Fang's fleet!"
      }
    ],
    outroStory: [
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "LEVEL 3 COMPLETE // GENERAL FANG ROUTED!",
        text: "General Fang's grounded! And look at his dispatch codes — LORD RATCHET hijacked my old Feather-Corps Foundry to crank out a clockwork robot army! Level 4 is personal!"
      }
    ]
  },
  {
    id: 3,
    num: 4,
    code: "LEVEL 4",
    title: "THE CLOCKWORK FACTORY",
    shortTitle: "Foundry",
    subtitle: "SOCRATES'S STOLEN FOUNDRY",
    theme: "factory",
    accent: "#ffb84d",
    problem: "Mad clockwork engineer LORD RATCHET seized Sergeant Socrates's Feather-Corps Foundry and built a towering Steam & Tesla Exo-Suit over the molten assembly lines!",
    objective: "Cross the gearworks, restock at the Foundry Safehouse and Clinic & Chems, outmaneuver TIRE-ROLLER BRUISER, and dismantle LORD RATCHET'S Clockwork Exo-Suit!",
    threatTag: "THREAT: TIRE-ROLLER BRUISER & LORD RATCHET",
    miniBossName: "⚠ TIRE-ROLLER BRUISER — FOUNDRY STEAMROLLER JUGGERNAUT",
    miniBossBannerSub: "LEVEL 4 MID-BOSS // SPIKED MONSTER-TREAD CHARGE",
    miniBossBannerMain: "TIRE-ROLLER BRUISER — BAIT HIM INTO THE WALL!",
    miniBossHp: 136,
    bossName: "⚠ LORD RATCHET — CLOCKWORK STEAM EXO-SUIT",
    bossBannerSub: "LEVEL 4 FINAL BOSS // BUZZSAW & TESLA OVERDRIVE",
    bossBannerMain: "LORD RATCHET — JUMP THE SPINNING SAW-GEARS!",
    bossHp: 155,
    introStory: [
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "LEVEL 4 OF 8 // THE CRISIS",
        text: "That scheming grease-rat LORD RATCHET stole my old Feather-Corps Foundry and bolted himself into a giant brass Steam & Tesla Exo-Suit! Time to pull his plug!"
      },
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 4 MISSION ORDERS",
        text: "Patch up at the Foundry Safehouse and Clinic, watch out for Lord Ratchet's bouncing brass saw-gears and Tesla lightning sweeps, then ride the Sky-Elevator up to Caliban!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "BETTO'S FOUNDRY WISDOM",
        text: "Safety tip: molten lava is just spicy soup you can only drink zero times! Watch your toes on the conveyor belts!"
      }
    ],
    outroStory: [
      {
        speaker: "petra",
        speakerName: "AGENT PETRA",
        eyebrow: "LEVEL 4 COMPLETE // LORD RATCHET SCRAPPED!",
        text: "Lord Ratchet's clockwork suit is toast and the Sky-Elevator is locking onto Caliban's Sky-Fortress! Watch out — OVERLORD GRIZZ is guarding the flight deck!"
      }
    ]
  },
  {
    id: 4,
    num: 5,
    code: "LEVEL 5",
    title: "CALIBAN'S SKY-FORTRESS",
    shortTitle: "Sky-Fortress",
    subtitle: "IRONCLAD AIRSHIP DREADNOUGHT",
    theme: "skyfortress",
    accent: "#ff5c7a",
    problem: "Emperor Caliban launched his Sky-Fortress above the storm clouds with cyber-bear juggernaut OVERLORD GRIZZ guarding the flight deck ahead of Caliban's Command Bridge!",
    objective: "Storm the flight deck, gear up at the Airship Armory & Bazaar, survive OVERLORD GRIZZ's twin-piston bull charges, and topple EMPEROR CALIBAN!",
    threatTag: "FINAL BOSSES: OVERLORD GRIZZ & EMPEROR CALIBAN",
    miniBossName: "⚠ OVERLORD GRIZZ — CYBER-BEAR JUGGERNAUT",
    miniBossBannerSub: "LEVEL 5 MID-BOSS // DIESEL BULL-CHARGE",
    miniBossBannerMain: "OVERLORD GRIZZ — DODGE THE BATTERING CHARGE!",
    miniBossHp: 135,
    bossName: "⚠ EMPEROR CALIBAN — SKY-FORTRESS OVERDRIVE",
    bossBannerSub: "FINAL BATTLE // COMMAND BRIDGE SHOWDOWN",
    bossBannerMain: "EMPEROR CALIBAN — FINAL SHOWDOWN!",
    bossHp: 175,
    introStory: [
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 5 OF 8 // SKY-FORTRESS ASSAULT",
        text: "Ten thousand feet above Avian City! Emperor Caliban is charging a second fission cannon aboard his Ironclad Dreadnought—and every drone, turret, and Shadow Cat left in the Syndicate is standing on this flight deck!"
      },
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "FINAL MISSION ORDERS",
        text: "Raid the Airship Armory & Ammo and the Stowaway Bazaar hidden below deck, swap heroes on the fly with LB / TAB, unleash your Super Moves, and tear Emperor Caliban's Final Exo-Titan down to bolts! For Avian City!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "BETTO'S SKY WISDOM",
        text: "Remember: falling ten thousand feet doesn't hurt at all — it's the ground stopping you at the end that gets ya! Hang on tight!"
      }
    ],
    outroStory: [
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 5 CLEARED // SKY-FORTRESS DOWN!",
        text: "BOOM! Emperor Caliban's Sky-Fortress is going down in flames — wait, he just ejected in his escape pod toward the Overgrown Time-Warp!"
      },
      {
        speaker: "petra",
        speakerName: "AGENT PETRA",
        eyebrow: "TRACKING CALIBAN'S ESCAPE POD",
        text: "His thrusters crashed right past the old Ruined Mall into the mutant dinosaur quarantine zone! Mortar-Back Tortoise is guarding the perimeter!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "NEXT: LEVEL 6 — OVERGROWN TIME-WARP",
        text: "Dinosaurs AND giant mutant turtles?! Remember, team: never race a turtle uphill — unless you have legs! Let's roll!"
      }
    ]
  },
  {
    id: 5,
    num: 6,
    code: "LEVEL 6",
    title: "THE OVERGROWN TIME-WARP",
    shortTitle: "Time-Warp Park",
    subtitle: "MUTANT JUNGLE & RUINED MALL",
    theme: "park",
    accent: "#7eff4d",
    problem: "After bailing out of his burning Sky-Fortress, Caliban triggered an experimental Chronos Rift inside Ellay's Overgrown Park — unleashing BARREL-CHUCKER TOAD and artillery warlord MORTAR-BACK TORTOISE!",
    objective: "Fight through the mutant park, Jurassic rift, and ruined shopping mall, smash BARREL-CHUCKER TOAD, and silence MORTAR-BACK TORTOISE's heavy artillery!",
    threatTag: "THREAT: BARREL-CHUCKER TOAD & MORTAR-BACK TORTOISE",
    miniBossName: "⚠ BARREL-CHUCKER TOAD — TOXIC DRUM JUGGERNAUT",
    miniBossBannerSub: "LEVEL 6 MID-BOSS // RADIOACTIVE BARREL BARRAGE",
    miniBossBannerMain: "BARREL-CHUCKER TOAD — DODGE THE TOXIC DRUMS!",
    miniBossHp: 148,
    bossName: "⚠ MORTAR-BACK TORTOISE — SHELL ARTILLERY TANK",
    bossBannerSub: "LEVEL 6 FINAL BOSS // HEAVY SHELL MORTARS",
    bossBannerMain: "MORTAR-BACK TORTOISE — WATCH THE SKY SHELLS!",
    bossHp: 165,
    introStory: [
      {
        speaker: "petra",
        speakerName: "AGENT PETRA",
        eyebrow: "LEVEL 6 OF 8 // THE TIME-WARP RIFT",
        text: "Caliban activated a pre-war Chronos Rift to buy himself time! The whole botanical park and abandoned mall are swarming with Syndicate mutants!"
      },
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "LEVEL 6 MISSION ORDERS",
        text: "Watch out for BARREL-CHUCKER TOAD's glowing waste drums and MORTAR-BACK TORTOISE's heavy shell-cannon! Break through the park and corner Caliban at City Hall!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "BETTO'S TIME-WARP WISDOM",
        text: "If you travel back in time and meet yourself, don't lend yourself money — you already know that guy won't pay you back!"
      }
    ],
    outroStory: [
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 6 COMPLETE // ARTILLERY SILENCED!",
        text: "Mortar-Back Tortoise is flipped on his back — and the road straight to CITY HALL CITADEL is wide open!"
      },
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "FINAL APPROACH: LEVEL 7",
        text: "Caliban's out of airships, out of rifts, and out of places to run. One last siege on City Hall and Ellay is free forever!"
      }
    ]
  },
  {
    id: 6,
    num: 7,
    code: "LEVEL 7",
    title: "CITY HALL CITADEL SIEGE",
    shortTitle: "City Hall Citadel",
    subtitle: "CALIBAN'S SUPREME STRONGHOLD",
    theme: "citadel",
    accent: "#ffd166",
    problem: "Cornered at Ellay's fortified City Hall & Courthouse, Emperor Caliban deployed his elite RIOT-SHIELD LYNX guard and locked down the steps!",
    objective: "Breach the suburban barricades, fight through the ruined Courthouse, flank RIOT-SHIELD LYNX, and drive EMPEROR CALIBAN out of City Hall!",
    threatTag: "SIEGE: RIOT-SHIELD LYNX & EMPEROR CALIBAN",
    miniBossName: "⚠ RIOT-SHIELD LYNX — SYNDICATE ELITE GUARD",
    miniBossBannerSub: "LEVEL 7 MID-BOSS // ARMORED CAR-DOOR SHIELD",
    miniBossBannerMain: "RIOT-SHIELD LYNX — FLANK OR BOMB HIS SHIELD!",
    miniBossHp: 158,
    bossName: "⚠ EMPEROR CALIBAN — SUPREME CITADEL SIEGE",
    bossBannerSub: "SHOWDOWN ON THE CITY HALL STEPS",
    bossBannerMain: "EMPEROR CALIBAN — KNOCK HIM OFF HIS THRONE!",
    bossHp: 195,
    introStory: [
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 7 OF 8 // THE SIEGE",
        text: "This is it, Feathered Freedom Fighters! Caliban's Hover-Throne thrusters are smoking — he's barricaded himself on the steps of Ellay City Hall with nowhere left to fly!"
      },
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "FINAL ORDERS — LIBERATE ELLAY!",
        text: "Watch out for RIOT-SHIELD LYNX's steel car-door shield — jump behind him or blast him with Cryo & EMP bombs! Then bring down Emperor Caliban!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "BETTO'S FINAL WISDOM",
        text: "If you defeat the final boss, the game can't defeat you! Let's save Ellay!"
      }
    ],
    outroStory: [
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "LEVEL 7 COMPLETE // CITY HALL IS OURS!",
        text: "City Hall is ours! But Caliban limped off on that Hover-Throne, trailing smoke over the skyline. He is NOT getting away this time!"
      },
      {
        speaker: "petra",
        speakerName: "AGENT PETRA",
        eyebrow: "HEROES OF ELLAY",
        text: "Survivors are pouring out of The Rusty Tap, Metro Supply, Clinic & Chems, and the Grand Bazaar cheering our names. Seven districts liberated, and one cat to go!"
      },
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "ONE LAST CHASE: LEVEL 8",
        text: "Back on the bikes! One more ride, and nobody lets go until that throne hits the ground."
      }
    ]
  },
  {
    id: 7,
    num: 8,
    code: "LEVEL 8",
    title: "SKYLINE CHASE",
    shortTitle: "Skyline Chase",
    subtitle: "HOVER BIKES OVER THE RUINS",
    theme: "sky",
    accent: "#ff9f6b",
    problem: "Caliban is making a run for it over the rooftops on what is left of his Hover-Throne, and every goon with a jetpack is covering his escape!",
    objective: "Ride hover bikes across the skyline. Slip in front of the skyscrapers or behind them, blast the jetpack gang, and bring down EMPEROR CALIBAN for good!",
    threatTag: "GRAND FINALE: EMPEROR CALIBAN & THE JETPACK GANG",
    miniBossName: "",
    bossName: "⚠ EMPEROR CALIBAN: LAST FLIGHT OF THE HOVER-THRONE",
    introStory: [
      {
        speaker: "socrates",
        speakerName: "SERGEANT SOCRATES",
        eyebrow: "LEVEL 8 OF 8 // ONE LAST RIDE",
        text: "That's his throne up ahead, smoking like a cheap cigar. These old human bikes have one more chase in 'em. Finish this!"
      },
      {
        speaker: "petra",
        speakerName: "AGENT PETRA",
        eyebrow: "HOW TO RIDE",
        text: "You know how this goes. Up on the stick takes you behind the skyscrapers, down brings you in front. Jump climbs, dash dives. If one sneaks up behind you, hold left and swing around!"
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "BETTO'S FLYING WISDOM",
        text: "I'm a bird, riding a bike, that flies. Nobody say anything. I'm having the best day of my life."
      }
    ],
    outroStory: [
      {
        speaker: "cockatoo",
        speakerName: "CAPTAIN COCKATOO",
        eyebrow: "CAMPAIGN VICTORY // ELLAY LIBERATED!",
        text: "EMPEROR CALIBAN IS FINISHED! Ellay belongs to the people again. From up here you can see all of it. Whoever the humans were, they built big."
      },
      {
        speaker: "betto",
        speakerName: "BETTO",
        eyebrow: "ELLAY IS FREE",
        text: "You think they're ever coming back? Because I scratched one of their bikes."
      }
    ]
  }
];

// A door you can see on every place you can enter, and never one floating in mid-air.
//   leaf    = hung in a doorway that is painted in the background (numbers measured on the painting)
//   bay     = garage opening closed with a shutter that has a door in it
//   painted = the painted door already is the door (fire station)
//   mound   = nothing there to hang a door on, so the locals dug a shop into a pile of rubble
function fitDoors(doors, theme) {
  let n = 0;
  for (const d of doors) {
    if (!theme && d.jamb && d.jamb !== "mound") continue;
    const c = d.x + d.w * 0.5;
    d.jamb = "mound"; d.mound = (n++ % 3) + 1; d.theme = theme || "city";
    d.w = 108; d.x = c - 54; d.doorBotY = 598; d.doorTopY = 598 - 172;
  }
  return doors;
}

// Safes and doors share the E button, so a safe never sits in front of a door.
function clearDoorways(safes, doors) {
  const gap = 190;
  for (const sf of safes || []) {
    for (let pass = 0; pass < 3; pass++) {
      const c = sf.x + sf.w * 0.5, d = doors.find((q) => Math.abs(q.x + q.w * 0.5 - c) < gap - 1);
      if (!d) break;
      const dc = d.x + d.w * 0.5, side = pass === 0 ? (c >= dc ? 1 : -1) : 1;
      sf.x = dc + side * gap - sf.w * 0.5;
    }
  }
  return safes;
}

// Walkable upper building awnings, marquees & canopies aligned to the EXACT pixel of our people-sized 2880x720 HD panorama!
// Panorama cycle width = 4 strips * 2610px stride = 10440px. Every cycle repeats these real architectural ledges!
export const PANO_CYCLE_W = 10440;
export const THEME_PANO_CYCLE_W = 7700; // 5 strips * 1540px stride for Levels 2-5 custom 3D panoramas!

const THEME_CYCLE_AWNINGS = {
  subway: [
    { x: 520,  w: 360, y: 356, label: "Cavern Rope Scaffold" },      // Strip 0 (19_cave)
    { x: 1710, w: 340, y: 336, label: "Subway Steel Rack" },         // Strip 1 (01_warehouse left rack)
    { x: 2630, w: 340, y: 336, label: "Subway Armory Loft" },        // Strip 1 (01_warehouse right rack)
    { x: 6420, w: 420, y: 346, label: "Bazaar Mezzanine" }           // Strip 4 (03_supermarket upper aisle)
  ],
  docks: [
    { x: 960,  w: 360, y: 306, label: "Salvage Garage Roof" },       // Strip 0 (02_junkyard garage roof)
    { x: 1720, w: 340, y: 332, label: "Harbor Stone Balcony" },      // Strip 1 (11_courtyard left colonnade)
    { x: 4780, w: 340, y: 336, label: "Drydock Steel Rack" },        // Strip 3 (01_warehouse left rack)
    { x: 5720, w: 340, y: 336, label: "Drydock Crane Catwalk" }      // Strip 3 (01_warehouse right rack)
  ],
  factory: [
    { x: 240,  w: 340, y: 332, label: "Gearworks Tool Loft" },       // Strip 0 (04_hardware_store left rack)
    { x: 1710, w: 340, y: 336, label: "Foundry Steel Catwalk" },     // Strip 1 (01_warehouse left rack)
    { x: 4040, w: 360, y: 306, label: "Smelter Bay Roof" },          // Strip 2 (02_junkyard garage roof)
    { x: 6360, w: 340, y: 336, label: "Med-Bay Overlook" }           // Strip 4 (10_hospital upper beam)
  ],
  skyfortress: [
    { x: 260,  w: 380, y: 312, label: "Airship Hull Catwalk" },      // Strip 0 (08_dirigible upper girder)
    { x: 1710, w: 340, y: 336, label: "Hangar Steel Catwalk" },      // Strip 1 (01_warehouse left rack)
    { x: 3250, w: 380, y: 338, label: "Sky-Dome Mezzanine" },        // Strip 2 (07_mall 2nd-floor balcony)
    { x: 4160, w: 380, y: 338, label: "Atrium East Balcony" }        // Strip 2 (07_mall right balcony)
  ],
  park: [
    { x: 420,  w: 340, y: 338, label: "Overgrown Gazebo Roof" },     // Strip 0 (16_park)
    { x: 1890, w: 360, y: 330, label: "Time-Warp Gate Arch" },       // Strip 1 (14_time_warp_jurassic_park)
    { x: 3320, w: 380, y: 338, label: "Ruined Mall Balcony" },       // Strip 2 (07_mall)
    { x: 6420, w: 360, y: 332, label: "Courtyard Stone Arcade" }     // Strip 4 (11_courtyard)
  ],
  citadel: [
    { x: 380,  w: 340, y: 336, label: "Suburban Roof Porch" },       // Strip 0 (15_suburban_street)
    { x: 1840, w: 340, y: 332, label: "Hardware Supply Loft" },      // Strip 1 (04_hardware_store)
    { x: 4920, w: 360, y: 336, label: "Courthouse Gallery" },        // Strip 3 (12_courtroom)
    { x: 6460, w: 380, y: 324, label: "City Hall Column Ledge" }     // Strip 4 (13_city_hall_steps)
  ]
};

function buildThemeAwnings(theme, worldWidth) {
  const tpl = THEME_CYCLE_AWNINGS[theme];
  if (!tpl) return buildPanoramaAwnings(worldWidth);
  const ledges = [];
  const numCycles = Math.ceil((worldWidth + 600) / THEME_PANO_CYCLE_W);
  for (let c = 0; c < numCycles; c++) {
    const base = c * THEME_PANO_CYCLE_W;
    for (const a of tpl) {
      if (base + a.x > worldWidth + 200) continue;
      ledges.push({
        x: base + a.x,
        y: a.y,
        w: a.w,
        h: 18,
        type: "awning",
        oneWay: true,
        label: a.label
      });
    }
  }
  return ledges;
}

const PANO_CYCLE_AWNINGS = [
  { x: 118,  w: 215, y: 318, label: "Radio Roof" },
  { x: 702,  w: 365, y: 297, label: "Gas Canopy" },
  { x: 1665, w: 442, y: 354, label: "Supply & Trade Awning" },
  { x: 2168, w: 412, y: 348, label: "Burgers Awning" },
  { x: 2610, w: 262, y: 338, label: "Bakery Awning" },
  { x: 2883, w: 606, y: 318, label: "Cafe / Rusty Tap Awning" },
  { x: 3502, w: 236, y: 318, label: "Tech Shop Roof" },
  { x: 4160, w: 316, y: 315, label: "Cinema Marquee" },
  { x: 6040, w: 210, y: 318, label: "Retirement Balcony" },
  { x: 6538, w: 294, y: 342, label: "Hospital Emergency Canopy" },
  { x: 7378, w: 320, y: 230, label: "Fire Station Roof" },
  { x: 8982, w: 748, y: 228, label: "Warehouse Roof" }
];

function buildPanoramaAwnings(worldWidth) {
  const ledges = [];
  const numCycles = Math.ceil((worldWidth + 600) / PANO_CYCLE_W);
  for (let c = 0; c < numCycles; c++) {
    const base = c * PANO_CYCLE_W;
    for (const a of PANO_CYCLE_AWNINGS) {
      if (base + a.x > worldWidth + 200) continue;
      ledges.push({
        x: base + a.x,
        y: a.y,
        w: a.w,
        h: 18,
        type: "awning",
        oneWay: true,
        label: a.label
      });
    }
  }
  return ledges;
}

// Climbable industrial steel fire-escape ladders leading straight up to secret rooftops & marquees!
const ROOFTOP_LADDER_LABELS = new Set([
  "Gas Canopy",
  "Supply & Trade Awning",
  "Cafe / Rusty Tap Awning",
  "Cinema Marquee",
  "Hospital Emergency Canopy",
  "Fire Station Roof",
  "Warehouse Roof",
  // Levels 2-5 real catwalk & mezzanine ladders
  "Cavern Rope Scaffold",
  "Subway Steel Rack",
  "Bazaar Mezzanine",
  "Salvage Garage Roof",
  "Harbor Stone Balcony",
  "Drydock Steel Rack",
  "Gearworks Tool Loft",
  "Foundry Steel Catwalk",
  "Smelter Bay Roof",
  "Airship Hull Catwalk",
  "Hangar Steel Catwalk",
  "Sky-Dome Mezzanine"
]);

function buildRooftopLadders(awnings, doors = []) {
  const ladders = [];
  for (const a of awnings) {
    if (!ROOFTOP_LADDER_LABELS.has(a.label)) continue;
    // Place ladder cleanly near the left or right building edge so it never blocks an enterable door!
    let lx = a.x + 26;
    const nearDoor = doors.some((d) => Math.abs((d.x + d.w * 0.5) - (lx + 18)) < 95);
    if (nearDoor) lx = a.x + a.w - 64;
    ladders.push({
      x: Math.round(lx),
      topY: a.y,
      bottomY: GROUND_Y,
      w: 38,
      label: a.label
    });
  }
  return ladders;
}

// Secret Armored Rooftop Safes & Interactive Destructible Street Props (Gas Pumps, Fire Hydrants, Buzzing Neon Signs!)
const NEON_SIGN_TEXTS = [
  "CALIBAN OBEY",
  "ELLAY MOTEL",
  "RAD-TONIC 24H",
  "SECTOR 07",
  "SCRAP PAWN",
  "SYNDICATE ZONE"
];

function buildSecretSafesAndProps(worldWidth, awnings, doors = [], mbArena = null, bossArena = null) {
  const safes = [];
  const destructibles = [];

  // 1. Secret Armored Syndicate Safes perched strictly on solid real building rooftops/marquees!
  const roofSafeLabels = new Set([
    "Gas Canopy",
    "Supply & Trade Awning",
    "Cafe / Rusty Tap Awning",
    "Cinema Marquee",
    "Fire Station Roof",
    "Warehouse Roof",
    // Levels 2-5 real catwalk & mezzanine safes
    "Cavern Rope Scaffold",
    "Subway Steel Rack",
    "Salvage Garage Roof",
    "Drydock Steel Rack",
    "Gearworks Tool Loft",
    "Foundry Steel Catwalk",
    "Airship Hull Catwalk",
    "Sky-Dome Mezzanine"
  ]);
  let safeIdx = 0;
  // Place 1 street-level Saw-Wheel Syndicate Safe further down the boulevard (x=2240) so the opening stretch stays clean & uncluttered!
  if (worldWidth > 3200) {
    safes.push({
      id: `safe_${safeIdx++}`,
      x: 2240,
      y: GROUND_Y - 92,
      w: 84,
      h: 92,
      hp: 4,
      maxHp: 4,
      cracked: false,
      hitFlash: 0,
      onRoof: false,
      label: "Boulevard Vault"
    });
    clearDoorways(safes, doors);
  }
  let roofSafeSeen = 0;
  for (const a of awnings) {
    if (!roofSafeLabels.has(a.label)) continue;
    if (a.x < 2100 || a.x > worldWidth - 950) continue;
    roofSafeSeen++;
    if (roofSafeSeen % 2 === 0) continue; // Space rooftop safes out cleanly so early roofs aren't crowded!
    const sx = Math.round(a.x + a.w * 0.54 - 39);
    safes.push({
      id: `safe_${safeIdx++}`,
      x: sx,
      y: a.y - 84,
      w: 76,
      h: 84,
      hp: 4,
      maxHp: 4,
      cracked: false,
      hitFlash: 0,
      onRoof: true,
      label: a.label
    });
  }

  // Known parked cars / foreground vehicle spans inside each 10,440px panorama cycle so hydrants & gas pumps
  // NEVER spawn behind any car, truck, van, or foreground vehicle overlay!
  const VEHICLE_NO_SPAWN_RANGES = [
    [520, 960],    // Early Gas Station parked car (fixes first hydrant behind car!)
    [1420, 1880],  // Supply & Trade pickup truck
    [2380, 2860],  // Cafe foreground car overlay (fg_cafe_car)
    [3540, 3980],  // Tech / Post parked van
    [5940, 6560],  // Clinic foreground car overlay (fg_clinic_car)
    [6940, 7660],  // Fire Station fire truck
    [9050, 9620]   // Warehouse delivery van
  ];

  // Helper to keep street props clear of enterable doorways, parked cars, safes & boss lock boundaries
  const isClearStreetX = (x) => {
    if (x < 420 || x > worldWidth - 1350) return false;
    if (doors.some((d) => x > d.x - 105 && x < d.x + d.w + 105)) return false;
    if (safes.some((sf) => !sf.onRoof && Math.abs(x - sf.x) < 110)) return false;
    const modX = ((x % PANO_CYCLE_W) + PANO_CYCLE_W) % PANO_CYCLE_W;
    if (VEHICLE_NO_SPAWN_RANGES.some(([a, b]) => modX >= a && modX <= b)) return false;
    if (mbArena && Math.abs(x - mbArena.left) < 130) return false;
    if (bossArena && x > bossArena.left - 180) return false;
    return true;
  };

  // 2. Interactive Street Props tiled organically down open curb zones of the boulevard!
  let propIdx = 0;
  for (let x = 490; x < worldWidth - 1400; x += 560) {
    const jitter = ((propIdx * 137) % 120) - 60;
    let px = Math.round(x + jitter);
    // If jitter landed near a car or doorway, nudge cleanly into an open curb gap!
    if (!isClearStreetX(px)) {
      const nudges = [140, -140, 240, -240];
      const good = nudges.find((n) => isClearStreetX(px + n));
      if (good === undefined) {
        propIdx++;
        continue;
      }
      px += good;
    }
    const mod = propIdx % 3;
    if (mod === 0) {
      // Pressurized Red Fire Hydrant — smash to unleash a knockback water geyser + clean Water Vials!
      destructibles.push({
        id: `prop_${propIdx}`,
        kind: "hydrant",
        x: px,
        y: GROUND_Y - 46,
        w: 30,
        h: 46,
        hp: 1,
        maxHp: 1,
        broken: false,
        hitFlash: 0,
        geyserTimer: 0,
        vialBonusGiven: false
      });
    } else if (mod === 1) {
      // Exploding Vintage Gas Pump — shoots sparks then triggers a massive chain-reaction fireball!
      destructibles.push({
        id: `prop_${propIdx}`,
        kind: "gaspump",
        x: px,
        y: GROUND_Y - 72,
        w: 44,
        h: 72,
        hp: 2,
        maxHp: 2,
        broken: false,
        igniting: false,
        fuseTimer: 0,
        hitFlash: 0
      });
    } else {
      // Buzzing Overhead Neon Sign — blast to rain live electric shock sparks stunning enemies underneath!
      const signText = NEON_SIGN_TEXTS[propIdx % NEON_SIGN_TEXTS.length];
      const colors = ["#ff4d8d", "#38e8ff", "#ffae36", "#5ce06b"];
      destructibles.push({
        id: `prop_${propIdx}`,
        kind: "neonsign",
        x: px,
        y: GROUND_Y - 196,
        w: 112,
        h: 42,
        hp: 2,
        maxHp: 2,
        broken: false,
        hitFlash: 0,
        text: signText,
        accent: colors[propIdx % colors.length]
      });
    }
    propIdx++;
  }

  return { safes, destructibles };
}

// === ENTERABLE SIDE-SCROLLING INFESTED BUILDINGS (EVERY BUILDING ON THE STREET!) ===
// Every building facade along the 10,440px panorama cycle that isn't already a 3/4 merchant shop
// becomes a multi-floor side-scrolling hallway overrun ONLY by Giant Insects!
// ONLY placed strictly in front of 100% unobstructed, real painted building doorways measured from pano_0..3!
const INFESTED_BUILDING_TEMPLATES = [
  { x: 999, w: 40, doorTopY: 428, doorBotY: 533, jamb: "leaf", name: "OCTANE GAS MART",        sign: "GAS MART",       accent: "#5ceeff", floors: 2, wallTop: "#223438", wallBot: "#172427", trim: "#48b8c9", floorCol: "#353c40" },
  { x: 2691, w: 108, doorTopY: 424, doorBotY: 596, jamb: "mound", name: "OLD ELLAY BAKERY",       sign: "BAKERY HALL",    accent: "#ffd166", floors: 2, wallTop: "#3b3024", wallBot: "#261f18", trim: "#d4a652", floorCol: "#40372e" },
  { x: 3594, w: 49, doorTopY: 438, doorBotY: 556, jamb: "leaf", name: "MOBILE TECH CORRIDORS",  sign: "TECH HALLS",     accent: "#7eefff", floors: 3, wallTop: "#1f2a38", wallBot: "#141b26", trim: "#4db8e8", floorCol: "#2b323d" },
  { x: 3910, w: 68, doorTopY: 422, doorBotY: 537, jamb: "leaf", name: "OLD ELLAY BANK VAULT",   sign: "OLD BANK",       accent: "#ffd166", floors: 3, wallTop: "#332e26", wallBot: "#1f1c17", trim: "#d9b452", floorCol: "#38332c" },
  { x: 4360, w: 41, doorTopY: 448, doorBotY: 555, jamb: "leaf", name: "ROXY CINEMA BACKSTAGE",  sign: "ROXY CINEMA",    accent: "#ff5c8a", floors: 3, wallTop: "#3d1c28", wallBot: "#241017", trim: "#e04c7a", floorCol: "#38222a" },
  { x: 4722, w: 90,  doorTopY: 370, doorBotY: 568, name: "PUBLIC LIBRARY STACKS",  sign: "LIBRARY HALLS",  accent: "#8ee67e", floors: 3, wallTop: "#2c3028", wallBot: "#1a1e18", trim: "#84b86b", floorCol: "#333830" },
  { x: 5566, w: 62, doorTopY: 382, doorBotY: 460, jamb: "leaf", name: "HILLSIDE SCHOOL HALLS",  sign: "SCHOOL HALLS",   accent: "#f4b942", floors: 3, wallTop: "#362f24", wallBot: "#201c15", trim: "#d4a23b", floorCol: "#383228" },
  { x: 6130, w: 48, doorTopY: 383, doorBotY: 453, jamb: "leaf", name: "SUNRISE RETIREMENT",     sign: "SUNRISE HOME",   accent: "#6ee0c8", floors: 3, wallTop: "#253636", wallBot: "#182424", trim: "#58b8a6", floorCol: "#353d3d" },
  { x: 7101, w: 62, doorTopY: 360, doorBotY: 485, jamb: "leaf", name: "PRECINCT #7 CELLS",      sign: "POLICE HALLS",   accent: "#5fa8ff", floors: 3, wallTop: "#1f2b3a", wallBot: "#131a24", trim: "#5fa8ff", floorCol: "#28303b" },
  { x: 7407, w: 117, doorTopY: 362, doorBotY: 538, jamb: "painted", name: "FIRE STATION #7 BAYS",   sign: "FIRE STATION",   accent: "#ff5c4d", floors: 3, wallTop: "#3d2220", wallBot: "#261413", trim: "#d94b3d", floorCol: "#383434" }
];

// Real doorway templates for Levels 2-5 custom 5-strip 1680x720 panoramas (THEME_PANO_CYCLE_W = 7700px)!
// Every entrance sits strictly over a real visible doorway, archway, tunnel camp, or steel hatch in the 3D strip.
const THEME_INFESTED_TEMPLATES = {
  subway: [
    { x: 1050, w: 155, doorTopY: 295, doorBotY: 500, name: "DEEP MINE TUNNEL CAMP",   sign: "MINE TUNNEL",   accent: "#45e6a8", floors: 2, wallTop: "#1a2f2c", wallBot: "#101f1d", trim: "#45e6a8", floorCol: "#253330" },
    { x: 6420, w: 130, doorTopY: 340, doorBotY: 560, name: "SUBWAY MARKET STORAGE",  sign: "MARKET VAULT",  accent: "#5ceeff", floors: 3, wallTop: "#1c2c33", wallBot: "#101a1f", trim: "#5ceeff", floorCol: "#263338" }
  ],
  docks: [
    { x: 1785, w: 130, doorTopY: 310, doorBotY: 525, name: "HARBOR COLONNADE VAULT", sign: "HARBOR ARCH",   accent: "#5ceeff", floors: 2, wallTop: "#1c2838", wallBot: "#111924", trim: "#5ceeff", floorCol: "#26303d" },
    { x: 7450, w: 140, doorTopY: 250, doorBotY: 580, name: "PIER CAFE BACKROOMS",    sign: "PIER BACKROOM", accent: "#ffd166", floors: 3, wallTop: "#282a33", wallBot: "#171920", trim: "#ffd166", floorCol: "#2f313b" }
  ],
  factory: [
    { x: 5425, w: 115, doorTopY: 265, doorBotY: 430, name: "CITADEL FOUNDRY VAULT",  sign: "CITADEL VAULT", accent: "#ffb84d", floors: 3, wallTop: "#36261a", wallBot: "#21160e", trim: "#ffb84d", floorCol: "#382c24" },
    { x: 6405, w: 120, doorTopY: 300, doorBotY: 540, name: "FOUNDRY RECOVERY WARD",  sign: "MED WARD",      accent: "#67e878", floors: 2, wallTop: "#2b3026", wallBot: "#1a1f17", trim: "#67e878", floorCol: "#30362b" }
  ],
  skyfortress: [
    { x: 775,  w: 150, doorTopY: 315, doorBotY: 540, name: "AIRSHIP CREW DECK",      sign: "CREW QUARTERS", accent: "#ff5c7a", floors: 2, wallTop: "#301c2a", wallBot: "#1b0f18", trim: "#ff5c7a", floorCol: "#33222e" },
    { x: 3820, w: 165, doorTopY: 325, doorBotY: 530, name: "SKY-DOME SERVICE BAY",   sign: "ATRIUM BAY",    accent: "#ffd166", floors: 3, wallTop: "#2f1f2b", wallBot: "#1a1018", trim: "#ffd166", floorCol: "#332430" }
  ],
  park: [
    { x: 3820, w: 160, doorTopY: 325, doorBotY: 535, name: "RUINED MALL CONCOURSE",  sign: "MALL ARCADE",   accent: "#7eff4d", floors: 3, wallTop: "#1f3024", wallBot: "#121f16", trim: "#7eff4d", floorCol: "#28362c" },
    { x: 5260, w: 140, doorTopY: 300, doorBotY: 540, name: "QUARANTINE MED WING",    sign: "MED WING",      accent: "#67e878", floors: 2, wallTop: "#22332a", wallBot: "#14211a", trim: "#67e878", floorCol: "#2b3830" }
  ],
  citadel: [
    { x: 3420, w: 140, doorTopY: 310, doorBotY: 545, name: "CITADEL MANOR ARCHIVE",  sign: "MANOR HALL",    accent: "#ffd166", floors: 2, wallTop: "#33291f", wallBot: "#1f1812", trim: "#ffd166", floorCol: "#382f26" },
    { x: 5140, w: 160, doorTopY: 310, doorBotY: 545, name: "HIGH COURT CHAMBERS",    sign: "COURTHOUSE",    accent: "#ffae36", floors: 3, wallTop: "#33231d", wallBot: "#1f1410", trim: "#ffae36", floorCol: "#382924" }
  ]
};

function buildThemeInfestedDoors(theme, worldWidth, existingDoors = [], mbArena = null, bossArena = null, hordeArena = null) {
  const list = THEME_INFESTED_TEMPLATES[theme];
  if (!list) return buildInfestedBuildingDoors(worldWidth, existingDoors, mbArena, bossArena);
  const extra = [];
  const numCycles = Math.ceil((worldWidth - 1100) / THEME_PANO_CYCLE_W);
  let idx = 0;
  for (let c = 0; c < numCycles; c++) {
    const base = c * THEME_PANO_CYCLE_W;
    for (const tpl of list) {
      const dx = base + tpl.x;
      if (dx < 240 || dx > worldWidth - 1350) continue;
      if (existingDoors.some((d) => Math.abs((d.x + d.w * 0.5) - (dx + tpl.w * 0.5)) < 260)) continue;
      if (hordeArena && dx > hordeArena.left - 120 && dx < hordeArena.right + 120) continue;
      if (mbArena && dx > mbArena.left - 140 && dx < mbArena.right + 140) continue;
      if (bossArena && dx > bossArena.left - 240) continue;
      extra.push({
        id: `hall_${theme}_${idx++}`,
        isDungeon: true,
        x: dx,
        y: GROUND_Y,
        w: tpl.w,
        h: 345,
        doorTopY: tpl.doorTopY,
        doorBotY: tpl.doorBotY,
        jamb: tpl.jamb,
        name: tpl.name,
        sign: tpl.sign,
        accent: tpl.accent,
        floors: tpl.floors,
        palette: { wallTop: tpl.wallTop, wallBot: tpl.wallBot, trim: tpl.trim, floorCol: tpl.floorCol },
        integratedBackdrop: true
      });
    }
  }
  return extra;
}

function buildInfestedBuildingDoors(worldWidth, existingDoors = [], mbArena = null, bossArena = null, hordeArena = null) {
  const extra = [];
  const numCycles = Math.ceil((worldWidth - 1100) / PANO_CYCLE_W);
  let idx = 0;
  for (let c = 0; c < numCycles; c++) {
    const base = c * PANO_CYCLE_W;
    for (const tpl of INFESTED_BUILDING_TEMPLATES) {
      const dx = base + tpl.x;
      if (dx < 240 || dx > worldWidth - 1350) continue;
      // Don't overlap an existing 3/4 merchant shop door or locked Horde/Mini-Boss/Boss arenas!
      if (existingDoors.some((d) => Math.abs((d.x + d.w * 0.5) - (dx + tpl.w * 0.5)) < 220)) continue;
      if (hordeArena && dx > hordeArena.left - 120 && dx < hordeArena.right + 120) continue;
      if (mbArena && dx > mbArena.left - 140 && dx < mbArena.right + 140) continue;
      if (bossArena && dx > bossArena.left - 240) continue;
      extra.push({
        id: `hall_${idx++}`,
        isDungeon: true,
        x: dx,
        y: GROUND_Y,
        w: tpl.w,
        h: 345,
        doorTopY: tpl.doorTopY,
        doorBotY: tpl.doorBotY,
        jamb: tpl.jamb,
        name: tpl.name,
        sign: tpl.sign,
        accent: tpl.accent,
        floors: tpl.floors,
        palette: { wallTop: tpl.wallTop, wallBot: tpl.wallBot, trim: tpl.trim, floorCol: tpl.floorCol },
        integratedBackdrop: true
      });
    }
  }
  return extra;
}

export function createHallwayFloorData(door, floorNum = 1, levelIdx = 0) {
  const maxFloors = door.floors || 3;
  const floor = Math.max(1, Math.min(maxFloors, floorNum));
  const hallW = 1960;
  const isTopFloor = floor >= maxFloors;

  // Deterministic building + floor hash so most buildings have ONE dedicated bug species per floor,
  // AND climbing stairs to different floors introduces brand-new bug species & dramatic size variations!
  const doorHash = Math.abs(Math.round((door.x || 300) / 137) + (String(door.id || door.name || "").length * 7));
  const seedBase = Math.round(door.x || 300) + floor * 733 + levelIdx * 1999;

  const BUG_SPECIES_ROSTER = ["roach", "mantis", "ant", "centipede", "scorpion", "beetle", "wasp", "spider"];
  const SPECIES_TITLES = {
    roach: "RAD-COCKROACH",
    mantis: "MUTANT PRAYING MANTIS",
    ant: "CRIMSON FIRE-ANT",
    centipede: "ARMORED CENTIPEDE",
    scorpion: "VENOM RAD-SCORPION",
    beetle: "ACID RHINO-BEETLE",
    wasp: "STINGER BUZZ-WASP",
    spider: "CLOCKWORK SPIDER"
  };

  // Pick one dedicated bug species for this building's ground floor, then rotate species on upper floors!
  const buildingPrimaryIdx = (doorHash + levelIdx * 3) % BUG_SPECIES_ROSTER.length;
  const floorSpeciesIdx = (buildingPrimaryIdx + (floor - 1) * 3) % BUG_SPECIES_ROSTER.length;
  const primarySpecies = BUG_SPECIES_ROSTER[floorSpeciesIdx];
  // ~88% of building floors are pure single-species nests so every building & floor feels genuinely fresh!
  const isSingleSpeciesFloor = ((doorHash + floor + levelIdx) % 8) !== 7;

  // Special Swarm Floor (~1 in 4 floors, or any roach/ant swarm roll, including early Level 1 buildings!):
  // Spawns ~96-100 TINY fast-scuttling cockroaches (or micro fire-ants) that are tricky to hit & deal light nibble damage!
  const isHundredRoachSwarm =
    (primarySpecies === "roach" && ((doorHash + floor) % 2 === 0)) ||
    (primarySpecies === "ant" && ((doorHash + floor) % 3 === 0)) ||
    (levelIdx === 0 && floor === 1 && (doorHash % 3 === 0));

  const enemySpawns = [];
  let floorBannerLabel = "";

  if (isHundredRoachSwarm) {
    const swarmType = primarySpecies === "ant" ? "ant" : "roach";
    const swarmCount = 96 + ((seedBase + floor) % 5); // 96..100 tiny scuttling bugs!
    floorBannerLabel = `SWARM OF ${swarmCount} TINY ${swarmType === "ant" ? "FIRE-ANTS" : "COCKROACHES"}!`;
    for (let i = 0; i < swarmCount; i++) {
      const frac = (i + ((i * 7) % 11) * 0.08) / (swarmCount + 1);
      const ex = Math.round(290 + Math.min(0.98, Math.max(0.02, frac)) * (hallW - 500));
      // Micro sizes: 0.19x to 0.32x — tiny, darting, hard to hit with high shots, low chip damage!
      const bugScale = Number((0.19 + ((seedBase + i * 17) % 14) * 0.01).toFixed(2));
      const modeRoll = (seedBase + i * 7) % 10;
      const ambushMode =
        modeRoll === 0 || modeRoll === 1 ? "ceiling" :
        modeRoll === 2 || modeRoll === 3 ? "wallcrawl" :
        modeRoll === 4 ? "flank" :
        "floor";
      enemySpawns.push({
        type: swarmType,
        isTinySwarm: true,
        bugScale,
        x: ambushMode === "flank" ? Math.max(92, ex - 480) : ex,
        y: GROUND_Y,
        wallY: 205 + ((seedBase + i * 43) % 225),
        flankTriggerX: Math.min(hallW - 280, Math.max(430, ex + 80)),
        ambushMode,
        patrolMin: 150,
        patrolMax: hallW - 165
      });
    }
  } else {
    // Distinct single-species floor with DRAMATICALLY VARIED SIZES (juvenile scouts, adult soldiers, towering Brood-Alpha!)
    const insectCount = 8 + floor * 2; // Floor 1: 10, Floor 2: 12, Floor 3: 14
    floorBannerLabel = isSingleSpeciesFloor
      ? `${SPECIES_TITLES[primarySpecies]} NEST`
      : `MIXED MUTANT HIVE`;

    for (let i = 0; i < insectCount; i++) {
      const frac = (i + 0.55) / (insectCount + 0.35);
      const ex = Math.round(330 + frac * (hallW - 560));
      const type = isSingleSpeciesFloor
        ? primarySpecies
        : BUG_SPECIES_ROSTER[(floorSpeciesIdx + (i % 2)) % BUG_SPECIES_ROSTER.length];

      // Vary bug scale from nimble 0.52x juveniles up to 1.68x giant Brood-Mothers at the back of the floor!
      const isBroodAlpha = (i === insectCount - 1) || (isTopFloor && i === Math.floor(insectCount * 0.55));
      const sizeRoll = (seedBase + i * 11) % 5;
      const bugScale = isBroodAlpha
        ? Number((1.48 + (floor * 0.08)).toFixed(2))
        : sizeRoll <= 1
          ? Number((0.52 + sizeRoll * 0.10).toFixed(2))
          : sizeRoll <= 3
            ? Number((0.94 + (sizeRoll - 2) * 0.12).toFixed(2))
            : 1.24;

      if (type === "wasp") {
        enemySpawns.push({
          type: "wasp",
          bugScale,
          x: ex,
          y: 165 + ((seedBase + i * 53) % 185),
          patrolMin: Math.max(220, ex - 250),
          patrolMax: Math.min(hallW - 220, ex + 250),
          ambushMode: i % 3 === 0 ? "ceiling" : "air"
        });
      } else {
        const modeRoll = isBroodAlpha ? 4 : ((seedBase + i * 5) % 5);
        const ambushMode =
          modeRoll === 0 ? "ceiling" :
          modeRoll === 1 ? "wallcrawl" :
          modeRoll === 2 ? "flank" :
          "floor";
        enemySpawns.push({
          type,
          bugScale,
          x: ambushMode === "flank" ? Math.max(96, ex - 520) : ex,
          y: GROUND_Y,
          wallY: 220 + ((seedBase + i * 47) % 190),
          flankTriggerX: Math.min(hallW - 320, Math.max(460, ex + 90)),
          ambushMode,
          patrolMin: 160,
          patrolMax: hallW - 180
        });
      }
    }
  }

  // Supply crates tucked along the corridor
  const crates = [
    { x: 540, y: GROUND_Y - 46, w: 46, h: 46, loot: floor === 1 ? "medkit" : "rapid" },
    { x: 1120, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" },
    { x: 1520, y: GROUND_Y - 46, w: 46, h: 46, loot: isTopFloor ? "mega" : "medkit" }
  ];

  // Top Floor holds a unique, independent clickable Saw-Wheel Syndicate Safe (Fallout-style Lockpicking!)
  const safes = isTopFloor
    ? [
        {
          id: `L${levelIdx}_${door.id}_x${Math.round(door.x)}_f${floor}_safe`,
          x: hallW - 320,
          y: GROUND_Y - 88,
          w: 80,
          h: 88,
          hp: 4,
          maxHp: 4,
          cracked: false,
          hitFlash: 0,
          onRoof: false,
          label: `${door.name} VAULT`
        }
      ]
    : [];

  // Interactive Hallway Doors: Left = Exit to Street (Floor 1) or Stairs Down (Floor 2+), Right = Stairs Up!
  const doors = [
    {
      id: floor === 1 ? "hall_exit_street" : "hall_stairs_down",
      isHallExit: floor === 1,
      isStairsDown: floor > 1,
      targetFloor: floor - 1,
      x: 74,
      y: GROUND_Y,
      w: 116,
      h: 210,
      doorTopY: GROUND_Y - 210,
      doorBotY: GROUND_Y,
      name: floor === 1 ? "EXIT TO STREET" : `STAIRS DOWN → FLOOR ${floor - 1}`,
      sign: floor === 1 ? "EXIT STREET" : `▼ FLOOR ${floor - 1}`,
      accent: floor === 1 ? "#67e878" : "#5ceeff"
    }
  ];
  if (!isTopFloor) {
    doors.push({
      id: "hall_stairs_up",
      isStairsUp: true,
      targetFloor: floor + 1,
      x: hallW - 220,
      y: GROUND_Y,
      w: 148,
      h: 230,
      doorTopY: GROUND_Y - 230,
      doorBotY: GROUND_Y,
      name: `STAIRS UP → FLOOR ${floor + 1}`,
      sign: `▲ FLOOR ${floor + 1}`,
      accent: "#ffd166"
    });
  }

  // Assign rich thematic run-down building archetype so every building interior looks & feels unique!
  const nm = `${door.name || ""} ${door.sign || ""} ${door.id || ""}`.toLowerCase();
  const hallStyle =
    nm.includes("bank") || nm.includes("vault") ? "bank" :
    nm.includes("hosp") || nm.includes("clinic") || nm.includes("med") || nm.includes("sunrise") ? "hospital" :
    nm.includes("school") || nm.includes("hillside") || nm.includes("library") ? "school" :
    nm.includes("ware") || nm.includes("fact") || nm.includes("foundry") || nm.includes("dock") || nm.includes("station") || nm.includes("police") || nm.includes("fire") ? "industrial" :
    nm.includes("market") || nm.includes("bakery") || nm.includes("gas") || nm.includes("tech") ? "market" :
    nm.includes("cinema") || nm.includes("radio") || nm.includes("stad") || nm.includes("theater") ? "cinema" :
    "tenement";

  return {
    isHallway: true,
    hallDoor: door,
    hallStyle,
    hallSeed: seedBase,
    floor,
    maxFloors,
    palette: door.palette || { wallTop: "#2c2824", wallBot: "#1c1916", trim: "#d49a42", floorCol: "#34302b" },
    meta: {
      num: floor,
      title: `${door.name} — FLOOR ${floor}/${maxFloors}`,
      shortTitle: `${door.sign} F${floor}`,
      theme: "hallway"
    },
    worldWidth: hallW,
    // You stop where the side walls meet the floor. No stairs on the top floor means no wall on the right.
    walkBounds: { left: 152, right: isTopFloor ? hallW - 30 : hallW - 152 },
    zones: [{ startX: 0, name: `${door.name} // FLOOR ${floor} OF ${maxFloors} (${floorBannerLabel})` }],
    miniBossArena: { triggerX: 999999, left: 999999, right: 999999 },
    bossArena: { triggerX: 999999, left: 999999, right: 999999 },
    platforms: [{ x: -60, y: GROUND_Y, w: hallW + 120, h: 160, type: "street", oneWay: false }],
    crates,
    explosiveBarrels: [],
    pickups: [
      { x: 840, y: GROUND_Y, kind: "cell" },
      { x: 1360, y: GROUND_Y, kind: "medkit" }
    ],
    hazards: [],
    checkpoints: [],
    enemySpawns,
    props: [],
    doors,
    ladders: [],
    townsfolk: [],
    safes,
    destructibles: []
  };
}

function groundPickupsToSurfaces(pickups, awnings) {
  for (const pk of pickups) {
    // If an item was placed high (like a Golden Badge or rooftop bonus), snap it solidly onto the nearest walkable awning!
    const matchAwning = awnings.find((a) => pk.x >= a.x + 14 && pk.x <= a.x + a.w - 14);
    if (matchAwning && (pk.y < 495 || pk.kind === "badge")) {
      pk.y = matchAwning.y;
    } else {
      // Otherwise rest it squarely on the real street ground — ZERO floating items!
      pk.y = GROUND_Y;
    }
  }
}

function buildLevel1Data() {
  const awnings = buildPanoramaAwnings(WORLD_WIDTH);
  const platforms = [
    // Pure invisible walkable street plane + real walkable upper building awnings/marquees (zero fake boxes drawn!)
    { x: -120, y: GROUND_Y, w: WORLD_WIDTH + 240, h: 160, type: "street", oneWay: false },
    ...awnings
  ];

  const crates = [
    { x: 1840, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 3580, y: 495 - 46, w: 46, h: 46, loot: "shield" },
    { x: 5690, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 7555, y: GROUND_Y - 46, w: 46, h: 46, loot: "rapid" },
    { x: 10150, y: 510 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 12340, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" },
    { x: 14110, y: 445 - 46, w: 46, h: 46, loot: "mega" },
    { x: 15145, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" }
  ];

  // Explosive Red Fuel Barrels (shoot or punch for massive chain-reaction explosions!)
  const explosiveBarrels = [
    { x: 785, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 1585, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 2195, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 4200, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 4250, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 5995, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 6320, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 9880, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 9935, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 12615, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 14560, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 14612, y: GROUND_Y - 52, w: 36, h: 52 }
  ];

  // 5 Hidden Golden Feathered Freedom Badges + sparse, meaningful tactical pickups (clean uncluttered early street!)
  const pickups = [
    { x: 2480, y: 350, kind: "badge" }, // Badge 1
    { x: 3355, y: 252, kind: "badge" }, // Badge 2
    { x: 4895, y: 455, kind: "medkit" },
    { x: 6495, y: 265, kind: "badge" }, // Badge 3
    { x: 7875, y: 398, kind: "medkit" },
    { x: 11075, y: 260, kind: "badge" }, // Badge 4
    { x: 12010, y: 525, kind: "shield" },
    { x: 13860, y: 262, kind: "badge" }, // Badge 5
    { x: 15515, y: 398, kind: "medkit" }
  ];

  const hazards = [
    { x: 1475, y: GROUND_Y, w: 42, period: 3.6, activeDur: 1.05, offset: 0.2 },
    { x: 4095, y: GROUND_Y, w: 42, period: 3.3, activeDur: 1.05, offset: 1.4 },
    { x: 6120, y: GROUND_Y, w: 44, period: 3.1, activeDur: 1.1, offset: 0.6 },
    { x: 9975, y: GROUND_Y, w: 44, period: 3.0, activeDur: 1.1, offset: 1.6 },
    { x: 12720, y: GROUND_Y, w: 46, period: 2.9, activeDur: 1.1, offset: 0.4 },
    { x: 14665, y: GROUND_Y, w: 46, period: 2.8, activeDur: 1.1, offset: 1.2 }
  ];

  const checkpoints = [
    { id: 1, x: 2825, y: GROUND_Y, label: "FALLOUT OVERPASS", activated: false },
    { id: 2, x: 5625, y: GROUND_Y, label: "IRON RAILYARD", activated: false },
    { id: 3, x: 9155, y: GROUND_Y, label: "SCRAPYARD FREIGHT LINE", activated: false },
    { id: 4, x: 12265, y: GROUND_Y, label: "REACTOR CORE", activated: false },
    { id: 5, x: 15095, y: GROUND_Y, label: "CRATER CITADEL", activated: false }
  ];

  const enemySpawns = [
    // Opening stretch: Wave 1 + Wave 2 3D Henchmen right on Ground Zero Boulevard!
    { type: "mongrel", x: 640, y: GROUND_Y, patrolMin: 540, patrolMax: 790 },
    { type: "riotLynx", x: 920, y: GROUND_Y, patrolMin: 790, patrolMax: 1080 },
    { type: "greaseRat", x: 1480, y: GROUND_Y, patrolMin: 1360, patrolMax: 1640 },
    { type: "tireBruiser", x: 1730, y: GROUND_Y, patrolMin: 1580, patrolMax: 1890 },
    // Mid-Downtown: Armadillo, Drill-Stinger Drone, Hazmat Newt, Tin-Wing Pigeon & Syndicate regulars!
    { type: "armadillo", x: 2135, y: GROUND_Y, patrolMin: 2010, patrolMax: 2350 },
    { type: "drillDrone", x: 2495, y: 265, patrolMin: 2310, patrolMax: 2680 },
    { type: "hazmatNewt", x: 2960, y: GROUND_Y, patrolMin: 2820, patrolMax: 3110 },
    { type: "tarantula", x: 3360, y: GROUND_Y, patrolMin: 3210, patrolMax: 3560 },
    { type: "tinPigeon", x: 3570, y: 245, patrolMin: 3420, patrolMax: 3740 },
    { type: "pollenBeetle", x: 4060, y: GROUND_Y, patrolMin: 3910, patrolMax: 4250 },
    { type: "cricket", x: 4330, y: GROUND_Y, patrolMin: 4210, patrolMax: 4470 },
    { type: "pipeBadger", x: 4580, y: GROUND_Y, patrolMin: 4440, patrolMax: 4740 },
    { type: "turret", x: 4820, y: 515 },
    { type: "mole", x: 5080, y: GROUND_Y, patrolMin: 4920, patrolMax: 5260 },
    { type: "buzzard", x: 5380, y: GROUND_Y, patrolMin: 5220, patrolMax: 5550 },
    // Iron Railyard: Mortar-Back Tortoise & Sparks-Welder Wasp heavy platoon!
    { type: "tortoise", x: 5930, y: GROUND_Y, patrolMin: 5720, patrolMax: 6120 },
    { type: "tomcat", x: 6080, y: 250, patrolMin: 5860, patrolMax: 6320 },
    { type: "welderWasp", x: 6350, y: GROUND_Y, patrolMin: 6180, patrolMax: 6560 },
    { type: "mongrel", x: 6820, y: GROUND_Y, patrolMin: 6680, patrolMax: 7020 },
    { type: "drone", x: 6810, y: 260, patrolMin: 6660, patrolMax: 7020 },
    { type: "chainWolf", x: 7140, y: GROUND_Y, patrolMin: 6980, patrolMax: 7340 },
    { type: "drone", x: 7360, y: 255, patrolMin: 7220, patrolMax: 7520 },
    // Where Ratini used to stand
    { type: "greaseRat", x: 7930, y: GROUND_Y, patrolMin: 7780, patrolMax: 8120 },
    { type: "riotLynx", x: 8300, y: GROUND_Y, patrolMin: 8140, patrolMax: 8480 },
    { type: "tinPigeon", x: 8560, y: 250, patrolMin: 8380, patrolMax: 8760 },
    { type: "tireBruiser", x: 8820, y: GROUND_Y, patrolMin: 8660, patrolMax: 9000 },
    // Scrapyard Freight Line: Mixed Syndicate platoons
    { type: "saboteur", x: 9690, y: GROUND_Y, patrolMin: 9520, patrolMax: 9920 },
    { type: "tomcat", x: 9840, y: 235, patrolMin: 9620, patrolMax: 10060 },
    { type: "brute", x: 10040, y: GROUND_Y, patrolMin: 9860, patrolMax: 10280 },
    { type: "turret", x: 10170, y: 510 },
    { type: "staticSpider", x: 10520, y: GROUND_Y, patrolMin: 10380, patrolMax: 10700 },
    { type: "drone", x: 10810, y: 245, patrolMin: 10640, patrolMax: 11020 },
    { type: "toad", x: 11075, y: GROUND_Y, patrolMin: 10920, patrolMax: 11260 },
    { type: "cricket", x: 11380, y: GROUND_Y, patrolMin: 11220, patrolMax: 11560 },
    { type: "drone", x: 11650, y: 250, patrolMin: 11480, patrolMax: 11880 },
    { type: "welderWasp", x: 11970, y: GROUND_Y, patrolMin: 11820, patrolMax: 12180 },
    // Reactor Core & Crater Citadel Approach: All-Star Elite Syndicate Guard!
    { type: "tortoise", x: 12560, y: GROUND_Y, patrolMin: 12340, patrolMax: 12740 },
    { type: "tomcat", x: 12640, y: 245, patrolMin: 12420, patrolMax: 12880 },
    { type: "mole", x: 12880, y: GROUND_Y, patrolMin: 12720, patrolMax: 13040 },
    { type: "buzzard", x: 13120, y: GROUND_Y, patrolMin: 12960, patrolMax: 13280 },
    { type: "drone", x: 13340, y: 245, patrolMin: 13180, patrolMax: 13560 },
    { type: "chainWolf", x: 13640, y: GROUND_Y, patrolMin: 13480, patrolMax: 13820 },
    { type: "tomcat", x: 13880, y: 205, patrolMin: 13720, patrolMax: 14060 },
    { type: "staticSpider", x: 14160, y: GROUND_Y, patrolMin: 14000, patrolMax: 14320 },
    { type: "toad", x: 14540, y: GROUND_Y, patrolMin: 14340, patrolMax: 14740 },
    { type: "welderWasp", x: 14820, y: GROUND_Y, patrolMin: 14660, patrolMax: 14960 },
    { type: "drone", x: 14750, y: 255, patrolMin: 14520, patrolMax: 14960 }
  ];

  const props = [
    { type: "sign", x: 210, y: GROUND_Y, text: "FALLOUT 07" },
    { type: "barrel", x: 345, y: GROUND_Y },
    { type: "lamp", x: 545, y: GROUND_Y, tilt: 0.22 },
    { type: "barrel", x: 1105, y: GROUND_Y },
    { type: "lamp", x: 1745, y: GROUND_Y, tilt: -0.26 },
    { type: "sign", x: 2065, y: GROUND_Y, text: "RAD ZONE" },
    { type: "barrel", x: 2560, y: GROUND_Y },
    { type: "barrel", x: 3845, y: GROUND_Y },
    { type: "lamp", x: 4680, y: GROUND_Y, tilt: 0.28 },
    { type: "sign", x: 5560, y: GROUND_Y, text: "RAILYARD" },
    { type: "barrel", x: 5710, y: GROUND_Y },
    { type: "lamp", x: 6490, y: GROUND_Y, tilt: -0.24 },
    { type: "sign", x: 15190, y: GROUND_Y, text: "RATINI YARD" },
    { type: "barrel", x: 7670, y: GROUND_Y },
    { type: "barrel", x: 8850, y: GROUND_Y },
    { type: "sign", x: 9170, y: GROUND_Y, text: "FREIGHT LINE" },
    { type: "lamp", x: 10250, y: GROUND_Y, tilt: 0.22 },
    { type: "sign", x: 12310, y: GROUND_Y, text: "REACTOR 04" },
    { type: "barrel", x: 12890, y: GROUND_Y },
    { type: "lamp", x: 14360, y: GROUND_Y, tilt: -0.25 },
    { type: "sign", x: 15060, y: GROUND_Y, text: "MECHA CITADEL" },
    { type: "barrel", x: 15330, y: GROUND_Y },
    { type: "barrel", x: 16510, y: GROUND_Y }
  ];

  // Enterable doors locked to the EXACT people-sized real open doorways in our 2880x720 stitched HD panorama!
  //   Strip 0 (0):     Scrap & Repair (1252), Supply & Trade (1827)
  //   Strip 1 (2610):  Coffee Shop / The Rusty Tap (3105)
  //   Strip 2 (5220):  County Hospital Emergency (6620)
  //   Strip 3 (7830):  Warehouse & Storage (9213)
  //   Cycle 1 Strip 1 (10440 + 3105 = 13545): Grand Bazaar!
  const doors = [
    { id: "repair", x: 1283, y: GROUND_Y, w: 157, h: 350, doorTopY: 312, doorBotY: 512, jamb: "bay", name: "SCRAP & REPAIR GARAGE", sign: "SCRAP & REPAIR", accent: "#ffae36", integratedBackdrop: true },
    { id: "supply", x: 1850, y: GROUND_Y, w: 66, h: 350, doorTopY: 414, doorBotY: 543, jamb: "leaf", name: "METRO SUPPLY & TRADE", sign: "SUPPLY & TRADE", accent: "#5ceeff", integratedBackdrop: true },
    { id: "tavern", x: 3140, y: GROUND_Y, w: 89, h: 350, doorTopY: 402, doorBotY: 560, jamb: "leaf", name: "THE RUSTY TAP // CAFE BAR", sign: "THE RUSTY TAP", accent: "#ff9f2e", integratedBackdrop: true },
    { id: "clinic", x: 6660, y: GROUND_Y, w: 62, h: 350, doorTopY: 423, doorBotY: 520, jamb: "leaf", name: "COUNTY HOSPITAL // CLINIC", sign: "CLINIC & CHEMS", accent: "#67e878", integratedBackdrop: true },
    { id: "armory", x: 9221, y: GROUND_Y, w: 129, h: 350, doorTopY: 336, doorBotY: 499, jamb: "bay", name: "WAREHOUSE ARMORY & AMMO", sign: "ARMORY & AMMO", accent: "#ff5c7a", integratedBackdrop: true },
    { id: "bazaar", x: 13580, y: GROUND_Y, w: 89, h: 350, doorTopY: 402, doorBotY: 560, jamb: "leaf", name: "ELLAY GRAND BAZAAR", sign: "GRAND BAZAAR", accent: "#45e6a8", integratedBackdrop: true }
  ];

  const ladders = [
    { x: 660, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 1430, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 2315, topY: 415, bottomY: GROUND_Y, w: 38 },
    { x: 3515, topY: 315, bottomY: 425, w: 38 },
    { x: 4532, topY: 350, bottomY: GROUND_Y, w: 38 },
    { x: 6182, topY: 445, bottomY: GROUND_Y, w: 38 },
    { x: 6412, topY: 325, bottomY: 445, w: 38 },
    { x: 7802, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 8672, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 9958, topY: 345, bottomY: GROUND_Y, w: 38 },
    { x: 12502, topY: 450, bottomY: GROUND_Y, w: 38 },
    { x: 12792, topY: 340, bottomY: 450, w: 38 },
    { x: 14808, topY: 460, bottomY: GROUND_Y, w: 38 },
    { x: 15438, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 16370, topY: 455, bottomY: GROUND_Y, w: 38 }
  ];

  // Friendly outdoor incidental townsfolk strolling with feet solidly planted on the ground (GROUND_Y)!
  // Ace the Hawk patrols right behind the real people-sized Supply & Trade pickup truck overlay!
  const townsfolk = [
    {
      id: "out_badger", sprite: "badger", name: "BARNABY", x: 1120, y: GROUND_Y,
      minX: 960, maxX: 1240, facing: 1, scale: 1.06, accent: "#ff6b57", speed: 52,
      aiState: "walk", aiTimer: 2.0, stepPhase: 0.7, chatTimer: 0, chatCooldown: 0, activeLine: "",
      lines: ["Scrap & Repair's right behind me!", "Press Y at the open bay to upgrade!", "Knock Caliban's bots into next week!"]
    },
    {
      id: "out_hawk", sprite: "hawk", name: "ACE", x: 1995, y: GROUND_Y,
      minX: 1710, maxX: 2240, facing: -1, scale: 1.16, accent: "#f4a261", speed: 58,
      aiState: "walk", aiTimer: 1.6, stepPhase: 2.1, chatTimer: 0, chatCooldown: 0, activeLine: "",
      lines: ["Metro Supply's stocked right here!", "Jump up onto the Supply awning for extra loot!", "Clear skies, Freedom Fighter!"]
    },
    {
      id: "out_mouse", sprite: "mouse", name: "SQUEAKS", x: 2940, y: GROUND_Y,
      minX: 2760, maxX: 3080, facing: 1, scale: 1.06, accent: "#5ceeff", speed: 70,
      aiState: "walk", aiTimer: 2.2, stepPhase: 0, chatTimer: 0, chatCooldown: 0, activeLine: "",
      lines: ["Go get 'em, Freedom Fighters!", "The Rusty Tap's open — walk right in with Y!", "Check up on the Cafe & Cinema awnings!"]
    },
    {
      id: "out_cow", sprite: "cow", name: "BESSIE", x: 3390, y: GROUND_Y,
      minX: 3270, maxX: 3570, facing: -1, scale: 1.08, accent: "#ffe066", speed: 46,
      aiState: "walk", aiTimer: 1.8, stepPhase: 1.2, chatTimer: 0, chatCooldown: 0, activeLine: "",
      lines: ["Stay safe out there, hero!", "Grizzly saved a Rad-Tonic for you inside!", "Press B inside any shop to open Phone Trade!"]
    },
    {
      id: "out_lion", sprite: "lion", name: "MAJOR MANE", x: 6420, y: GROUND_Y,
      minX: 6180, maxX: 6600, facing: 1, scale: 1.12, accent: "#ffae36", speed: 50,
      aiState: "walk", aiTimer: 2.4, stepPhase: 0.4, chatTimer: 0, chatCooldown: 0, activeLine: "",
      lines: ["County Clinic is right behind us!", "Doc Featherstone's inside with full med-patches!", "Show Ratini what real courage looks like!"]
    },
    {
      id: "out_tiger", sprite: "tiger", name: "COACH STRIPES", x: 7020, y: GROUND_Y,
      minX: 6810, maxX: 7350, facing: -1, scale: 1.10, accent: "#ff9f2e", speed: 62,
      aiState: "walk", aiTimer: 1.9, stepPhase: 1.8, chatTimer: 0, chatCooldown: 0, activeLine: "",
      lines: ["Hustle up, champ! Ratini's yard is at the end of the road!", "Tag-swap your squad with LB or Tab!", "Bring home the win for Ellay!"]
    },
    {
      id: "out_bull", sprite: "bull", name: "BRUTUS", x: 9060, y: GROUND_Y,
      minX: 8920, maxX: 9190, facing: 1, scale: 1.12, accent: "#ffd166", speed: 46,
      aiState: "walk", aiTimer: 2.1, stepPhase: 0.9, chatTimer: 0, chatCooldown: 0, activeLine: "",
      lines: ["Stock up on Cryo & EMP bombs at the Armory!", "Walk right into the Warehouse bay!", "Ratini's waiting at the end of the boulevard!"]
    },
    {
      id: "out_bluebird", sprite: "bluebird", name: "STRIDER", x: 13820, y: GROUND_Y,
      minX: 13720, maxX: 14080, facing: -1, scale: 1.12, accent: "#5ceeff", speed: 58,
      aiState: "walk", aiTimer: 1.6, stepPhase: 2.5, chatTimer: 0, chatCooldown: 0, activeLine: "",
      lines: ["SQUAWK! Grand Bazaar's open right here!", "Save that Super Move for Ratini's mech!", "All of Ellay's behind you!"]
    }
  ];

  // Sparse high-value rooftop rewards later in the level (zero early rooftop clutter!)
  pickups.push(
    { x: 4318, y: 315, kind: "badge" },  // Above the CINEMA sign marquee!
    { x: 9356, y: 228, kind: "rapid" }   // Warehouse & Storage Roof
  );

  // Ground all crates, non-flying enemies, and pickups solidly onto the street OR walkable awnings (ZERO floating!)
  for (const c of crates) c.y = GROUND_Y - c.h;
  for (const en of enemySpawns) {
    if (en.type !== "drone" && en.type !== "tomcat" && en.type !== "drillDrone" && en.type !== "tinPigeon") en.y = GROUND_Y;
  }
  groundPickupsToSurfaces(pickups, awnings);
  // Keep EVERY outdoor townsfolk's feet planted solidly on GROUND_Y (zero floating above the street!)
  for (const f of townsfolk) f.y = GROUND_Y;

  // Ratini is the one and only boss of Level 1, waiting at the end of the street. Beat him and the level is over.
  const mbArena1 = { triggerX: BOSS_TRIGGER_X, left: ARENA_LEFT, right: ARENA_RIGHT };
  const bArena1 = { triggerX: BOSS_TRIGGER_X, left: ARENA_LEFT, right: ARENA_RIGHT };
  const hordeArena1 = { triggerX: 4320, left: 3820, right: 5100, count: 25 };
  const allDoors = [...doors, ...buildInfestedBuildingDoors(WORLD_WIDTH, doors, mbArena1, bArena1, hordeArena1)];
  fitDoors(allDoors);
  const roofLadders = buildRooftopLadders(awnings, allDoors);
  const furniture = buildFurniture("city", WORLD_WIDTH);
  perchVillains(furniture, enemySpawns, ["greaseRat", "scout", "riot", "ferret"], 1800, bArena1.left - 200);
  const { safes, destructibles } = buildSecretSafesAndProps(WORLD_WIDTH, awnings, allDoors, mbArena1, bArena1);

  return {
    meta: CAMPAIGN_LEVELS[0],
    worldWidth: WORLD_WIDTH,
    zones: ZONES,
    hordeArena: hordeArena1,
    miniBossArena: mbArena1,
    bossArena: { triggerX: 999999, left: 999999, right: 999999 },
    platforms: [...platforms, ...furniture], crates, explosiveBarrels, pickups, hazards, checkpoints, enemySpawns, props: [], doors: allDoors, ladders: roofLadders, townsfolk: [], safes, destructibles
  };
}

// Hand-tuned campaign builder for Chapters 2, 3, 4, and 5 (each 13,400px with unique zones, enemies, doors, badges & arenas!)
function buildChapterLevelData(levelIdx) {
  const meta = CAMPAIGN_LEVELS[levelIdx];
  const worldWidth = 13400;
  const mbArena = { triggerX: 5980, left: 5720, right: 7000 };
  const bossArena = { triggerX: 12120, left: 11880, right: 13160 };

  const zoneNamesByLevel = {
    1: [
      { startX: 0, name: "LEVEL 2 // ABANDONED METRO STATION", title: "ABANDONED METRO" },
      { startX: 2800, name: "LEVEL 2 // TOXIC FLOOD TUNNELS", title: "TOXIC FLOOD TUNNELS" },
      { startX: 5600, name: "LEVEL 2 // TUNNEL CRUSHER DEPOT", title: "CRUSHER DEPOT" },
      { startX: 7200, name: "LEVEL 2 // UNDER-CITY EXPRESSWAY", title: "UNDER-CITY EXPRESS" },
      { startX: 11650, name: "LEVEL 2 // RATINI'S DRILL CAVERN", title: "DRILL CAVERN" }
    ],
    2: [
      { startX: 0, name: "LEVEL 3 // MIDNIGHT PIER 09", title: "MIDNIGHT PIER 09" },
      { startX: 2800, name: "LEVEL 3 // CARGO CONTAINER YARD", title: "CONTAINER YARD" },
      { startX: 5600, name: "LEVEL 3 // STORM CRANE ALLEY", title: "STORM CRANE ALLEY" },
      { startX: 7200, name: "LEVEL 3 // FOGGY BREAKWATER", title: "FOGGY BREAKWATER" },
      { startX: 11650, name: "LEVEL 3 // SYNDICATE DRYDOCK", title: "SYNDICATE DRYDOCK" }
    ],
    3: [
      { startX: 0, name: "LEVEL 4 // GEARWORKS FOUNDRY", title: "GEARWORKS FOUNDRY" },
      { startX: 2800, name: "LEVEL 4 // MOLTEN BRASS VATS", title: "MOLTEN BRASS VATS" },
      { startX: 5600, name: "LEVEL 4 // IRON MANTIS BAY", title: "IRON MANTIS BAY" },
      { startX: 7200, name: "LEVEL 4 // AUTOMATON ASSEMBLY BELT", title: "ASSEMBLY BELT" },
      { startX: 11650, name: "LEVEL 4 // SKY-ELEVATOR CORE", title: "SKY-ELEVATOR CORE" }
    ],
    4: [
      { startX: 0, name: "LEVEL 5 // CLOUD-PIERCER FLIGHT DECK", title: "FLIGHT DECK" },
      { startX: 2800, name: "LEVEL 5 // PORT TURRET BATTERY", title: "TURRET BATTERY" },
      { startX: 5600, name: "LEVEL 5 // ROYAL GUARD HANGAR", title: "ROYAL HANGAR" },
      { startX: 7200, name: "LEVEL 5 // UPPER STORM SUPERSTRUCTURE", title: "STORM BRIDGE" },
      { startX: 11650, name: "LEVEL 5 // EMPEROR'S COMMAND BRIDGE", title: "COMMAND BRIDGE" }
    ],
    5: [
      { startX: 0, name: "LEVEL 6 // OVERGROWN BOTANICAL PARK", title: "OVERGROWN PARK" },
      { startX: 2800, name: "LEVEL 6 // JURASSIC TIME-WARP RIFT", title: "TIME-WARP RIFT" },
      { startX: 5600, name: "LEVEL 6 // TOAD'S TOXIC PLAZA", title: "TOXIC PLAZA" },
      { startX: 7200, name: "LEVEL 6 // ABANDONED SHOPPING MALL", title: "RUINED MALL" },
      { startX: 11650, name: "LEVEL 6 // SHELL ARTILLERY COURTYARD", title: "ARTILLERY COURT" }
    ],
    6: [
      { startX: 0, name: "LEVEL 7 // SUBURBAN SIEGE BARRICADE", title: "SIEGE BARRICADE" },
      { startX: 2800, name: "LEVEL 7 // HARDWARE FORTIFICATIONS", title: "FORTIFICATIONS" },
      { startX: 5600, name: "LEVEL 7 // RIOT-SHIELD CHECKPOINT", title: "SHIELD GATE" },
      { startX: 7200, name: "LEVEL 7 // SHATTERED HALL OF JUSTICE", title: "HALL OF JUSTICE" },
      { startX: 11650, name: "LEVEL 7 // CITY HALL CITADEL STEPS", title: "CITADEL STEPS" }
    ]
  };

  // Every chapter has ONE Scrap & Repair Garage + district shops aligned pixel-for-pixel onto REAL open doorways
  // in each level's custom 5-strip 1680x720 3D panorama (THEME_PANO_STEP = 1540px, 5-strip cycle = 7700px)!
  const doorThemes = {
    1: [
      { id: "repair", x: 2280, w: 200, doorTopY: 268, doorBotY: 506, name: "SUBWAY SCRAP & REPAIR", sign: "SCRAP & REPAIR", accent: "#ffae36" },
      { id: "bazaar", x: 7380, w: 165, doorTopY: 310, doorBotY: 550, name: "UNDERGROUND GRAND BAZAAR", sign: "GRAND BAZAAR", accent: "#45e6a8" },
      { id: "armory", x: 9980, w: 200, doorTopY: 268, doorBotY: 506, name: "SUBWAY ARMORY & AMMO", sign: "ARMORY & AMMO", accent: "#ff5c7a" }
    ],
    2: [
      { id: "repair", x: 1005, w: 175, doorTopY: 280, doorBotY: 485, name: "HARBOR SCRAP & REPAIR", sign: "SCRAP & REPAIR", accent: "#ffd166" },
      { id: "tavern", x: 2305, w: 150, doorTopY: 315, doorBotY: 505, name: "DOCKSIDE RUSTY TAP BAR", sign: "THE RUSTY TAP", accent: "#5ceeff" },
      { id: "armory", x: 5360, w: 200, doorTopY: 268, doorBotY: 506, name: "HARBOR ARMORY & AMMO", sign: "ARMORY & AMMO", accent: "#ff5c7a" }
    ],
    3: [
      { id: "repair", x: 745,  w: 185, doorTopY: 270, doorBotY: 520, name: "FOUNDRY SCRAP & REPAIR", sign: "SCRAP & REPAIR", accent: "#ffae36" },
      { id: "bunker", x: 2280, w: 200, doorTopY: 268, doorBotY: 506, name: "FOUNDRY BRICK SAFEHOUSE", sign: "BRICK SAFEHOUSE", accent: "#ffb84d" },
      { id: "clinic", x: 7510, w: 130, doorTopY: 300, doorBotY: 540, name: "FOUNDRY CLINIC & CHEMS", sign: "CLINIC & CHEMS", accent: "#67e878" }
    ],
    4: [
      { id: "repair", x: 2280,  w: 200, doorTopY: 268, doorBotY: 506, name: "AIRSHIP SCRAP & REPAIR", sign: "SCRAP & REPAIR", accent: "#ffae36" },
      { id: "armory", x: 9980,  w: 200, doorTopY: 268, doorBotY: 506, name: "AIRSHIP ARMORY & AMMO", sign: "ARMORY & AMMO", accent: "#ff5c7a" },
      { id: "bazaar", x: 11530, w: 190, doorTopY: 320, doorBotY: 520, name: "STOWAWAY CREW BAZAAR", sign: "CREW BAZAAR", accent: "#ffd166" }
    ],
    5: [
      { id: "repair", x: 1080,  w: 185, doorTopY: 290, doorBotY: 520, name: "PARK RANGER SCRAP & REPAIR", sign: "SCRAP & REPAIR", accent: "#7eff4d" },
      { id: "supply", x: 3560,  w: 175, doorTopY: 315, doorBotY: 535, name: "RUINED MALL SUPPLY & TRADE", sign: "SUPPLY & TRADE", accent: "#5ceeff" },
      { id: "clinic", x: 10140, w: 155, doorTopY: 300, doorBotY: 540, name: "PARK QUARANTINE CLINIC", sign: "CLINIC & CHEMS", accent: "#67e878" }
    ],
    6: [
      { id: "repair", x: 2280,  w: 185, doorTopY: 270, doorBotY: 520, name: "CITADEL FRONTLINE REPAIR", sign: "SCRAP & REPAIR", accent: "#ffd166" },
      { id: "armory", x: 8420,  w: 185, doorTopY: 290, doorBotY: 525, name: "CITY HALL ARMORY & AMMO", sign: "ARMORY & AMMO", accent: "#ff5c7a" },
      { id: "bazaar", x: 11380, w: 185, doorTopY: 310, doorBotY: 530, name: "RESISTANCE FINAL BAZAAR", sign: "FINAL BAZAAR", accent: "#45e6a8" }
    ]
  };

  const awnings = buildThemeAwnings(meta.theme, worldWidth);
  const platforms = [
    // Pure invisible walkable street plane + real walkable upper catwalks/balconies (zero fake boxes drawn!)
    { x: -120, y: GROUND_Y, w: worldWidth + 240, h: 160, type: "street", oneWay: false },
    ...awnings
  ];

  const crates = [
    { x: 1950, y: GROUND_Y - 46, w: 46, h: 46, loot: "medkit" },
    { x: 4450, y: 420 - 46, w: 46, h: 46, loot: "shield" },
    { x: 7960, y: 440 - 46, w: 46, h: 46, loot: "rapid" },
    { x: 10490, y: 445 - 46, w: 46, h: 46, loot: "medkit" },
    { x: 11796, y: GROUND_Y - 46, w: 46, h: 46, loot: "shield" }
  ];

  const explosiveBarrels = [
    { x: 720, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 1040, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 3120, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 3560, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 3612, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 8050, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 8360, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 10290, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 10820, y: GROUND_Y - 52, w: 36, h: 52 },
    { x: 10872, y: GROUND_Y - 52, w: 36, h: 52 }
  ];

  // 5 Golden Freedom Badges + sparse tactical pickups (clean uncluttered opening!)
  const pickups = [
    { x: 1922, y: 285, kind: "badge" }, // Badge 1
    { x: 3555, y: 255, kind: "badge" }, // Badge 2
    { x: 4755, y: 265, kind: "badge" }, // Badge 3
    { x: 5960, y: 398, kind: "medkit" },
    { x: 8265, y: 265, kind: "badge" }, // Badge 4
    { x: 10805, y: 275, kind: "badge" }, // Badge 5
    { x: 12115, y: 398, kind: "medkit" }
  ];

  const hazards = [
    { x: 930, y: GROUND_Y, w: 44, period: 3.2, activeDur: 1.05, offset: 0.3 },
    { x: 3340, y: GROUND_Y, w: 46, period: 3.0, activeDur: 1.1, offset: 1.1 },
    { x: 8220, y: GROUND_Y, w: 46, period: 2.9, activeDur: 1.1, offset: 0.6 },
    { x: 10640, y: GROUND_Y, w: 48, period: 2.8, activeDur: 1.1, offset: 1.5 }
  ];

  const checkpoints = [
    { id: 1, x: 2690, y: GROUND_Y, label: zoneNamesByLevel[levelIdx][1].title, activated: false },
    { id: 2, x: 5625, y: GROUND_Y, label: zoneNamesByLevel[levelIdx][2].title, activated: false },
    { id: 3, x: 7330, y: GROUND_Y, label: zoneNamesByLevel[levelIdx][3].title, activated: false },
    { id: 4, x: 11690, y: GROUND_Y, label: zoneNamesByLevel[levelIdx][4].title, activated: false }
  ];

  // Level-flavored Syndicate faction squads featuring all 20 Wave 1 + Wave 2 3D henchmen across Chapters 2-5!
  const rosterByLevel = {
    1: ["hazmatNewt", "toad", "pollenBeetle", "staticSpider", "mongrel", "greaseRat", "tarantula"],      // L2 Flooded Subways
    2: ["riotLynx", "armadillo", "chainWolf", "tortoise", "tireBruiser", "buzzard", "cricket"],          // L3 Midnight Docks
    3: ["welderWasp", "mole", "greaseRat", "pipeBadger", "tarantula", "tortoise", "tireBruiser"],        // L4 Clockwork Foundry
    4: ["pipeBadger", "riotLynx", "armadillo", "welderWasp", "tortoise", "tarantula", "tireBruiser"],    // L5 Sky-Fortress
    5: ["toad", "pollenBeetle", "hazmatNewt", "cricket", "staticSpider", "tortoise", "buzzard"],         // L6 Overgrown Time-Warp
    6: ["riotLynx", "chainWolf", "pipeBadger", "welderWasp", "tireBruiser", "armadillo", "tarantula"]    // L7 City Hall Citadel Siege
  };
  const rPool = rosterByLevel[levelIdx] || rosterByLevel[1];
  const pickF = (i) => rPool[i % rPool.length];
  const enemySpawns = [
    { type: pickF(0), x: 640, y: GROUND_Y, patrolMin: 500, patrolMax: 840 },
    { type: pickF(1), x: 980, y: GROUND_Y, patrolMin: 820, patrolMax: 1150 },
    { type: levelIdx >= 2 ? "tomcat" : "drone", x: 1060, y: 245, patrolMin: 820, patrolMax: 1280 },
    { type: pickF(2), x: 1560, y: GROUND_Y, patrolMin: 1420, patrolMax: 1740 },
    { type: "drone", x: 2150, y: 245, patrolMin: 1940, patrolMax: 2420 },
    { type: pickF(3), x: 2960, y: GROUND_Y, patrolMin: 2740, patrolMax: 3180 },
    { type: pickF(4), x: 3320, y: GROUND_Y, patrolMin: 3170, patrolMax: 3480 },
    { type: pickF(5), x: 3560, y: GROUND_Y, patrolMin: 3380, patrolMax: 3760 },
    { type: "turret", x: 3810, y: 510 },
    { type: "tomcat", x: 3620, y: 235, patrolMin: 3400, patrolMax: 3920 },
    { type: pickF(6), x: 4460, y: GROUND_Y, patrolMin: 4300, patrolMax: 4640 },
    { type: "drone", x: 4780, y: 205, patrolMin: 4580, patrolMax: 5040 },
    { type: pickF(0), x: 5060, y: GROUND_Y, patrolMin: 4920, patrolMax: 5220 },
    // Post Mini-Boss Gauntlet
    { type: pickF(1), x: 7980, y: GROUND_Y, patrolMin: 7780, patrolMax: 8240 },
    { type: "tomcat", x: 8140, y: 230, patrolMin: 7920, patrolMax: 8420 },
    { type: pickF(2), x: 8340, y: GROUND_Y, patrolMin: 8140, patrolMax: 8560 },
    { type: "turret", x: 8560, y: 510 },
    { type: "drone", x: 9240, y: 225, patrolMin: 9020, patrolMax: 9520 },
    { type: pickF(3), x: 9550, y: GROUND_Y, patrolMin: 9420, patrolMax: 9700 },
    { type: pickF(4), x: 9860, y: GROUND_Y, patrolMin: 9720, patrolMax: 10020 },
    { type: pickF(5), x: 10240, y: GROUND_Y, patrolMin: 10080, patrolMax: 10460 },
    { type: "tomcat", x: 10520, y: 230, patrolMin: 10280, patrolMax: 10780 },
    { type: pickF(6), x: 10780, y: GROUND_Y, patrolMin: 10540, patrolMax: 11020 },
    { type: pickF(0), x: 10500, y: GROUND_Y, patrolMin: 10360, patrolMax: 10680 },
    { type: "turret", x: 11130, y: 510 },
    { type: "drone", x: 11180, y: 235, patrolMin: 10960, patrolMax: 11420 }
  ];

  // Add extra elite aerial & heavy Syndicate units in Chapters 4 & 5!
  if (levelIdx >= 3) {
    enemySpawns.push(
      { type: "tomcat", x: 1540, y: 235, patrolMin: 1320, patrolMax: 1750 },
      { type: "welderWasp", x: 7860, y: GROUND_Y, patrolMin: 7740, patrolMax: 8090 },
      { type: "drone", x: 9920, y: 205, patrolMin: 9720, patrolMax: 10180 }
    );
  }

  const props = [
    { type: "sign", x: 210, y: GROUND_Y, text: meta.code },
    { type: "lamp", x: 540, y: GROUND_Y, tilt: 0.14 },
    { type: "sign", x: 2740, y: GROUND_Y, text: zoneNamesByLevel[levelIdx][1].title.slice(0, 12) },
    { type: "lamp", x: 3920, y: GROUND_Y, tilt: -0.18 },
    { type: "sign", x: 5640, y: GROUND_Y, text: "DANGER ZONE" },
    { type: "sign", x: 7360, y: GROUND_Y, text: "SAFE POST" },
    { type: "lamp", x: 8710, y: GROUND_Y, tilt: 0.16 },
    { type: "sign", x: 11665, y: GROUND_Y, text: "BOSS DECK" }
  ];

  const doors = (doorThemes[levelIdx] || doorThemes[1]).map((d) => ({
    ...d,
    y: GROUND_Y,
    w: d.w || 160,
    h: 350,
    integratedBackdrop: true
  }));

  const ladders = [
    { x: 482, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 842, topY: 345, bottomY: 455, w: 38 },
    { x: 3182, topY: 430, bottomY: GROUND_Y, w: 38 },
    { x: 3472, topY: 315, bottomY: 430, w: 38 },
    { x: 5882, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 6762, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 7882, topY: 440, bottomY: GROUND_Y, w: 38 },
    { x: 8182, topY: 325, bottomY: 440, w: 38 },
    { x: 10412, topY: 445, bottomY: GROUND_Y, w: 38 },
    { x: 10722, topY: 335, bottomY: 445, w: 38 },
    { x: 12038, topY: 455, bottomY: GROUND_Y, w: 38 },
    { x: 12970, topY: 455, bottomY: GROUND_Y, w: 38 }
  ];

  const chapterTownPool = [
    { sprite: "mouse", name: "SQUEAKS", accent: "#5ceeff", speed: 70, scale: 1.06, lines: ["Press Y at the doorway to stock up!", "Press B inside any shop for Phone Trade!"] },
    { sprite: "hawk", name: "ACE", accent: "#f4a261", speed: 58, scale: 1.16, lines: ["Scouting ahead — heavy Syndicate patrol!", "Freedom Fighters got this!"] },
    { sprite: "badger", name: "BARNABY", accent: "#ff6b57", speed: 52, scale: 1.06, lines: ["Supplies are fresh inside!", "Give 'em a Rocket Punch for me!"] },
    { sprite: "bluebird", name: "STRIDER", accent: "#5ceeff", speed: 60, scale: 1.12, lines: ["SQUAWK! Right on schedule!", "Save your Super Move for the boss!"] },
    { sprite: "tiger", name: "COACH STRIPES", accent: "#ff9f2e", speed: 62, scale: 1.10, lines: ["Keep that momentum rolling, champ!", "Tag-swap heroes with LB or Tab!"] },
    { sprite: "cow", name: "BESSIE", accent: "#ffe066", speed: 46, scale: 1.08, lines: ["Good luck out there, sweetheart!", "We're all rooting for you!"] },
    { sprite: "lion", name: "MAJOR MANE", accent: "#ffae36", speed: 50, scale: 1.12, lines: ["Hold the line, Freedom Fighters!", "Restock inside whenever you need!"] },
    { sprite: "bull", name: "BRUTUS", accent: "#ffd166", speed: 46, scale: 1.12, lines: ["Armor's waiting inside the post!", "Smash straight through to the boss!"] }
  ];
  const fA = chapterTownPool[(levelIdx * 2) % chapterTownPool.length];
  const fB = chapterTownPool[(levelIdx * 2 + 1) % chapterTownPool.length];
  const fC = chapterTownPool[(levelIdx * 2 + 2) % chapterTownPool.length];
  const d0Center = doors[0].x + doors[0].w * 0.5;
  const d1Center = doors[1].x + doors[1].w * 0.5;
  const townsfolk = [
    {
      ...fA, id: `ch${levelIdx}_folk_a`, x: d0Center - 190, y: GROUND_Y, minX: d0Center - 320, maxX: d0Center - 95,
      facing: 1, aiState: "walk", aiTimer: 1.8, stepPhase: 0, chatTimer: 0, chatCooldown: 0, activeLine: ""
    },
    {
      ...fB, id: `ch${levelIdx}_folk_b`, x: d0Center + 190, y: GROUND_Y, minX: d0Center + 95, maxX: d0Center + 310,
      facing: -1, aiState: "walk", aiTimer: 2.1, stepPhase: 1.4, chatTimer: 0, chatCooldown: 0, activeLine: ""
    },
    {
      ...fC, id: `ch${levelIdx}_folk_c`, x: d1Center - 190, y: GROUND_Y, minX: d1Center - 330, maxX: d1Center - 95,
      facing: 1, aiState: "walk", aiTimer: 1.7, stepPhase: 0.8, chatTimer: 0, chatCooldown: 0, activeLine: ""
    }
  ];

  // Ground all crates, non-flying enemies, pickups, and sidewalk townsfolk solidly onto the street or walkable awnings!
  for (const c of crates) c.y = GROUND_Y - c.h;
  for (const en of enemySpawns) {
    if (en.type !== "drone" && en.type !== "tomcat" && en.type !== "drillDrone" && en.type !== "tinPigeon") en.y = GROUND_Y;
  }
  groundPickupsToSurfaces(pickups, awnings);
  for (const f of townsfolk) f.y = GROUND_Y;

  const hordeArena = { triggerX: 3920, left: 3420, right: 4700, count: 25 };
  const allDoors = [...doors, ...buildThemeInfestedDoors(meta.theme, worldWidth, doors, mbArena, bossArena, hordeArena)];
  fitDoors(allDoors, meta.theme);
  const roofLadders = buildRooftopLadders(awnings, allDoors);
  const furniture = buildFurniture(meta.theme, worldWidth);
  perchVillains(furniture, enemySpawns, [pickF(1), "scout", pickF(4)], 1400, bossArena.left - 200);
  const { safes, destructibles } = buildSecretSafesAndProps(worldWidth, awnings, allDoors, mbArena, bossArena);

  return {
    meta,
    worldWidth,
    zones: zoneNamesByLevel[levelIdx],
    hordeArena,
    miniBossArena: mbArena,
    bossArena,
    platforms: [platforms[0], ...awnings, ...furniture], crates, explosiveBarrels, pickups, hazards, checkpoints, enemySpawns, props: [], doors: allDoors, ladders: roofLadders, townsfolk: [], safes, destructibles
  };
}

// The hover bike level is run by skyrun.js; this is just the paperwork the rest of the game expects to find.
function buildSkyLevelData(levelIdx) {
  const far = { triggerX: 9e9, left: 9e9, right: 9e9 };
  return {
    isSky: true, meta: CAMPAIGN_LEVELS[levelIdx], worldWidth: 16800,
    zones: [{ startX: 0, name: "LEVEL 8 // ROOFTOP ROW", title: "ROOFTOP ROW" }],
    miniBossArena: far, bossArena: far, hordeArena: null,
    platforms: [{ x: -120, y: GROUND_Y, w: 17040, h: 160, type: "street", oneWay: false }],
    crates: [], explosiveBarrels: [], pickups: [], hazards: [], checkpoints: [], enemySpawns: [], props: [],
    doors: [], ladders: [], townsfolk: [], safes: [], destructibles: []
  };
}

export function createLevelData(levelIndex = 0) {
  if (CAMPAIGN_LEVELS[levelIndex] && CAMPAIGN_LEVELS[levelIndex].theme === "sky") return buildSkyLevelData(levelIndex);
  if (levelIndex <= 0) return buildLevel1Data();
  return buildChapterLevelData(Math.min(CAMPAIGN_LEVELS.length - 1, levelIndex));
}
