// Full-Screen 3/4 Perspective Explorable Building Interiors & Interactive NPC Dialogue
// Renders directly over the rich photographic Trader Outpost & Brick Hideout art with true perspective depth!
import { sound } from "./audio.js?v=96";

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
      minY: 522,
      maxY: 670,
      leftAtTop: 718,
      rightAtTop: 945,
      leftAtBottom: 565,
      rightAtBottom: 970,
      scaleAtTop: 0.90,
      scaleAtBottom: 1.44
    },
    obstacles: [
      { x1: 0, x2: 712, y1: 420, y2: 562 },
      { x1: 0, x2: 618, y1: 552, y2: 626 }
    ],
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
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Sergeant Socrates" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                heroId === "socrates"
                  ? "Well I'll be feathered... Sergeant Socrates! Pull up a stool at The Rusty Tap — still grumbling on that brass peg-leg, eh?"
                  : `Well I'll be feathered... ${heroName}! Welcome to The Rusty Tap.`,
                "Caliban dropped the big one on Sector 07 and turned downtown into rubble. Ratini's thugs, Caliban's Enforcers, and Clockwork Spiders own the streets now.",
                "Here — on the house from behind the bar. Drink this Rad-Tonic to restore full armor and activate an Energy Shield!"
              ],
              reward: { type: "heal_shield", label: "DRINK RAD-TONIC (FULL HP + SHIELD)" }
            };
          }
          return {
            lines: [
              `Stay sharp out there, ${heroName}. My stools and jukebox are always open if you need a breather.`,
              "Caliban's holed up in Crater Citadel at the end of the boulevard. Give him a knuckle sandwich for me!"
            ],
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
        x: 875,
        y: 530,
        scale: 0.88,
        interactRadius: 118,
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
        x: 755,
        y: 525,
        scale: 0.88,
        interactRadius: 115,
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
        x: 845,
        y: 602,
        scale: 0.94,
        interactRadius: 118,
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
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Socrates" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Welcome to Metro Supply & Trade, ${heroName}! You made it past the downtown gauntlet!`,
                "My terminal picked up heavy Caliban Enforcer patrols, Ratini bruisers, and Spider-Beetles all across the Fallout Overpass ahead.",
                "Here — fresh off the weapon rack. Take this Super Power Cell and an armor recharge on the house!"
              ],
              reward: { type: "mega", label: "CLAIM 2× SUPER POWER + SHIELD" }
            };
          }
          return {
            lines: [
              `Good luck crossing the Fallout Overpass, ${heroName}! Don't miss the Brick Safehouse in Subway Plaza if you need Doc Featherstone.`
            ],
            reward: null
          };
        }
      },
      {
        id: "bolt",
        sprite: "robot",
        facing: -1,
        name: "BOLT",
        role: "Clockwork Automaton Mechanic",
        x: 760,
        y: 556,
        scale: 0.94,
        patrolRangeX: 135,
        patrolRangeY: 36,
        interactRadius: 125,
        shirt: "#8f3b28",
        apron: "#363e47",
        head: "#a68b72",
        accent: "#ffae36",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          if (!giftGiven) {
            return {
              lines: [
                heroId === "socrates"
                  ? "BZZT-CLANK! Sergeant Socrates! Same Feather-Corps Mk-III olive plating and brass pistons as your bionic arm — we must've come off the same factory line!"
                  : "BZZT-WHIRR! Greetings, organic freedom fighter! I was just tuning this old soda dispenser with my brass wrench when an overdrive coil popped out!",
                "Take this Triple-Blaster Overdrive battery. Hold Space or Xbox RT and watch Caliban's crew scatter!"
              ],
              reward: { type: "rapid", label: "GRAB TRIPLE BLASTER BATTERY" }
            };
          }
          return {
            lines: [
              "Calibration tip: those steel ladders on the overpasses are bolted tight — push Up on any ladder to climb up and flank the baddies from above!"
            ],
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
      },
      {
        id: "barnaby",
        sprite: "badger",
        facing: 1,
        name: "BARNABY",
        role: "Scrap Hauler",
        x: 750,
        y: 595,
        scale: 0.92,
        interactRadius: 115,
        accent: "#ff6b57",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "socrates") {
            return {
              lines: [
                "Heh, Sergeant Socrates! Love the new Rocket Punch upgrade — I saw a busted drone's fender fly three blocks over my flatbed!",
                "Press Xbox X or J up close and let that bionic fist fly!"
              ],
              reward: null
            };
          }
          return {
            lines: [
              "Name's Barnaby! Me and Bolt have been hauling scrap metal off the overpass so folks can reach Metro Supply safely.",
              "Tip from a hauler: hold Left Trigger (or Alt) to plant your boots and aim straight up without sliding into danger!"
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
    spawn: { x: 970, y: 580 },
    exitZone: { x: 965, y: 558, w: 155, h: 52 },
    sunbeams: [],
    npcs: [
      {
        id: "sarge",
        sprite: "lion",
        facing: -1,
        name: "MAJOR MANE",
        role: "Outpost Commander",
        x: 745,
        y: 562,
        scale: 0.94,
        interactRadius: 120,
        shirt: "#3e5938",
        apron: "#263322",
        head: "#d6cab8",
        accent: "#ffae36",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Agent Petra" : heroId === "socrates" ? "Sergeant Socrates" : "Captain";
          if (!giftGiven) {
            return {
              lines: [
                `${heroName}, thank goodness you reached the Brick Safehouse! Ahead lie the Iron Railyard, the Reactor Core, and Crater Citadel.`,
                "Intel says Caliban rebuilt himself into MECHA-CALIBAN MK-IV — a giant robotic warlord with jet-thrusters, shoulder laser cannons, and plasma rockets!",
                "Take our last Super Power Core off the workbench — double firepower and speed boost!"
              ],
              reward: { type: "mega", label: "CLAIM 2× SUPER POWER CORE" }
            };
          }
          return {
            lines: [
              `Crater Plaza is right past the collapsed bridge, ${heroName}. Take down Caliban and free the city!`,
              "Doc Featherstone over by the fire barrel can patch you up whenever you need."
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
        role: "Field Medic",
        x: 525,
        y: 562,
        scale: 0.9,
        interactRadius: 115,
        shirt: "#e6edf5",
        apron: "#2ecc40",
        head: "#f2e5d5",
        accent: "#67e878",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          if (!giftGiven) {
            return {
              lines: [
                "Warm up by the fire barrel while I scan those feathers for fallout dust! A few scrapes — nothing I can't fix.",
                "Step right up for a full Armor Nano-Patch and fresh Shield charge before heading into Crater Plaza."
              ],
              reward: { type: "heal_shield", label: "RECEIVE FULL MED-PATCH (FULL HP + SHIELD)" }
            };
          }
          return {
            lines: [
              "Vitals are 100% green! Don't forget the Health Pack on the left ledge during the Boss fight if things get hairy."
            ],
            reward: null
          };
        }
      },
      {
        id: "echo",
        sprite: "hawk",
        facing: 1,
        name: "ACE",
        role: "Recon Air Scout",
        x: 245,
        y: 566,
        scale: 0.94,
        interactRadius: 115,
        shirt: "#56436e",
        apron: "#2a2038",
        head: "#c8b9a6",
        accent: "#f4a261",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "socrates") {
            return {
              lines: [
                "Sergeant Socrates! I just flew high recon over the Railyard — Ratini's got a double-sized Scrap-Mech tossing live TNT!",
                "Keep moving when those red blast rings flash on the asphalt, and blast him with everything you've got!"
              ],
              reward: null
            };
          }
          if (heroId === "petra") {
            return {
              lines: [
                "Petra! I intercepted Caliban's frequency from the rooftops — his Shadow Cats are terrified of your Phantom Blade Blitz!",
                "Stay mobile on those overpass slabs and he won't be able to lay a claw on you."
              ],
              reward: null
            };
          }
          return {
            lines: [
              "Captain Cockatoo! I've been scouting Crater Citadel from the clouds — Caliban thinks the blast wiped out all the Feathered Freedom Fighters.",
              "Wait till he sees you storm across his front door!"
            ],
            reward: null
          };
        }
      },
      {
        id: "squeaks",
        sprite: "mouse",
        walkSheetPrefix: "mouse",
        facing: 1,
        name: "SQUEAKS",
        role: "Tunnel Courier",
        x: 385,
        y: 586,
        scale: 0.86,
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
              "Hey! I'm Squeaks — fastest courier in the ruins! Everybody outdoors near the shops is rooting for the Feathered Freedom Fighters!",
              "Watch out in the Iron Railyard up ahead — Ratini's huge mech likes to chuck dynamite bundles!"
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
        id: "wrench",
        sprite: "bull",
        name: "BRUTUS",
        role: "Heavy Railyard Engineer",
        x: 662,
        y: 434,
        scale: 0.90,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactX: 662,
        interactY: 462,
        interactRadius: 175,
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Sergeant Socrates" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Hot diggity — ${heroName}! We heard Ratini's Armored Scrap-Mech blow sky-high from two blocks over!`,
                "That rat was guarding the rail switch into Sector 04's Reactor Core. With him scrapped, the road to Crater Citadel is wide open!",
                "Take a fresh Field Repair Kit & Energy Shield — you'll need full armor when Mecha-Caliban bursts out of the street!"
              ],
              reward: { type: "heal_shield", label: "FIELD REPAIR + SHIELD (FULL HP)" }
            };
          }
          return {
            lines: [
              `Save your SUPER MOVE (Xbox Y or Keyboard R) for Mecha-Caliban's second phase, ${heroName}!`
            ],
            reward: null
          };
        }
      },
      {
        id: "vex",
        sprite: "crow",
        facing: -1,
        name: "SCOUT KRAW",
        role: "Resistance Tactician",
        x: 842,
        y: 552,
        scale: 0.94,
        interactRadius: 115,
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          if (!giftGiven) {
            return {
              lines: [
                "CAW! Incredible work dismantling Ratini's Scrap-Mech! Look at these intercepted blueprints — Caliban wasn't working alone!",
                "Even after we topple Mecha-Caliban in Crater Citadel, signals show his Syndicate Sky-Fortress is orbiting above Sector 09!",
                "Here — slot this Triple-Blaster Overdrive cell into your weapon for the Reactor Core assault!"
              ],
              reward: { type: "rapid", label: "EQUIP TRIPLE BLASTER OVERDRIVE" }
            };
          }
          return {
            lines: [
              "Watch the skies over the Freight Line — heavy hovering Security Drones patrol the upper girders!"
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
        interactRadius: 115,
        accent: "#ff9f2e",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "socrates") {
            return {
              lines: [
                "Sergeant Socrates! Your Orbital Brass Mortar lit up the entire railyard like championship fireworks!",
                "Keep your head in the game and give Mecha-Caliban a salute he'll never forget!"
              ],
              reward: null
            };
          }
          return {
            lines: [
              "Alright, champs! Everyone in the underground shelters just heard the news — the Feathered Freedom Fighters broke Ratini's blockade!",
              "Push through the Reactor Core, tag-swap your squad with LB or Tab, and bring home the victory!"
            ],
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
    spawn: { x: 560, y: 638 },
    exitZone: { x: 465, y: 636, w: 190, h: 48 },
    fgOverlays: [
      { artKey: "fgClinicDesk", sortY: 470 }
    ],
    sunbeams: [{ x1: 520, x2: 760, yTop: 22, yBot: 635 }],
    npcs: [
      {
        id: "clinic_doc",
        sprite: "sheep",
        name: "DOC FEATHERSTONE",
        role: "Chief Field Medic",
        x: 618,
        y: 462,
        interactX: 618,
        interactY: 486,
        scale: 0.78,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactRadius: 140,
        accent: "#67e878",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Agent Petra" : heroId === "socrates" ? "Sergeant Socrates" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Welcome to Clinic & Chems, ${heroName}! We rigged these backup skylights to keep the trauma bay running after the blast.`,
                "Step right up to the counter — I've got a full Nano-Med Patch and fresh Energy Shield with your name on it!"
              ],
              reward: { type: "heal_shield", label: "CLAIM FULL MED-PATCH + SHIELD" }
            };
          }
          return {
            lines: [
              "Vitals are 100% green! Come back anytime if Ratini's TNT or Caliban's lasers singe your feathers."
            ],
            reward: null
          };
        }
      },
      {
        id: "clinic_mouse",
        sprite: "mouse",
        walkSheetPrefix: "mouse",
        facing: 1,
        name: "SQUEAKS",
        role: "Medical Courier",
        x: 415,
        y: 558,
        scale: 0.86,
        interactRadius: 115,
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          return {
            lines: [
              "Just dropped off a satchel of bandages for Doc! Everybody in the clinics is counting on the Feathered Freedom Fighters!",
              "Keep an eye out for the Scrap & Repair Garage past the Iron Railyard — Brutus is tuning up heavy gear!"
            ],
            reward: null
          };
        }
      },
      {
        id: "clinic_hawk",
        sprite: "hawk",
        facing: -1,
        name: "ACE",
        role: "Recon Air Scout",
        x: 785,
        y: 562,
        scale: 0.94,
        interactRadius: 118,
        accent: "#f4a261",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          return {
            lines: [
              "Doc just patched up my wing after a dogfight with Caliban's Security Drones over the overpass!",
              "Pro tip: hold Xbox LT (or Alt) to plant your feet and aim straight UP to blast drones out of the sky!"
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
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Sergeant Socrates" : "Captain Cockatoo";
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
        id: "repair_badger",
        sprite: "badger",
        facing: 1,
        name: "BARNABY",
        role: "Heavy Scrap Hauler",
        x: 340,
        y: 572,
        scale: 0.92,
        interactRadius: 115,
        accent: "#ff6b57",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          return {
            lines: [
              "Hauled three tons of busted Shadow-Cat armor into this bay since sunrise!",
              "Every time you smash a red TNT fuel barrel out there, it saves me an hour of welding. Keep blowing 'em sky-high!"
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
    spawn: { x: 640, y: 652 },
    exitZone: { x: 545, y: 640, w: 190, h: 46 },
    sunbeams: [],
    npcs: [
      {
        id: "armory_strider",
        sprite: "hawk",
        name: "SGT. TALON",
        role: "Armory Quartermaster",
        x: 640,
        y: 522,
        scale: 0.96,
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
                `SCREECH! Welcome to the Armory & Ammo Vault, ${heroName}! Every plasma cell, brass shell, and overdrive coil in the resistance is racked right here!`,
                "Load up this Triple-Blaster Overdrive rig — you're going to need serious firepower for the boss ahead!"
              ],
              reward: { type: "rapid", label: "LOAD TRIPLE BLASTER OVERDRIVE" }
            };
          }
          return {
            lines: [
              "Keep your sights high and your triggers warm! Tag-swap between Cockatoo, Petra, Socrates, and Betto anytime with LB or Tab!"
            ],
            reward: null
          };
        }
      },
      {
        id: "armory_tiger",
        sprite: "tiger",
        facing: -1,
        name: "COACH STRIPES",
        role: "Tactical Drill Sergeant",
        x: 992,
        y: 586,
        scale: 0.94,
        interactRadius: 118,
        accent: "#ff9f2e",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          if (!giftGiven) {
            return {
              lines: [
                "Alright, champion! Ready to turn this battle around? Grab this 2× Super Power pack right off the ammo crate!",
                "Double damage plus extra shield — now go show Caliban's Syndicate how the Feathered Freedom Fighters play!"
              ],
              reward: { type: "mega", label: "GRAB 2× SUPER POWER + SHIELD" }
            };
          }
          return {
            lines: [
              "Eyes on the prize! Collect all 5 Golden Freedom Badges on each level for a massive score bonus!"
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
        interactRadius: 118,
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          return {
            lines: [
              "We fortified this vault with steel grates and ammo crates so the Freedom Fighters always have a staging point.",
              "Finish the mission objective and knock Caliban's war machine out of commission!"
            ],
            reward: null
          };
        }
      }
    ]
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
        sprite: "lion",
        name: "MAJOR MANE",
        role: "Bazaar Market Warden",
        x: 640,
        y: 462,
        interactX: 640,
        interactY: 486,
        scale: 0.72,
        behindCounter: false,
        stationaryBehindCounter: true,
        interactRadius: 140,
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : heroId === "socrates" ? "Sergeant Socrates" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Welcome to the Grand Wasteland Bazaar, ${heroName}! Survivors from every ruined district trade rations, salvage, and intel under this skylight.`,
                "Take this full Field Ration & Shield Pack from the central Bazaar stall — we need you at 100% strength!"
              ],
              reward: { type: "heal_shield", label: "CLAIM BAZAAR RATIONS (FULL HP + SHIELD)" }
            };
          }
          return {
            lines: [
              `Every stall in the Bazaar is rooting for you, ${heroName}. Smash the Syndicate menace and keep the trade routes open!`
            ],
            reward: null
          };
        }
      },
      {
        id: "bazaar_mouse",
        sprite: "mouse",
        walkSheetPrefix: "mouse",
        facing: 1,
        name: "SQUEAKS",
        role: "Bazaar Runner",
        x: 525,
        y: 575,
        scale: 0.86,
        interactRadius: 115,
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          return {
            lines: [
              "Whoa — check out this place! Rations & Water on the left, General Trader & Salvage on the right!",
              "I just spotted a shortcut past the flooded tracks — keep climbing the upper girders to grab the Golden Freedom Badges!"
            ],
            reward: null
          };
        }
      },
      {
        id: "bazaar_cow",
        sprite: "cow",
        facing: 1,
        name: "BESSIE",
        role: "Market Stall Keeper",
        x: 410,
        y: 552,
        scale: 0.92,
        interactRadius: 115,
        accent: "#ffe066",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          return {
            lines: [
              "Fresh clean water and hot rations right here at the Market stall!",
              "Stop Ratini's Drill-Titan before those tunnel tremors collapse our market skylight, hero!"
            ],
            reward: null
          };
        }
      },
      {
        id: "bazaar_sparks",
        sprite: "raccoon",
        facing: -1,
        name: "SPARKS",
        role: "Salvage Weapons Dealer",
        x: 845,
        y: 558,
        scale: 0.90,
        interactRadius: 118,
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          if (!giftGiven) {
            return {
              lines: [
                "Hey hey! Welcome to the Salvage Stall! Just look at that pegboard — freshly tuned plasma barrels!",
                "Take this Triple-Blaster Overdrive cell on the house and light up those Syndicate tunnels!"
              ],
              reward: { type: "rapid", label: "GRAB SALVAGE OVERDRIVE CELL" }
            };
          }
          return {
            lines: [
              "Need more punch? Remember Socrates's Rocket Punch (Xbox X / J) blasts enemies clear across the walkway!"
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

  let vx = moveVec.x;
  let vy = moveVec.y;
  let usingClickTarget = false;

  if (vx !== 0 || vy !== 0) {
    session.targetX = null;
    session.targetY = null;
  } else if (session.targetX !== null && session.targetY !== null) {
    // Clamp click-walk destination strictly inside walkable bounds so counter clicks never walk-in-place forever!
    const clampedY = Math.max(wb.minY, Math.min(wb.maxY, session.targetY));
    const clampedLim = getPerspectiveLimits(wb, clampedY);
    const clampedX = Math.max(clampedLim.minX, Math.min(clampedLim.maxX, session.targetX));
    session.targetX = clampedX;
    session.targetY = clampedY;
    const dx = session.targetX - session.px;
    const dy = session.targetY - session.py;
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
  } else {
    session.moving = false;
  }

  // Nearest talkable NPC (respects custom barfront interactX/Y AND behind-the-desk requireBehindY!)
  let bestNpc = null;
  let bestDist = Infinity;
  for (const npc of session.npcs) {
    if (npc.requireBehindY !== undefined && session.py > npc.requireBehindY) continue;
    const ix = npc.interactX ?? npc.x;
    const iy = npc.interactY ?? npc.y;
    const d = Math.hypot(session.px - ix, session.py - iy);
    if (d <= npc.interactRadius && d < bestDist) {
      bestDist = d;
      bestNpc = npc;
    }
  }
  session.nearNpc = bestNpc;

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
      y: npc.y,
      draw: () => drawNPC(ctx, assets, npc, session.nearNpc === npc, session.activeNpc === npc, time, inputProfile)
    });
  }
  drawables.push({
    y: session.py,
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
    ctx.fillText("MOVE: L-Stick", W * 0.5 - 335, baseY);
    drawBtnGlyph(W * 0.5 - 210, baseY, "✕", "#3b82f6");
    ctx.fillStyle = "#e8f4ff"; ctx.fillText("Talk", W * 0.5 - 194, baseY);
    drawBtnGlyph(W * 0.5 - 130, baseY, "○", "#ef4444");
    ctx.fillStyle = "#ffd166"; ctx.fillText("OPEN TRADE (💧 Vials)", W * 0.5 - 114, baseY);
    ctx.fillStyle = "#d8e1ed"; ctx.fillText("•  Touchpad: Ellay Map  •  Walk Down to Exit", W * 0.5 + 48, baseY);
  } else if (inputProfile === "xbox") {
    const baseY = H - 23;
    ctx.textAlign = "left";
    ctx.fillStyle = "#d8e1ed";
    ctx.fillText("MOVE: L-Stick", W * 0.5 - 335, baseY);
    drawBtnGlyph(W * 0.5 - 210, baseY, "A", "#22c55e");
    ctx.fillStyle = "#e8f4ff"; ctx.fillText("Talk", W * 0.5 - 194, baseY);
    drawBtnGlyph(W * 0.5 - 130, baseY, "B", "#ef4444");
    ctx.fillStyle = "#ffd166"; ctx.fillText("OPEN TRADE (💧 Vials)", W * 0.5 - 114, baseY);
    ctx.fillStyle = "#d8e1ed"; ctx.fillText("•  View: Ellay Map  •  Walk Down to Exit", W * 0.5 + 48, baseY);
  } else {
    const baseY = H - 23;
    ctx.textAlign = "left";
    ctx.fillStyle = "#d8e1ed";
    ctx.fillText("MOVE: WASD/Click", W * 0.5 - 342, baseY);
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
  const img = assets.npcs && npc.sprite ? assets.npcs[npc.sprite] : null;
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
    if (isRobot) {
      // Crisp mechanical hydraulic stomp stride so Bolt unmistakably marches around the workshop!
      tilt = Math.sin(ph * 1.15) * 0.085;
      liftY = Math.abs(Math.sin(ph * 1.15)) * 9.5;
      shiftX = Math.cos(ph * 1.15) * 2.5;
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
  if (!npc.behindCounter) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, 32 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp static highlight ring when hero walks close (no distracting pulse!)
  if (isNear || isSpeaking) {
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

  if (walkSheet && isWalking && !npc.behindCounter) {
    // Unified 4x4 360° directional walking sprite sheet (Row 0: Front, Row 1: 3/4, Row 2: Side, Row 3: Back)!
    const dir = npc.dirMode || "side";
    const row = dir === "front" ? 0 : dir === "3q" ? 1 : dir === "back" ? 3 : 2;
    const col = Math.floor((npc.stepPhase || 0) * 1.15) % 4;
    const cellDraw = renderH * 1.15;
    const drawFacing = (dir === "back" || dir === "front") ? 1 : facing;
    ctx.save();
    if (drawFacing === -1) ctx.scale(-1, 1);
    ctx.drawImage(
      walkSheet,
      col * 256, row * 256, 256, 256,
      -cellDraw * 0.5, -cellDraw * (244 / 256) + 4, cellDraw, cellDraw
    );
    ctx.restore();
  } else if (actSheet && (!isWalking || npc.behindCounter)) {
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
    const cellDraw = renderH * 1.15;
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
      scale: 0.78 * s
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
      if (facing === -1) ctx.scale(-1, 1);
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
      for (const eye of spec.eyes || []) {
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
    "bartender", "scavenger", "roxie", "bolt", "sarge", "doc", "wrench", "vex",
    "clinic_doc", "repair_bull", "repair_bolt", "armory_strider", "armory_tiger", "bazaar_lion", "bazaar_sparks"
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

function drawInteriorHero(ctx, session, assets, player, time) {
  const lim = getPerspectiveLimits(session.def.walkBounds, session.py);
  const isPetra = player.characterId === "petra";
  const isSocrates = player.characterId === "socrates";
  const isBetto = player.characterId === "betto";

  // Perspective ground contact shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.beginPath();
  ctx.ellipse(session.px, session.py + 5, (isSocrates ? 42 : 36) * lim.scale, 11 * lim.scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Render the Hero's equipped 3D Painted Tactical Armor right inside every shop too!
  const drawShopArmor = () => {
    const arm = player && player.wornArmor;
    if (!arm || arm.durability <= 0 || session.dirMode === "back") return;
    const armImg = assets && assets.items && (assets.items[arm.art || "armor_vest"] || assets.items.armor_vest || assets.items.kevlar_plate);
    if (!armImg || !armImg.complete || armImg.naturalWidth <= 0) return;
    const aw = (isSocrates ? 78 : isBetto ? 66 : 70) * lim.scale;
    const ah = aw * (armImg.naturalHeight / armImg.naturalWidth);
    const ay = session.py - (isSocrates ? 118 : isBetto ? 124 : 120) * lim.scale;
    ctx.save();
    ctx.translate(session.px, ay);
    if (session.dirMode !== "front") ctx.scale(session.facing, 1);
    if (arm.id === "power" || arm.id === "titanium") {
      ctx.shadowColor = arm.trim || "#5ceeff";
      ctx.shadowBlur = 10;
    }
    ctx.drawImage(armImg, -aw * 0.5, -ah * 0.45, aw, ah);
    ctx.restore();
  };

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
      const drawH = 216 * lim.scale;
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
      const drawH = 198 * lim.scale;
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
  const sheetKey = `${prefix}${dirSuffix}`;

  const walkCycle = isSocrates ? ["f0", "f1", "f2", "f3", "f4"] : ["f0", "f1", "f2", "f3", "f4", "f5"];
  const frame = session.moving
    ? walkCycle[Math.floor(session.runAnimTime) % walkCycle.length]
    : "idle";
  // Front and Rear are symmetrical straight-on views (no flip); Side and 3/4 mirror cleanly left/right!
  const drawFacing =
    (session.dirMode === "back" || session.dirMode === "front") ? 1 :
    (isSocrates && session.dirMode === "3q") ? -session.facing :
    session.facing;
  const heroScale = isSocrates ? 0.58 : isPetra ? 0.6 : 0.58;

  const drawn = assets.drawSpriteFrame(ctx, sheetKey, frame, session.px, session.py + 6, {
    facing: drawFacing,
    scale: heroScale * lim.scale
  });
  if (!drawn) {
    // Graceful fallback if secondary 360° walk sheet is still streaming on mobile!
    const fallbackDrawn = assets.drawSpriteFrame(ctx, `${prefix}Back`, "idle", session.px, session.py + 6, {
      facing: 1,
      scale: heroScale * lim.scale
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
  dog: {
    cropFrac: 0.48, offsetY: 10, pivotU: 0.48, pivotV: 0.36,
    lidColor: "#c5874c", creaseColor: "#4a2a14",
    eyes: [
      { u: 0.435, v: 0.145, rx: 0.044, ry: 0.025 },
      { u: 0.528, v: 0.145, rx: 0.044, ry: 0.025 }
    ]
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
    cropFrac: 0.46, offsetY: 10, pivotU: 0.50, pivotV: 0.34,
    lidColor: "#f2e1d4", creaseColor: "#5e4138",
    eyes: [
      { u: 0.448, v: 0.180, rx: 0.052, ry: 0.024 },
      { u: 0.592, v: 0.178, rx: 0.052, ry: 0.024 }
    ]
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
  const img = assets.npcs && npc.sprite ? assets.npcs[npc.sprite] : null;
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
    for (const eye of spec.eyes) {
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
