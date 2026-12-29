// Teaches one thing at a time in the first run of Level 1. Each lesson waits until you have done it (or 14 seconds), then leaves you alone for a while.
const KEY = "cc_taught", box = document.getElementById("teach");
const L = [ // id, what it says, seconds of peace before it, buttons
  ["move", "WALK", 0.3, "A  D", "STICK", "STICK", "LEFT STICK"], ["jump", "JUMP", 0.8, "SPACE", "A", "\u2715", "JUMP"], ["punch", "PUNCH", 1, "X", "X", "\u25a1", "PUNCH"],
  ["shoot", "SHOOT", 9, "CLICK", "RT", "R2", "FIRE"], ["dash", "DASH", 18, "SHIFT", "B", "\u25cb", "DASH"], ["bomb", "THROW A BOMB", 25, "RIGHT CLICK", "LT", "L2", "BOMB"], ["swap", "SWITCH HERO", 25, "TAB", "LB", "L1", "HERO"]];
const COL = { keyboard: 3, xbox: 4, playstation: 5, touch: 6 };
let i = -1, wait = 0, shown = 0, good = 0, from = null;
const known = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const mark = (v) => { try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch { /* private window */ } };
export const teaching = () => i >= 0;
export const teachAgain = () => mark(false);
export function startTeaching(on) { i = on && !known() ? 0 : -1; wait = L[0][2]; shown = good = 0; from = null; box.classList.add("hidden"); }
// st = the game, inp = what is pressed, kind = keyboard, xbox, playstation or touch
export function teach(st, inp, kind, dt) {
  if (i < 0) return; const p = st.player, quiet = st.mode !== "playing" || st.sky || st.bannerTimer > 0 || !p || p.hp <= 0;
  box.classList.toggle("hidden", quiet || (wait > 0 && good <= 0)); if (quiet) return;
  if (good > 0) { good -= dt; if (good > 0) return; if (++i >= L.length) { i = -1; mark(true); box.classList.add("hidden"); return; } wait = L[i][2]; shown = 0; from = null; box.classList.remove("good"); box.classList.add("hidden"); return; }
  if (wait > 0) { wait -= dt; return; }
  const id = L[i][0]; if (!from) from = { x: p.x, hero: st.selectedHero }; shown += dt;
  box.children[0].textContent = L[i][COL[kind] || 3]; box.children[1].textContent = L[i][1];
  const did = id === "move" ? Math.abs(p.x - from.x) > 130 : id === "jump" ? !p.onGround && p.vy < -80 : id === "punch" ? p.punchTimer > 0 : id === "shoot" ? inp.shoot || inp.gpShoot || inp.touchShoot || st.projectiles.some((q) => q.friendly && !q.bomb) : id === "dash" ? p.dashTimer > 0 : id === "bomb" ? st.bombs.length > 0 : st.selectedHero !== from.hero;
  if (did) { good = 0.7; box.classList.add("good"); box.children[0].textContent = "\u2714"; } else if (shown > 14) good = 0.01;
}
