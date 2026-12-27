// Full-Screen 3/4 Perspective Explorable Building Interiors & Interactive NPC Dialogue
// Renders directly over the rich photographic Trader Outpost & Brick Hideout art with true perspective depth!
import { hiCell } from "./hires.js?v=535";
import { hasPoses, drawPosed, loadPoses } from "./folkposes.js?v=535";
import { HERO_SIZE } from "./entities.js?v=535";
import { sound } from "./audio.js?v=535";
import { talkingPicture, paintedFace } from "./mouths.js?v=535";

// Whose voice is playing? game.js tells us, and that shopkeeper's mouth moves.
let npcTalks = () => false;
export function setNpcTalkCheck(fn) { npcTalks = fn; }

export const INTERIORS = {
  tavern: {
    id: "tavern",
    artKey: "interiorBar",
    name: "THE RUSTY TAP — DIVE BAR & LOUNGE",
    subtitle: "SAFE ZONE // SECTOR 07 TAVERN",
    streetX: 1680,
    accentColor: "#ff9f2e",
    // Open concrete barroom floor strictly IN FRONT of the curved bar & stools (Captain CANNOT walk behind Grizzly!)
    walkBounds: {
      minY: 488,
      maxY: 670,
      leftAtTop: 756,
      rightAtTop: 938,
      leftAtBottom: 565,
      rightAtBottom: 970,
      scaleAtTop: 0.90,
      scaleAtBottom: 1.44
    },
    obstacles: [
      { x1: 0, x2: 712, y1: 420, y2: 562 },
      { x1: 0, x2: 618, y1: 552, y2: 626 }
    ],
    jukebox: { x: 902, y: 400, w: 84, h: 124, standX: 895, standY: 498, r: 74 }, // painted in the room; opens js/jukebox.js
    spawn: { x: 745, y: 638 },
    exitZone: { x: 645, y: 636, w: 195, h: 48 },
    fgOverlays: [
      { artKey: "fgBarCounter", sortY: 574 }
    ],
    sunbeams: [
      { x1: 540, x2: 700, yTop: 40, yBot: 635 },
      { x1: 860, x2: 1020, yTop: 40, yBot: 635 }
    ],
    npcs: [
      {
        id: "bartender",
        sprite: "dog",
        facing: 1,
        name: "GRIZZLY",
        role: "Rusty Tap Bartender",
        x: 432,
        y: 562,
        scale: 1.15,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactX: 720,
        interactY: 548,
        interactRadius: 225,
        shirt: "#7c3f2c",
        apron: "#dfd3c3",
        head: "#8c6d53",
        accent: "#ffb84d",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Sergeant Socrates" : heroId === "betto" ? "Betto" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                heroId === "socrates"
                  ? "Well I'll be feathered, Sergeant Socrates! I thought you retired after the Feather-Corps siege. Still grumbling on that brass peg-leg, huh?"
                  : "Well I'll be feathered!",
                "Caliban dropped the big one on Sector 07 and turned downtown into rubble. Ratini's thugs, Caliban's Enforcers, and Clockwork Spiders own the streets now.",
                "There you go, on the house, from behind the counter. Drink this Rad-Tonic to restore full armor and activate an Energy Shield."
              ],
              clips: [heroId === "socrates" ? "grizzly_hello_socrates" : "grizzly_hello", "grizzly_news", "grizzly_tonic"],
              reward: { type: "heal_shield", label: "DRINK RAD-TONIC (FULL HP + SHIELD)" }
            };
          }
          return {
            lines: [
              `Stay sharp out there, ${heroId === "socrates" ? "Sergeant" : heroName}.`,
              "My shelves are always open if you need a breather.",
              "Caliban's holed up in the Crater Plaza, past the Fallout Overpass. Give him a knuckle sandwich for me!"
            ],
            clips: [`grizzly_sharp_${heroId}`, "grizzly_shelves", "grizzly_caliban"],
            reward: null
          };
        }
      },
      {
        id: "scavenger",
        sprite: "raccoon",
        facing: -1,
        name: "SPARKS",
        role: "Weapons Tinker",
        x: 832,
        y: 503,
        scale: 0.88,
        interactRadius: 105, patrolRangeX: 12, patrolRangeY: 8,
        shirt: "#3c5e6e",
        apron: "#52463a",
        head: "#b08f72",
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          if (!giftGiven) {
            return {
              lines: [
                "Psst! While the jukebox is spinning, check out this Overdrive Plasma Coil I salvaged from a busted drone!",
                "Double-click your middle mouse button (or tap Xbox A twice) to double-jump right over those Shadow Cat Assassins!",
                "Take this Triple-Blaster charge — it'll shred those Clockwork Insects before they even lock on!"
              ],
              reward: { type: "rapid", label: "EQUIP OVERDRIVE COIL (TRIPLE BLASTER)" }
            };
          }
          return {
            lines: [
              "Gearhead tip: if a Clockwork Spider fires a red bolt at you, punch it right back with Xbox X or J to deflect it!",
              "Check out Clinic & Chems and the Scrap & Repair Garage further down the street too."
            ],
            reward: null
          };
        }
      },
      {
        id: "pip",
        sprite: "crow",
        facing: 1,
        name: "OLD MAN PIP",
        role: "Jukebox Regular",
        x: 742,
        y: 512,
        scale: 0.88,
        interactRadius: 100, patrolRangeX: 14, patrolRangeY: 8,
        shirt: "#4f5940",
        apron: "#2b2f28",
        head: "#d9ccb8",
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "socrates") {
            return {
              lines: [
                "Easy there, Socrates — put that Rocket Punch away! I know, I know: 'back in my day we cleared two craters before breakfast!'",
                "Still, nobody hits harder with a heavy brass cannon than you. Teach Caliban and Ratini some military discipline!"
              ],
              reward: null
            };
          }
          if (heroId === "petra") {
            return {
              lines: [
                "Petra! Still rocking that golden hairdo even after a nuclear winter — respect!",
                "Word around The Rusty Tap is you're faster than a laser bolt. Show Caliban and Ratini how it's done!"
              ],
              reward: null
            };
          }
          return {
            lines: [
              "Captain Cockatoo! The Feathered Freedom Fighters are back — and that green armor didn't even get a scratch!",
              "Between you and me, Grizzly's Rad-Tonic tastes like jet fuel, but it'll keep you standing."
            ],
            reward: null
          };
        }
      },
      {
        id: "bessie",
        sprite: "cow",
        facing: -1,
        name: "BESSIE",
        role: "Neighborhood Baker",
        x: 626,
        y: 646,
        scale: 0.94,
        interactRadius: 80, patrolRangeX: 30, patrolRangeY: 8,
        accent: "#ffe066",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "socrates") {
            return {
              lines: [
                "Oh, Sergeant Socrates! Put down that brass cannon for two seconds — I'm still baking cinnamon biscuits whenever the tremors stop!",
                "You march right out there and give Caliban an earful for ruining my bakery roof!"
              ],
              reward: null
            };
          }
          if (heroId === "petra") {
            return {
              lines: [
                "Petra, darling! Good to see a friendly face at The Rusty Tap — Grizzly's been letting us shelter here since the blast.",
                "Stay light on your feet out on the avenue, sweetheart!"
              ],
              reward: null
            };
          }
          return {
            lines: [
              "Captain Cockatoo! Seeing the Feathered Freedom Fighters walking down Ground Zero Boulevard gave the whole neighborhood hope again!",
              "Come back anytime if you need a breather — we're all cheering for you!"
            ],
            reward: null
          };
        }
      }
    ]
  },

  supply: {
    id: "supply",
    artKey: "interiorSupply",
    name: "METRO SUPPLY & TRADE",
    subtitle: "SAFE ZONE // DOWNTOWN VAULT SHOP",
    streetX: 2560,
    accentColor: "#5ceeff",
    // Checkered cracked tile aisle tapering smoothly back to the SUPPLY & TRADE counter!
    walkBounds: {
      minY: 476,
      maxY: 670,
      leftAtTop: 395,
      rightAtTop: 865,
      leftAtBottom: 210,
      rightAtBottom: 1055,
      scaleAtTop: 0.9,
      scaleAtBottom: 1.5
    },
    jukebox: { art: "supply", ix: 716, iy: 364, iw: 98.67, ih: 134.67, x: 765, y: 431, w: 64, h: 100, standX: 765, standY: 500, r: 55 },
    spawn: { x: 640, y: 638 },
    exitZone: { x: 545, y: 636, w: 190, h: 48 },
    fgOverlays: [
      { artKey: "fgSupplyDesk", sortY: 470 }
    ],
    sunbeams: [
      { x1: 560, x2: 720, yTop: 25, yBot: 630 }
    ],
    npcs: [
      {
        id: "roxie",
        sprite: "fox",
        name: "ROXIE",
        role: "Vault Quartermaster",
        x: 618,
        y: 462,
        interactX: 618,
        interactY: 486,
        scale: 0.78,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactRadius: 135,
        shirt: "#2d5e6e",
        apron: "#d8c9b0",
        head: "#d9b99b",
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Socrates" : heroId === "betto" ? "Betto" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Welcome to Metro Supply & Trade${heroId === "cockatoo" ? ", Captain Cockatoo" : ""}! You made it past the downtown gauntlet!`,
                "My terminal picked up heavy Caliban Enforcer patrols, Ratini bruisers, and Spider-Beetles all across the Fallout Overpass ahead.",
                "Here — fresh off the weapon rack. Take this Super Power Cell and an armor recharge on the house!"
              ],
              clips: [heroId === "cockatoo" ? "roxie_welcome_cockatoo" : "roxie_welcome", "roxie_patrols", "roxie_gift"],
              reward: { type: "mega", label: "CLAIM 2× SUPER POWER + SHIELD" }
            };
          }
          return {
            lines: [
              `Good luck crossing the Fallout Overpass${heroId === "cockatoo" ? ", Captain" : ""}! Don't miss the Brick Safehouse in Subway Plaza if you need Doc Featherstone!`
            ],
            clips: [heroId === "cockatoo" ? "roxie_luck_cockatoo" : "roxie_luck"],
            reward: null
          };
        }
      },
      {
        id: "chip",
        sprite: "turtle",
        facing: 1,
        name: "CHIP",
        role: "Supply Runner",
        x: 432,
        y: 552,
        scale: 0.9,
        interactRadius: 115,
        shirt: "#594c38",
        apron: "#282b30",
        head: "#c8b8a4",
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "socrates") {
            return {
              lines: [
                "Ten-hut! Old Man Socrates himself! Word is that bionic arm of yours punched straight through an armored van last Tuesday.",
                "Don't forget you can aim straight UP to blast those pesky flying drones out of the sky!"
              ],
              reward: null
            };
          }
          if (heroId === "petra") {
            return {
              lines: [
                "Whoa — Agent Petra in person! Everybody in Metro Supply & Trade is rooting for the Feathered Freedom Fighters!",
                "Check out the shelves — we've still got plenty of Cram and spare gas masks if the fallout gets thick."
              ],
              reward: null
            };
          }
          return {
            lines: [
              "Captain Cockatoo! I saw you smash Ratini clear across Ground Zero Boulevard earlier!",
              "Keep pushing east — the whole city is counting on the Feathered Freedom Fighters!"
            ],
            reward: null
          };
        }
      }
    ]
  },

  bunker: {
    id: "bunker",
    artKey: "interiorHideout",
    name: "BUNKER 07 // BRICK SAFEHOUSE",
    subtitle: "SAFE ZONE // FREEDOM FIGHTER HIDEOUT",
    streetX: 3860,
    accentColor: "#5ce06b",
    // Walkable timber floorband right across the user's atmospheric brick-and-fire-barrel hideout!
    walkBounds: {
      minY: 530,
      maxY: 602,
      leftAtTop: 150,
      rightAtTop: 1085,
      leftAtBottom: 110,
      rightAtBottom: 1125,
      scaleAtTop: 1.08,
      scaleAtBottom: 1.32
    },
    jukebox: { art: "hideout", ix: 266.67, iy: 453.33, iw: 97.33, ih: 132, x: 315, y: 519, w: 63, h: 97, standX: 315, standY: 542, r: 60, lift: 32 },
    spawn: { x: 970, y: 580 },
    exitZone: { x: 965, y: 558, w: 155, h: 52 },
    sunbeams: [],
    npcs: [
      {
        id: "echo",
        sprite: "hawk",
        facing: 1,
        name: "ACE",
        role: "Recon Air Scout",
        x: 345,
        y: 564,
        scale: 0.94,
        patrolRangeX: 140,
        patrolRangeY: 16,
        interactRadius: 118,
        shirt: "#56436e",
        apron: "#2a2038",
        head: "#c8b9a6",
        accent: "#f4a261",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          if (!giftGiven) {
            return {
              lines: [
                "SCREECH! Good to see you in Bunker 07! I just flew high recon over the Railyard — Caliban's lieutenants are fortifying the boulevard!",
                "Slot this Super Power Core from my flight pack before you head back out!"
              ],
              reward: { type: "mega", label: "CLAIM 2× SUPER POWER CORE" }
            };
          }
          return {
            lines: [
              "Stay mobile on those upper awnings — you can even hold DOWN while on a roof to shoot enemies on the street below!"
            ],
            reward: null
          };
        }
      },
      {
        id: "squeaks",
        sprite: "mouse",
        facing: 1,
        name: "SQUEAKS",
        role: "Tunnel Courier",
        x: 615,
        y: 568,
        scale: 0.86,
        patrolRangeX: 120,
        patrolRangeY: 14,
        interactRadius: 112,
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "socrates") {
            return {
              lines: [
                "Whoa—Sergeant Socrates!! Don't worry, I'm on YOUR side — not one of Ratini's rotten cousins!",
                "I run messages between every safe house in Sector 07. My hoodie bag's packed with maps of all 5 Golden Freedom Badges!"
              ],
              reward: null
            };
          }
          return {
            lines: [
              "Hey! I'm Squeaks — fastest courier in the ruins! Everybody in the resistance is rooting for the Feathered Freedom Fighters!",
              "Collect all 8 Wasteland Relics on your Feather-Phone to unlock a legendary golden blaster!"
            ],
            reward: null
          };
        }
      }
    ]
  },

  outpost: {
    id: "outpost",
    artKey: "interiorTrader",
    name: "TRADER WAREHOUSE OUTPOST",
    subtitle: "SAFE ZONE // FREIGHT LINE CHECKPOINT",
    streetX: 9220,
    accentColor: "#ffd166",
    walkBounds: {
      minY: 448,
      maxY: 668,
      leftAtTop: 380,
      rightAtTop: 895,
      leftAtBottom: 235,
      rightAtBottom: 1045,
      scaleAtTop: 0.86,
      scaleAtBottom: 1.48
    },
    spawn: { x: 640, y: 635 },
    exitZone: { x: 545, y: 636, w: 190, h: 48 },
    fgOverlays: [
      { artKey: "fgTraderDesk", sortY: 440 }
    ],
    sunbeams: [
      { x1: 350, x2: 520, yTop: 45, yBot: 640 },
      { x1: 720, x2: 920, yTop: 45, yBot: 640 }
    ],
    npcs: [
      {
        id: "barnaby",
        sprite: "badger",
        name: "BARNABY",
        role: "Freight Depot Quartermaster",
        x: 662,
        y: 434,
        scale: 0.92,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactX: 662,
        interactY: 462,
        interactRadius: 175,
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Sergeant Socrates" : heroId === "betto" ? "Betto" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Welcome to the Freight Warehouse Outpost, ${heroName}! Name's Barnaby — I run heavy salvage along the rail line!`,
                "Take a fresh Field Repair Kit & Energy Shield before you push into the next boss blockade!"
              ],
              reward: { type: "heal_shield", label: "FIELD REPAIR + SHIELD (FULL HP)" }
            };
          }
          return {
            lines: [
              `Keep an eye out for Bobby Pins in crates and shops, ${heroName} — you'll need 'em to crack Syndicate Safes!`
            ],
            reward: null
          };
        }
      },
      {
        id: "maggie",
        sprite: "tiger",
        facing: 1,
        name: "COACH STRIPES",
        role: "Resistance Morale Officer",
        x: 432,
        y: 552,
        scale: 0.94,
        patrolRangeX: 110,
        patrolRangeY: 22,
        interactRadius: 115,
        accent: "#ff9f2e",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "socrates") {
            return {
              lines: [
                "Sergeant Socrates! Your Orbital Brass Mortar lit up the entire railyard like the Fourth of July!",
                "The Feathered Freedom Fighters are rallying behind you. Give Ratini a salute he'll never forget!"
              ],
              clips: ["stripes_railyard", "stripes_salute"],
              reward: null
            };
          }
          return {
            lines: [
              "Everyone in the underground shelters just heard the news. The Feathered Freedom Fighters broke Ratini's blockade!",
              "Push through the Reactor Core and bring peace back to Sector 07!"
            ],
            clips: ["stripes_news", "stripes_reactor"],
            reward: null
          };
        }
      }
    ]
  },

  clinic: {
    id: "clinic",
    artKey: "interiorClinic",
    name: "SECTOR 07 CLINIC & CHEMS",
    subtitle: "SAFE ZONE // RESISTANCE MEDICAL BAY",
    streetX: 4200,
    accentColor: "#67e878",
    walkBounds: {
      minY: 476,
      maxY: 668,
      leftAtTop: 380,
      rightAtTop: 845,
      leftAtBottom: 175,
      rightAtBottom: 915,
      scaleAtTop: 0.88,
      scaleAtBottom: 1.48
    },
    jukebox: { art: "clinic", ix: 706, iy: 358.67, iw: 98, ih: 133.33, x: 755, y: 425, w: 63, h: 99, standX: 755, standY: 494, r: 55 },
    spawn: { x: 560, y: 638 },
    exitZone: { x: 465, y: 636, w: 190, h: 48 },
    fgOverlays: [
      { artKey: "fgClinicDesk", sortY: 470 }
    ],
    sunbeams: [{ x1: 520, x2: 760, yTop: 22, yBot: 635 }],
    npcs: [
      {
        id: "clinic_doc",
        sprite: "owl",
        name: "DR. HOOT",
        role: "Chief Trauma Surgeon",
        x: 618,
        y: 462,
        interactX: 618,
        interactY: 486,
        scale: 0.80,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactRadius: 140,
        accent: "#67e878",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Agent Petra" : heroId === "socrates" ? "Sergeant Socrates" : heroId === "betto" ? "Betto" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Hoo-hoo! Welcome to Clinic & Chems, ${heroName}! I'm Dr. Hoot — Doc Featherstone and I keep Ellay's Trauma Bay running round the clock!`,
                "Step right up to the counter — I've prepared a full Nano-Med Patch and fresh Energy Shield for you!"
              ],
              reward: { type: "heal_shield", label: "CLAIM FULL MED-PATCH + SHIELD" }
            };
          }
          return {
            lines: [
              "Vitals are 100% green! Come back anytime if Syndicate plasma singes your plumage."
            ],
            reward: null
          };
        }
      },
      {
        id: "doc",
        sprite: "sheep",
        facing: 1,
        name: "DOC FEATHERSTONE",
        role: "Apothecary Specialist",
        x: 425,
        y: 558,
        scale: 0.90,
        patrolRangeX: 95,
        patrolRangeY: 20,
        interactRadius: 115,
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue() {
          return {
            lines: [
              "Dr. Hoot handles emergency trauma at the counter while I distill clean Water Vials and Stimpak Gel!",
              "Press Xbox BACK/VIEW (or Tab) anytime to check your Feather-Phone Pack and Relics Collection!"
            ],
            reward: null
          };
        }
      }
    ]
  },

  repair: {
    id: "repair",
    artKey: "interiorRepair",
    name: "SCRAP & REPAIR MECH GARAGE",
    subtitle: "SAFE ZONE // HEAVY ARMOR & POWER BAY",
    streetX: 9520,
    accentColor: "#ffae36",
    walkBounds: {
      minY: 478,
      maxY: 670,
      leftAtTop: 345,
      rightAtTop: 840,
      leftAtBottom: 195,
      rightAtBottom: 985,
      scaleAtTop: 0.88,
      scaleAtBottom: 1.48
    },
    jukebox: { art: "repair", ix: 662.67, iy: 350, iw: 91.33, ih: 122.67, x: 708, y: 411, w: 57, h: 88, standX: 712, standY: 488, r: 55 },
    spawn: { x: 590, y: 638 },
    exitZone: { x: 495, y: 636, w: 190, h: 48 },
    fgOverlays: [
      { artKey: "fgRepairDesk", sortY: 476 }
    ],
    sunbeams: [
      { x1: 310, x2: 495, yTop: 35, yBot: 635 },
      { x1: 685, x2: 865, yTop: 35, yBot: 635 }
    ],
    npcs: [
      {
        id: "repair_bull",
        sprite: "bull",
        name: "BRUTUS",
        role: "Master Mech Mechanic",
        x: 532,
        y: 470,
        scale: 1.00,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactX: 532,
        interactY: 492,
        interactRadius: 175,
        accent: "#ffae36",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Sergeant Socrates" : heroId === "betto" ? "Betto" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Welcome to Scrap & Repair, ${heroName}! See that salvaged Power-Armor rig on the yellow gantry? We pulled its core straight off Ratini's wreck!`,
                "Let me weld a fresh 2× Super Power Core and Shield Capacitor onto your gear before you face the big boss!"
              ],
              reward: { type: "mega", label: "INSTALL 2× SUPER POWER + SHIELD" }
            };
          }
          return {
            lines: [
              `Your armor plating is gleaming like brand-new brass, ${heroName}. Go tear Caliban's machines down to bolts!`
            ],
            reward: null
          };
        }
      },
      {
        id: "repair_bolt",
        sprite: "robot",
        facing: -1,
        name: "BOLT",
        role: "Power-Armor Automaton",
        x: 775,
        y: 556,
        scale: 0.96,
        patrolRangeX: 130,
        patrolRangeY: 36,
        interactRadius: 125,
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          if (!giftGiven) {
            return {
              lines: [
                heroId === "socrates"
                  ? "BZZT-CLANK! Sergeant Socrates! I just oiled the hydraulic pistons on that gantry armor — reminds me of your Rocket Punch!"
                  : "BZZT-WHIRR! Diagnostic complete: your plasma blaster can handle an extra Overdrive Battery right now!",
                "Slot this Triple-Blaster Overdrive cell and watch the Syndicate's drones melt!"
              ],
              reward: { type: "rapid", label: "EQUIP TRIPLE BLASTER OVERDRIVE" }
            };
          }
          return {
            lines: [
              "All systems nominal! Remember to trigger your Super Move with Xbox Y or Keyboard R when the gauge hits 100%!"
            ],
            reward: null
          };
        }
      },
      {
        id: "repair_tusk",
        sprite: "walrus",
        facing: 1,
        name: "CAPTAIN TUSK",
        role: "Heavy Armor Welder",
        x: 345,
        y: 572,
        scale: 0.94,
        patrolRangeX: 85,
        patrolRangeY: 20,
        interactRadius: 118,
        accent: "#ff6b57",
        talked: false,
        giftGiven: false,
        getDialogue() {
          return {
            lines: [
              "Har-har! Name's Captain Tusk! When you equip Kevlar or Power-Armor here at Scrap & Repair, we fit the plates right onto your suit!",
              "If those Syndicate brutes dent your armor down, swing back by our garage before it breaks!"
            ],
            reward: null
          };
        }
      }
    ]
  },

  armory: {
    id: "armory",
    artKey: "interiorArmory",
    name: "FREEDOM FIGHTER ARMORY & AMMO",
    subtitle: "SAFE ZONE // TACTICAL WEAPONS VAULT",
    streetX: 7840,
    accentColor: "#ff5c7a",
    walkBounds: {
      minY: 504,
      maxY: 676,
      leftAtTop: 265,
      rightAtTop: 1015,
      leftAtBottom: 175,
      rightAtBottom: 1095,
      scaleAtTop: 0.86,
      scaleAtBottom: 1.44
    },
    // Solid workbench desk + stacked ammo crates + wire cage: hero must walk AROUND the side & BEHIND the desk!
    obstacles: [
      { x1: 358, x2: 924, y1: 540, y2: 628 }
    ],
    // Real workbench desk foreground cutout sorted at y=616 so hero & Strider naturally pass BEHIND the desk!
    fgOverlays: [
      { artKey: "fgArmoryDesk", sortY: 616 }
    ],
    jukebox: { art: "armory", ix: 850, iy: 370, iw: 98, ih: 133.33, x: 899, y: 437, w: 63, h: 99, standX: 915, standY: 516, r: 62, via: { x: 940, y: 600 } },
    spawn: { x: 640, y: 652 },
    exitZone: { x: 545, y: 640, w: 190, h: 46 },
    sunbeams: [],
    npcs: [
      {
        id: "armory_strider",
        sprite: "armadillo",
        name: "SARGE SHELL",
        role: "Armory Quartermaster",
        x: 640,
        y: 522,
        scale: 0.95,
        behindCounter: false,
        stationaryBehindCounter: true,
        requireBehindY: 546,
        interactRadius: 112,
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName =
            heroId === "petra" ? "Petra" :
            heroId === "socrates" ? "Sergeant Socrates" :
            heroId === "betto" ? "Betto" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Welcome to the Armory & Ammo Vault, ${heroName}! I'm Sarge Shell — toughest shell and sharpest ordnance in Ellay!`,
                "We just stocked Plasma Vortex Bombs and Sticky Glue Bombs! Load up this Triple-Blaster Overdrive rig on the house!"
              ],
              reward: { type: "rapid", label: "LOAD TRIPLE BLASTER OVERDRIVE" }
            };
          }
          return {
            lines: [
              "Try tossing a Sticky Glue Bomb at a boss — it glues 'em right to the pavement while they struggle to break free!"
            ],
            reward: null
          };
        }
      },
      {
        id: "armory_lion",
        sprite: "lion",
        facing: 1,
        name: "MAJOR MANE",
        role: "Operations Commander",
        x: 274,
        y: 586,
        scale: 0.96,
        patrolRangeX: 70,
        patrolRangeY: 18,
        interactRadius: 118,
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue() {
          return {
            lines: [
              "We fortified this vault with steel grates and ammo crates so the Freedom Fighters always have a staging point.",
              "During the final boss battle, all three of your teammates will rush in with relief drops to back you up!"
            ],
            reward: null
          };
        }
      }
    ]
  },

  records: { // Harry's record shop (painted with Gemini). Harry and Milo both stroll around the floor.
    id: "records",
    artKey: "interiorRecords",
    name: "HARRY'S RECORDS & VINTAGE GEAR",
    subtitle: "SAFE ZONE // VINYL, CDS AND OLD MUSIC GEAR",
    streetX: 3594,
    accentColor: "#ffb45c",
    walkBounds: { minY: 514, maxY: 676, leftAtTop: 330, rightAtTop: 985, leftAtBottom: 190, rightAtBottom: 1090, scaleAtTop: 0.92, scaleAtBottom: 1.48 },
    jukebox: { art: "supply", ix: 326, iy: 372, iw: 98.67, ih: 134.67, x: 375, y: 439, w: 64, h: 100, standX: 384, standY: 526, r: 58 },
    spawn: { x: 640, y: 648 },
    exitZone: { x: 545, y: 644, w: 190, h: 48 },
    fgOverlays: [],
    sunbeams: [{ x1: 590, x2: 760, yTop: 40, yBot: 600 }, { x1: 770, x2: 900, yTop: 40, yBot: 600 }],
    npcs: []
  },
  techvault: { // Andy's place: an old server room in a bank vault (painted with Gemini). The best gear in the city, at the worst prices.
    id: "techvault",
    artKey: "interiorTechvault",
    name: "ANDY'S TECH VAULT",
    subtitle: "SAFE ZONE // HIGH-END WEAPONS AND TECH",
    streetX: 14350,
    accentColor: "#4fd8ff",
    walkBounds: { minY: 494, maxY: 676, leftAtTop: 395, rightAtTop: 905, leftAtBottom: 170, rightAtBottom: 1110, scaleAtTop: 0.88, scaleAtBottom: 1.48 },
    spawn: { x: 640, y: 648 },
    exitZone: { x: 545, y: 644, w: 190, h: 48 },
    fgOverlays: [],
    sunbeams: [],
    npcs: []
  },
  bazaar: {
    id: "bazaar",
    artKey: "interiorBazaar",
    name: "THE GRAND WASTELAND BAZAAR",
    subtitle: "SAFE ZONE // UNDERGROUND MARKET HALL",
    streetX: 960,
    accentColor: "#45e6a8",
    walkBounds: {
      minY: 474,
      maxY: 672,
      leftAtTop: 485,
      rightAtTop: 795,
      leftAtBottom: 270,
      rightAtBottom: 1010,
      scaleAtTop: 0.84,
      scaleAtBottom: 1.48
    },
    jukebox: { art: "bazaar", ix: 638, iy: 404, iw: 72, ih: 93.33, x: 674, y: 451, w: 37, h: 59, standX: 692, standY: 490, r: 40, labelX: 50 },
    spawn: { x: 640, y: 638 },
    exitZone: { x: 545, y: 636, w: 190, h: 48 },
    fgOverlays: [
      { artKey: "fgBazaarDesk", sortY: 468 }
    ],
    sunbeams: [
      { x1: 430, x2: 615, yTop: 20, yBot: 645 },
      { x1: 665, x2: 850, yTop: 20, yBot: 645 }
    ],
    npcs: [
      {
        id: "bazaar_lion",
        sprite: "flamingo",
        name: "MADAM PLUME",
        role: "Grand Bazaar Curator",
        x: 640,
        y: 462,
        interactX: 640,
        interactY: 486,
        scale: 0.80,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactRadius: 145,
        accent: "#ff7eb6",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Sergeant Socrates" : heroId === "betto" ? "Betto" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Fabulous to see you at the Grand Wasteland Bazaar, ${heroName}! I'm Madam Plume — collector of Ellay's finest pre-war curios and relics!`,
                "Take this deluxe Field Ration & Shield Pack on the house — and check your RELICS tab on your Feather-Phone!"
              ],
              reward: { type: "heal_shield", label: "CLAIM BAZAAR RATIONS (FULL HP + SHIELD)" }
            };
          }
          return {
            lines: [
              `Find all 8 pre-war Relics across Ellay, darling, and your Feather-Phone will award you the legendary Golden Phoenix Cannon!`
            ],
            reward: null
          };
        }
      }
    ]
  }
};

function getPerspectiveLimits(wb, y) {
  const t = Math.max(0, Math.min(1, (y - wb.minY) / Math.max(1, wb.maxY - wb.minY)));
  return {
    minX: wb.leftAtTop + (wb.leftAtBottom - wb.leftAtTop) * t,
    maxX: wb.rightAtTop + (wb.rightAtBottom - wb.rightAtTop) * t,
    scale: wb.scaleAtTop + (wb.scaleAtBottom - wb.scaleAtTop) * t
  };
}

// Everybody in the shops is person size, 5 to 6 feet tall. The one who runs the place stands behind the counter (x/y in his own entry above).
const BEHIND = new Set(["bartender", "roxie", "barnaby", "clinic_doc", "repair_bull", "armory_strider", "bazaar_lion"]);

// Coach Stripes was in a room no level leads to. He hangs out at the Bazaar now.
INTERIORS.bazaar.npcs.push(...INTERIORS.outpost.npcs.filter((n) => n.id === "maggie").map((n) => Object.assign(n, { x: 868, y: 566, interactX: 800, interactY: 590, interactRadius: 118, patrolRangeX: 34, patrolRangeY: 14 })));
INTERIORS.outpost.npcs = INTERIORS.outpost.npcs.filter((n) => n.id !== "maggie");

// What Milo has to say. The band facts come from Mike Milo, who would know.
const MILO_CHATS = [
  ["Mile Zero. I own every record. Two copies. One to play, and one nobody touches.", "Here's one for you. Mike Milo and Harry McLaughlin, the two main guys? They met in art school. Way back in 1987."],
  ["Animation is twenty-four pictures a second. Somebody drew those. With a pencil. Then people blink and miss it.", "A good walk cycle tells you more about a guy than his whole life story. Yours is fine. Little stiff."],
  ["You want to know where to start? My American Dream. Then Love and Anger. Then The Distance. Then do it again.", "Put one on the jukebox. I'll pretend I'm not smiling."],
  ["Squash and stretch. That's the whole secret. A ball that doesn't squash is just a circle moving around.", "I made a flipbook about it. No, you can't hold it."],
  ["1987. Two guys pick the same art school. If one of them picks a different school, there's no Mile Zero.", "I don't like to think about it."],
  ["People come in here and ask me about Caliban. I say, have you heard Silver Lining? It's track three on Love and Anger.", "Then they leave. Works every time."],
  ["Art school, and then a band. That makes sense to me. A drawing and a song are the same thing. It's all timing.", "If you find a Mile Zero CD out there, I pay fair. If you scratch it, we're going to have a talk."],
  ["Everybody loves the big explosion. You know what's hard? A guy sitting still, thinking. Try drawing that.", "I've been working on mine for six years. He's almost done thinking."],
  ["Mile Zero is Mike Milo on lead vocals, guitars and keyboards, and Harry McLaughlin on guitars, bass, keyboards and some vocals."],
  ["Mile Zero has been making their own brand of experimental rock music since 1988, and the days of stringing two boom boxes together in the living room of a rented house in Randolph, New Jersey, near where they attended art school."],
  ["They eventually stepped up to a Tascam 4-track tape machine."],
  ["Since 2015, and long since relocated to Southern California, Mile Zero has used duct tape, elbow grease and DAW software to create recordings for the sheer fun of it."]
];
// How he says hello the first time you talk to him on each visit. He warms up: the number is how many visits it takes.
const MILO_HELLOS = [
  [1, "npc_milo_warm_1", "You came back. Huh. Most people don't."],
  [2, "npc_milo_warm_2", "You again. Don't touch the records."],
  [3, "npc_milo_warm_3", "Oh, it's you. I didn't even hide this time."],
  [4, "npc_milo_warm_4", "There you are. I saved you the good spot by the speaker. Don't make it weird."]
];
const MILO_GIFT = 5, MILO_FRIEND = ["npc_milo_friend", "There's my favorite customer. Don't tell the others."];

// Milo hangs out in Harry's record shop and strolls around. He has a walk in all four directions.
INTERIORS.records.npcs.push({
  id: "milo", sprite: "milo", name: "MILO", role: "Records & Movies",
  x: 500, y: 612, interactX: 540, interactY: 622, scale: 0.98, interactRadius: 118, patrolRangeX: 90, patrolRangeY: 34,
  behindCounter: false, accent: "#e0483a", talked: false, giftGiven: false,
  // Two subjects: animation, and Mile Zero. The first hello is always the same; after that every visit is the next one of MILO_CHATS.
  chat: 0, chatOpen: false, chats: MILO_CHATS,
  nextChat() { if (!this.giftGiven) return; if (this.chatOpen) this.chat = (this.chat + 1) % MILO_CHATS.length; this.chatOpen = true; },
  getDialogue(heroId, giftGiven) {
    if (!giftGiven) return {
      lines: ["Oh. A customer. In the daytime. Great.", "Name's Milo. I talk about two things. Animation, and Mile Zero. Pick one."],
      clips: ["npc_milo_hello_1", "npc_milo_hello_new_2"],
      reward: { type: "heal_shield", label: "TAKE THE SNACK HE WASN'T GOING TO EAT (FULL HP + SHIELD)" }
    };
    if ((this.likes || 0) >= MILO_GIFT && !this.gaveCd) return {
      lines: ["Okay. Hold out your hands. Both of them.", "This is my second copy. The one nobody touches. It's Mile Zero, and I want you to have it.", "Don't thank me. Just play it loud."],
      clips: ["npc_milo_gift_1", "npc_milo_gift_2", "npc_milo_gift_3"], reward: { type: "milos_cd", label: "TAKE MILO'S MILE ZERO CD (WORTH 1,000 WATER)" }
    };
    const lines = [...MILO_CHATS[this.chat]], clips = lines.map((_, i) => `npc_milo_chat_${this.chat + 1}_${i + 1}`);
    if (this.fresh) { const h = this.gaveCd ? MILO_FRIEND : (MILO_HELLOS.find((q) => q[0] === this.likes) || []).slice(1); if (h.length) { clips.unshift(h[0]); lines.unshift(h[1]); } }
    return { lines, clips, reward: null };
  }
});

// Harry runs the record shop. He fixes old music gear and tells you rock trivia. Every fact here was checked: keep it that way when adding more.
const HARRY_CHATS = [
  ["Around 1940, Les Paul bolted a neck and two pickups onto a four by four chunk of pine. One of the first solid electric guitars. He called it the Log.", "Folks just stared at it. So he sawed a regular guitar in half and stuck the sides on. Now it looked like a guitar, and everybody was happy. That's show business."],
  ["1964. Dave Davies of the Kinks wants a nastier sound. So he takes a razor blade to the speaker in his little amp. That's You Really Got Me.", "I've got six amps with torn speakers back there. I call them vintage."],
  ["The fuzz pedal started with an accident. Nashville, 1960. The recording console goes bad in the middle of a Marty Robbins song, and the solo comes out like a swarm of bees.", "They kept it in. Then somebody built a box that does it on purpose. Never fix a thing till you've heard it broken."],
  ["People will tell you Billy Joel's 52nd Street was the first CD ever sold. Close. It was one of the first fifty, all on the same day. Japan. October first, 1982.", "A fella comes in every week to argue about it. Nice fella. Wrong, but nice."],
  ["The Dark Side of the Moon stayed on the Billboard album chart for 741 weeks. That's over fourteen years.", "I've had leftovers that long. They were not as good."],
  ["Jimi Hendrix was left-handed. He took right-handed guitars, flipped them over, and strung them the other way around.", "I tried that once. I put my back out."],
  ["1948, Columbia brings out the long playing record. A year later, RCA answers with the little 45. They called it the war of the speeds.", "Both sides won. Only war I ever liked."],
  ["First video MTV ever played? August first, 1981. Video Killed the Radio Star, by the Buggles. Somebody over there had a sense of humor.", "And yet here we are, looking for a radio."],
  ["Keith Richards says he wrote the riff for Satisfaction in his sleep. He woke up, played back the tape, and there it was. Then a whole lot of snoring.", "I leave a tape running every night. So far it's all snoring."],
  ["That spooky, wobbly sound on Good Vibrations? Everybody says theremin. It's its cousin, the electro-theremin. You slide a knob instead of waving your paws in the air.", "I had one. Milo sat on it."],
  ["Queen stacked so many voices on Bohemian Rhapsody that the tape was wearing out. Hold it up to the light and you could see right through it.", "Three guys singing, and it sounds like an opera house. That's not a trick. That's stubborn."],
  ["Four tracks is plenty. Mile Zero started out with two boom boxes strung together, then stepped up to a four-track tape machine. You'd be amazed what you can do when you can't do much.", "That's the best advice in the shop, and it's free."]
];
const HARRY_HELLOS = [
  [1, "npc_harry_warm_1", "Hey, you came back! Pull up a crate."],
  [2, "npc_harry_warm_2", "There you are. I was just telling Milo a story. He left."],
  [3, "npc_harry_warm_3", "Good to see you, kid. I fixed that amp. Then I broke it better."],
  [4, "npc_harry_warm_4", "I heard the door and hoped it was you. Sit, sit."]
];
const HARRY_FRIEND = ["npc_harry_friend", "My favorite set of ears! Come in, come in."];
INTERIORS.records.npcs.push({
  id: "harry", sprite: "harry", name: "HARRY", role: "Vintage Music Gear",
  x: 800, y: 586, interactX: 750, interactY: 600, scale: 0.98, interactRadius: 118, patrolRangeX: 110, patrolRangeY: 40,
  behindCounter: false, accent: "#ffb45c", talked: false, giftGiven: false,
  chat: 0, chatOpen: false, chats: HARRY_CHATS,
  nextChat() { if (!this.giftGiven) return; if (this.chatOpen) this.chat = (this.chat + 1) % HARRY_CHATS.length; this.chatOpen = true; },
  getDialogue(heroId, giftGiven) {
    if (!giftGiven) return {
      lines: ["Come on in. Mind the crates. And don't take the owl personally, he's like that with everybody.", "I'm Harry. I fix up old music gear, and I talk too much about rock and roll. Stick around."],
      clips: ["npc_harry_hello_1", "npc_harry_hello_2"],
      reward: { type: "heal_shield", label: "TAKE HALF OF HARRY'S SANDWICH (FULL HP + SHIELD)" }
    };
    if ((this.likes || 0) >= MILO_GIFT && !this.gaveCd) return {
      lines: ["Hang on. I've been saving something for you. It's right here under the counter.", "Mile Zero. Best thing I own, and I own nine accordions. It ought to go to somebody who listens.", "Go on, take it. And play it on the good speakers."],
      clips: ["npc_harry_gift_1", "npc_harry_gift_2", "npc_harry_gift_3"], reward: { type: "harrys_cd", label: "TAKE HARRY'S MILE ZERO CD (WORTH 1,000 WATER)" }
    };
    const lines = [...HARRY_CHATS[this.chat]], clips = lines.map((_, i) => `npc_harry_chat_${this.chat + 1}_${i + 1}`);
    if (this.fresh) { const h = this.gaveCd ? HARRY_FRIEND : (HARRY_HELLOS.find((q) => q[0] === this.likes) || []).slice(1); if (h.length) { clips.unshift(h[0]); lines.unshift(h[1]); } }
    return { lines, clips, reward: null };
  }
});

// Andy sells the most expensive weapons and tech in the city, and he cannot stop telling you about computers. Facts checked: keep it that way.
const ANDY_CHATS = [
  ["The first actual computer bug was a moth. Harvard, 1947. They pulled it out of a relay and taped it into the logbook. I use a flyswatter. Two hundred water."],
  ["Before it was Google, it was called BackRub. True story. Imagine telling somebody, hang on, let me BackRub that."],
  ["Google is a misspelling. A googol is a one with a hundred zeros after it. Coincidentally, that's also my price list."],
  ["Google's first storage rack was built out of LEGO bricks. Ten hard drives, forty gigabytes in all. I respect that. I wouldn't sell it, but I respect it."],
  ["In 1999 the Google guys offered to sell the whole company for a million dollars, and they'd have taken seven hundred and fifty thousand. Excite said no. And that is why I never haggle."],
  ["The first Google Doodle was an out of office message. August, 1998. The founders went to Burning Man and put a little stick man in the logo."],
  ["Gmail launched on April Fools' Day, 2004, with a whole gigabyte of free space. People thought it was a prank."],
  ["Google used to rent goats to mow the lawn. Real goats. Best tech support I ever heard of. They eat the ticket."],
  ["There's a life-size T. rex skeleton at Google headquarters. His name is Stan. The staff used to dress him up in pink flamingos. Sorry, nobody tell Madam Plume."],
  ["The first message ever sent over the internet's grandfather was supposed to be login. It sent the L and the O, and then it crashed. 1969. Not much has changed."],
  ["The first webcam pointed at a coffee pot. Cambridge, England. Nobody wanted to walk all that way and find it empty. That's not laziness, that's engineering."],
  ["The first computer mouse was made of wood. Doug Engelbart, 1964. I have a very nice walnut one. You can't afford it."],
  ["First dot com name ever registered was symbolics dot com. March 15th, 1985. Mine was Andy dot com, slash expensive."],
  ["Wi-Fi doesn't stand for anything. Somebody just liked how it sounded. I spent a whole week looking it up. On Wi-Fi."],
  ["Bluetooth is named after a Viking king. Harald Bluetooth. He united Denmark and Norway. I still can't get my speaker to unite with my phone."],
  ["We use the at sign in email because of Ray Tomlinson. 1971. He looked down at the keyboard, and it was the one nobody was using."],
  ["Control, alt, delete was one engineer's shortcut. David Bradley, at IBM. He said he may have invented it, but Bill Gates made it famous."],
  ["IBM's first gigabyte-sized disk drive came out in 1980. It was as big as a refrigerator and weighed over five hundred pounds. Delivery was extra."],
  ["The computer that took astronauts to the moon had about four kilobytes of working memory. My toaster has more. My toaster has never been to the moon."],
  ["Ask me the most useful thing in thirty years of IT? Turn it off. Wait. Turn it on again. That one's free. Everything else in here is not."]
];
INTERIORS.techvault.npcs.push({
  id: "andy", sprite: "andy", name: "ANDY", role: "High-End Weapons & Tech",
  x: 760, y: 570, interactX: 710, interactY: 584, scale: 1.06, interactRadius: 124, patrolRangeX: 130, patrolRangeY: 40,
  behindCounter: false, accent: "#4fd8ff", talked: false, giftGiven: false,
  chat: 0, chatOpen: false, chats: ANDY_CHATS,
  nextChat() { if (!this.giftGiven) return; if (this.chatOpen) this.chat = (this.chat + 1) % ANDY_CHATS.length; this.chatOpen = true; },
  getDialogue(heroId, giftGiven) {
    if (!giftGiven) return {
      lines: ["Hey hey! Welcome to the Tech Vault! I'm Andy. Everything you see is top of the line, and priced like it.", "First one's on the house. After that, bring water. Bring a lot of water."],
      clips: ["npc_andy_hello_1", "npc_andy_hello_2"],
      reward: { type: "heal_shield", label: "TAKE ANDY'S FREE SAMPLE (FULL HP + SHIELD)" }
    };
    return { lines: [...ANDY_CHATS[this.chat]], clips: [`npc_andy_chat_${this.chat + 1}`], reward: null };
  }
});

for (const room of Object.values(INTERIORS)) {
  for (const npc of room.npcs || []) {
    npc.hidesFeet = BEHIND.has(npc.id); // no shadow or ring on the floor: the counter is in the way
    if (npc.hidesFeet) npc.stationaryBehindCounter = true;
  }
}

// Counter tops you can jump onto: top = the line your feet walk along, floor = where you land when you hop back down.
const COUNTERS = {
  tavern: { top: [[96, 447], [430, 452], [545, 434], [700, 407]], floor: [[640, 604], [742, 512]] },
  supply: { top: [[480, 410], [690, 410]] }, bunker: { top: [[676, 505], [772, 505]] }, outpost: { top: [[560, 396], [772, 396]] },
  clinic: { top: [[482, 408], [696, 408]] }, repair: { top: [[430, 405], [636, 405]] }, armory: { top: [[374, 466], [908, 466]], floor: [[400, 640], [640, 640], [900, 640]] }, bazaar: { top: [[592, 436], [690, 436]] },
  records: { top: [[545, 384], [900, 384]] }, techvault: { top: [[452, 402], [842, 402]] }
};
const topY = (c, x) => { const t = c.top; let i = 0; while (i < t.length - 2 && x > t[i + 1][0]) i++; const [ax, ay] = t[i], [bx, by] = t[i + 1]; return ay + (by - ay) * Math.min(1, Math.max(0, (x - ax) / (bx - ax))); };
const HOP = 0.42, REACH = 225;

// Jump: onto the counter if it is close enough, back down if you are on it, otherwise just a hop.
export function interiorJump(session) {
  if (!session || session.hop || session.activeNpc) return false;
  const c = COUNTERS[session.def.id], wb = session.def.walkBounds, x0 = session.px, y0 = session.py;
  session.targetX = session.targetY = null;
  if (session.onCounter) {
    let to;
    if (c.floor) to = [...c.floor].sort((a, b) => Math.hypot(a[0] - x0, a[1] - y0) - Math.hypot(b[0] - x0, b[1] - y0))[0];
    else { const y = session.stood ? session.stood[1] : wb.minY + 8, lim = getPerspectiveLimits(wb, y); to = [Math.max(lim.minX, Math.min(lim.maxX, x0)), y]; }
    session.hop = { t: 0, x0, y0, x1: to[0], y1: to[1], land: "floor", high: 34 };
  } else {
    const ends = c && [c.top[0][0], c.top[c.top.length - 1][0]], x = c && Math.max(ends[0] + 6, Math.min(ends[1] - 6, x0)), y = c && topY(c, x);
    if (c && y < y0 && Math.hypot(x - x0, y - y0) < REACH) { session.stood = [x0, y0]; session.hop = { t: 0, x0, y0, x1: x, y1: y, land: "counter", high: 52 }; }
    else session.hop = { t: 0, land: "hop", high: 46 };
  }
  sound.playJump(false);
  return true;
}

function updateHop(session, dt) {
  const h = session.hop; if (!h) { session.hopZ = 0; return; }
  h.t += dt / HOP; const q = Math.min(1, h.t); session.hopZ = Math.sin(q * Math.PI) * h.high;
  if (h.land !== "hop") { session.px = h.x0 + (h.x1 - h.x0) * q; session.py = h.y0 + (h.y1 - h.y0) * q; session.moving = false; if (Math.abs(h.x1 - h.x0) > 4) session.facing = h.x1 > h.x0 ? 1 : -1; }
  if (h.land === "counter" && q > 0.45) session.onCounter = true;
  if (h.land === "floor" && q > 0.55) session.onCounter = false;
  if (q >= 1) { session.hop = null; session.hopZ = 0; sound.playLand(); }
}

export function resetInteriorGifts() {
  for (const tpl of Object.values(INTERIORS)) {
    for (const npc of tpl.npcs || []) {
      npc.giftGiven = false;
      npc.talked = false;
    }
  }
}

export function createInteriorSession(interiorId) {
  const tpl = INTERIORS[interiorId];
  if (!tpl) return null;
  tpl.npcs.forEach((npc, idx) => {
    loadPoses(npc.id); npc.posed = null;
    if (npc.homeX === undefined) npc.homeX = npc.x;
    if (npc.homeY === undefined) npc.homeY = npc.y;
    npc.x = npc.homeX;
    npc.y = npc.homeY;
    npc.aiState = "idle";
    npc.dirMode = "front";
    npc.aiTimer = 0.7 + (idx * 0.85) % 1.9;
    npc.walkTargetX = npc.homeX;
    npc.walkTargetY = npc.homeY;
    npc.stepPhase = 0;
    npc.talkPhase = 0;
    npc.talkGestureTimer = 0;
    npc.talkGestureDir = 1;
    npc._talkRect = null;
    npc._tradeRect = null;
  });
  const spawnY = Math.max(tpl.walkBounds.minY + 12, Math.min(tpl.walkBounds.maxY - 22, tpl.spawn.y - 18));
  return {
    def: tpl,
    px: tpl.spawn.x,
    py: spawnY,
    facing: 1,
    // Full 360° directional state: 'back' | 'front' | 'side' | '3q'
    dirMode: tpl.id !== "bunker" ? "back" : "side",
    moving: false,
    runAnimTime: 0,
    stepSoundFlag: 0,
    targetX: null,
    targetY: null,
    entryExitGrace: 0.48,
    nearNpc: null,
    nearExit: false,
    activeNpc: null,
    dialogueIndex: 0,
    dialogueData: null,
    npcs: tpl.npcs
  };
}

function updateInteriorNPCs(dt, session) {
  const wb = session.def.walkBounds;
  for (const npc of session.npcs) {
    const isSpeaking = session.activeNpc === npc;
    const isNear = session.nearNpc === npc;

    if (isSpeaking) {
      npc.aiState = "idle";
      npc.dirMode = "front";
      npc.facing = session.px >= npc.x ? 1 : -1;
      npc.talkPhase = (npc.talkPhase || 0) + dt * 10.5;
      npc.talkGestureTimer = Math.max(0, (npc.talkGestureTimer || 0) - dt);
      continue;
    }

    npc.talkGestureTimer = 0;

    // Pause attentively and look toward the hero when they walk right up
    if (isNear) {
      npc.aiState = "idle";
      npc.dirMode = "front";
      npc.facing = session.px >= npc.x ? 1 : -1;
      npc.aiTimer = Math.max(npc.aiTimer || 0, 1.2);
      continue;
    }

    npc.aiTimer = (npc.aiTimer ?? 1.6) - dt;

    if (npc.aiState === "walk") {
      const dx = npc.walkTargetX - npc.x;
      const dy = npc.walkTargetY - npc.y;
      const dist = Math.hypot(dx, dy);
      const walkSpeed = npc.behindCounter ? 44 : 62;
      if (dist <= 3.5) {
        npc.x = npc.walkTargetX;
        npc.y = npc.walkTargetY;
        npc.aiState = "idle";
        npc.dirMode = "front";
        npc.aiTimer = 1.5 + Math.random() * 2.2;
      } else {
        const vx = dx / dist;
        const vy = dy / dist;
        npc.x += vx * walkSpeed * dt;
        npc.y += vy * walkSpeed * dt;
        // Strictly clamp floor NPCs (like Squeaks!) inside the trapezoidal floor walkBounds every frame so feet never leave the floor!
        if (!npc.behindCounter && !npc.stationaryBehindCounter) {
          npc.y = Math.max(wb.minY + 10, Math.min(wb.maxY - 24, npc.y));
          const curLim = getPerspectiveLimits(wb, npc.y);
          npc.x = Math.max(curLim.minX + 20, Math.min(curLim.maxX - 20, npc.x));
        }
        if (Math.abs(dx) > 1.5) npc.facing = dx >= 0 ? 1 : -1;
        // Track exact 360° directional walk mode for multi-angle sprite sheets like Mouse!
        const ax = Math.abs(vx);
        const ay = Math.abs(vy);
        if (vy < -0.22 && ay >= ax * 0.55) npc.dirMode = "back";
        else if (vy > 0.22 && ay > ax * 1.35) npc.dirMode = "front";
        else if (vy > 0.16 && ax >= 0.18) npc.dirMode = "3q";
        else npc.dirMode = "side";
        npc.stepPhase = (npc.stepPhase || 0) + dt * 8.4;
      }
    } else if (npc.aiTimer <= 0) {
      const walkChance = npc.sprite === "robot" ? 0.92 : 0.80;
      if (Math.random() < walkChance && !npc.stationaryBehindCounter) {
        // Lively stroll around the shop/room (counter clerks pace behind counter; floor characters roam the aisle!)
        const rangeX = npc.patrolRangeX ?? (npc.behindCounter ? 46 : 78);
        const rangeY = npc.patrolRangeY ?? (npc.behindCounter ? 0 : 28);
        let tx = npc.homeX + (Math.random() * 2 - 1) * rangeX;
        let ty = npc.homeY + (Math.random() * 2 - 1) * rangeY;
        // Ensure Bolt & patrolling NPCs always pick a meaningful visible stride across the floor!
        if (Math.abs(tx - npc.x) < 36 && !npc.behindCounter) {
          tx = npc.homeX + (npc.x >= npc.homeX ? -rangeX * 0.85 : rangeX * 0.85);
        }
        if (!npc.behindCounter) {
          ty = Math.max(wb.minY + 14, Math.min(wb.maxY - 56, ty));
          const lim = getPerspectiveLimits(wb, ty);
          tx = Math.max(lim.minX + 26, Math.min(lim.maxX - 26, tx));
          const obsList = session.def.obstacles || [];
          const hitsObs = obsList.some((o) => tx > o.x1 - 24 && tx < o.x2 + 24 && ty > o.y1 - 12 && ty < o.y2 + 12);
          if (hitsObs) {
            tx = npc.homeX;
            ty = npc.homeY;
          }
        }
        npc.walkTargetX = tx;
        npc.walkTargetY = ty;
        npc.aiState = "walk";
      } else {
        // Quietly look the other way for a moment
        npc.facing = (npc.facing || 1) * -1;
        npc.aiTimer = npc.sprite === "robot" ? 0.7 + Math.random() * 0.8 : 1.6 + Math.random() * 1.8;
      }
    }
  }
}

export function updateInterior(dt, session, moveVec, player) {
  const wb = session.def.walkBounds;
  const speed = player.characterId === "petra" ? 295 : 265;
  if (session.entryExitGrace > 0) session.entryExitGrace = Math.max(0, session.entryExitGrace - dt);

  updateInteriorNPCs(dt, session);

  if (session.activeNpc) {
    session.moving = false;
    session.nearExit = false;
    return;
  }

  updateHop(session, dt);
  const busy = session.hop && session.hop.land !== "hop";
  let vx = busy ? 0 : moveVec.x;
  let vy = busy ? 0 : moveVec.y;
  let usingClickTarget = false;
  if (session.onCounter && !busy) { // up here you only walk left and right along the top. Tapping the floor gets you down.
    const c = COUNTERS[session.def.id], a = c.top[0][0], b = c.top[c.top.length - 1][0];
    session.downHeld = moveVec.y > 0.55 ? (session.downHeld || 0) + dt : 0;
    if ((session.targetY !== null && session.targetY > session.py + 60) || session.downHeld > 0.09) { session.downHeld = 0; interiorJump(session); vx = 0; } // pull down to hop off the counter towards us
    else if (session.targetX !== null && !vx) { const d = Math.max(a, Math.min(b, session.targetX)) - session.px; if (Math.abs(d) > 6) vx = Math.sign(d); else session.targetX = session.targetY = null; }
    vy = 0; session.moving = Math.abs(vx) > 0.05; session.dirMode = session.moving ? "side" : session.dirMode === "back" ? "front" : session.dirMode;
    if (session.moving) {
      session.facing = vx > 0 ? 1 : -1; session.px = Math.max(a, Math.min(b, session.px + vx * speed * 0.8 * dt)); session.runAnimTime += dt * 10.5;
      const f = Math.floor(session.runAnimTime / 3) % 2; if (f !== session.stepSoundFlag) { session.stepSoundFlag = f; sound.playStep(true); }
    }
    session.py = topY(c, session.px); vx = 0;
  }

  if (vx !== 0 || vy !== 0) {
    session.targetX = null;
    session.targetY = null;
  } else if (!session.onCounter && !busy && session.targetX !== null && session.targetY !== null) {
    // Clamp click-walk destination strictly inside walkable bounds so counter clicks never walk-in-place forever!
    const clampedY = Math.max(wb.minY, Math.min(wb.maxY, session.targetY));
    const clampedLim = getPerspectiveLimits(wb, clampedY);
    const clampedX = Math.max(clampedLim.minX, Math.min(clampedLim.maxX, session.targetX));
    session.targetX = clampedX;
    session.targetY = clampedY;
    // Tapped a jukebox behind the big desk? Clear the end of the desk first, then go up.
    const jk = session.def.jukebox, round = jk && jk.via && session.targetX === jk.standX && session.targetY === jk.standY && session.py > jk.via.y && session.px < jk.via.x - 4;
    const dx = (round ? jk.via.x + 12 : session.targetX) - session.px;
    const dy = round ? 0 : session.targetY - session.py;
    const d = Math.hypot(dx, dy);
    if (d > 10) {
      vx = dx / d;
      vy = dy / d;
      usingClickTarget = true;
    } else {
      session.targetX = null;
      session.targetY = null;
    }
  }

  const len = Math.hypot(vx, vy);
  if (len > 0.05) {
    vx /= Math.max(1, len);
    vy /= Math.max(1, len);
    session.moving = true;
    if (Math.abs(vx) > 0.08) session.facing = vx >= 0 ? 1 : -1;

    // Pick exact directional 6-frame walk cycle (Rear, Front, 3/4, or Side Profile!)
    const ax = Math.abs(vx);
    const ay = Math.abs(vy);
    if (vy < -0.18 && ay >= ax * 0.45) {
      session.dirMode = "back";
    } else if (vy > 0.18 && ay > ax * 1.4) {
      session.dirMode = "front";
    } else if (vy > 0.16 && ax >= 0.16) {
      session.dirMode = "3q";
    } else {
      session.dirMode = "side";
    }
    session.runAnimTime += dt * 10.5;
    const stepIdx = Math.floor(session.runAnimTime / 3) % 2;
    if (stepIdx !== session.stepSoundFlag) {
      session.stepSoundFlag = stepIdx;
      if (player.characterId === "socrates" && stepIdx === 1) {
        sound.playLadderStep();
      } else {
        sound.playStep(true);
      }
    }

    // Perspective vertical travel feels slightly slower deeper into the room
    // Slide cleanly around solid furniture obstacles (like the Armory workbench desk!)
    const obsList = session.def.obstacles || [];
    const hitsObstacle = (cx, cy) =>
      obsList.some((o) => cx > o.x1 && cx < o.x2 && cy > o.y1 && cy < o.y2);

    const prevX = session.px;
    const prevY = session.py;
    const depth = getPerspectiveLimits(wb, session.py);
    const tryY = Math.max(wb.minY, Math.min(wb.maxY, session.py + vy * speed * 0.65 * dt));
    const ny = hitsObstacle(session.px, tryY) ? session.py : tryY;
    const lim = getPerspectiveLimits(wb, ny);
    const tryX = Math.max(lim.minX, Math.min(lim.maxX, session.px + vx * speed * depth.scale * dt));
    const nx = hitsObstacle(tryX, ny) ? session.px : tryX;
    session.px = nx;
    session.py = ny;
    if (usingClickTarget && Math.hypot(nx - prevX, ny - prevY) < 0.45) {
      session.targetX = null;
      session.targetY = null;
      session.moving = false;
    }
  } else if (!session.onCounter || busy) {
    session.moving = false;
  }

  // Nearest talkable NPC (respects custom barfront interactX/Y AND behind-the-desk requireBehindY!)
  let bestNpc = null;
  let bestDist = Infinity;
  for (const npc of session.npcs) {
    if (npc.requireBehindY !== undefined && session.py > npc.requireBehindY) continue;
    const ix = npc.interactX ?? npc.x;
    const iy = npc.interactY ?? npc.y;
    const d = session.onCounter ? (npc.hidesFeet ? Math.abs(session.px - npc.x) * 0.8 : Infinity) : Math.hypot(session.px - ix, session.py - iy);
    if (d <= npc.interactRadius && d < bestDist) {
      bestDist = d;
      bestNpc = npc;
    }
  }
  session.nearNpc = bestNpc;
  const jb = session.def.jukebox, jd = jb ? Math.hypot(session.px - jb.standX, session.py - jb.standY) : Infinity;
  session.nearJukebox = Boolean(jb && jd <= jb.r && !session.onCounter);
  if (session.nearJukebox) session.nearNpc = null;

  // Exit zone check
  const ex = session.def.exitZone;
  session.nearExit =
    session.px >= ex.x - 18 &&
    session.px <= ex.x + ex.w + 18 &&
    session.py >= ex.y - 18 &&
    session.py <= ex.y + ex.h + 26;
}

export function renderInterior(ctx, session, assets, player, time, cameraZoom = 1, inputProfile = "keyboard") {
  const W = 1280;
  const H = 720;
  const def = session.def;
  const bgImg = assets[def.artKey] || assets.interiorTrader || assets.interiorHideout;

  const cs = (ctx.canvas && ctx.canvas.width > 0) ? (ctx.canvas.width / W) : 1;
  ctx.setTransform(cs, 0, 0, cs, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.save();
  // Mobile close-up zoom inside shops so heroes & shopkeepers look big & vibrant on phones!
  if (cameraZoom > 1.01) {
    const iz = Math.min(1.42, 1 + (cameraZoom - 1) * 0.46);
    const fx = session.px ?? W * 0.5;
    const fy = session.py ?? H * 0.65;
    const tx = Math.min(0, Math.max(W - W * iz, W * 0.5 - fx * iz));
    const ty = Math.min(0, Math.max(H - H * iz, H * 0.55 - fy * iz));
    ctx.translate(tx, ty);
    ctx.scale(iz, iz);
  }
  // 1. Full-bleed photographic 3/4 interior background!
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, W, H);
  } else {
    ctx.fillStyle = "#1b1817";
    ctx.fillRect(0, 0, W, H);
  }

  // 2. Atmospheric volumetric skylight shafts & warm flickering lamp light
  if (def.sunbeams && def.sunbeams.length > 0) {
    for (const sb of def.sunbeams) {
      const sg = ctx.createLinearGradient(0, sb.yTop, 0, sb.yBot);
      sg.addColorStop(0, "rgba(255, 240, 200, 0.12)");
      sg.addColorStop(0.65, "rgba(255, 224, 170, 0.05)");
      sg.addColorStop(1, "rgba(255, 224, 170, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sb.x1, sb.yTop);
      ctx.lineTo(sb.x2, sb.yTop);
      ctx.lineTo(sb.x2 + 65, sb.yBot);
      ctx.lineTo(sb.x1 - 55, sb.yBot);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Live warm flickering fire barrel glow in Brick Safehouse
    const flk = 0.8 + Math.sin(time * 11) * 0.2;
    const fg = ctx.createRadialGradient(565, 515, 10, 565, 515, 210 * flk);
    fg.addColorStop(0, "rgba(255, 195, 78, 0.28)");
    fg.addColorStop(1, "rgba(255, 110, 24, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(565, 515, 210 * flk, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Glowing EXIT TO STREET prompt mat
  const ex = def.exitZone;
  const exPulse = 0.72 + Math.sin(time * 5.5) * 0.22;
  const jb = def.jukebox;
  const drawJuke = () => {
    const jr = jb.art ? jb.h * 0.95 : 120;
    const im = jb.art && assets.jukeboxArt && assets.jukeboxArt[jb.art];
    if (im) ctx.drawImage(im, jb.ix, jb.iy, jb.iw, jb.ih);
    const glow = ctx.createRadialGradient(jb.x, jb.y, 10, jb.x, jb.y, jr), a = ((session.nearJukebox ? 0.42 : 0.2) + Math.sin(time * 3) * 0.06) * (jb.art ? 0.5 : 1);
    glow.addColorStop(0, `rgba(255,150,60,${a})`); glow.addColorStop(1, "rgba(255,150,60,0)");
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = glow; ctx.fillRect(jb.x - jr, jb.y - jr, jr * 2, jr * 2); ctx.restore();
    const label = session.nearJukebox ? (inputProfile === "touch" ? "TAP: PLAY A SONG" : inputProfile === "playstation" ? "✕  PLAY A SONG" : inputProfile === "xbox" ? "A  PLAY A SONG" : "E  PLAY A SONG") : "♫ JUKEBOX";
    ctx.save(); ctx.font = "900 12px Inter, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText(label).width + 22, y = jb.y - jb.h * 0.5 - 18 - (jb.lift || 0);
    ctx.fillStyle = "rgba(16,10,8,0.9)"; ctx.strokeStyle = session.nearJukebox ? "#ffd166" : "rgba(255,209,102,0.5)"; ctx.lineWidth = 2;
    const lx = jb.x + (jb.labelX || 0); ctx.beginPath(); ctx.roundRect(lx - w / 2, y - 12, w, 24, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#ffe6a3"; ctx.fillText(label, lx, y + 1); ctx.restore();
  };
  if (jb && !jb.art) drawJuke(); // painted into the bar room
  ctx.fillStyle = session.nearExit ? "rgba(92, 224, 107, 0.34)" : "rgba(18, 22, 28, 0.74)";
  ctx.strokeStyle = session.nearExit ? "#67e878" : def.accentColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(ex.x, ex.y, ex.w, ex.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 12px monospace";
  ctx.textAlign = "center";
  ctx.globalAlpha = exPulse;
  ctx.fillText("▼ EXIT TO STREET", ex.x + ex.w * 0.5, ex.y + 29);
  ctx.globalAlpha = 1;

  // Click-to-walk perspective floor target ring
  if (session.targetX !== null && session.targetY !== null) {
    ctx.strokeStyle = "rgba(92, 238, 255, 0.8)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(session.targetX, session.targetY, 18, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 4. Depth Y-sorted NPCs + Hero + Real Foreground Furniture Overlays (e.g. Armory Workbench Desk!)
  const drawables = [];
  for (const npc of session.npcs) {
    drawables.push({
      y: npc.sortY ?? npc.y,
      draw: () => drawNPC(ctx, assets, npc, session.nearNpc === npc, session.activeNpc === npc, time, inputProfile)
    });
  }
  drawables.push({
    y: session.onCounter ? Math.max(session.py, ...(def.fgOverlays || []).map((o) => o.sortY)) + 0.6 : session.py,
    draw: () => drawInteriorHero(ctx, session, assets, player, time)
  });
  if (def.fgOverlays && def.fgOverlays.length > 0) {
    for (const ov of def.fgOverlays) {
      const ovImg = assets[ov.artKey];
      if (!ovImg) continue;
      drawables.push({
        y: ov.sortY,
        draw: () => ctx.drawImage(ovImg, 0, 0, W, H)
      });
    }
  }
  if (jb && jb.art) drawables.push({ y: 471, draw: drawJuke }); // against the back wall: in front of the counter, behind heroes
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // 5. Floating dust motes in the warm interior light
  ctx.fillStyle = "rgba(255, 238, 195, 0.45)";
  for (let i = 0; i < 24; i++) {
    const mx = ((i * 97 + time * (8 + (i % 5) * 3)) % W);
    const my = 120 + ((i * 53 + Math.sin(time + i) * 24) % 480);
    ctx.beginPath();
    ctx.arc(mx, my, 1.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  // Restore world camera zoom BEFORE drawing screen-space Location Pill & Bottom Controls!
  ctx.restore();
  ctx.save();

  // 6. Clean Location Title Pill & Bottom Exploration Controls (un-zoomed screen space!)
  ctx.fillStyle = "rgba(10, 14, 20, 0.82)";
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 245, 16, 490, 52, 10);
  ctx.fill();
  ctx.strokeStyle = def.accentColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = def.accentColor;
  ctx.font = "800 10px monospace";
  ctx.textAlign = "center";
  ctx.fillText(def.subtitle, W * 0.5, 34);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 18px Inter, system-ui, sans-serif";
  ctx.fillText(def.name, W * 0.5, 57);

  // Skip redundant desktop bottom text bar on touch devices so it never collides with touch thumbstick/buttons
  if (inputProfile === "touch") {
    ctx.restore();
    return;
  }

  // Visual device-aware bottom shop control guide with actual button icons!
  const barW = 730;
  ctx.fillStyle = "rgba(10, 14, 20, 0.88)";
  ctx.strokeStyle = "rgba(92, 238, 255, 0.35)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - barW * 0.5, H - 39, barW, 31, 99);
  ctx.fill();
  ctx.stroke();

  const drawBtnGlyph = (gx, gy, text, bg, fg = "#ffffff", isCircle = true) => {
    ctx.save();
    ctx.fillStyle = bg;
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1.5;
    if (isCircle) {
      ctx.beginPath();
      ctx.arc(gx, gy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(gx - 12, gy - 9, 24, 18, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = fg;
    ctx.font = "900 11px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, gx, gy + 0.5);
    ctx.restore();
  };

  ctx.textBaseline = "middle";
  ctx.font = "800 12px Inter, system-ui, sans-serif";
  if (inputProfile === "touch") {
    ctx.fillStyle = "#e8f4ff";
    ctx.textAlign = "center";
    ctx.fillText("📱 MOVE: Left Stick / Tap Floor   •   💬 TALK: Tap 💬 TALK Button   •   🛒 BUY & SELL: Tap 📱 TRADE Button   •   Walk Down to Exit", W * 0.5, H - 23);
  } else if (inputProfile === "playstation") {
    const baseY = H - 23;
    ctx.textAlign = "left";
    ctx.fillStyle = "#d8e1ed";
    ctx.fillText("L-Stick   X/□ Jump", W * 0.5 - 345, baseY);
    drawBtnGlyph(W * 0.5 - 210, baseY, "✕", "#3b82f6");
    ctx.fillStyle = "#e8f4ff"; ctx.fillText("Talk", W * 0.5 - 194, baseY);
    drawBtnGlyph(W * 0.5 - 130, baseY, "○", "#ef4444");
    ctx.fillStyle = "#ffd166"; ctx.fillText("OPEN TRADE (💧 Vials)", W * 0.5 - 114, baseY);
    ctx.fillStyle = "#d8e1ed"; ctx.fillText("•  Touchpad: Ellay Map  •  Walk Down to Exit", W * 0.5 + 48, baseY);
  } else if (inputProfile === "xbox") {
    const baseY = H - 23;
    ctx.textAlign = "left";
    ctx.fillStyle = "#d8e1ed";
    ctx.fillText("L-Stick   X/□ Jump", W * 0.5 - 345, baseY);
    drawBtnGlyph(W * 0.5 - 210, baseY, "A", "#22c55e");
    ctx.fillStyle = "#e8f4ff"; ctx.fillText("Talk", W * 0.5 - 194, baseY);
    drawBtnGlyph(W * 0.5 - 130, baseY, "B", "#ef4444");
    ctx.fillStyle = "#ffd166"; ctx.fillText("OPEN TRADE (💧 Vials)", W * 0.5 - 114, baseY);
    ctx.fillStyle = "#d8e1ed"; ctx.fillText("•  View: Ellay Map  •  Walk Down to Exit", W * 0.5 + 48, baseY);
  } else {
    const baseY = H - 23;
    ctx.textAlign = "left";
    ctx.fillStyle = "#d8e1ed";
    ctx.fillText("WASD  •  Space Jump", W * 0.5 - 346, baseY);
    drawBtnGlyph(W * 0.5 - 194, baseY, "E", "#2a3548", "#67e878", false);
    ctx.fillStyle = "#e8f4ff"; ctx.fillText("Talk", W * 0.5 - 176, baseY);
    drawBtnGlyph(W * 0.5 - 118, baseY, "B", "#b82d24", "#ffd166", false);
    ctx.fillStyle = "#ffd166"; ctx.fillText("or [I] OPEN TRADE (💧 Vials)", W * 0.5 - 100, baseY);
    ctx.fillStyle = "#d8e1ed"; ctx.fillText("•  [M] Map  •  Walk Down to Exit", W * 0.5 + 104, baseY);
  }
  ctx.textBaseline = "alphabetic";

  ctx.restore();
}

function drawNPC(ctx, assets, npc, isNear, isSpeaking, time, inputProfile = "keyboard") {
  const s = npc.scale || 0.88;
  const talking = npcTalks(npc), still = assets.npcs && npc.sprite ? assets.npcs[npc.sprite] : null, img = talkingPicture(npc.sprite, still, talking, time, (time + (npc.id || "n").charCodeAt(0) * 0.91) % 3.9 < 0.14);
  // Bigger, bolder character presence inside every room — zero idle pulsing!
  const renderH = 232 * s;
  const isWalking = npc.aiState === "walk";
  const isRobot = npc.sprite === "robot";
  const facing = npc.facing || 1;

  // Natural motion while walking or gesturing during speech (Bolt gets a lively mechanical servo stomp stride!)
  let tilt = 0;
  let liftY = 0;
  let shiftX = 0;
  if (isSpeaking) {
    const burst = Math.min(1, (npc.talkGestureTimer || 0) / 1.4);
    const cadence = Math.sin(npc.talkPhase || 0);
    const accentWave = Math.sin((npc.talkPhase || 0) * 0.5);
    const energy = 0.42 + burst * 0.58;
    tilt = facing * (0.028 + cadence * 0.045 * energy);
    liftY = Math.max(0, accentWave) * 4.5 * energy;
    shiftX = facing * (3.5 * energy + Math.max(0, cadence) * 2.5 * energy);
  } else if (isWalking) {
    const ph = npc.stepPhase || 0;
    const hasCustomWalkStrip = Boolean(assets.npcWalk && npc.sprite && assets.npcWalk[npc.sprite]);
    if (isRobot && !hasCustomWalkStrip) {
      // Fallback mechanical stomp ONLY if Bolt's multi-frame walk sheet hasn't streamed yet
      tilt = Math.sin(ph * 1.15) * 0.085;
      liftY = Math.abs(Math.sin(ph * 1.15)) * 9.5;
      shiftX = Math.cos(ph * 1.15) * 2.5;
    } else if (hasCustomWalkStrip) {
      tilt = 0;
      liftY = 0;
    } else {
      tilt = Math.sin(ph) * 0.032;
      liftY = Math.abs(Math.sin(ph)) * 3.0;
    }
  } else {
    const seed = (npc.id || "n").charCodeAt(0) * 0.91 + (npc.homeX || 0) * 0.01;
    tilt = Math.sin(time * 1.15 + seed) * (isNear ? 0.028 : 0.016);
    liftY = (Math.sin(time * 2.1 + seed) + 1) * 0.9;
    shiftX = Math.sin(time * 0.8 + seed) * (isNear ? 2.2 : 1.1);
  }

  // Natural rhythmic eye-blink curve for every shopkeeper right inside the room!
  const blinkSeed = (npc.id || "n").charCodeAt(0) * 1.17;
  const blinkCycle = (time + blinkSeed) % 3.5;
  let roomBlink = 0;
  if (blinkCycle < 0.15) {
    roomBlink = Math.sin((blinkCycle / 0.15) * Math.PI);
  } else if (Math.floor((time + blinkSeed) / 3.5) % 3 === 1 && blinkCycle > 0.22 && blinkCycle < 0.35) {
    roomBlink = Math.sin(((blinkCycle - 0.22) / 0.13) * Math.PI);
  }

  ctx.save();
  ctx.translate(npc.x, npc.y);

  // Perspective floor shadow (subtle if standing behind shop counter)
  if (!npc.behindCounter && !npc.hidesFeet) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, 32 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp static highlight ring when hero walks close (no distracting pulse!)
  if ((isNear || isSpeaking) && !npc.hidesFeet) {
    ctx.strokeStyle = npc.accent;
    ctx.lineWidth = isSpeaking ? 3 : 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, 40 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const walkSheet = assets.npcWalk && npc.sprite ? assets.npcWalk[npc.sprite] : null;
  const actSheet = assets.npcAct && npc.sprite ? assets.npcAct[npc.sprite] : null;
  const hasWalkSheet =
    npc.walkSheetPrefix &&
    assets.sheets &&
    assets.sheets[`${npc.walkSheetPrefix}Side`];

  if (hasPoses(npc.id) && drawPosed(ctx, npc, renderH, time, { near: isNear || isSpeaking, talking, walking: isWalking, line: npc.sayingLine || "" })) {
    // done: a full set of poses
  } else if (walkSheet && walkSheet.complete && walkSheet.naturalWidth > 0 && (isWalking || (walkSheet.naturalHeight / (walkSheet.q || 1) <= 300 && !isNear && !isSpeaking && !talking)) && !npc.behindCounter) {
    if (walkSheet.naturalHeight / (walkSheet.q || 1) <= 300) {
      // Single-row HD multi-frame walking sprite strip (Captain Tusk 4-frame & Bolt 6-frame walk cycles — 100% solid opaque!)
      const numCols = Math.max(1, Math.round(walkSheet.naturalWidth / (walkSheet.q || 1) / 256));
      const col = isWalking ? Math.floor((npc.stepPhase || 0) * 1.25) % numCols : 0;
      const stdCell = renderH * 1.06;
      ctx.save();
      if (facing === -1) ctx.scale(-1, 1);
      ctx.drawImage(
        walkSheet,
        ...hiCell(walkSheet, col * 256, 0, 256, 256),
        -stdCell * 0.5, -stdCell * (244 / 256) + 4, stdCell, stdCell
      );
      ctx.restore();
    } else {
      // Unified 4x4 360° directional walking sprite sheet (Row 0: Front, Row 1: 3/4, Row 2: Side, Row 3: Back)!
      const dir = npc.dirMode || "side";
      const row = dir === "front" ? 0 : dir === "3q" ? 1 : dir === "back" ? 3 : 2;
      const col = Math.floor((npc.stepPhase || 0) * 1.15) % 4;
      const drawFacing = (dir === "back" || dir === "front") ? 1 : facing;
      ctx.save();
      if (drawFacing === -1) ctx.scale(-1, 1);
      const stdCell = renderH * 1.04;
      ctx.drawImage(
        walkSheet,
        ...hiCell(walkSheet, col * 256, row * 256, 256, 256),
        -stdCell * 0.5, -stdCell * (244 / 256) + 4, stdCell, stdCell
      );
      ctx.restore();
    }
  } else if (actSheet && !(still && (isNear || isSpeaking || talking)) && (!isWalking || npc.behindCounter)) { // face to face he uses the picture whose mouth can move
    // 8-Pose Expressive Acting & Gesturing Sprite Sheet (4x2):
    // 0: Idle, 1: Listening, 2: Raising Hand, 3: Explaining, 4: Emphatic, 5: Thoughtful, 6: Shrug, 7: Casual Rest!
    let poseIdx = 0;
    if (isSpeaking) {
      const talkSeq = [2, 3, 4, 5, 6, 3];
      poseIdx = talkSeq[Math.floor((npc.talkPhase || 0) * 0.22) % talkSeq.length];
    } else if (isNear) {
      poseIdx = Math.floor(time * 0.7) % 3 === 0 ? 2 : 1;
    } else {
      poseIdx = Math.floor((time + (npc.homeX || 0) * 0.01) * 0.25) % 2 === 0 ? 0 : 7;
    }
    const col = poseIdx % 4;
    const row = Math.floor(poseIdx / 4);
    const cellDraw = renderH * 1.04;
    ctx.save();
    if (npc.behindCounter && npc.useCounterSurfaceY) {
      // Exact desk/countertop clip at local y <= 0 so Brutus stands 100% BEHIND the Scrap & Repair service desk (zero legs sticking through!)
      const showFrac = npc.counterShowFrac || 0.56;
      ctx.beginPath();
      ctx.rect(-cellDraw, -cellDraw - 60, cellDraw * 2, cellDraw + 60);
      ctx.clip();
      ctx.drawImage(
        actSheet,
        col * 256, row * 256, 256, 256,
        -cellDraw * 0.5, -cellDraw * showFrac, cellDraw, cellDraw
      );
      // Soft contact shadow along the wooden desk top edge so he blends naturally behind the counter!
      const deskSh = ctx.createLinearGradient(0, -14, 0, 2);
      deskSh.addColorStop(0, "rgba(0,0,0,0)");
      deskSh.addColorStop(1, "rgba(0,0,0,0.48)");
      ctx.fillStyle = deskSh;
      ctx.fillRect(-cellDraw * 0.42, -14, cellDraw * 0.84, 16);
    } else if (npc.behindCounter) {
      ctx.beginPath();
      ctx.rect(-cellDraw, -renderH - 28, cellDraw * 2, renderH * 0.62 + 28);
      ctx.clip();
      ctx.drawImage(
        actSheet,
        col * 256, row * 256, 256, 256,
        -cellDraw * 0.5, -renderH + renderH * 0.36 - (cellDraw - renderH) * 0.5, cellDraw, cellDraw
      );
    } else {
      ctx.drawImage(
        actSheet,
        col * 256, row * 256, 256, 256,
        -cellDraw * 0.5, -cellDraw * (244 / 256) + 4, cellDraw, cellDraw
      );
    }
    ctx.restore();
  } else if (hasWalkSheet && isWalking && !npc.behindCounter) {
    const dir = npc.dirMode || "side";
    const dirSuffix =
      dir === "back" ? "Back" :
      dir === "front" ? "Front" :
      dir === "3q" ? "3q" : "Side";
    const sheetKey = `${npc.walkSheetPrefix}${dirSuffix}`;
    const walk4 = ["f0", "f1", "f2", "f3"];
    const wFrame = walk4[Math.floor((npc.stepPhase || 0) * 1.2) % walk4.length];
    const drawFacing = (dir === "back" || dir === "front") ? 1 : facing;
    assets.drawSpriteFrame(ctx, sheetKey, wFrame, 0, 6, {
      facing: drawFacing,
      scale: (renderH / 320)
    });
  } else if (img) {
    const aspect = img.width / img.height;
    const drawH = renderH;
    const drawW = drawH * aspect;
    ctx.save();
    if (npc.behindCounter && npc.useCounterSurfaceY) {
      // Exact angled bar-countertop clip (e.g. Grizzly behind The Rusty Tap mahogany bar!):
      // Clips flush along the real bar top edge so full head, broad shoulders, red shirt & torso stand proudly behind the bar!
      const showFrac = npc.counterShowFrac || 0.56;
      const slope = npc.counterAngle || 0;
      ctx.beginPath();
      ctx.moveTo(-drawW, -drawH - 40);
      ctx.lineTo(drawW, -drawH - 40);
      ctx.lineTo(drawW, drawW * slope);
      ctx.lineTo(-drawW, -drawW * slope);
      ctx.closePath();
      ctx.clip();
      ctx.translate(shiftX, -liftY);
      ctx.rotate(tilt);
      if (facing === -1) ctx.scale(-1, 1);
      ctx.drawImage(img, -drawW * 0.5, -drawH * showFrac, drawW, drawH);
      // Soft contact shadow right along the wooden bar edge
      const barSh = ctx.createLinearGradient(0, -14, 0, 8);
      barSh.addColorStop(0, "rgba(0,0,0,0)");
      barSh.addColorStop(1, "rgba(0,0,0,0.42)");
      ctx.fillStyle = barSh;
      ctx.fillRect(-drawW * 0.55, -14, drawW * 1.1, 22);
    } else if (npc.behindCounter) {
      // Clip cleanly at counter top so counter tenders stand naturally BEHIND the shop counter!
      ctx.beginPath();
      ctx.rect(-drawW, -drawH - 28, drawW * 2, drawH * 0.62 + 28);
      ctx.clip();
      ctx.translate(shiftX, -liftY);
      ctx.rotate(tilt);
      if (facing === -1) ctx.scale(-1, 1);
      ctx.drawImage(img, -drawW * 0.5, -drawH + drawH * 0.36, drawW, drawH);
    } else {
      ctx.translate(shiftX, -liftY);
      ctx.rotate(tilt);
      if (facing === -1 && npc.sprite !== "milo") ctx.scale(-1, 1); // Milo has lettering on his hoodie
      ctx.drawImage(img, -drawW * 0.5, -drawH + 4, drawW, drawH);
    }
    // Live eyelid blink overlay right on full-body interior shopkeepers so they feel genuinely alive!
    if (roomBlink > 0.18 && img) {
      const spec = NPC_PORTRAIT_SPECS[npc.sprite] || NPC_PORTRAIT_SPECS.dog;
      const topY = npc.behindCounter && npc.useCounterSurfaceY
        ? -drawH * (npc.counterShowFrac || 0.56)
        : npc.behindCounter
          ? -drawH + drawH * 0.36
          : -drawH + 4;
      const lidH = Math.max(2.5, drawH * 0.036 * roomBlink);
      const lidW = Math.max(4, drawW * 0.072);
      ctx.fillStyle = spec.lidColor || "#5c4632";
      if (!paintedFace(npc.sprite)) for (const eye of spec.eyes || []) {
        if (!eye) continue;
        const ex = -drawW * 0.5 + (eye.u ?? 0.5) * drawW;
        const ey = topY + (eye.v ?? 0.2) * drawH;
        ctx.beginPath();
        ctx.ellipse(ex, ey, lidW, lidH, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Animated expressive comic gesture arcs right beside the character as they talk!
  if (isSpeaking) {
    const burst = Math.min(1, (npc.talkGestureTimer || 0) / 1.4);
    const wave = (Math.sin((npc.talkPhase || 0) * 1.15) + 1) * 0.5;
    const gestureY = npc.behindCounter ? -renderH * 0.34 : -renderH * 0.62;
    const gx = facing * (46 * s);

    ctx.save();
    ctx.translate(gx, gestureY);
    ctx.scale(facing, 1);
    ctx.strokeStyle = npc.accent;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const r = (10 + i * 7 + wave * 5) * s;
      const alpha = (0.35 + burst * 0.55) * (1 - i * 0.25);
      ctx.globalAlpha = Math.max(0.15, alpha);
      ctx.lineWidth = (2.6 - i * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, r, -0.58, 0.45);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // Crisp floating Name Tag / Speaking Indicator
  ctx.save();
  const hasReward = !npc.giftGiven && [
    "bartender", "scavenger", "roxie", "bolt", "sarge", "doc", "wrench", "vex", "barnaby", "maggie",
    "clinic_doc", "repair_bull", "repair_bolt", "repair_tusk", "armory_strider", "armory_lion", "bazaar_lion", "milo", "harry", "andy"
  ].includes(npc.id);
  const topOffset = npc.behindCounter
    ? (npc.useCounterSurfaceY ? renderH * 1.15 * (npc.counterShowFrac || 0.56) + 14 : renderH * 0.72)
    : renderH + 16;
  const tagY = npc.y - topOffset - liftY;
  ctx.font = "900 11px monospace";
  ctx.textAlign = "center";

  const dots = ".".repeat((Math.floor(time * 4) % 3) + 1);
  if (isNear && !isSpeaking) {
    // Visual button prompt card ALWAYS hovering cleanly above the merchant's head (or beside their shoulder if near ceiling — NEVER over their face!)
    const bob = Math.sin(time * 4.5) * 2.5;
    const cardW = inputProfile === "touch" ? 268 : 264;
    const cardH = 48;
    let boxY = tagY - 40 + bob;
    let leftX = Math.max(12, Math.min(1268 - cardW, npc.x - cardW * 0.5));
    if (boxY < 74) {
      // Tall NPC near ceiling (like Brutus behind the desk): float prompt cleanly to their right side so it never covers their face!
      boxY = Math.max(76, npc.y - topOffset * 0.62);
      leftX = Math.min(1268 - cardW, npc.x + 92);
    }

    ctx.fillStyle = "rgba(8, 14, 22, 0.95)";
    ctx.strokeStyle = npc.accent || "#ffd166";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(leftX, boxY, cardW, cardH, 10);
    ctx.fill();
    ctx.stroke();

    // Merchant name header
    ctx.fillStyle = npc.accent || "#ffd166";
    ctx.font = "900 10.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(npc.name, leftX + cardW * 0.5, boxY + 14);

    // Visual Talk & Trade button glyphs side by side!
    const rowY = boxY + 34;
    const drawIconPill = (px, bg, sym, label, labelCol, isCircle = true) => {
      ctx.save();
      ctx.fillStyle = bg;
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 1.5;
      if (isCircle) {
        ctx.beginPath();
        ctx.arc(px, rowY, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.roundRect(px - 11, rowY - 8.5, 22, 17, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 10.5px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sym, px, rowY + 0.5);
      ctx.fillStyle = labelCol;
      ctx.font = "900 11px Inter, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(label, px + 15, rowY + 0.5);
      ctx.restore();
    };

    if (inputProfile === "touch") {
      drawIconPill(leftX + 26, "#1f6f43", "💬", "TAP TALK", "#b4ffd0", false);
      drawIconPill(leftX + 138, "#c27d12", "📱", "TAP TRADE", "#ffe07d", false);
    } else if (inputProfile === "playstation") {
      drawIconPill(leftX + 28, "#3b82f6", "✕", "TALK", "#e2f0ff", true);
      drawIconPill(leftX + 124, "#ef4444", "○", "TRADE SHOP", "#ffd166", true);
    } else if (inputProfile === "xbox") {
      drawIconPill(leftX + 28, "#22c55e", "A", "TALK", "#e2f0ff", true);
      drawIconPill(leftX + 124, "#ef4444", "B", "TRADE SHOP", "#ffd166", true);
    } else {
      drawIconPill(leftX + 28, "#2a3b4e", "E", "TALK", "#e2f0ff", false);
      drawIconPill(leftX + 116, "#b82d24", "B", "or I • TRADE", "#ffd166", false);
    }
    // Store exact world-space hit-rects so tapping "TAP TALK" or "TAP TRADE" works 100% reliably on phones & desktop!
    npc._talkRect = { x: leftX - 6, y: boxY - 6, w: cardW * 0.48 + 6, h: cardH + 12 };
    npc._tradeRect = { x: leftX + cardW * 0.48, y: boxY - 6, w: cardW * 0.52 + 6, h: cardH + 12 };
  } else {
    npc._talkRect = null;
    npc._tradeRect = null;
    const label = isSpeaking ? `💬 ${npc.name} SPEAKING${dots}` : npc.name;
    const tw = ctx.measureText(label).width + 18;
    const clampTagY = Math.max(78, tagY);

    ctx.fillStyle = isSpeaking ? "rgba(10, 15, 22, 0.95)" : "rgba(10, 14, 20, 0.78)";
    ctx.strokeStyle = isSpeaking ? npc.accent : "rgba(255,255,255,0.22)";
    ctx.lineWidth = isSpeaking ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(npc.x - tw * 0.5, clampTagY - 14, tw, 22, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isSpeaking ? "#ffffff" : npc.accent;
    ctx.fillText(label, npc.x, clampTagY + 1);

    if (hasReward && !isSpeaking) {
      ctx.fillStyle = "#ffd166";
      ctx.font = "900 17px Inter, sans-serif";
      ctx.fillText("★", npc.x, clampTagY - 18);
    }
  }
  ctx.restore();
}

// Jumping on and off a counter crosses the back of the room, where everybody is drawn small. In the air his size goes evenly from one end of the jump to the other.
function heroScale(session) {
  const at = (y) => getPerspectiveLimits(session.def.walkBounds, y), h = session.hop, lim = at(session.py);
  if (session.onCounter && !h) return { ...lim, scale: at(landing(session, session.px)[1]).scale };
  if (!h || h.land === "hop") return lim;
  if (h.land !== "floor") return { ...lim, scale: at(h.y0).scale };
  const from = at(landing(session, h.x0)[1]).scale, to = at(h.y1).scale, q = Math.min(1, h.t); return { ...lim, scale: from + (to - from) * q };
}
// Where you come down if you step off the counter here
function landing(session, x0) {
  const c = COUNTERS[session.def.id], wb = session.def.walkBounds; if (session.stood) return session.stood;
  if (c && c.floor) return [...c.floor].sort((a, b) => Math.abs(a[0] - x0) - Math.abs(b[0] - x0))[0]; return [x0, wb.minY + 8];
}
function drawInteriorHero(ctx, session, assets, player, time) {
  const s = HERO_SIZE[player.characterId] || 1;
  ctx.save();
  ctx.translate(session.px, session.py - (session.hopZ || 0)); ctx.scale(s, s); ctx.translate(-session.px, -session.py);
  drawInteriorHeroArt(ctx, session, assets, player, time);
  ctx.restore();
}

function drawInteriorHeroArt(ctx, session, assets, player, time) {
  const lim = heroScale(session);
  const isPetra = player.characterId === "petra";
  const isSocrates = player.characterId === "socrates";
  const isBetto = player.characterId === "betto";

  // Perspective ground contact shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.beginPath();
  ctx.ellipse(session.px, session.py + 5 + (session.hopZ || 0) / (HERO_SIZE[player.characterId] || 1), (isSocrates ? 42 : 36) * lim.scale, 11 * lim.scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // No floating static chestplate overlay! Captain Cockatoo wears his true conformed Armored sprite (heroArmorSide) when walking sideways!
  const drawShopArmor = () => {};

  if (isBetto) {
    const walkImg = assets && assets.npcWalk && assets.npcWalk.bluebird;
    if (walkImg && walkImg.complete && walkImg.naturalWidth > 0) {
      const cw = walkImg.naturalWidth / 4;
      const ch = walkImg.naturalHeight / 4;
      const row =
        session.dirMode === "front" ? 0 :
        session.dirMode === "3q" ? 1 :
        session.dirMode === "back" ? 3 : 2;
      const col = session.moving ? Math.floor(session.runAnimTime * 1.1) % 4 : 0;
      const drawFacing = (session.dirMode === "back" || session.dirMode === "front") ? 1 : session.facing;
      const drawH = 258 * lim.scale;
      const drawW = drawH * (cw / ch);
      ctx.save();
      ctx.translate(session.px, session.py + 12);
      ctx.scale(drawFacing, 1);
      ctx.drawImage(walkImg, col * cw, row * ch, cw, ch, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
      drawShopArmor();
      return;
    }
    const stillImg = assets && assets.npcs && assets.npcs.bluebird;
    if (stillImg && stillImg.complete && stillImg.naturalWidth > 0) {
      const drawH = 242 * lim.scale;
      const drawW = drawH * (stillImg.naturalWidth / stillImg.naturalHeight);
      ctx.save();
      ctx.translate(session.px, session.py + 6);
      ctx.scale(session.facing, 1);
      ctx.drawImage(stillImg, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
      drawShopArmor();
      return;
    }
  }

  const prefix = isPetra ? "petra" : isSocrates ? "socrates" : "hero";
  const dirSuffix =
    session.dirMode === "back" ? "Back" :
    session.dirMode === "front" ? "Front" :
    session.dirMode === "3q" ? "3q" : "Side";
  const wearConformedCC = !isPetra && !isSocrates && dirSuffix === "Side" && player && player.wornArmor && player.wornArmor.durability > 0 && assets.sheets && assets.sheets.heroArmorSide;
  const useSocLeftInside = Boolean(isSocrates && dirSuffix === "Side" && session.facing === -1 && assets.sheets && assets.sheets.socratesSideLeft);
  const sheetKey = wearConformedCC ? "heroArmorSide" : useSocLeftInside ? "socratesSideLeft" : `${prefix}${dirSuffix}`;

  const walkCycle = (isSocrates && sheetKey !== "socratesSide" && sheetKey !== "socratesSideLeft") ? ["f0", "f1", "f2", "f3", "f4"] : ["f0", "f1", "f2", "f3", "f4", "f5"];
  const frame = session.moving
    ? walkCycle[Math.floor(session.runAnimTime) % walkCycle.length]
    : "idle";
  // Front and Rear are symmetrical straight-on views (no flip); socratesSideLeft already faces left showing his good arm!
  const drawFacing =
    (session.dirMode === "back" || session.dirMode === "front" || useSocLeftInside) ? 1 :
    (isSocrates && session.dirMode === "3q") ? -session.facing :
    session.facing;
  const isHdSide = sheetKey === "heroSide" || sheetKey === "heroArmorSide" || sheetKey === "petraSide" || sheetKey === "socratesSide" || sheetKey === "socratesSideLeft";
  const artScale = isHdSide
    ? (isSocrates ? 0.425 : isPetra ? 0.190 : 0.545)
    : (isSocrates ? 0.69 : isPetra ? 0.23 : 0.66); // matched to the side view's height

  const drawn = assets.drawSpriteFrame(ctx, sheetKey, frame, session.px, session.py + 6, {
    facing: drawFacing,
    scale: artScale * lim.scale
  });
  if (!drawn) {
    // Graceful fallback if secondary 360° walk sheet is still streaming on mobile!
    const fallbackDrawn = assets.drawSpriteFrame(ctx, `${prefix}Back`, "idle", session.px, session.py + 6, {
      facing: 1,
      scale: artScale * lim.scale
    });
    if (!fallbackDrawn && player.profile) {
      assets.drawSpriteFrame(ctx, player.profile.sheet, "idle", session.px, session.py + 6, {
        facing: session.facing,
        scale: player.profile.spriteScale * 1.25 * lim.scale
      });
    }
  }
  drawShopArmor();
}

// Per-NPC portrait framing & exact eye coordinates (normalized 0..1 on tight PNG) for live blinking & head-tilting!
const NPC_PORTRAIT_SPECS = {
  andy: { cropFrac: 0.44, offsetY: 8, pivotU: 0.50, pivotV: 0.24, lidColor: "#7a4f35", creaseColor: "#3a2418", eyes: [{ u: 0.45, v: 0.112, rx: 0.026, ry: 0.012 }, { u: 0.565, v: 0.112, rx: 0.026, ry: 0.012 }] },
  harry: { cropFrac: 0.44, offsetY: 8, pivotU: 0.50, pivotV: 0.24, lidColor: "#c98a4e", creaseColor: "#6b431f", eyes: [{ u: 0.41, v: 0.118, rx: 0.04, ry: 0.014 }, { u: 0.594, v: 0.118, rx: 0.04, ry: 0.014 }] },
  milo: {
    cropFrac: 0.44, offsetY: 8, pivotU: 0.50, pivotV: 0.28,
    lidColor: "#a3796a", creaseColor: "#4a3024",
    eyes: [
      { u: 0.417, v: 0.135, rx: 0.056, ry: 0.024 },
      { u: 0.600, v: 0.135, rx: 0.056, ry: 0.024 }
    ]
  },
  dog: {
    cropFrac: 0.48, offsetY: 10, pivotU: 0.48, pivotV: 0.36,
    lidColor: "#c5874c", creaseColor: "#4a2a14",
    eyes: [
      { u: 0.435, v: 0.145, rx: 0.044, ry: 0.025 },
      { u: 0.528, v: 0.145, rx: 0.044, ry: 0.025 }
    ]
  },
  owl: {
    cropFrac: 0.5, offsetY: 8, pivotU: 0.49, pivotV: 0.30,
    lidColor: "#e8dfd2", creaseColor: "#5c4d3c",
    eyes: [{ u: 0.371, v: 0.172, rx: 0.055, ry: 0.036 }, { u: 0.612, v: 0.172, rx: 0.055, ry: 0.036 }]
  },
  walrus: {
    cropFrac: 0.46, offsetY: 10, pivotU: 0.48, pivotV: 0.32,
    lidColor: "#7a5c48", creaseColor: "#36251a",
    eyes: [
      { u: 0.425, v: 0.128, rx: 0.038, ry: 0.020 },
      { u: 0.545, v: 0.128, rx: 0.038, ry: 0.020 }
    ]
  },
  armadillo: {
    cropFrac: 0.46, offsetY: 10, pivotU: 0.48, pivotV: 0.32,
    lidColor: "#9c7e63", creaseColor: "#3d2d1e",
    eyes: [
      { u: 0.335, v: 0.185, rx: 0.036, ry: 0.022 },
      { u: 0.485, v: 0.182, rx: 0.042, ry: 0.024 }
    ]
  },
  flamingo: {
    cropFrac: 0.44, offsetY: 6, pivotU: 0.4, pivotV: 0.28,
    lidColor: "#f28ca8", creaseColor: "#6e263b",
    eyes: [{ u: 0.288, v: 0.078, rx: 0.05, ry: 0.019 }, { u: 0.457, v: 0.074, rx: 0.05, ry: 0.019 }]
  },
  turtle: {
    cropFrac: 0.42, offsetY: 14, pivotU: 0.50, pivotV: 0.32,
    lidColor: "#8ca84c", creaseColor: "#364518",
    eyes: [
      { u: 0.415, v: 0.144, rx: 0.068, ry: 0.026 },
      { u: 0.565, v: 0.142, rx: 0.068, ry: 0.026 }
    ]
  },
  fox: {
    cropFrac: 0.46, offsetY: 8, pivotU: 0.48, pivotV: 0.34,
    lidColor: "#e6926e", creaseColor: "#451e16",
    eyes: [
      { u: 0.418, v: 0.174, rx: 0.056, ry: 0.022 },
      { u: 0.558, v: 0.172, rx: 0.058, ry: 0.022 }
    ]
  },
  crow: {
    cropFrac: 0.42, offsetY: 14, pivotU: 0.48, pivotV: 0.30,
    lidColor: "#505663", creaseColor: "#1d2028",
    eyes: [
      { u: 0.415, v: 0.138, rx: 0.055, ry: 0.022 },
      { u: 0.535, v: 0.136, rx: 0.055, ry: 0.022 }
    ]
  },
  raccoon: {
    cropFrac: 0.42, offsetY: 12, pivotU: 0.50, pivotV: 0.30,
    lidColor: "#423e3d", creaseColor: "#161414",
    eyes: [
      { u: 0.422, v: 0.145, rx: 0.060, ry: 0.022 },
      { u: 0.578, v: 0.145, rx: 0.060, ry: 0.022 }
    ]
  },
  sheep: {
    cropFrac: 0.46, offsetY: 10, pivotU: 0.5, pivotV: 0.34,
    lidColor: "#f2e1d4", creaseColor: "#5e4138",
    eyes: [{ u: 0.389, v: 0.184, rx: 0.067, ry: 0.025 }, { u: 0.664, v: 0.184, rx: 0.067, ry: 0.025 }]
  },
  robot: {
    cropFrac: 0.46, offsetY: 12, pivotU: 0.48, pivotV: 0.36,
    lidColor: "#8a6d38", creaseColor: "#261d0e", isMechanical: true,
    eyes: [
      { u: 0.312, v: 0.195, rx: 0.092, ry: 0.044 },
      { u: 0.518, v: 0.198, rx: 0.064, ry: 0.032 }
    ]
  },
  hawk: {
    cropFrac: 0.36, offsetY: 12, pivotU: 0.56, pivotV: 0.24,
    lidColor: "#8c5938", creaseColor: "#30190c",
    eyes: [
      { u: 0.540, v: 0.088, rx: 0.055, ry: 0.017 },
      { u: 0.720, v: 0.090, rx: 0.042, ry: 0.015 }
    ]
  },
  cow: {
    cropFrac: 0.38, offsetY: 10, pivotU: 0.42, pivotV: 0.26,
    lidColor: "#262324", creaseColor: "#0f0d0e",
    eyes: [
      { u: 0.275, v: 0.105, rx: 0.052, ry: 0.018 },
      { u: 0.525, v: 0.102, rx: 0.056, ry: 0.018 }
    ]
  },
  badger: {
    cropFrac: 0.42, offsetY: 10, pivotU: 0.56, pivotV: 0.28,
    lidColor: "#242426", creaseColor: "#0c0c0e",
    eyes: [
      { u: 0.505, v: 0.100, rx: 0.036, ry: 0.016 },
      { u: 0.662, v: 0.103, rx: 0.036, ry: 0.016 }
    ]
  },
  tiger: {
    cropFrac: 0.36, offsetY: 12, pivotU: 0.58, pivotV: 0.24,
    lidColor: "#d98236", creaseColor: "#291408",
    eyes: [
      { u: 0.525, v: 0.088, rx: 0.048, ry: 0.014 },
      { u: 0.705, v: 0.092, rx: 0.046, ry: 0.014 }
    ]
  },
  mouse: {
    cropFrac: 0.40, offsetY: 10, pivotU: 0.31, pivotV: 0.27,
    lidColor: "#786960", creaseColor: "#2b221e",
    eyes: [
      { u: 0.195, v: 0.112, rx: 0.044, ry: 0.019 },
      { u: 0.340, v: 0.108, rx: 0.048, ry: 0.020 }
    ]
  },
  lion: {
    cropFrac: 0.40, offsetY: 12, pivotU: 0.42, pivotV: 0.28,
    lidColor: "#d49a58", creaseColor: "#40230c",
    eyes: [
      { u: 0.315, v: 0.112, rx: 0.045, ry: 0.013 },
      { u: 0.488, v: 0.112, rx: 0.048, ry: 0.013 }
    ]
  },
  bull: {
    cropFrac: 0.42, offsetY: 12, pivotU: 0.44, pivotV: 0.30,
    lidColor: "#574030", creaseColor: "#1f150e",
    eyes: [
      { u: 0.345, v: 0.145, rx: 0.040, ry: 0.015 },
      { u: 0.495, v: 0.142, rx: 0.042, ry: 0.015 }
    ]
  },
  bluebird: {
    cropFrac: 0.42, offsetY: 10, pivotU: 0.56, pivotV: 0.28,
    lidColor: "#4886c4", creaseColor: "#142a45",
    eyes: [
      { u: 0.525, v: 0.100, rx: 0.056, ry: 0.026 },
      { u: 0.648, v: 0.120, rx: 0.062, ry: 0.022 }
    ]
  }
};

export function renderDialoguePortrait(canvas, npc, assets, time) {
  if (!canvas || !npc) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const cyc = (time + (npc.id || "a").charCodeAt(0) * 0.7) % 3.6, painted = paintedFace(npc.sprite), img = talkingPicture(npc.sprite, assets.npcs && npc.sprite ? assets.npcs[npc.sprite] : null, npcTalks(npc), time, cyc < 0.14);
  const spec = NPC_PORTRAIT_SPECS[npc.sprite] || NPC_PORTRAIT_SPECS.dog;

  ctx.clearRect(0, 0, W, H);
  ctx.save();

  // 1. Warm softly-lit close-up shop-bokeh portrait backdrop!
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.36, 12, W * 0.5, H * 0.5, W * 0.85);
  bg.addColorStop(0, "rgba(255, 220, 165, 0.24)");
  bg.addColorStop(0.55, "rgba(38, 44, 58, 0.92)");
  bg.addColorStop(1, "rgba(12, 16, 24, 0.98)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm bokeh light orbs drifting gently behind the speaker
  ctx.fillStyle = "rgba(255, 215, 140, 0.10)";
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 53 + Math.sin(time * 0.6 + i) * 14) % W + W) % W;
    const by = 24 + i * 32 + Math.cos(time * 0.5 + i * 2) * 8;
    ctx.beginPath();
    ctx.arc(bx, by, 10 + (i % 3) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!img) {
    ctx.restore();
    return;
  }

  // 2. Expressive living head-tilt & conversational nod!
  const seed = (npc.id || "a").charCodeAt(0) * 0.7;
  const talkingBurst = Math.min(1, (npc.talkGestureTimer || 0) / 1.5);
  const curiousTilt = Math.sin(time * 1.65 + seed) * 0.068 + Math.sin(time * 0.72 + seed) * 0.028;
  const talkTilt = talkingBurst * Math.sin(time * 9.5) * 0.042;
  const headTilt = curiousTilt + talkTilt;
  const nodY = talkingBurst * Math.max(0, Math.sin(time * 10.5)) * 4.5 + Math.sin(time * 1.4 + seed) * 1.6;
  const leanX = Math.sin(time * 1.1 + seed) * 2.4;

  // 3. Natural eye-blink curve (quick natural blink every ~3.2s + occasional double-blink!)
  const cycle = (time + seed) % 3.6;
  let blink = 0;
  if (cycle < 0.16) {
    blink = Math.sin((cycle / 0.16) * Math.PI);
  } else if (Math.floor((time + seed) / 3.6) % 3 === 1 && cycle > 0.24 && cycle < 0.38) {
    blink = Math.sin(((cycle - 0.24) / 0.14) * Math.PI);
  }

  // Expressive cut-out Acting Head Poses (e.g. Strider/Blue Bird swaps between excited talking, smug & grumpy poses as he speaks!)
  const actingSet = assets.npcActing && npc.sprite ? assets.npcActing[npc.sprite] : null;
  if (actingSet && actingSet.talk && actingSet.smug) {
    const actPhase = Math.floor(time * 3.4) % 3;
    const actImg =
      talkingBurst > 0.28
        ? (actPhase === 0 ? actingSet.talk : actPhase === 1 ? actingSet.smug : actingSet.grumpy || actingSet.talk)
        : (actPhase === 1 ? actingSet.smug : actingSet.grumpy || actingSet.smug);
    if (actImg) {
      const aScale = (H * 0.90) / actImg.height;
      const aW = actImg.width * aScale;
      const aH = actImg.height * aScale;
      ctx.save();
      ctx.translate(W * 0.5 + leanX, H * 0.96 + nodY);
      ctx.rotate(headTilt * 1.15);
      ctx.drawImage(actImg, -aW * 0.5, -aH, aW, aH);
      ctx.restore();

      const vig = ctx.createLinearGradient(0, H * 0.72, 0, H);
      vig.addColorStop(0, "rgba(10, 14, 20, 0)");
      vig.addColorStop(1, "rgba(10, 14, 20, 0.78)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, H * 0.72, W, H * 0.28);
      ctx.restore();
      return;
    }
  }

  // Fit close-up crop (head + upper chest!) cleanly into portrait window
  const srcH = img.height * spec.cropFrac;
  const scale = (H * 0.96) / srcH;
  const drawW = img.width * scale;
  const drawH = img.height * scale;

  const pivotLocalX = img.width * spec.pivotU * scale;
  const pivotLocalY = img.height * spec.pivotV * scale;
  const centerX = W * 0.5 + leanX;
  const pivotScreenY = H * 0.72 + spec.offsetY + nodY;

  ctx.save();
  ctx.translate(centerX, pivotScreenY);
  ctx.rotate(headTilt);

  // Draw zoomed-in 3D character render!
  ctx.drawImage(img, -pivotLocalX, -pivotLocalY, drawW, drawH);

  // 4. Draw smooth animated eyelids right over the character's eyes during blinks!
  if (blink > 0.05) {
    if (!painted) for (const eye of spec.eyes) {
      const ex = -pivotLocalX + img.width * eye.u * scale;
      const ey = -pivotLocalY + img.height * eye.v * scale;
      const rx = img.width * eye.rx * scale;
      const ry = img.height * eye.ry * scale;
      const lidH = ry * 2 * blink;

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx * 1.06, ry * 1.06, 0, 0, Math.PI * 2);
      ctx.clip();

      if (spec.isMechanical) {
        // Mechanical brass shutter closing from top & bottom like a camera aperture!
        ctx.fillStyle = spec.lidColor;
        ctx.fillRect(ex - rx * 1.2, ey - ry * 1.2, rx * 2.4, ry * 1.2 * blink);
        ctx.fillRect(ex - rx * 1.2, ey + ry * 1.2 - ry * 1.2 * blink, rx * 2.4, ry * 1.2 * blink);
        ctx.strokeStyle = spec.creaseColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ex - rx, ey - ry + ry * blink);
        ctx.lineTo(ex + rx, ey - ry + ry * blink);
        ctx.moveTo(ex - rx, ey + ry - ry * blink);
        ctx.lineTo(ex + rx, ey + ry - ry * blink);
        ctx.stroke();
      } else {
        // Soft shaded natural eyelid sweeping cleanly down over the eye!
        ctx.fillStyle = spec.lidColor;
        ctx.fillRect(ex - rx * 1.2, ey - ry * 1.15, rx * 2.4, lidH * 1.12);
        // Crisp dark lash-line curve along the bottom edge of the closing lid
        ctx.strokeStyle = spec.creaseColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        const lidBot = ey - ry + lidH;
        ctx.moveTo(ex - rx, lidBot - 1);
        ctx.quadraticCurveTo(ex, lidBot + 3 * blink, ex + rx, lidBot - 1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();

  // Subtle rim vignette & glowing accent frame inner sheen
  const vig = ctx.createLinearGradient(0, H * 0.72, 0, H);
  vig.addColorStop(0, "rgba(10, 14, 20, 0)");
  vig.addColorStop(1, "rgba(10, 14, 20, 0.78)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, H * 0.72, W, H * 0.28);

  ctx.restore();
}
