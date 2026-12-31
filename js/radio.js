// v3.0.20: the old radio and the shape of Caliban at his microphone. They show up whenever his private channel comes through,
// so you can see that the voice comes out of the radio. The better the tower works, the clearer the shape gets.
import { art } from "./tower.js?v=575";
const RADIO = "assets/briefing/radio.webp", MAN = "assets/briefing/caliban_silhouette.webp";
export const loadRadio = () => { art(RADIO); art(MAN); };
const pad = document.createElement("canvas"); pad.width = 520; pad.height = 400;
const mist = document.createElement("canvas"), mist2 = document.createElement("canvas"); // the same picture very small: stretched back up it is out of focus (works in every browser)

// x,y = middle of the radio's bottom edge, w = its width. t = seconds since the line started, open = mouth 0..1, clean = signal 0..1
export function drawRadio(ctx, x, y, w, t, time, open, clean, man = true) {
  const img = art(RADIO), who = art(MAN); if (!img) return;
  const inn = Math.min(1, t / 0.45), e = 1 - (1 - inn) ** 3, h = w * img.naturalHeight / img.naturalWidth, x0 = x - w / 2, y0 = y - h + (1 - e) * 70, sx = x0 + w * 0.39, sy = y0 + h * 0.62, r = w * 0.19;
  ctx.save(); ctx.globalAlpha = e;
  if (man && who) {
    const cx = x - w * 0.06, cy = y - h - w * 0.36, R = w * 0.62, lift = Math.max(0, Math.min(1, (t - 0.25) / 0.5));
    // light coming up out of the speaker
    const beam = ctx.createLinearGradient(0, sy, 0, cy); beam.addColorStop(0, `rgba(126,239,255,${(0.34 + open * 0.2) * lift})`); beam.addColorStop(1, "rgba(126,239,255,0)");
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(sx - r * 0.7, sy); ctx.lineTo(cx - R * 0.82, cy); ctx.lineTo(cx + R * 0.82, cy); ctx.lineTo(sx + r * 0.7, sy); ctx.fill();
    // the picture in the static: painted small on its own canvas, then laid in
    const g = pad.getContext("2d"), W = pad.width, H = pad.height; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
    const glow = g.createRadialGradient(W / 2, H * 0.48, 20, W / 2, H * 0.5, W * 0.5); glow.addColorStop(0, `rgba(190,250,255,${0.92 + open * 0.08})`); glow.addColorStop(0.55, "rgba(86,200,226,0.78)"); glow.addColorStop(1, "rgba(30,110,150,0)");
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    const mh = H * 0.86, mw = mh * who.naturalWidth / who.naturalHeight, nod = Math.sin(time * 1.3) * 3 + open * 3, tear = (1 - clean) * 15;
    // torn into strips that jump sideways when the signal is bad
    for (let i = 0; i < 14; i++) { const j = (Math.sin(time * (13 + i) + i * 5.1) * 0.6 + (Math.random() - 0.5)) * tear, a = i / 14; g.globalAlpha = 0.72 + clean * 0.24 - (Math.random() < 0.25 ? tear * 0.02 : 0); g.drawImage(who, 0, who.naturalHeight * a, who.naturalWidth, who.naturalHeight / 14 + 1, (W - mw) / 2 + j, H - mh + nod * (1 - a) + mh * a, mw, mh / 14 + 1); }
    g.globalAlpha = 1; g.fillStyle = "rgba(6,30,44,0.26)"; for (let i = (time * 22) % 6; i < H; i += 6) g.fillRect(0, i, W, 2);
    g.fillStyle = `rgba(220,255,255,${0.1 + (1 - clean) * 0.3})`; for (let i = 0; i < 10 + (1 - clean) * 60; i++) g.fillRect(Math.random() * W, Math.random() * H, 3 + Math.random() * 22, 2);
    g.globalCompositeOperation = "destination-in"; const m = g.createRadialGradient(W / 2, H / 2, W * 0.24, W / 2, H / 2, W * 0.49); m.addColorStop(0, "#000"); m.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = m; g.save(); g.translate(0, H * 0.115); g.scale(1, 0.77); g.fillRect(0, -H, W, H * 3); g.restore();
    ctx.globalAlpha = e * lift * (0.9 + Math.sin(time * 31) * 0.05); 
    // The picture drifts in and out of focus and never gets quite sharp. Now and then it nearly slips away.
    const drift = 0.5 + 0.5 * Math.sin(time * 0.9) * Math.sin(time * 0.37 + 1.3), slip = Math.max(0, Math.sin(time * 0.61 + 2) - 0.8) * 3, blur = Math.min(1, 0.55 + drift * 0.35 + slip * 0.3 - clean * 0.12), n = Math.round(54 - blur * 34);
    const soft = (c, k, src) => { c.width = k; c.height = Math.round(k * H / W); const q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(src, 0, 0, c.width, c.height); return c; };
    soft(mist, 130, pad); soft(mist2, n, mist); const a = ctx.globalAlpha * (1 - slip * 0.35), put = (src, dx, dy, al) => { ctx.globalAlpha = a * al; ctx.drawImage(src, cx - R + dx, cy - R * H / W + dy, R * 2, R * 2 * H / W); }, o = R / n;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; put(mist2, -o, -o, 0.9); put(mist2, o, o, 0.5); put(pad, Math.sin(time * 2.1) * 3 * blur, 0, 0.42 * (1 - blur) + 0.05); ctx.globalAlpha = e;
  }
  ctx.fillStyle = "rgba(0,0,0,0.42)"; ctx.beginPath(); ctx.ellipse(x, y - 2, w * 0.47, w * 0.035, 0, 0, 7); ctx.fill();
  const shake = open * 1.6; ctx.drawImage(img, x0 + (Math.random() - 0.5) * shake, y0 + (Math.random() - 0.5) * shake, w, h);
  ctx.globalCompositeOperation = "lighter";
  const dx = x0 + w * 0.785, dy = y0 + h * 0.52, dial = ctx.createRadialGradient(dx, dy, 2, dx, dy, w * 0.2); dial.addColorStop(0, `rgba(255,190,90,${0.34 + open * 0.3})`); dial.addColorStop(1, "rgba(255,150,50,0)"); ctx.fillStyle = dial; ctx.fillRect(dx - w * 0.2, dy - w * 0.2, w * 0.4, w * 0.4);
  // the speaker pushes rings of sound out
  for (let i = 0; i < 3; i++) { const q = (time * 1.1 + i / 3) % 1; ctx.strokeStyle = `rgba(126,239,255,${(1 - q) * open * 0.8})`; ctx.lineWidth = w * 0.012; ctx.beginPath(); ctx.arc(sx, sy, r * (0.5 + q * 1.5), 0, 7); ctx.stroke(); }
  ctx.restore();
}
