// 3/4 Top-Down Explorable Building Interiors & Interactive NPC Dialogue System

export const INTERIORS = {
  tavern: {
    id: "tavern",
    name: "THE RUSTY BEAK TAVERN",
    subtitle: "SAFE ZONE // UNDERGROUND BAR",
    streetX: 1120,
    floorColor1: "#3a281e",
    floorColor2: "#2e1f17",
    wallColor: "#241b19",
    accentColor: "#ff9f2e",
    room: { x: 210, y: 120, w: 860, h: 490 },
    spawn: { x: 640, y: 555 },
    exitZone: { x: 585, y: 565, w: 110, h: 45 },
    // Solid furniture obstacles in 3/4 space
    furniture: [
      { kind: "bar", x: 300, y: 195, w: 460, h: 68, label: "BAR COUNTER" },
      { kind: "booth", x: 255, y: 375, w: 135, h: 86 },
      { kind: "booth", x: 890, y: 365, w: 135, h: 86 },
      { kind: "table", x: 560, y: 365, w: 110, h: 72 },
      { kind: "jukebox", x: 965, y: 155, w: 64, h: 72 }
    ],
    npcs: [
      {
        id: "bartender",
        name: "GRIZZLY",
        role: "Tavern Bartender",
        x: 525,
        y: 178,
        interactRadius: 115,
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
                `Well I'll be feathered... ${heroName}! Didn't think anyone walked out of Ground Zero alive.`,
                "Cat Commander dropped the big one on Sector 07 and turned the whole downtown into ash. His Rat thugs and Clockwork Spiders own the streets now.",
                "Here — on the house. Drink this Rad-Tonic. It'll patch your armor to full and give you an Energy Shield!"
              ],
              reward: { type: "heal_shield", label: "DRINK RAD-TONIC (FULL HP + SHIELD)" }
            };
          }
          return {
            lines: [
              `Stay sharp out there, ${heroName}. Keep the bar's door in mind if you need a breather.`,
              "Word is the Cat Commander's holed up in Crater Plaza past the Fallout Overpass. Give him a knuckle sandwich for me."
            ],
            reward: null
          };
        }
      },
      {
        id: "scavenger",
        name: "SPARKS",
        role: "Wasteland Tinker",
        x: 925,
        y: 335,
        interactRadius: 105,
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
                "Psst! Hey! Check out what I salvaged from a busted Sentinel Drone — an Overdrive Plasma Coil!",
                "Middle-click twice to double-jump right over those Shadow Cat Assassins, then rain fire from above.",
                "Take this Triple-Blaster charge. It'll shred the Spider-Beetles before they even lock on!"
              ],
              reward: { type: "rapid", label: "EQUIP OVERDRIVE COIL (TRIPLE BLASTER)" }
            };
          }
          return {
            lines: [
              "Pro tip from a gearhead: if a Clockwork Spider shoots a crimson bolt at you, punch it right back with J to deflect it!",
              "Also keep an eye out for Bunker 07 further down the ruined highway."
            ],
            reward: null
          };
        }
      },
      {
        id: "pip",
        name: "OLD MAN PIP",
        role: "Tavern Regular",
        x: 325,
        y: 342,
        interactRadius: 105,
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
                "Everyone in the ruins says you're faster than a laser bolt. Show those rats how it's done!"
              ],
              reward: null
            };
          }
          return {
            lines: [
              "Captain Cockatoo! The legends are true — the green armor didn't even get a scratch in the blast!",
              "Between you and me, Grizzly's Rad-Tonic tastes like battery acid, but it'll keep you standing."
            ],
            reward: null
          };
        }
      }
    ]
  },

  bunker: {
    id: "bunker",
    name: "BUNKER 07 // SURVIVOR ARMORY",
    subtitle: "SAFE ZONE // FORWARD OUTPOST",
    streetX: 3860,
    floorColor1: "#2d353e",
    floorColor2: "#242b33",
    wallColor: "#1b2129",
    accentColor: "#5ce06b",
    room: { x: 210, y: 120, w: 860, h: 490 },
    spawn: { x: 640, y: 555 },
    exitZone: { x: 585, y: 565, w: 110, h: 45 },
    furniture: [
      { kind: "warmap", x: 520, y: 240, w: 240, h: 115, label: "SECTOR 07 MAP" },
      { kind: "medbay", x: 255, y: 185, w: 140, h: 85, label: "MED STATION" },
      { kind: "rack", x: 895, y: 185, w: 135, h: 75, label: "ARMORY" },
      { kind: "table", x: 880, y: 390, w: 120, h: 70 }
    ],
    npcs: [
      {
        id: "sarge",
        name: "SARGE TALON",
        role: "Outpost Commander",
        x: 640,
        y: 205,
        interactRadius: 115,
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
                `${heroName}, thank goodness you reached Bunker 07! The Fallout Overpass ahead leads straight into Crater Plaza.`,
                "Cat Commander is waiting there in full battle fury. When he leaps for a ground-slam, double-jump onto the raised side slabs!",
                "Take our last Super Power Core — it'll double your firepower and boost your speed!"
              ],
              reward: { type: "mega", label: "CLAIM 2× SUPER POWER CORE" }
            };
          }
          return {
            lines: [
              `Crater Plaza is right past the collapsed bridge, ${heroName}. Take down Cat Commander and free the city!`,
              "Doc Featherstone over by the Med Station can patch you up whenever you need."
            ],
            reward: null
          };
        }
      },
      {
        id: "doc",
        name: "DOC FEATHERSTONE",
        role: "Field Medic",
        x: 325,
        y: 300,
        interactRadius: 105,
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
                "Hold still — let me scan those feathers for fallout dust! Hmm... a few scrapes, nothing I can't fix.",
                "Step right up for a full Armor Nano-Patch and fresh Shield charge before you head into Crater Plaza."
              ],
              reward: { type: "heal_shield", label: "RECEIVE FULL MED-PATCH (FULL HP + SHIELD)" }
            };
          }
          return {
            lines: [
              "Vitals are 100% green! Don't forget to grab the Health Pack on the left ledge during the Boss fight if things get hairy."
            ],
            reward: null
          };
        }
      },
      {
        id: "echo",
        name: "ECHO",
        role: "Radio Scout",
        x: 940,
        y: 345,
        interactRadius: 105,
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
                "Petra! I picked up Cat Commander's comms — he's terrified of your rapid blaster!",
                "Stay mobile on those overpass slabs and he won't be able to lay a paw on you."
              ],
              reward: null
            };
          }
          return {
            lines: [
              "I've been intercepting Cat Commander's radio chatter — he thinks the blast wiped out all the heroes.",
              "Wait till he sees Captain Cockatoo storm into Crater Plaza!"
            ],
            reward: null
          };
        }
      }
    ]
  }
};

export function createInteriorSession(interiorId) {
  const tpl = INTERIORS[interiorId];
  if (!tpl) return null;
  return {
    def: tpl,
    px: tpl.spawn.x,
    py: tpl.spawn.y,
    facing: 1,
    moving: false,
    runAnimTime: 0,
    targetX: null,
    targetY: null,
    nearNpc: null,
    nearExit: false,
    activeNpc: null,
    dialogueIndex: 0,
    dialogueData: null,
    // Keep persistent gift tracking on template NPCs so you can revisit cleanly
    npcs: tpl.npcs
  };
}

function rectHit(x, y, r, box) {
  return x + r > box.x && x - r < box.x + box.w && y + r > box.y && y - r < box.y + box.h;
}

export function updateInterior(dt, session, moveVec, player) {
  const room = session.def.room;
  const speed = player.characterId === "petra" ? 285 : 255;

  // Pause movement while talking in dialogue
  if (session.activeNpc) {
    session.moving = false;
    return;
  }

  let vx = moveVec.x;
  let vy = moveVec.y;

  // Click-to-walk target support for mouse play inside buildings!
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
    if (Math.abs(vx) > 0.1) session.facing = vx >= 0 ? 1 : -1;
    session.runAnimTime += dt * 9.5;

    const r = 20;
    const nx = Math.max(room.x + 28, Math.min(room.x + room.w - 28, session.px + vx * speed * dt));
    const ny = Math.max(room.y + 42, Math.min(room.y + room.h - 14, session.py + vy * speed * dt));

    let hitX = false;
    let hitY = false;
    for (const f of session.def.furniture) {
      if (rectHit(nx, session.py, r, f)) hitX = true;
      if (rectHit(session.px, ny, r, f)) hitY = true;
    }
    if (!hitX) session.px = nx;
    if (!hitY) session.py = ny;
  } else {
    session.moving = false;
  }

  // Detect nearest NPC within talk range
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

  // Detect exit door mat
  const ex = session.def.exitZone;
  session.nearExit =
    session.px >= ex.x - 20 &&
    session.px <= ex.x + ex.w + 20 &&
    session.py >= ex.y - 26;
}

export function renderInterior(ctx, session, assets, player, time) {
  const W = 1280;
  const H = 720;
  const def = session.def;
  const rm = def.room;

  ctx.save();
  // Dark outside surround with subtle warm/rad vignette
  ctx.fillStyle = "#0b0e14";
  ctx.fillRect(0, 0, W, H);

  // Outer building roof/wall frame (3/4 top-down architectural cutaway!)
  if (assets.interiorHideout) {
    // Rich brick hideout & boarded-window art framing the interior!
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.drawImage(assets.interiorHideout, 0, 0, W, H);
    ctx.restore();
  }

  ctx.fillStyle = "#161a22";
  ctx.strokeStyle = def.accentColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(rm.x - 18, rm.y - 54, rm.w + 36, rm.h + 74, 14);
  ctx.fill();
  ctx.stroke();

  // Back wall (3/4 perspective depth using rich brick & boarded-window hideout art!)
  if (assets.interiorHideout) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(rm.x, rm.y - 48, rm.w, 128);
    ctx.clip();
    ctx.drawImage(assets.interiorHideout, rm.x - 30, rm.y - 115, rm.w + 60, 390);
    // Warm darken gradient toward floor edge for crisp 3/4 depth
    const wg = ctx.createLinearGradient(0, rm.y - 48, 0, rm.y + 80);
    wg.addColorStop(0, "rgba(12, 10, 10, 0.15)");
    wg.addColorStop(1, "rgba(18, 12, 10, 0.58)");
    ctx.fillStyle = wg;
    ctx.fillRect(rm.x, rm.y - 48, rm.w, 128);
    ctx.restore();
  } else {
    const wallGrad = ctx.createLinearGradient(0, rm.y - 44, 0, rm.y + 28);
    wallGrad.addColorStop(0, "#1d181a");
    wallGrad.addColorStop(1, def.wallColor);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(rm.x, rm.y - 42, rm.w, 68);
  }

  // Floor (3/4 wooden planks for Tavern, tactical concrete tiles for Bunker!)
  ctx.fillStyle = def.floorColor1;
  ctx.fillRect(rm.x, rm.y + 78, rm.w, rm.h - 78);
  if (def.id === "tavern") {
    ctx.fillStyle = def.floorColor2;
    for (let fy = rm.y + 78; fy < rm.y + rm.h; fy += 24) {
      ctx.fillRect(rm.x, fy, rm.w, 2);
      for (let fx = rm.x + ((fy * 3) % 80); fx < rm.x + rm.w; fx += 96) {
        ctx.fillRect(fx, fy, 2, 24);
      }
    }
  } else {
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1.5;
    for (let fy = rm.y + 78; fy < rm.y + rm.h; fy += 48) {
      ctx.beginPath();
      ctx.moveTo(rm.x, fy);
      ctx.lineTo(rm.x + rm.w, fy);
      ctx.stroke();
    }
    for (let fx = rm.x; fx < rm.x + rm.w; fx += 48) {
      ctx.beginPath();
      ctx.moveTo(fx, rm.y + 78);
      ctx.lineTo(fx, rm.y + rm.h);
      ctx.stroke();
    }
  }

  // Exit doormat glowing at bottom center
  const ex = def.exitZone;
  const exPulse = 0.65 + Math.sin(time * 5) * 0.25;
  ctx.fillStyle = session.nearExit ? "rgba(102, 240, 138, 0.35)" : "rgba(255, 179, 71, 0.22)";
  ctx.strokeStyle = session.nearExit ? "#67e878" : "#ff9f2e";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(ex.x, ex.y, ex.w, ex.h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.font = "900 11px monospace";
  ctx.textAlign = "center";
  ctx.globalAlpha = exPulse;
  ctx.fillText("▼ EXIT TO STREET", ex.x + ex.w * 0.5, ex.y + 27);
  ctx.globalAlpha = 1;

  // Click-to-walk subtle ring marker
  if (session.targetX !== null && session.targetY !== null) {
    ctx.strokeStyle = "rgba(92, 238, 255, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(session.targetX, session.targetY, 16, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Y-sort drawables (furniture, NPCs, Player!) for genuine 3/4 depth!
  const drawables = [];
  for (const f of def.furniture) {
    drawables.push({ y: f.y + f.h, draw: () => drawFurniture(ctx, f, time) });
  }
  for (const npc of session.npcs) {
    drawables.push({
      y: npc.y + 18,
      draw: () => drawNPC(ctx, npc, session.nearNpc === npc, time)
    });
  }
  drawables.push({
    y: session.py + 12,
    draw: () => drawInteriorHero(ctx, session, assets, player, time)
  });

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  // Warm overhead lantern / tactical lamp pools
  const lampPts = [
    { x: rm.x + 220, y: rm.y + 160 },
    { x: rm.x + 640, y: rm.y + 210 },
    { x: rm.x + 440, y: rm.y + 390 }
  ];
  for (const lp of lampPts) {
    const g = ctx.createRadialGradient(lp.x, lp.y, 10, lp.x, lp.y, 210);
    g.addColorStop(0, def.id === "tavern" ? "rgba(255, 178, 72, 0.14)" : "rgba(102, 238, 170, 0.1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lp.x, lp.y, 210, 0, Math.PI * 2);
    ctx.fill();
  }

  // Room title header
  ctx.fillStyle = "rgba(12, 16, 22, 0.85)";
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 230, 22, 460, 56, 10);
  ctx.fill();
  ctx.strokeStyle = def.accentColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = def.accentColor;
  ctx.font = "800 10px monospace";
  ctx.textAlign = "center";
  ctx.fillText(def.subtitle, W * 0.5, 41);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 20px Inter, system-ui, sans-serif";
  ctx.fillText(def.name, W * 0.5, 65);

  // Subtle top-down hint bar
  ctx.fillStyle = "rgba(12, 16, 22, 0.78)";
  ctx.beginPath();
  ctx.roundRect(W * 0.5 - 320, H - 46, 640, 32, 99);
  ctx.fill();
  ctx.fillStyle = "#d8e1ed";
  ctx.font = "700 12px Inter, system-ui, sans-serif";
  ctx.fillText(
    "3/4 EXPLORE: WASD / Arrows / Click Floor to Walk  •  E / Space / Click Character to Talk  •  Walk to EXIT to leave",
    W * 0.5,
    H - 25
  );

  ctx.restore();
}

function drawFurniture(ctx, f, time) {
  ctx.save();
  // Cast floor shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
  ctx.beginPath();
  ctx.roundRect(f.x + 6, f.y + 10, f.w, f.h, 8);
  ctx.fill();

  if (f.kind === "bar") {
    // Classic 3/4 wood tavern bar counter with front paneling, brass footrail & bottles!
    ctx.fillStyle = "#4a2c1c";
    ctx.fillRect(f.x, f.y + 22, f.w, f.h - 22);
    ctx.fillStyle = "#7a492b";
    ctx.strokeStyle = "#2b170d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(f.x - 4, f.y, f.w + 8, 28, 6);
    ctx.fill();
    ctx.stroke();

    // Brass rail & barstools along the front
    ctx.fillStyle = "#d9a441";
    ctx.fillRect(f.x + 12, f.y + f.h - 4, f.w - 24, 3);
    for (let sx = f.x + 48; sx < f.x + f.w - 30; sx += 84) {
      ctx.fillStyle = "#2b1c15";
      ctx.beginPath();
      ctx.arc(sx, f.y + f.h + 10, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9e3a2b";
      ctx.beginPath();
      ctx.arc(sx, f.y + f.h + 8, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing Rad-Tonic bottles & mugs on counter
    const colors = ["#5ce06b", "#ffb84d", "#5ceeff", "#ff6b6b"];
    for (let i = 0; i < 6; i++) {
      const bx = f.x + 36 + i * 74;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(bx, f.y + 4, 8, 14);
      ctx.fillStyle = "#fff";
      ctx.fillRect(bx + 2, f.y + 1, 4, 4);
    }
  } else if (f.kind === "booth" || f.kind === "table") {
    ctx.fillStyle = "#5c3924";
    ctx.strokeStyle = "#26150b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(f.x, f.y, f.w, f.h - 14, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#3b2315";
    ctx.fillRect(f.x + 6, f.y + f.h - 14, f.w - 12, 14);

    // Lantern candle on table
    const flk = 0.8 + Math.sin(time * 12 + f.x) * 0.2;
    ctx.fillStyle = `rgba(255, 198, 86, ${0.45 * flk})`;
    ctx.beginPath();
    ctx.arc(f.x + f.w * 0.5, f.y + 22, 22 * flk, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe596";
    ctx.beginPath();
    ctx.arc(f.x + f.w * 0.5, f.y + 22, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.kind === "jukebox") {
    ctx.fillStyle = "#5e2420";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(f.x, f.y, f.w, f.h, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = Math.sin(time * 5) > 0 ? "#5ceeff" : "#ff6ec7";
    ctx.fillRect(f.x + 12, f.y + 14, f.w - 24, 24);
  } else if (f.kind === "warmap") {
    ctx.fillStyle = "#22303c";
    ctx.strokeStyle = "#5ce06b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(f.x, f.y, f.w, f.h - 14, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#162028";
    ctx.fillRect(f.x + 8, f.y + f.h - 14, f.w - 16, 14);
    // Holographic green grid map
    ctx.strokeStyle = "rgba(92, 224, 107, 0.45)";
    ctx.lineWidth = 1;
    for (let gx = f.x + 20; gx < f.x + f.w - 10; gx += 26) {
      ctx.beginPath();
      ctx.moveTo(gx, f.y + 10);
      ctx.lineTo(gx, f.y + f.h - 24);
      ctx.stroke();
    }
    ctx.fillStyle = "#ff4d4d";
    ctx.beginPath();
    ctx.arc(f.x + f.w - 42, f.y + 42, 7 + Math.sin(time * 8) * 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.kind === "medbay" || f.kind === "rack") {
    ctx.fillStyle = f.kind === "medbay" ? "#d5e0eb" : "#3a4552";
    ctx.strokeStyle = "#141920";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(f.x, f.y, f.w, f.h - 10, 7);
    ctx.fill();
    ctx.stroke();
    if (f.kind === "medbay") {
      ctx.fillStyle = "#2ecc40";
      ctx.fillRect(f.x + f.w * 0.5 - 5, f.y + 16, 10, 32);
      ctx.fillRect(f.x + f.w * 0.5 - 16, f.y + 27, 32, 10);
    } else {
      ctx.fillStyle = "#ffae36";
      ctx.fillRect(f.x + 14, f.y + 18, f.w - 28, 8);
      ctx.fillRect(f.x + 14, f.y + 34, f.w - 28, 8);
    }
  }
  ctx.restore();
}

function drawNPC(ctx, npc, isNear, time) {
  const bob = Math.sin(time * 3.5 + npc.x * 0.05) * 2.5;
  ctx.save();
  // Ground shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.beginPath();
  ctx.ellipse(npc.x, npc.y + 22, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle interactive halo when player is close!
  if (isNear) {
    ctx.strokeStyle = npc.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(npc.x, npc.y + 22, 30 + Math.sin(time * 7) * 3, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Stylized 3/4 character body
  ctx.fillStyle = npc.shirt;
  ctx.strokeStyle = "#161920";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(npc.x - 18, npc.y - 16 + bob, 36, 36, 10);
  ctx.fill();
  ctx.stroke();

  // Apron / tactical vest
  ctx.fillStyle = npc.apron;
  ctx.fillRect(npc.x - 11, npc.y - 6 + bob, 22, 24);

  // Expressive head + beak/snout
  ctx.fillStyle = npc.head;
  ctx.beginPath();
  ctx.arc(npc.x, npc.y - 26 + bob, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(npc.x - 5, npc.y - 28 + bob, 4, 0, Math.PI * 2);
  ctx.arc(npc.x + 5, npc.y - 28 + bob, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141820";
  ctx.beginPath();
  ctx.arc(npc.x - 4, npc.y - 28 + bob, 2, 0, Math.PI * 2);
  ctx.arc(npc.x + 6, npc.y - 28 + bob, 2, 0, Math.PI * 2);
  ctx.fill();

  // Cute bird beak / mustache accent
  ctx.fillStyle = "#e8a02e";
  ctx.beginPath();
  ctx.moveTo(npc.x - 4, npc.y - 22 + bob);
  ctx.lineTo(npc.x + 4, npc.y - 22 + bob);
  ctx.lineTo(npc.x, npc.y - 16 + bob);
  ctx.closePath();
  ctx.fill();

  // Floating Name Tag & Talk Prompt!
  const hasReward = !npc.giftGiven && npc.id !== "pip" && npc.id !== "echo";
  const tagY = npc.y - 54 + bob;
  ctx.font = "900 11px monospace";
  ctx.textAlign = "center";
  const label = isNear ? `[E / SPACE / CLICK] TALK TO ${npc.name}` : npc.name;
  const tw = ctx.measureText(label).width + 18;

  ctx.fillStyle = isNear ? "rgba(12, 18, 26, 0.94)" : "rgba(12, 16, 22, 0.72)";
  ctx.strokeStyle = isNear ? npc.accent : "rgba(255,255,255,0.2)";
  ctx.lineWidth = isNear ? 2 : 1;
  ctx.beginPath();
  ctx.roundRect(npc.x - tw * 0.5, tagY - 14, tw, 22, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isNear ? "#ffffff" : npc.accent;
  ctx.fillText(label, npc.x, tagY + 1);

  // Floating golden "!" gift indicator if they have a free item/heal for you!
  if (hasReward && !isNear) {
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 16px Inter, sans-serif";
    ctx.fillText("★", npc.x, tagY - 18 + Math.sin(time * 6) * 3);
  }
  ctx.restore();
}

function drawInteriorHero(ctx, session, assets, player, time) {
  const prof = player.profile;
  const runCycle = ["run0", "run1", "run2", "run3"];
  const frame = session.moving
    ? runCycle[Math.floor(session.runAnimTime) % runCycle.length]
    : "idle";

  // Grounded 3/4 elliptical shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.beginPath();
  ctx.ellipse(session.px, session.py + 8, 28, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const breathY = !session.moving ? 1 + Math.sin(time * 4.2) * 0.018 : 1;
  assets.drawSpriteFrame(ctx, prof.sheet, frame, session.px, session.py + 8, {
    facing: session.facing,
    scale: prof.spriteScale * 0.88,
    scaleY: breathY
  });
}
