// General Blackpaw's briefings. He is one of the good guys and he is all about honor. He explains every level in the war room, then the squad fires up.
// To change what anybody says, edit BRIEFINGS. who: blackpaw, cockatoo, petra, socrates, betto, or "all" (everybody shouts).
// The last value on a hero's line is the acting pose he does it in (numbers are in js/poses.js, which also says how to add more).
// show = which villain goes up on the right-hand screen while the line plays (see TARGETS).
// Recorded voices: a line's id is brief_<level>_<line>, counting from 1, like brief_1_1. Put the mp3 in assets/voices and add the id to
// RECORDED_CLIPS in js/voices.js. Until then the browser's computer voice reads it. js/briefing.js is also the script for recording.
import { sound } from "./audio.js?v=170";
import { talkOpen } from "./beaks.js?v=170";
import { drawPose, loadPose } from "./poses.js?v=170";

const B = (text, show) => ({ who: "blackpaw", text, show }), C = (text, pose) => ({ who: "cockatoo", text, pose }), P = (text, pose) => ({ who: "petra", text, pose }),
  S = (text, pose) => ({ who: "socrates", text, pose }), T = (text, pose) => ({ who: "betto", text, pose }), ALL = (text) => ({ who: "all", text });

export const BRIEFINGS = {
  1: [
    B("Squad, eyes on me. General Blackpaw here. Caliban's Syndicate just bombed downtown Ellay to rubble, and they think nobody's coming to stop them.", "caliban"),
    B("RATINI is running the boulevard for him from inside a giant scrap mech. Push east, take back the street, and turn that mech into a parking problem.", "ratini"),
    B("Shops are open, and any Syndicate safe you crack is yours. But remember who we are. We fight with honor, and nobody gets left behind."),
    C("They say giants built this city. Nobody's ever seen one. But somebody has to look after the place!", "12"),
    T("Remember, team: if you stand behind a wall, the bad guys can't see you. And neither can you!", "09"),
    ALL("LET'S GO KICK SOME ASS!")
  ],
  2: [
    B("Nice work up top. Ratini ran for the subways, and SLUDGE GATOR burst the cooling mains down there. The whole metro is glowing.", "gator"),
    B("CABLE-WHIP TARANTULA is waiting halfway in. Get past that whip, then go after Gator's toxic tanks.", "tarantula"),
    B("The Grand Bazaar is still trading underground, so stock up. And nobody drink the water."),
    P("Flooded, radioactive and full of reptiles. I've been on worse dates.", "17"),
    T("What if I already drank the water?", "13"),
    ALL("SEE YA LATER, ALLIGATOR!")
  ],
  3: [
    B("There's a storm over Scrap Harbor, and GENERAL FANG has locked down the piers. He wears a general's uniform with no honor in it. I take that personally.", "fang"),
    B("When you see red flares, move your tail. That's an airstrike. And watch the cranes for SPARKS-WELDER WASP.", "wasp"),
    B("The Dockside Rusty Tap is warm, dry and open. Gear up there, then go sink him."),
    C("They've got a general. We've got a general. I like ours better.", "03"),
    S("Never did like cats. Never did like boats. Tonight I get both.", "06"),
    ALL("LET'S SINK THAT TIGER!")
  ],
  4: [
    B("Socrates, you may want to sit down for this. LORD RATCHET stole your old foundry and bolted himself into a steam suit.", "ratchet"),
    S("That's MY foundry! I'm going to take him apart and label the pieces!", "10"),
    B("Jump his saw blades and stay clear of the lightning. TIRE-ROLLER BRUISER is working the floor, so keep your toes in.", "bruiser"),
    B("There's a Sky-Elevator at the far end. It goes straight up to the hover bikes. That's our way to Caliban's airship."),
    T("Safety tip: molten lava is just spicy soup you can only drink zero times!", "15"),
    ALL("LET'S BREAK SOME GEARS!")
  ],
  climb: [
    B("Change of plan. DR. PINFEATHER got to the Sky-Elevator before we did. It's in about nine thousand pieces.", "pinfeather"),
    B("The hover bikes are on the roof of that tower, and the only way up is to climb. He's wired the building, so don't stop to enjoy the view.", "pinfeather"),
    B("You'll see hooks on chains. Grab one when it's swinging toward you, never when it's swinging away. Then let go and catch the next."),
    S("I have a peg leg, a bad knee and a fear of heights. Let's go.", "06"),
    T("I'm a bird! I could just fly up there! Wait. No I can't.", "09"),
    ALL("GOING UP!")
  ],
  5: [
    B("There she is. Caliban's Sky-Fortress, ten thousand feet up, with a second bomb on board. OVERLORD GRIZZ has the flight deck.", "grizz"),
    B("And DR. PINFEATHER got there ahead of us. Loves dynamite, hates everybody. He's wired the whole bridge to blow.", "pinfeather"),
    B("When the floor lights up under you, don't be standing on it. Shut him down before he shuts us down.", "pinfeather"),
    P("Short fuse, big mouth. My favorite kind of target.", "05"),
    T("Falling ten thousand feet doesn't hurt at all. It's the stopping!", "19"),
    ALL("WE'LL KICK HIS ASS OUT OF THE SKY!")
  ],
  6: [
    B("Good news: the fortress is down. Bad news: Caliban bailed out in an escape pod and landed in the old botanical park.", "caliban"),
    B("He opened some kind of time rift in there. Mutants, dinosaurs, and BARREL-CHUCKER TOAD in the middle of it all.", "toad"),
    B("MORTAR-BACK TORTOISE is holding the far gate. When he starts shelling, keep moving and don't stop.", "tortoise"),
    S("Dinosaurs. Big, loud and related to us. Every family's got a few.", "17"),
    T("Never race a turtle uphill! Unless you have legs!", "02"),
    ALL("TIME TO MAKE 'EM EXTINCT!")
  ],
  7: [
    B("This is the big one. Caliban is holed up in City Hall and he's running out of places to hide. RIOT-SHIELD LYNX is on the gate.", "lynx"),
    B("Don't waste shots on that shield. Get behind him, or use a bomb."),
    B("On the steps you'll meet HOBART, Caliban's personal muscle. When he jumps, get out from under his shadow. When he charges, make him hit the wall.", "hobart"),
    P("Purple tights? Oh, this is going to be fun.", "18"),
    C("He's big. We're mad. I like our odds.", "17"),
    ALL("CITY HALL IS OURS!")
  ],
  8: [
    B("Hobart's down, but Caliban slipped out the back on his Hover-Throne. He's running for it over the rooftops.", "caliban"),
    B("Every goon with a jetpack is covering him. Climb, dive, keep firing. If one gets behind you, hold back and swing around.", "hobart"),
    B("When that throne lights up, find the gap in the flames. This ends today. Finish it with honor, and come home in one piece.", "caliban"),
    T("I'm a bird, riding a bike, that flies. This is the best day of my life.", "20"),
    C("For Ellay! For everybody who ever hid under a table from that cat!", "20"),
    ALL("LET'S GO KICK HIS ASS!")
  ],
  end: [
    B("Command to squad. The throne is down. Caliban is finished. Ellay is free."),
    C("From up here you can see all of it. Whoever the humans were, they built big.", "16"),
    T("You think they're ever coming back? Because I scratched one of their bikes.", "09"),
    B("Let them send me the bill. You fought with honor, every one of you. Now get back here. Drinks are on me."),
    ALL("WE KICKED ASS!")
  ]
};

const CLIMB_PIC = "assets/cards/the_climb.webp";
const TARGETS = {
  ratini: ["RATINI", "assets/sky/v_ratini.webp"], tarantula: ["CABLE-WHIP TARANTULA", "assets/boss_tarantula_idle.png"], gator: ["SLUDGE GATOR", "assets/boss_gator_idle.png"],
  wasp: ["SPARKS-WELDER WASP", "assets/boss_wasp_idle.png"], fang: ["GENERAL FANG", "assets/boss_fang_idle.png"], bruiser: ["TIRE-ROLLER BRUISER", "assets/boss_bruiser_idle.png"],
  ratchet: ["LORD RATCHET", "assets/boss_ratchet_idle.png"], grizz: ["OVERLORD GRIZZ", "assets/boss_grizz_idle.png"], pinfeather: ["DR. PINFEATHER", "assets/boss_pinfeather_attack.webp"],
  toad: ["BARREL-CHUCKER TOAD", "assets/boss_toad_idle.png"], tortoise: ["MORTAR-BACK TORTOISE", "assets/boss_tortoise_idle.png"], lynx: ["RIOT-SHIELD LYNX", "assets/boss_lynx_idle.png"],
  hobart: ["HOBART", "assets/boss_hobart_idle.webp"], caliban: ["EMPEROR CALIBAN", "assets/caliban_hover_chair.png"]
};
const NAMES = { blackpaw: ["GENERAL BLACKPAW", "#ffc845"], cockatoo: ["CAPTAIN COCKATOO", "#8ff0a4"], petra: ["AGENT PETRA", "#ff8fc8"], socrates: ["SERGEANT SOCRATES", "#ff8a5c"], betto: ["BETTO", "#7cc8ff"], all: ["THE FREEDOM FIGHTERS", "#fff"] };
// Where the squad stands: x, feet y, size, which way they face, the poses they listen in (it changes from line to line), and the cheer.
const SQUAD = [
  { id: "socrates", x: 122, y: 636, s: 0.9, f: 1, idle: ["01", "20", "05"], cheer: "11" },
  { id: "cockatoo", x: 300, y: 664, s: 1.03, f: 1, idle: ["01", "03"], cheer: "10" },
  { id: "petra", x: 1168, y: 640, s: 0.82, f: -1, idle: ["02", "01", "07"], cheer: "16" },
  { id: "betto", x: 1000, y: 664, s: 0.98, f: -1, idle: ["06", "02", "19"], cheer: "07" }
];
const pics = new Map();
function pic(src) {
  if (!pics.has(src)) { const i = new Image(); i.src = `${src}?v=170`; pics.set(src, i); }
  const i = pics.get(src);
  return i.complete && i.naturalWidth ? i : null;
}

const W = 1280, H = 720, K = W / 1344; // the war room painting is 1344 wide
// Blackpaw's mouth and eyes, measured on the painting.
const LIP = [[681, 183], [686, 197], [692, 207], [702, 214], [716, 219], [734, 220], [740, 218]];
const CHIN = [[741, 226], [735, 236], [722, 241], [706, 239], [694, 229], [685, 212], [679, 192]];

export class Briefing {
  constructor(canvas) { this.canvas = canvas; this.t = 0; this.beatT = 0; this.show = null; this.num = 1; pic("assets/briefing/war_room.webp"); }

  // num = level number, or "end" for the finale
  open(num) {
    this.num = num; this.t = 0; this.show = null; this.showT = 0; this.key = num;
    pic("assets/briefing/war_room.webp");
    for (const b of BRIEFINGS[num] || []) if (b.show) pic(TARGETS[b.show][1]);
    for (const h of SQUAD) for (const n of [...h.idle, h.cheer]) loadPose(h.id, n);
    for (const b of BRIEFINGS[num] || []) if (b.pose) loadPose(b.who, b.pose);
    if (num !== "end") pic(num === "climb" ? CLIMB_PIC : `assets/cards/level_${num}.webp`);
  }

  beat(b) {
    this.b = b; this.beatT = 0; this.n = (this.n || 0) + 1;
    if (b.show && b.show !== this.show) { this.show = b.show; this.showT = 0; sound.playUiSelect(); }
    if (b.who === "all") sound.playCutSlam(true);
  }

  // How long a line stays up if nobody presses anything.
  done(talking) {
    const read = this.b.who === "all" ? 2.3 : 1.3 + this.b.text.length * 0.05;
    return this.beatT > read * 2 || (this.beatT > read * 0.62 && !talking && this.beatT > (this.b.who === "all" ? 2.3 : 1.6) && (this.spoke || this.beatT > read));
  }

  update(dt, talking) { this.t += dt; this.beatT += dt; this.showT += dt; this.spoke = talking || (this.beatT > 0.1 && this.spoke); }

  draw(assets, time, talking) {
    const c = this.canvas, dpr = Math.min(2, (c.clientWidth || W) * (window.devicePixelRatio || 1) / W) > 1.2 ? 2 : 1;
    if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
    const ctx = c.getContext("2d"), b = this.b;
    if (!b) return;
    const cheer = b.who === "all", open = talking ? talkOpen(time) : 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0b0d11"; ctx.fillRect(0, 0, W, H);
    ctx.save();
    // The camera eases in on whoever is talking, and shakes on the cheer.
    const aim = b.who === "blackpaw" ? [690, 250, 1.07] : cheer ? [640, 400, 1.02] : [SQUAD.find((h) => h.id === b.who).x, 440, 1.06];
    this.cam = this.cam && this.t > 0.05 ? this.cam.map((v, i) => v + (aim[i] - v) * 0.06) : [640, 360, 1.0];
    const [cx, cy, z] = this.cam, kick = cheer ? Math.max(0, 1 - this.beatT / 0.6) * 9 : 0;
    ctx.translate(cx + (Math.random() - 0.5) * kick, cy + (Math.random() - 0.5) * kick); ctx.scale(z, z); ctx.translate(-cx, -cy);

    const room = pic("assets/briefing/war_room.webp");
    if (room) {
      ctx.save(); ctx.scale(K, K); ctx.drawImage(room, 0, 0);
      this.face(ctx, room, b.who === "blackpaw" || cheer ? open : 0, time);
      // the hologram city breathes
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(675, 610); ctx.scale(1, 0.42);
      const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 400); g.addColorStop(0, `rgba(255,150,50,${0.2 + Math.sin(time * 3) * 0.07 + Math.random() * 0.03})`); g.addColorStop(1, "rgba(255,120,30,0)");
      ctx.fillStyle = g; ctx.fillRect(-400, -400, 800, 800);
      ctx.restore();
    }
    this.screen(ctx, 84, 128, 372, 240, time, "left");
    this.screen(ctx, 850, 150, 350, 262, time, "right");
    SQUAD.forEach((h, i) => this.hero(ctx, assets, h, i, time, cheer, cheer || b.who === h.id ? open : 0));
    ctx.restore();

    // bottom shade, then the line
    const sh = ctx.createLinearGradient(0, 470, 0, H); sh.addColorStop(0, "rgba(6,8,12,0)"); sh.addColorStop(0.5, "rgba(6,8,12,0.72)"); sh.addColorStop(1, "rgba(6,8,12,0.95)");
    ctx.fillStyle = sh; ctx.fillRect(0, 470, W, 250);
    if (cheer) this.shout(ctx, b.text); else this.caption(ctx, b);
    ctx.textAlign = "left"; ctx.font = "900 15px Inter, sans-serif"; ctx.fillStyle = "#ffc845";
    ctx.fillText(this.num === "end" ? "WAR ROOM // MISSION COMPLETE" : this.num === "climb" ? "WAR ROOM // THE CLIMB" : `WAR ROOM // LEVEL ${this.num} BRIEFING`, 34, 38);
    const f = Math.max(0, 1 - this.t / 0.45); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  // Blackpaw's jaw drops with the words, and he blinks now and then.
  face(ctx, room, open, time) {
    const path = (pts, dy = 0, more = false) => { if (!more) ctx.beginPath(); pts.forEach(([x, y], i) => (i || more ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy))); };
    if (open > 0.03) {
      const d = open * 13, drop = ([x, y]) => [x, y + d * Math.min(1, Math.max(0, (x - 681) / 26))]; // hinged at the back of his smile
      const low = LIP.map(drop);
      path(LIP); path([...low].reverse(), 0, true); ctx.closePath(); ctx.fillStyle = "#3a0d10"; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = "#c4575c"; ctx.beginPath(); ctx.ellipse(720, 226 + d * 0.75, 15, 6, 0.08, 0, 7); ctx.fill(); ctx.fillStyle = "#efe6d4"; ctx.fillRect(706, 214, 30, 3.4); ctx.restore();
      ctx.save(); path(low); path(CHIN.map(([x, y]) => drop([x, y])), 0, true); ctx.closePath(); ctx.clip(); ctx.drawImage(room, 670, 180, 80, 66, 670, 180 + d, 80, 66); ctx.restore();
    }
    if (time % 3.7 < 0.13) {
      ctx.fillStyle = "#6b3a22";
      for (const [x, y, r] of [[700, 158, 0.12], [747, 165, 0.02]]) { ctx.beginPath(); ctx.ellipse(x, y, 12, 6, r, 0, 7); ctx.fill(); }
    }
  }

  screen(ctx, x, y, w, h, time, side) {
    ctx.save();
    ctx.fillStyle = "#14181d"; ctx.beginPath(); ctx.roundRect(x - 12, y - 12, w + 24, h + 24, 12); ctx.fill();
    ctx.strokeStyle = "#56616b"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#2c343c"; ctx.fillRect(x + w * 0.5 - 14, y - 60, 28, 50); // hangs from the pipes
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = "#06222b"; ctx.fillRect(x, y, w, h);
    let label = "ELLAY";
    if (side === "left") {
      const img = pic(this.num === "climb" ? CLIMB_PIC : this.num === "end" ? "assets/cards/level_8.webp" : `assets/cards/level_${this.num}.webp`);
      if (img) { const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * (1.03 + Math.sin(time * 0.4) * 0.03); ctx.drawImage(img, x + w / 2 - img.naturalWidth * s / 2, y + h / 2 - img.naturalHeight * s / 2, img.naturalWidth * s, img.naturalHeight * s); }
      label = this.num === "end" ? "ELLAY: LIBERATED" : "";
    } else {
      ctx.strokeStyle = "rgba(92,238,255,0.2)"; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < w; i += 29) { ctx.moveTo(x + i, y); ctx.lineTo(x + i, y + h); }
      for (let i = 0; i < h; i += 29) { ctx.moveTo(x, y + i); ctx.lineTo(x + w, y + i); }
      ctx.stroke();
      const t = this.show && TARGETS[this.show], img = t && pic(t[1]);
      if (img) {
        const s = Math.min((h - 44) / img.naturalHeight, (w - 30) / img.naturalWidth), iw = img.naturalWidth * s, ih = img.naturalHeight * s, cut = Math.min(1, this.showT / 0.35);
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h * cut); ctx.clip(); ctx.drawImage(img, x + (w - iw) / 2, y + h - 6 - ih, iw, ih); ctx.restore();
        label = `TARGET: ${t[0]}`;
      } else label = this.num === "end" ? "ALL CLEAR" : "SYNDICATE WATCH";
    }
    ctx.fillStyle = side === "left" ? "rgba(6,34,43,0.85)" : "rgba(120,20,14,0.9)"; if (label) ctx.fillRect(x, y, w, 30);
    ctx.fillStyle = "#fff"; ctx.font = "900 15px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText(label, x + w / 2, y + 21);
    ctx.fillStyle = "rgba(0,0,0,0.16)"; for (let i = 0; i < h; i += 4) ctx.fillRect(x, y + i, w, 1.4);
    ctx.fillStyle = "rgba(160,240,255,0.10)"; ctx.fillRect(x, y + ((time * 70) % (h + 50)) - 50, w, 40);
    ctx.restore();
  }

  hero(ctx, assets, h, i, time, cheer, open) {
    const hop = cheer ? Math.abs(Math.sin(this.beatT * 8.5 + i * 0.9)) * 30 : Math.sin(time * 1.9 + i * 1.7) * 1.6;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse(h.x, h.y + 3, 66, 10, 0, 0, 7); ctx.fill();
    // A little hop when he starts talking, so you see who it is. Listeners change pose one at a time, not all at once.
    const mine = this.b.who === h.id, pop = mine ? Math.sin(Math.min(1, this.beatT / 0.22) * Math.PI) * 12 : 0;
    const n = cheer ? h.cheer : mine && this.b.pose ? this.b.pose : h.idle[((this.n + i * 2) >> 1) % h.idle.length];
    const lean = cheer ? Math.sin(this.beatT * 8.5 + i) * 0.06 : mine && open ? Math.sin(time * 5) * 0.012 : 0;
    if (!drawPose(ctx, h.id, n, h.x, h.y - hop - pop, h.s, h.f, open, lean)) drawPose(ctx, h.id, h.idle[0], h.x, h.y - hop, h.s, h.f, 0, lean);
    ctx.restore();
  }

  caption(ctx, b) {
    const [name, color] = NAMES[b.who];
    ctx.textAlign = "left"; ctx.font = "900 19px Inter, sans-serif"; ctx.fillStyle = color; ctx.fillText(name, 180, 592);
    ctx.font = "600 25px Inter, sans-serif"; ctx.fillStyle = "#fff";
    let row = "", y = 626;
    for (const w of b.text.split(" ")) { const t = row ? `${row} ${w}` : w; if (ctx.measureText(t).width > 920) { ctx.fillText(row, 180, y); row = w; y += 32; } else row = t; }
    ctx.fillText(row, 180, y);
  }

  shout(ctx, text) {
    const s = 1 + Math.max(0, 1 - this.beatT / 0.16) * 1.3;
    ctx.save(); ctx.translate(W / 2, 610); ctx.scale(s, s); ctx.rotate(-0.025);
    let size = 74; ctx.textAlign = "center";
    do { ctx.font = `italic 900 ${size}px Anton, Inter, sans-serif`; size -= 4; } while (ctx.measureText(text).width > 1130);
    ctx.lineJoin = "round"; ctx.lineWidth = 16; ctx.strokeStyle = "#1a0a08"; ctx.strokeText(text, 0, 24); ctx.fillStyle = "#ffd23f"; ctx.fillText(text, 0, 24);
    ctx.restore();
  }
}
