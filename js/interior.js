// Full-Screen 3/4 Perspective Explorable Building Interiors & Interactive NPC Dialogue
// Renders directly over the rich photographic Trader Outpost & Brick Hideout art with true perspective depth!

export const INTERIORS = {
  tavern: {
    id: "tavern",
    artKey: "interiorTrader",
    name: "THE RUSTY BEAK — TRADER & BAR",
    subtitle: "SAFE ZONE // SECTOR 07 TRADING POST",
    streetX: 1120,
    accentColor: "#ff9f2e",
    // Perspective trapezoidal aisle matching the concrete floor between the real supply shelves!
    walkBounds: {
      minY: 458,
      maxY: 668,
      // Floor widens smoothly from the back counter (minY) toward the foreground entrance (maxY)
      leftAtTop: 380,
      rightAtTop: 895,
      leftAtBottom: 235,
      rightAtBottom: 1045,
      scaleAtTop: 0.64,
      scaleAtBottom: 1.12
    },
    spawn: { x: 640, y: 635 },
    exitZone: { x: 545, y: 636, w: 190, h: 48 },
    // Dust/sunbeam light shafts matching the broken skylights in the trader art
    sunbeams: [
      { x1: 350, x2: 520, yTop: 45, yBot: 640 },
      { x1: 720, x2: 920, yTop: 45, yBot: 640 }
    ],
    npcs: [
      {
        id: "bartender",
        name: "GRIZZLY",
        role: "Trader & Bartender",
        x: 640,
        y: 432,
        scale: 0.66,
        interactRadius: 118,
        shirt: "#7c3f2c",
        apron: "#dfd3c3",
        head: "#8c6d53",
        accent: "#ffb84d",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Well I'll be feathered... ${heroName}! Welcome to the Rusty Beak Trading Post.`,
                "Cat Commander dropped the big one on Sector 07 and turned downtown into rubble. His Rat thugs, Red-Coat Enforcers, and Clockwork Spiders own the streets now.",
                "Here — on the house from behind the counter. Drink this Rad-Tonic to restore full armor and activate an Energy Shield!"
              ],
              reward: { type: "heal_shield", label: "DRINK RAD-TONIC (FULL HP + SHIELD)" }
            };
          }
          return {
            lines: [
              `Stay sharp out there, ${heroName}. My shelves are always open if you need a breather.`,
              "Cat Commander's holed up in Crater Plaza past the Fallout Overpass. Give him a knuckle sandwich for me!"
            ],
            reward: null
          };
        }
      },
      {
        id: "scavenger",
        name: "SPARKS",
        role: "Weapons Tinker",
        x: 865,
        y: 502,
        scale: 0.82,
        interactRadius: 115,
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
                "Psst! Check out what I mounted on that right pegboard — an Overdrive Plasma Coil salvaged from a busted drone!",
                "Double-click your middle mouse button to double-jump right over those Shadow Cat Assassins, then rain fire from above.",
                "Take this Triple-Blaster charge — it'll shred those Clockwork Insects before they even lock on!"
              ],
              reward: { type: "rapid", label: "EQUIP OVERDRIVE COIL (TRIPLE BLASTER)" }
            };
          }
          return {
            lines: [
              "Gearhead tip: if a Clockwork Spider fires a red bolt at you, punch it right back with J to deflect it!",
              "Keep an eye out for the Brick Hideout & Bunker further down the street too."
            ],
            reward: null
          };
        }
      },
      {
        id: "pip",
        name: "OLD MAN PIP",
        role: "Wasteland Scavenger",
        x: 412,
        y: 500,
        scale: 0.82,
        interactRadius: 115,
        shirt: "#4f5940",
        apron: "#2b2f28",
        head: "#d9ccb8",
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "petra") {
            return {
              lines: [
                "Petra! Still rocking that golden hairdo even after a nuclear winter — respect!",
                "Word around the Trader sign is you're faster than a laser bolt. Show those cats how it's done!"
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
      minY: 486,
      maxY: 670,
      leftAtTop: 395,
      rightAtTop: 865,
      leftAtBottom: 210,
      rightAtBottom: 1055,
      scaleAtTop: 0.68,
      scaleAtBottom: 1.14
    },
    spawn: { x: 640, y: 638 },
    exitZone: { x: 545, y: 636, w: 190, h: 48 },
    sunbeams: [
      { x1: 560, x2: 720, yTop: 25, yBot: 630 }
    ],
    npcs: [
      {
        id: "roxie",
        name: "ROXIE",
        role: "Vault Quartermaster",
        x: 618,
        y: 462,
        scale: 0.68,
        interactRadius: 120,
        shirt: "#2d5e6e",
        apron: "#d8c9b0",
        head: "#d9b99b",
        accent: "#5ceeff",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Petra" : "Captain Cockatoo";
          if (!giftGiven) {
            return {
              lines: [
                `Welcome to Metro Supply & Trade, ${heroName}! You made it past the downtown gauntlet!`,
                "My terminal picked up heavy Red-Coat Cat patrols and Spider-Beetles all across the Fallout Overpass ahead.",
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
        name: "BOLT",
        role: "Scrap Mechanic",
        x: 842,
        y: 536,
        scale: 0.84,
        interactRadius: 115,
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
                "Heya! I was just fixing this old soda machine when you walked in — look what popped out behind the gears!",
                "Take this Triple-Blaster Overdrive battery. Hold Space and watch those Cat Enforcers scatter!"
              ],
              reward: { type: "rapid", label: "GRAB TRIPLE BLASTER BATTERY" }
            };
          }
          return {
            lines: [
              "Those steel ladders on the overpasses are bolted tight — press W on any ladder to climb up and flank the baddies from above!"
            ],
            reward: null
          };
        }
      },
      {
        id: "chip",
        name: "CHIP",
        role: "Supply Runner",
        x: 432,
        y: 538,
        scale: 0.84,
        interactRadius: 115,
        shirt: "#594c38",
        apron: "#282b30",
        head: "#c8b8a4",
        accent: "#ffd166",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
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
              "Captain Cockatoo! I saw you smash a Rat Henchman clear across Ground Zero Boulevard earlier!",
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
      scaleAtTop: 0.84,
      scaleAtBottom: 0.98
    },
    spawn: { x: 970, y: 580 },
    exitZone: { x: 965, y: 558, w: 155, h: 52 },
    sunbeams: [],
    npcs: [
      {
        id: "sarge",
        name: "SARGE TALON",
        role: "Outpost Commander",
        x: 720,
        y: 552,
        scale: 0.88,
        interactRadius: 120,
        shirt: "#3e5938",
        apron: "#263322",
        head: "#d6cab8",
        accent: "#ffae36",
        talked: false,
        giftGiven: false,
        getDialogue(heroId, giftGiven) {
          const heroName = heroId === "petra" ? "Agent Petra" : "Captain";
          if (!giftGiven) {
            return {
              lines: [
                `${heroName}, thank goodness you reached the Brick Safehouse! The Fallout Overpass ahead leads straight into Crater Plaza.`,
                "Cat Commander is waiting there in full battle fury. Climb the steel ladders or double-jump onto the raised side slabs when he slams the ground!",
                "Take our last Super Power Core off the workbench — double firepower and speed boost!"
              ],
              reward: { type: "mega", label: "CLAIM 2× SUPER POWER CORE" }
            };
          }
          return {
            lines: [
              `Crater Plaza is right past the collapsed bridge, ${heroName}. Take down Cat Commander and free the city!`,
              "Doc Featherstone over by the fire barrel can patch you up whenever you need."
            ],
            reward: null
          };
        }
      },
      {
        id: "doc",
        name: "DOC FEATHERSTONE",
        role: "Field Medic",
        x: 455,
        y: 555,
        scale: 0.88,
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
        name: "ECHO",
        role: "Radio Scout",
        x: 255,
        y: 562,
        scale: 0.9,
        interactRadius: 115,
        shirt: "#56436e",
        apron: "#2a2038",
        head: "#c8b9a6",
        accent: "#ff6ec7",
        talked: false,
        giftGiven: false,
        getDialogue(heroId) {
          if (heroId === "petra") {
            return {
              lines: [
                "Petra! I intercepted Cat Commander's radio — he's terrified of your rapid blaster!",
                "Stay mobile on those overpass slabs and he won't be able to lay a paw on you."
              ],
              reward: null
            };
          }
          return {
            lines: [
              "I've been monitoring Cat Commander's comms from this safehouse — he thinks the blast wiped out all the Feathered Freedom Fighters.",
              "Wait till he sees Captain Cockatoo storm into Crater Plaza!"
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

export function createInteriorSession(interiorId) {
  const tpl = INTERIORS[interiorId];
  if (!tpl) return null;
  return {
    def: tpl,
    px: tpl.spawn.x,
    py: tpl.spawn.y,
    facing: 1,
    facingBack: tpl.id !== "bunker", // Start facing INTO the room (back view!) in Trader & Supply shops!
    moving: false,
    runAnimTime: 0,
    targetX: null,
    targetY: null,
    nearNpc: null,
    nearExit: false,
    activeNpc: null,
    dialogueIndex: 0,
    dialogueData: null,
    npcs: tpl.npcs
  };
}

export function updateInterior(dt, session, moveVec, player) {
  const wb = session.def.walkBounds;
  const speed = player.characterId === "petra" ? 295 : 265;

  if (session.activeNpc) {
    session.moving = false;
    return;
  }

  let vx = moveVec.x;
  let vy = moveVec.y;

  if (vx !== 0 || vy !== 0) {
    session.targetX = null;
    session.targetY = null;
  } else if (session.targetX !== null && session.targetY !== null) {
    const dx = session.targetX - session.px;
    const dy = session.targetY - session.py;
    const d = Math.hypot(dx, dy);
    if (d > 10) {
      vx = dx / d;
      vy = dy / d;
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
    // Use back-view walk cycle when walking deeper into the room (upward), or switch to side view when walking horizontally/down!
    if (vy < -0.18) {
      session.facingBack = true;
    } else if (vy > 0.25 || Math.abs(vx) > Math.abs(vy) * 1.45) {
      session.facingBack = false;
    }
    session.runAnimTime += dt * 8.5;

    // Perspective vertical travel feels slightly slower deeper into the room
    const depth = getPerspectiveLimits(wb, session.py);
    const ny = Math.max(wb.minY, Math.min(wb.maxY, session.py + vy * speed * 0.65 * dt));
    const lim = getPerspectiveLimits(wb, ny);
    const nx = Math.max(lim.minX, Math.min(lim.maxX, session.px + vx * speed * depth.scale * dt));
    session.px = nx;
    session.py = ny;
  } else {
    session.moving = false;
  }

  // Nearest talkable NPC
  let bestNpc = null;
  let bestDist = Infinity;
  for (const npc of session.npcs) {
    const d = Math.hypot(session.px - npc.x, session.py - npc.y);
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

export function renderInterior(ctx, session, assets, player, time) {
  const W = 1280;
  const H = 720;
  const def = session.def;
  const bgImg = assets[def.artKey] || assets.interiorTrader || assets.interiorHideout;

  ctx.save();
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

  // 4. Depth Y-sorted NPCs + Hero scaled naturally by perspective floor depth!
  const drawables = [];
  for (const npc of session.npcs) {
    drawables.push({
      y: npc.y,
      draw: () => drawNPC(ctx, npc, session.nearNpc === npc, time)
    });
  }
  drawables.push({
    y: session.py,
    draw: () => drawInteriorHero(ctx, session, assets, player, time)
  });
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

  // 6. Clean Location Title Pill & Bottom Exploration Controls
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

  ctx.fillStyle = "rgba(10, 14, 20, 0.8)";
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 330, H - 36, 660, 28, 99);
  ctx.fill();
  ctx.fillStyle = "#d8e1ed";
  ctx.font = "700 11.5px Inter, system-ui, sans-serif";
  ctx.fillText(
    "EXPLORE INSIDE: WASD / Arrows / Click Floor to Walk  •  E / Space / Click Character to Talk  •  Click EXIT to return to street",
    W * 0.5,
    H - 18
  );

  ctx.restore();
}

function drawNPC(ctx, npc, isNear, time) {
  const s = npc.scale || 0.85;
  const bob = Math.sin(time * 3.5 + npc.x * 0.05) * 2.5 * s;
  ctx.save();
  ctx.translate(npc.x, npc.y);

  // Perspective floor shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.beginPath();
  ctx.ellipse(0, 6 * s, 26 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Interactive highlight ring when close
  if (isNear) {
    ctx.strokeStyle = npc.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, (34 + Math.sin(time * 7) * 3) * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.scale(s, s);

  // Legs/boots
  ctx.fillStyle = "#22262e";
  ctx.fillRect(-13, -18, 10, 22);
  ctx.fillRect(3, -18, 10, 22);

  // Stylized feathered survivor torso & apron
  ctx.fillStyle = npc.shirt;
  ctx.strokeStyle = "#14171d";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-21, -56 + bob, 42, 42, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = npc.apron;
  ctx.fillRect(-12, -44 + bob, 24, 28);

  // Head + expressive eyes + beak
  ctx.fillStyle = npc.head;
  ctx.beginPath();
  ctx.arc(0, -70 + bob, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-6, -73 + bob, 4.5, 0, Math.PI * 2);
  ctx.arc(6, -73 + bob, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141820";
  ctx.beginPath();
  ctx.arc(-5, -73 + bob, 2.2, 0, Math.PI * 2);
  ctx.arc(7, -73 + bob, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e8a02e";
  ctx.beginPath();
  ctx.moveTo(-5, -65 + bob);
  ctx.lineTo(5, -65 + bob);
  ctx.lineTo(0, -58 + bob);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Crisp unscaled floating Name Tag & Talk Prompt!
  ctx.save();
  const hasReward = !npc.giftGiven && npc.id !== "pip" && npc.id !== "echo";
  const tagY = npc.y - 102 * s + bob;
  ctx.font = "900 11px monospace";
  ctx.textAlign = "center";
  const label = isNear ? `[E / SPACE / CLICK] TALK TO ${npc.name}` : npc.name;
  const tw = ctx.measureText(label).width + 18;

  ctx.fillStyle = isNear ? "rgba(10, 15, 22, 0.95)" : "rgba(10, 14, 20, 0.78)";
  ctx.strokeStyle = isNear ? npc.accent : "rgba(255,255,255,0.22)";
  ctx.lineWidth = isNear ? 2 : 1;
  ctx.beginPath();
  ctx.roundRect(npc.x - tw * 0.5, tagY - 14, tw, 22, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isNear ? "#ffffff" : npc.accent;
  ctx.fillText(label, npc.x, tagY + 1);

  if (hasReward && !isNear) {
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 17px Inter, sans-serif";
    ctx.fillText("★", npc.x, tagY - 18 + Math.sin(time * 6) * 3);
  }
  ctx.restore();
}

function drawInteriorHero(ctx, session, assets, player, time) {
  const prof = player.profile;
  const lim = getPerspectiveLimits(session.def.walkBounds, session.py);
  const useBackView =
    player.characterId === "cockatoo" &&
    session.facingBack &&
    assets.sheets &&
    assets.sheets.heroBack;

  const breathY = !session.moving ? 1 + Math.sin(time * 4.2) * 0.018 : 1;

  // Perspective ground contact shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.beginPath();
  ctx.ellipse(session.px, session.py + 5, 34 * lim.scale, 11 * lim.scale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (useBackView) {
    const backCycle = ["back0", "back1", "back2", "back3"];
    const frame = session.moving
      ? backCycle[Math.floor(session.runAnimTime) % backCycle.length]
      : "idle";
    assets.drawSpriteFrame(ctx, "heroBack", frame, session.px, session.py + 6, {
      facing: session.facing,
      scale: 0.44 * lim.scale,
      scaleY: breathY
    });
    return;
  }

  const runCycle = ["run0", "run1", "run2", "run3"];
  const frame = session.moving
    ? runCycle[Math.floor(session.runAnimTime) % runCycle.length]
    : "idle";

  assets.drawSpriteFrame(ctx, prof.sheet, frame, session.px, session.py + 6, {
    facing: session.facing,
    scale: prof.spriteScale * lim.scale * 1.05,
    scaleY: breathY
  });
}
