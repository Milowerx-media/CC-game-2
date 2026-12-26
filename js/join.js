// Who is playing with what. Turning on 2 players opens this screen, and each player presses A on his own controller:
// the first to press is Player 1, the second is Player 2. Moving or clicking the mouse never counts as joining.
// seats.p1 / seats.p2: null, or { kind: "pad", index, id } or { kind: "keys" } (keyboard + mouse, always Player 1).
export const seats = { p1: null, p2: null };
export const seated = () => Boolean(seats.p1 && seats.p2);

const HEROES = [["cockatoo", "CAPTAIN COCKATOO", "01_hands_on_hips_smile"], ["petra", "PETRA", "02_arms_crossed_eyebrow"], ["socrates", "SOCRATES", "01_arms_crossed_frown"], ["betto", "BETTO", "06_curious_lean_forward"]];
const isPS = (id) => /sony|playstation|dualshock|dualsense|054c|wireless controller$/i.test(id) && !/xbox/i.test(id);
export const padName = (id) => (isPS(id) ? "PLAYSTATION CONTROLLER" : /xbox|xinput|045e/i.test(id) ? "XBOX CONTROLLER" : "CONTROLLER");

// The pad a seat is using right now. If it was unplugged and came back under another number, find it again.
export function padOf(seat, real) {
  if (!seat || seat.kind !== "pad" || !navigator.getGamepads) return null;
  const pads = Array.from(navigator.getGamepads()), now = pads[seat.index]; if (real(now) && now.id === seat.id) return now;
  const other = seat === seats.p1 ? seats.p2 : seats.p1, taken = other && other.kind === "pad" ? other.index : -1;
  const back = pads.find((p) => real(p) && p.index !== taken && p.id === seat.id) || pads.find((p) => real(p) && p.index !== taken);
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
      <div class="join-seats">${["p1", "p2"].map((s, i) => `<div class="join-seat" data-seat="${s}"><div class="join-who">PLAYER ${i + 1}</div><div class="join-pic"><img alt=""></div><div class="join-hero"><button type="button" data-do="prev">◀</button><span></span><button type="button" data-do="next">▶</button></div><div class="join-dev"></div><div class="join-state"></div></div>`).join("")}</div>
      <p class="join-tip"></p><div class="btn-row"><button type="button" class="primary-btn" data-do="go">DONE</button><button type="button" class="secondary-btn" data-do="swap">SWAP PLAYERS</button><button type="button" class="secondary-btn" data-do="again">START OVER</button><button type="button" class="secondary-btn" data-do="cancel">1 PLAYER</button></div></div>`;
    document.getElementById("game-shell").appendChild(el);
    el.addEventListener("click", (e) => {
      const d = e.target.closest("[data-do]"); if (!d) return; const act = d.dataset.do, seat = e.target.closest(".join-seat"); d.blur();
      if (act === "go" && seated()) this.finish(); else if (act === "cancel") this.close(false); else if (act === "again") { seats.p1 = seats.p2 = null; this.ready = {}; this.draw(); }
      else if (act === "swap") { if (seated() && seats.p1.kind === "pad") [seats.p1, seats.p2] = [seats.p2, seats.p1]; this.ready = {}; this.draw(); }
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

  // heroes = [player 1's, player 2's]. done(ok, heroes) is called at the end.
  show(heroes, done) {
    this.open = true; this.done = done; this.hero = { p1: heroes[0], p2: heroes[1] }; this.ready = {}; seats.p1 = seats.p2 = null; this.joinAt = -1e9;
    this.was = new Map(this.pads().map((p) => [p.index, read(p)])); // whatever is held down right now doesn't count
    this.el.classList.remove("hidden"); this.draw();
  }
  close(ok) { if (!this.open) return; this.open = false; if (!ok) seats.p1 = seats.p2 = null; this.el.classList.add("hidden"); this.done(ok, [this.hero.p1, this.hero.p2]); }
  finish() { this.ok(); this.close(true); }
  pads() { return navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(this.real) : []; }

  poll() {
    const now = performance.now();
    for (const p of this.pads()) {
      const r = read(p), w = this.was.get(p.index) || {}; this.was.set(p.index, r); // a pad nobody has seen yet joins on its very first press
      const hit = (k) => r[k] && !w[k], s = ["p1", "p2"].find((q) => seats[q] && seats[q].kind === "pad" && seats[q].index === p.index);
      if (!s) { if (hit("a") || hit("start")) { if (now - this.joinAt > 160) { this.join({ kind: "pad", index: p.index, id: p.id }); buzz(p); } } continue; } // some computers list one controller twice: two at the same instant is one person
      if (hit("a") || hit("start")) this.press(s); else if (hit("b")) { if (this.ready[s]) { this.ready[s] = false; this.beep(); this.draw(); } else this.leave(s); }
      else if (hit("left")) this.turn(s, -1); else if (hit("right")) this.turn(s, 1);
      if (!this.open) return;
    }
  }

  join(seat) {
    if (seat.kind === "keys" && seats.p1 && seats.p1.kind === "pad" && !seats.p2) { seats.p2 = seats.p1; seats.p1 = seat; [this.hero.p1, this.hero.p2] = [this.hero.p2, this.hero.p1]; } // the keyboard always plays Player 1
    else if (!seats.p1) seats.p1 = seat; else if (!seats.p2) seats.p2 = seat; else return;
    this.joinAt = performance.now(); this.ready = {}; this.beep(); this.draw();
  }
  leave(s) { seats[s] = null; if (s === "p1" && seats.p2) { seats.p1 = seats.p2; seats.p2 = null; } this.ready = {}; this.beep(); this.draw(); }
  press(s) { this.ready[s] = true; this.beep(); if (seated() && this.ready.p1 && this.ready.p2) this.finish(); else this.draw(); }
  turn(s, by) {
    const ids = HEROES.map((h) => h[0]), other = this.hero[s === "p1" ? "p2" : "p1"]; let i = ids.indexOf(this.hero[s]);
    do i = (i + by + ids.length) % ids.length; while (ids[i] === other);
    this.hero[s] = ids[i]; this.beep(); this.draw();
  }

  draw() {
    for (const s of ["p1", "p2"]) {
      const q = this.el.querySelector(`[data-seat=${s}]`), seat = seats[s], h = HEROES.find((x) => x[0] === this.hero[s]) || HEROES[0], $ = (c) => q.querySelector(c), turn = s === "p1" ? !seats.p1 : seats.p1 && !seats.p2;
      q.classList.toggle("in", Boolean(seat)); q.classList.toggle("next", Boolean(turn)); q.classList.toggle("ready", Boolean(this.ready[s]));
      const src = `assets/poses/${h[0]}/${h[2]}.webp?v=519`; if (!$("img").src.endsWith(src)) $("img").src = src;
      $(".join-hero span").textContent = h[1];
      const same = seated() && seats.p1.kind === "pad" && seats.p2.kind === "pad" && padName(seats.p1.id) === padName(seats.p2.id);
      $(".join-dev").textContent = !seat ? (turn ? "PRESS A OR ✕ TO JOIN" : "WAITING") : seat.kind === "keys" ? "⌨️ KEYBOARD + MOUSE" : `🎮 ${padName(seat.id)}${same ? ` ${s === "p1" ? "ONE" : "TWO"}` : ""}`;
      $(".join-state").textContent = !seat ? (s === "p1" || (seats.p1 && seats.p1.kind === "pad") ? "or Enter for keyboard + mouse" : "") : this.ready[s] ? "READY ✓" : seated() ? `press ${seat.kind === "keys" ? "Enter" : isPS(seat.id) ? "✕" : "A"} when ready` : "";
    }
    const go = this.el.querySelector("[data-do=go]"), sw = this.el.querySelector("[data-do=swap]"); go.disabled = !seated(); sw.disabled = !seated() || seats.p1.kind !== "pad";
    this.el.querySelector(".join-tip").textContent = seated() ? "Left and right pick a hero. B (or ○) steps out." : "Controller not showing up? Make sure it's switched on and connected, then press A on it.";
  }
}

function buzz(p) { try { if (p.vibrationActuator && p.vibrationActuator.playEffect) Promise.resolve(p.vibrationActuator.playEffect("dual-rumble", { duration: 220, strongMagnitude: 0.7, weakMagnitude: 0.7 })).catch(() => {}); } catch {} }
