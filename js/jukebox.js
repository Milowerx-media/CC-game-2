// The jukebox in The Rusty Tap and every shop. It plays songs by Mile Zero, the owner's band.
//
// TO ADD A SONG: put the mp3 in assets/music/mile_zero/ and add one line to that album's songs, like this:
//   { title: "Song Name", file: "song_name.mp3" },
// The first song on each CD always plays. The rest unlock when the player finds that CD in the game.

import { sound } from "./audio.js?v=171";
import { DEV } from "./devmode.js?v=171";

export const ALBUMS = [
  { id: "cd_american_dream", title: "MY AMERICAN DREAM", art: "american_dream", songs: [
    { title: "Long Haul", file: "dream_01_long_haul.mp3" },
    { title: "Desire", file: "dream_02_desire.mp3" },
    { title: "Feed the Need", file: "dream_03_feed_the_need.mp3" },
    { title: "Getting Around My Fortune's Backhand", file: "dream_04_getting_around_my_fortune_s_backhand.mp3" },
    { title: "My American Dream", file: "dream_05_my_american_dream.mp3" },
    { title: "Just No Going Home Again", file: "dream_06_just_no_going_home_again.mp3" },
    { title: "You Let It Get Away", file: "dream_07_you_let_it_get_away.mp3" },
    { title: "Walking Away", file: "dream_08_walking_away.mp3" },
    { title: "RED", file: "dream_09_red.mp3" },
    { title: "WHITE", file: "dream_10_white.mp3" },
    { title: "BLUE", file: "dream_11_blue.mp3" },
    { title: "Alive", file: "dream_12_alive.mp3" },
    { title: "A Way to Win", file: "dream_13_a_way_to_win.mp3" },
  ] },
  { id: "cd_love_and_anger", title: "LOVE AND ANGER", art: "love_and_anger", songs: [
    { title: "Reminisce", file: "love_01_reminisce.mp3" },
    { title: "I Miss You", file: "love_02_i_miss_you.mp3" },
    { title: "Silver Lining", file: "love_03_silver_lining.mp3" },
    { title: "Tick Tock", file: "love_04_tick_tock.mp3" },
    { title: "Darkest Days", file: "love_05_darkest_days.mp3" },
    { title: "Skeleton Key", file: "love_06_skeleton_key.mp3" },
    { title: "Ace in the Hole", file: "love_07_ace_in_the_hole.mp3" },
    { title: "Ode (To My Usb Drive)", file: "love_08_ode_to_my_usb_drive.mp3" },
    { title: "The Law of Love", file: "love_09_the_law_of_love.mp3" },
  ] },
  { id: "cd_the_distance", title: "THE DISTANCE", art: "the_distance", songs: [
    { title: "Day by Day", file: "distance_01_day_by_day.mp3" },
    { title: "For Whom", file: "distance_02_for_whom.mp3" },
    { title: "Hey Hey Hey (That's Just Me)", file: "distance_03_hey_hey_hey_that_s_just_me.mp3" },
    { title: "Eye", file: "distance_04_eye.mp3" },
    { title: "Home", file: "distance_05_home.mp3" },
    { title: "Pyrrhic Victory", file: "distance_06_pyrrhic_victory.mp3" },
    { title: "Shaking Off Shadows", file: "distance_07_shaking_off_shadows.mp3" },
    { title: "And I Want to Know Why", file: "distance_08_and_i_want_to_know_why.mp3" },
    { title: "Make Believe", file: "distance_09_make_believe.mp3" },
    { title: "Zombified", file: "distance_10_zombified.mp3" },
  ] },
  { id: "game", title: "GAME TUNES", band: "CAPTAIN COCKATOO", songs: [
    { title: "Ground Zero Action", track: "action" }, { title: "Wasteland Blues", track: "wasteland" },
    { title: "Clockwork Cyber", track: "cyber" }, { title: "Boss Fight", track: "boss" }
  ] }
];

const KEY = "cc_mile_zero_cds_v1";
let found = new Set();
try { found = new Set(JSON.parse(window.localStorage.getItem(KEY) || "[]")); } catch {}

export const hasFoundCd = (id) => found.has(id);
export function markCdFound(id) { // remembered for good, even if you sell the CD or start a new game
  const isNew = !found.has(id);
  found.add(id);
  try { window.localStorage.setItem(KEY, JSON.stringify([...found])); } catch {}
  return isNew;
}

const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; };

export class Jukebox {
  constructor(parent, onClose) {
    this.onClose = onClose; this.album = 0; this.row = 0; this.playing = null; this.navHeld = 0;
    this.root = el("div", "overlay hidden", parent); this.root.id = "jukebox-overlay";
  }

  get open() { return !this.root.classList.contains("hidden"); }
  locked(a, i) { return a.id !== "game" && i > 0 && !found.has(a.id) && !DEV.on; }

  show() {
    if (this.playing) { this.album = this.playing.a; this.row = this.playing.i; }
    this.root.classList.remove("hidden"); this.draw(); sound.playUiSelect();
  }
  hide() { this.root.classList.add("hidden"); }

  draw() {
    const r = this.root; r.replaceChildren();
    const box = el("div", "juke-box", r);
    el("div", "juke-head", box, "WASTELAND JUKEBOX");
    const row = el("div", "juke-albums", box);
    ALBUMS.forEach((a, i) => {
      const b = el("button", `juke-album${i === this.album ? " on" : ""}`, row); b.type = "button";
      if (a.art) { const im = el("img", "", b); im.src = `assets/albums/${a.art}.webp?v=171`; im.alt = a.title; } else el("div", "juke-note", b, "♫");
      el("span", "", b, a.title);
      if (a.id !== "game") el("small", found.has(a.id) ? "got" : "", b, found.has(a.id) ? "CD FOUND" : "CD NOT FOUND");
      b.addEventListener("click", () => { this.album = i; this.row = 0; sound.playUiSelect(); this.draw(); });
    });
    const a = ALBUMS[this.album];
    el("div", "juke-title", box, `${a.band || "MILE ZERO"}: ${a.title}`);
    const list = el("div", "juke-songs", box);
    if (!a.songs.length) el("div", "juke-empty", list, "No songs on this one yet.");
    a.songs.forEach((s, i) => {
      const on = this.playing && this.playing.a === this.album && this.playing.i === i, lock = this.locked(a, i);
      const b = el("button", `juke-song${i === this.row ? " sel" : ""}${on ? " on" : ""}${lock ? " locked" : ""}`, list); b.type = "button";
      el("i", "", b, on ? "▶" : lock ? "🔒" : `${i + 1}`); el("span", "", b, s.title);
      if (lock) el("small", "", b, "Find the CD");
      b.addEventListener("click", () => { this.row = i; this.play(this.album, i); });
      if (i === this.row && b.scrollIntoView) requestAnimationFrame(() => b.scrollIntoView({ block: "nearest" }));
    });
    const foot = el("div", "juke-foot", box);
    const p = this.playing; el("div", "juke-now", foot, p ? `NOW PLAYING: ${ALBUMS[p.a].songs[p.i].title}` : "PICK A SONG. IT KEEPS PLAYING WHEN YOU LEAVE.");
    const stop = el("button", "", foot, "STOP  (X)"); stop.type = "button"; stop.disabled = !p; stop.addEventListener("click", () => this.stop());
    const close = el("button", "", foot, "CLOSE  (B)"); close.type = "button"; close.addEventListener("click", () => this.onClose());
  }

  play(ai, i) {
    const a = ALBUMS[ai], s = a.songs[i];
    if (!s) return;
    if (this.locked(a, i)) { sound.playDeflect(); return; }
    this.playing = { a: ai, i };
    sound.jukePlay({ key: s.track || `mz_${s.file}`, url: s.file ? `assets/music/mile_zero/${s.file}?v=171` : null, onEnd: () => this.next() });
    if (this.open) this.draw();
  }
  next() { // plays through the album, then starts over
    const p = this.playing; if (!p) return;
    const a = ALBUMS[p.a];
    for (let k = 1; k <= a.songs.length; k++) { const i = (p.i + k) % a.songs.length; if (!this.locked(a, i)) { this.play(p.a, i); return; } }
  }
  stop() { this.playing = null; sound.jukeStop(); if (this.open) this.draw(); }

  move(dx, dy) {
    if (dx) { this.album = (this.album + dx + ALBUMS.length) % ALBUMS.length; this.row = 0; }
    const n = ALBUMS[this.album].songs.length;
    if (dy && n) this.row = (this.row + dy + n) % n;
    sound.playUiSelect(); this.draw();
  }
  key(code) {
    if (code === "ArrowLeft" || code === "KeyA") this.move(-1, 0);
    else if (code === "ArrowRight" || code === "KeyD") this.move(1, 0);
    else if (code === "ArrowUp" || code === "KeyW") this.move(0, -1);
    else if (code === "ArrowDown" || code === "KeyS") this.move(0, 1);
    else if (code === "Enter" || code === "Space" || code === "KeyE") this.play(this.album, this.row);
    else if (code === "KeyX") this.stop();
    else if (code === "Escape" || code === "KeyB") this.onClose();
  }
  pad(x, y, a, stop, back) {
    const dir = Math.abs(x) > 0.5 ? (x > 0 ? 1 : 2) : Math.abs(y) > 0.5 ? (y > 0 ? 3 : 4) : 0;
    if (dir && dir !== this.navHeld) this.move(dir === 1 ? 1 : dir === 2 ? -1 : 0, dir === 3 ? 1 : dir === 4 ? -1 : 0);
    this.navHeld = dir;
    if (back) this.onClose(); else if (a) this.play(this.album, this.row); else if (stop) this.stop();
  }
}
