// LEVEL 3, HARBOR FIGHT: the front door. The 3D part (js/harbor/) is only downloaded when somebody is about to play it.
// If a computer or phone can't do 3D, the old side view Boat Chase (js/boatrun.js) steps in, so nobody gets stuck.
import { ART, FLIGHTS, ok } from "./skyrun.js?v=573";
import { hiPic } from "./hires.js?v=573";
let mod = null;
export function preloadHarbor() { if (!ART.harbor) ART.harbor = hiPic("assets/story/harbor.webp?v=573"); return mod || (mod = import("./harbor/harborrun.js?v=573").catch((e) => { mod = null; throw e; })); }

export class HarborRide {
  constructor(env, makeOld) { this.env = env; this.makeOld = makeOld; this.run = null; this.id = 0; }
  reset(dist, num) {
    if (!this.watch) this.watch = setInterval(() => { if (this.env.state.sky !== this) this.leave(); }, 3000); // back to the title in the middle of it: let go of the graphics memory
    if (this.run && this.run.gl) { this.run.reset(dist); return; } // trying again
    const id = ++this.id; this.run = null; this.from = dist; this.wait = 0; this.skip = false;
    const start = async () => { if (window.NO_3D) throw new Error("3D is off"); const m = await preloadHarbor(), run = new m.HarborRun(this.env); await run.load(); if (id !== this.id) { run.free(); return; } run.reset(dist); this.run = run; if (this.skip) run.arrive(); };
    start().catch((e) => { if (id !== this.id) return; console.warn("Harbor Fight needs 3D, playing the Boat Chase instead:", e.message); this.run = this.makeOld(); this.run.reset(dist >= 3000 ? FLIGHTS[3].length * 0.5 : 0, num); if (this.skip) this.run.arrive(); });
  }
  leave() { clearInterval(this.watch); this.watch = 0; this.id++; if (this.run && this.run.free) this.run.free(); this.run = null; }
  get dist() { return this.run ? this.run.dist : this.from; }
  get boss() { return this.run ? this.run.boss : null; }
  get done() { return this.run ? this.run.done : false; }
  get riders() { return this.run ? this.run.riders : []; }
  update(dt, inputs) { if (this.run) this.run.update(dt, inputs); else this.wait += dt; }
  dropBomb(r) { return this.run ? this.run.dropBomb(r) : false; }
  arrive() { if (this.run) this.run.arrive(); else this.skip = true; }
  devNextSection() { if (this.run) this.run.devNextSection(); }
  render(ctx, time, drawFX, kind) {
    if (this.run) { this.run.render(ctx, time, drawFX, kind); return; }
    const k = ctx.canvas.width / 1280; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.fillStyle = "#16242c"; ctx.fillRect(0, 0, 1280, 720);
    if (ok(ART.harbor)) ctx.drawImage(ART.harbor, 780, 0, 1102, 620, 0, 0, 1280, 720);
    if (this.wait > 0.25) { ctx.textAlign = "center"; ctx.font = "900 26px Inter, sans-serif"; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(8,14,18,0.8)"; const t = "STARTING THE ENGINES" + ".".repeat(1 + Math.floor(time * 3) % 3); ctx.strokeText(t, 640, 640); ctx.fillStyle = "#ffd166"; ctx.fillText(t, 640, 640); }
  }
}
