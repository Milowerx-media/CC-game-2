// LEVEL 8 1/2: RATINI'S RING. The boxing match (ring.html, js/ring.js) runs in its own frame on top of the game while the game itself waits.
// It gets the volume sliders, and sends back { ring: "round" | "won" | "quit" }.
export class RingBout {
  constructor() { this.frame = null; addEventListener("message", (e) => { if (!this.frame || e.source !== this.frame.contentWindow || !e.data || !e.data.ring) return; const h = this.hooks, d = e.data; if (d.ring === "round") h.round(Number(d.round) || 0); else if (d.ring === "won") { this.close(); h.won(); } else if (d.ring === "quit") { this.close(); h.quit(); } }); }
  open(round, vol, hooks) {
    this.close(); this.hooks = hooks; const f = this.frame = document.createElement("iframe"), n = (v) => Math.max(0, Math.min(1, v)).toFixed(3);
    f.id = "ring-frame"; f.title = "Ratini's Ring"; f.allow = "autoplay; gamepad; fullscreen"; f.src = `ring.html?game=1&round=${round}&sfx=${n(vol.sfx)}&music=${n(vol.music)}&voice=${n(vol.voice)}`;
    f.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000;background:#140b09"; f.onload = () => { try { f.contentWindow.focus(); } catch { /* gone already */ } };
    document.body.appendChild(f); f.focus();
  }
  pause() { if (this.frame) this.frame.contentWindow.postMessage("pause", location.origin === "null" ? "*" : location.origin); }
  close() { if (this.frame) { this.frame.remove(); this.frame = null; window.focus(); } }
}
