// Who is playing with what. Turning on 2 players opens this screen, and each player presses A on his own controller:
// the first to press is Player 1, the second is Player 2, and so on up to four. Moving or clicking the mouse never counts as joining.
// seats.p1 to seats.p4: null, or { kind: "pad", index, id } or { kind: "keys" } (keyboard + mouse, always Player 1).
export const SEATS = ["p1", "p2", "p3", "p4"], TAG_COLORS = ["#5ceeff", "#ffd166", "#7df09a", "#ff9bdc"];
export const seats = { p1: null, p2: null, p3: null, p4: null };
const empty = () => { for (const s of SEATS) seats[s] = null; }, taken = () => SEATS.filter((s) => seats[s]);
export const seated = () => Boolean(seats.p1 && seats.p2);

const HEROES = [["cockatoo", "CAPTAIN COCKATOO", "03_arms_crossed_smirk"], ["petra", "PETRA", "02_arms_crossed_eyebrow"], ["socrates", "SOCRATES", "01_arms_crossed_frown"], ["betto", "BETTO", "06_curious_lean_forward"]];
const isPS = (id) => /sony|playstation|dualshock|dualsense|054c|wireless controller$/i.test(id) && !/xbox/i.test(id);
export const padName = (id) => (isPS(id) ? "PLAYSTATION CONTROLLER" : /xbox|xinput|045e/i.test(id) ? "XBOX CONTROLLER" : "CONTROLLER");

// The pad a seat is using right now. If it was unplugged and came back under another number, find it again.
export function padOf(seat, real) {
  if (!seat || seat.kind !== "pad" || !navigator.getGamepads) return null;
  const pads = Array.from(navigator.getGamepads()), now = pads[seat.index]; if (real(now) && now.id === seat.id) return now;
  const others = SEATS.map((s) => seats[s]).filter((o) => o && o !== seat && o.kind === "pad").map((o) => o.index);
  const back = pads.find((p) => real(p) && !others.includes(p.index) && p.id === seat.id) || pads.find((p) => real(p) && !others.includes(p.index));
  if (back) { seat.index = back.index; seat.id = back.id; }
  return back || null;
}

// Raw buttons on an unmapped PlayStation pad come in another order: square, cross, circle, triangle.
const RAW_PS = { 0: 1, 1: 2 };
function read(p) {
  const raw = p.mapping !== "standard" && isPS(p.id), b = (i) => { const q = p.buttons[raw && i in RAW_PS ? RAW_PS[i] : i]; return Boolean(q && (q.pressed || q.value > 0.5)); }, x = p.axes[0] || 0;
  return { a: b(0), b: b(1), start: b(9), left: b(14) || x < -0.55, right: b(15) || x > 0.55 };
}

export class JoinScreen {
  constructor({ real, beep, ok }) {
    this.real = real; this.beep = beep; this.ok = ok; this.open = false; this.was = new Map();
    const el = this.el = document.createElement("div"); el.id = "join-overlay"; el.className = "overlay hidden";
    el.innerHTML = `<div class="overlay-card join-card"><h2>WHO'S PLAYING?</h2><p class="join-how">Each player: press <b>A</b> (or <b>✕</b>) on your own controller. First press is Player 1.</p>
      <div class="join-seats">${SEATS.map((s, i) => `<div class="join-seat" data-seat="${s}"><div class="join-who">PLAYER ${i + 1}</div><div class="join-pic"><img alt=""></div><div class="join-hero"><button type="button" data-do="prev">◀</button><span></span><button type="button" data-do="next">▶</button></div><div class="join-dev"></div><div class="join-state"></div></div>`).join("")}</div>
      <p class="join-tip"></p><div class="btn-row"><button type="button" class="primary-btn" data-do="go">DONE</button><button type="button" class="secondary-btn" data-do="swap">SWAP PLAYERS</button><button type="button" class="secondary-btn" data-do="again">START OVER</button><button type="button" class="secondary-btn" data-do="cancel">1 PLAYER</button></div></div>`;
    document.getElementById("game-shell").appendChild(el);
    el.addEventListener("click", (e) => {
      const d = e.target.closest("[data-do]"); if (!d) return; const act = d.dataset.do, seat = e.target.closest(".join-seat"); d.blur();
      if (act === "go" && seated()) this.finish(); else if (act === "cancel") this.close(false); else if (act === "again") { empty(); this.ready = {}; this.draw(); }
      else if (act === "swap") { const on = taken(); if (on.length > 1 && seats.p1.kind === "pad") { const last = seats[on[on.length - 1]]; for (let i = on.length - 1; i > 0; i--) seats[on[i]] = seats[on[i - 1]]; seats.p1 = last; } this.ready = {}; this.draw(); }
      else if (seat) this.turn(seat.dataset.seat, act === "next" ? 1 : -1);
    });
    window.addEventListener("keydown", (e) => { // before the game sees it
      if (!this.open) return; e.stopImmediatePropagation(); if (["Tab", "Enter", "Space", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault(); if (e.repeat) return;
      const k = seats.p1 && seats.p1.kind === "keys" ? "p1" : null;
      if (e.code === "Escape") { if (k) this.leave("p1"); else this.close(false); }
      else if (e.code === "Enter" || e.code === "Space") { if (k) this.press("p1"); else this.join({ kind: "keys" }); }
      else if (k && (e.code === "ArrowLeft" || e.code === "KeyA")) this.turn("p1", -1); else if (k && (e.code === "ArrowRight" || e.code === "KeyD")) this.turn("p1", 1);
    }, true);
  }

  // heroes = [player 1's, 2's, 3's, 4's], all different. done(ok, heroes) is called at the end.
  show(heroes, done) {
    this.open = true; this.done = done; this.hero = Object.fromEntries(SEATS.map((s, i) => [s, heroes[i]])); this.ready = {}; empty(); this.joinAt = -1e9;
    this.was = new Map(this.pads().map((p) => [p.index, read(p)])); // whatever is held down right now doesn't count
    this.el.classList.remove("hidden"); this.draw();
  }
  close(ok) { if (!this.open) return; this.open = false; if (!ok) empty(); this.el.classList.add("hidden"); this.done(ok, SEATS.map((s) => this.hero[s])); }
  finish() { this.ok(); this.close(true); }
  pads() { return navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(this.real) : []; }

  poll() {
    const now = performance.now();
    for (const p of this.pads()) {
      const r = read(p), w = this.was.get(p.index) || {}; this.was.set(p.index, r); // a pad nobody has seen yet joins on its very first press
      const hit = (k) => r[k] && !w[k], s = SEATS.find((q) => seats[q] && seats[q].kind === "pad" && seats[q].index === p.index);
      if (!s) { if (hit("a") || hit("start")) { if (now - this.joinAt > 160) { this.join({ kind: "pad", index: p.index, id: p.id }); buzz(p); } } continue; } // some computers list one controller twice: two at the same instant is one person
      if (hit("a") || hit("start")) this.press(s); else if (hit("b")) { if (this.ready[s]) { this.ready[s] = false; this.beep(); this.draw(); } else this.leave(s); }
      else if (hit("left")) this.turn(s, -1); else if (hit("right")) this.turn(s, 1);
      if (!this.open) return;
    }
  }

  join(seat) {
    const on = taken(); if (on.length > 3) return;
    if (seat.kind === "keys" && seats.p1) { const h = this.hero.p4; for (let i = 3; i > 0; i--) { seats[SEATS[i]] = seats[SEATS[i - 1]]; this.hero[SEATS[i]] = this.hero[SEATS[i - 1]]; } this.hero.p1 = h; seats.p1 = seat; } // the keyboard always plays Player 1, everybody else moves up one
    else seats[SEATS[on.length]] = seat;
    this.joinAt = performance.now(); this.ready = {}; this.beep(); this.draw();
  }
  leave(s) { const i = SEATS.indexOf(s), h = this.hero[s]; for (let k = i; k < 3; k++) { seats[SEATS[k]] = seats[SEATS[k + 1]]; this.hero[SEATS[k]] = this.hero[SEATS[k + 1]]; } seats.p4 = null; this.hero.p4 = h; this.ready = {}; this.beep(); this.draw(); }
  press(s) { this.ready[s] = true; this.beep(); if (seated() && taken().every((q) => this.ready[q])) this.finish(); else this.draw(); }
  turn(s, by) { // the four heroes always belong to four different seats. Take the next one from an empty seat; with four players in, trade.
    const ids = HEROES.map((h) => h[0]), of = (id) => SEATS.find((q) => this.hero[q] === id), full = taken().length > 3; let i = ids.indexOf(this.hero[s]);
    do i = (i + by + ids.length) % ids.length; while (ids[i] !== this.hero[s] && !full && seats[of(ids[i])]);
    const o = of(ids[i]); if (o === s) return; this.hero[o] = this.hero[s]; this.hero[s] = ids[i]; this.ready = {}; this.beep(); this.draw();
  }

  draw() {
    const on = taken().length, shown = Math.max(2, on, Math.min(4, this.pads().length + (seats.p1 && seats.p1.kind === "keys" ? 1 : 0))); // a card for everybody who could play: two, or more when there are more controllers
    SEATS.forEach((s, n) => {
      this.el.querySelector(`[data-seat=${s}]`).style.display = n < shown ? "" : "none";
      const q = this.el.querySelector(`[data-seat=${s}]`), seat = seats[s], h = HEROES.find((x) => x[0] === this.hero[s]) || HEROES[0], $ = (c) => q.querySelector(c), turn = n === on;
      q.classList.toggle("in", Boolean(seat)); q.classList.toggle("next", Boolean(turn)); q.classList.toggle("ready", Boolean(this.ready[s]));
      const src = `assets/poses/${h[0]}/${h[2]}.webp?v=574`; if (!$("img").src.endsWith(src)) $("img").src = src;
      $(".join-hero span").textContent = h[1];
      const like = seat && seat.kind === "pad" ? SEATS.filter((q) => seats[q] && seats[q].kind === "pad" && padName(seats[q].id) === padName(seat.id)) : [];
      $(".join-dev").textContent = !seat ? (turn ? "PRESS A OR ✕ TO JOIN" : "WAITING") : seat.kind === "keys" ? "⌨️ KEYBOARD + MOUSE" : `🎮 ${padName(seat.id)}${like.length > 1 ? ` ${["ONE", "TWO", "THREE", "FOUR"][like.indexOf(s)]}` : ""}`;
      $(".join-state").textContent = !seat ? (turn && !(seats.p1 && seats.p1.kind === "keys") ? "or Enter for keyboard + mouse" : "") : this.ready[s] ? "READY ✓" : seated() ? `press ${seat.kind === "keys" ? "Enter" : isPS(seat.id) ? "✕" : "A"} when ready` : "";
    });
    this.el.querySelector(".join-seats").classList.toggle("many", shown > 2);
    const go = this.el.querySelector("[data-do=go]"), sw = this.el.querySelector("[data-do=swap]"); go.disabled = !seated(); sw.disabled = !seated() || seats.p1.kind !== "pad";
    this.el.querySelector(".join-tip").textContent = seated() ? "Left and right pick a hero. B (or ○) steps out." : "Controller not showing up? Make sure it's switched on and connected, then press A on it.";
  }
}

function buzz(p) { try { if (p.vibrationActuator && p.vibrationActuator.playEffect) Promise.resolve(p.vibrationActuator.playEffect("dual-rumble", { duration: 220, strongMagnitude: 0.7, weakMagnitude: 0.7 })).catch(() => {}); } catch {} }
