// Developer mode: play the whole game without dying, skip around, and log bugs with a screenshot.
// Turn it on in Settings > DEVELOPER MODE. The buttons sit on the left edge of the screen.
const ON_KEY = "cc_dev_mode_v1", NOTES_KEY = "cc_bug_notes_v1", MAX_NOTES = 60;

const load = (k, fallback) => { try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export const DEV = { on: load(ON_KEY, false) === true, saves: 0 };

// Called by Player.takeDamage. Hits still flash and knock you back, but life stays full.
// It quietly keeps count of the hits, so the DEATHS number shows how often a real player would have died.
export function devCheatDeath(body, fx, amount = 1) {
  if (!DEV.on) return;
  body.hp = body.maxHp;
  body.devHurt = (body.devHurt || 0) + amount;
  if (body.devHurt < body.maxHp) return;
  body.devHurt = 0;
  DEV.saves++;
  if (fx) fx.addPopup(body.footX, body.y - 26, `DEV: WOULD HAVE DIED (${DEV.saves})`, "#5ceeff", 15);
}

const recentErrors = [];
const noteError = (m) => { recentErrors.push(String(m).slice(0, 300)); if (recentErrors.length > 5) recentErrors.shift(); };
window.addEventListener("error", (e) => noteError(e.message || "error"));
const realError = console.error.bind(console);
console.error = (...a) => { noteError(a.map((x) => (x && x.stack) || x).join(" ")); realError(...a); };

const el = (tag, cls, parent, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; if (parent) parent.appendChild(n); return n; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export class DevTools {
  // hooks: { canvas, describe(), freeze(), unfreeze(), skip(), finish() }
  constructor(parent, hooks) {
    this.hooks = hooks;
    this.notes = load(NOTES_KEY, []);
    const bar = this.bar = el("div", "dev-bar hidden", parent);
    const btn = (label, title, fn) => {
      const b = el("button", "", bar, label); b.type = "button"; b.title = title;
      b.addEventListener("click", () => { b.blur(); fn(); });
      return b;
    };
    this.title = el("div", "dev-title", bar, "DEV");
    this.bugBtn = btn("🐞 LOG BUG (L)", "Freeze the game, take a screenshot and write down what went wrong", () => this.openNote());
    this.skipBtn = btn("⏩ SKIP AHEAD (O)", "Jump toward the next fight. During a boss fight, leaves the boss one hit from done", () => hooks.skip());
    this.finishBtn = btn("⏭ FINISH LEVEL", "End this level now", () => hooks.finish());
    this.reportBtn = btn("", "Download every bug you logged as one file", () => this.download());

    const box = this.box = el("div", "dev-note hidden", parent);
    const card = el("div", "dev-note-card", box);
    el("strong", "", card, "WHAT WENT WRONG?");
    this.shot = el("img", "", card); this.shot.alt = "Screenshot of the game";
    this.where = el("small", "", card);
    this.text = el("textarea", "", card); this.text.rows = 3; this.text.placeholder = "Example: Socrates is floating above the truck";
    const row = el("div", "dev-note-row", card);
    const ok = el("button", "ok", row, "SAVE BUG"); ok.type = "button"; ok.addEventListener("click", () => this.closeNote(true));
    const no = el("button", "", row, "CANCEL"); no.type = "button"; no.addEventListener("click", () => this.closeNote(false));
    box.addEventListener("keydown", (e) => e.stopPropagation()); // typing must not reach the game
    this.text.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); this.closeNote(false); }
      else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); this.closeNote(true); }
    });
    // Clicks here must never fire the hero's gun.
    for (const n of [bar, box]) for (const ev of ["mousedown", "mouseup", "pointerdown", "touchstart", "touchend"]) n.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  }

  setOn(v) { DEV.on = Boolean(v); save(ON_KEY, DEV.on); }

  // Called every frame; only touches the page when something changed.
  sync(mode) {
    const key = `${DEV.on}|${mode}|${this.notes.length}|${DEV.saves}`;
    if (key === this.key) return;
    this.key = key;
    const inPlay = mode === "playing";
    this.bar.classList.toggle("hidden", !DEV.on || mode === "devnote" || mode === "settings");
    this.skipBtn.classList.toggle("hidden", !inPlay);
    this.finishBtn.classList.toggle("hidden", !inPlay);
    this.bugBtn.classList.toggle("hidden", mode === "title");
    this.reportBtn.classList.toggle("hidden", !this.notes.length || inPlay);
    this.reportBtn.textContent = `📄 SAVE REPORT (${this.notes.length})`;
    this.title.textContent = `DEV  //  DEATHS ${DEV.saves}  //  BUGS ${this.notes.length}`;
  }

  openNote() {
    if (!DEV.on || !this.box.classList.contains("hidden")) return;
    const src = this.hooks.canvas, c = document.createElement("canvas");
    c.width = 640; c.height = Math.round((640 * src.height) / src.width);
    let image = "";
    try { c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); image = c.toDataURL("image/jpeg", 0.62); } catch {}
    this.draft = { ...this.hooks.describe(), errors: [...recentErrors], image, at: new Date().toLocaleString() };
    this.shot.src = image; this.shot.classList.toggle("hidden", !image);
    this.where.textContent = this.draft.where;
    this.text.value = "";
    this.hooks.freeze();
    this.box.classList.remove("hidden");
    this.text.focus();
  }

  closeNote(keep) {
    if (this.box.classList.contains("hidden")) return;
    if (keep) {
      this.draft.note = this.text.value.trim() || "(no description)";
      this.notes.push(this.draft);
      if (this.notes.length > MAX_NOTES) this.notes.shift();
      // Phone storage is small: if it fills up, drop the oldest pictures but keep every note.
      for (let i = 0; !save(NOTES_KEY, this.notes) && i < this.notes.length; i++) this.notes[i].image = "";
    }
    this.text.blur();
    this.box.classList.add("hidden");
    this.hooks.unfreeze();
  }

  download() {
    const rows = this.notes.map((n, i) => `<section><h2>${i + 1}. ${esc(n.note)}</h2><p>${esc(n.where)}</p><p>${esc(n.detail)} | ${esc(n.at)}</p>${n.errors.length ? `<pre>${esc(n.errors.join("\n"))}</pre>` : ""}${n.image ? `<img src="${n.image}">` : ""}</section>`).join("\n");
    const html = `<!doctype html><meta charset="utf-8"><title>Captain Cockatoo bug report</title><style>body{font:16px/1.5 system-ui;max-width:760px;margin:24px auto;padding:0 16px}img{max-width:100%;border-radius:8px}section{border-top:1px solid #ccc;padding:12px 0}pre{white-space:pre-wrap;font-size:12px}</style><h1>Captain Cockatoo bug report</h1><p>${this.notes.length} bugs. Would have died ${DEV.saves} times this session.</p>\n${rows}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = "CC-bug-report.html";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    this.askClear();
  }

  askClear() {
    if (this.clearBtn) return;
    this.clearBtn = el("button", "", this.bar, "🗑 CLEAR LOGGED BUGS"); this.clearBtn.type = "button";
    this.clearBtn.addEventListener("click", () => { this.notes = []; save(NOTES_KEY, []); this.clearBtn.remove(); this.clearBtn = null; });
  }
}
