// Studio-grade procedural Web Audio SFX & dynamic 4-track soundtrack engine
// Master bus compression + subtle ruined-city room reverb + layered foley synthesis
// + Smoothly crossfading MP3 soundtrack (Action, Wasteland, Boss, Cyber) with dialogue ducking

const MUSIC_TRACKS = {
  action: "assets/music/theme_action.mp3?v=68",
  wasteland: "assets/music/theme_wasteland.mp3?v=68",
  boss: "assets/music/theme_boss.mp3?v=68",
  cyber: "assets/music/theme_cyber.mp3?v=68"
};

const MUSIC_MUTE_STORAGE_KEY = "cc_game_music_muted_v1";
const AUDIO_VOLS_STORAGE_KEY = "cc_game_audio_vols_v1";

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.reverbSend = null;
    this.distortionCurve = null;
    this.noiseWhite = null;
    this.noisePink = null;

    this.muted = false;
    this.sfxMuted = false;
    this.musicMuted = false;
    this.masterVol = 1.0;
    this.musicVol = 0.85;
    this.sfxVol = 1.0;
    try {
      this.musicMuted = window.localStorage.getItem(MUSIC_MUTE_STORAGE_KEY) === "1";
      this.sfxMuted = window.localStorage.getItem("cc_game_sfx_muted_v1") === "1";
      const vols = JSON.parse(window.localStorage.getItem(AUDIO_VOLS_STORAGE_KEY) || "{}");
      if (typeof vols.master === "number") this.masterVol = Math.max(0, Math.min(1, vols.master));
      if (typeof vols.music === "number") this.musicVol = Math.max(0, Math.min(1, vols.music));
      if (typeof vols.sfx === "number") this.sfxVol = Math.max(0, Math.min(1, vols.sfx));
    } catch {}

    this.unlocked = false;
    this.musicTimer = null;
    this.beatStep = 0;
    this.bossMode = false;
    this.interiorMode = false;

    // Real MP3 soundtrack state
    this.tracks = {};
    this.activeTrackKey = null;
    this.desiredTrackKey = "action";
    this.desiredBaseVol = 0.34;
    this.musicPaused = false;
    this.ducked = false;
    this.duckUntil = 0;
    this.fadeTimer = null;
    this.useProceduralFallback = false;
    this._hiddenPaused = false;

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this._hiddenPaused = true;
          this._pauseAllTracks();
          if (this.ctx && this.ctx.state === "running") {
            this.ctx.suspend().catch(() => {});
          }
        } else if (this._hiddenPaused) {
          this._hiddenPaused = false;
          if (this.ctx && this.ctx.state !== "running" && !this.musicPaused) {
            this.ctx.resume().catch(() => {});
          }
          if (this.unlocked && !this.muted && !this.musicMuted && !this.musicPaused) {
            this._ensureTrackPlaying(this.desiredTrackKey, false);
          }
        }
      });
    }
  }

  unlock() {
    this.unlocked = true;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this._initBus();
        this._loadPunches(); this._loadMagic();
      }
    }
    if (this.ctx && this.ctx.state !== "running") {
      this.ctx.resume().catch(() => {});
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92 * this.masterVol, this.ctx.currentTime, 0.01);
    }
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.sfxMuted ? 0 : this.sfxVol, this.ctx.currentTime, 0.01);
    }
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(this.musicMuted ? 0 : 0.72 * this.musicVol, this.ctx.currentTime, 0.01);
    }
    this._startFadeLoop();
    if (!this.muted && !this.musicMuted && !this.musicPaused && !this.useProceduralFallback) {
      this._ensureTrackPlaying(this.desiredTrackKey, false);
    } else if (this.useProceduralFallback && !this.musicTimer) {
      this.startMusicLoop();
    }
  }

  _initBus() {
    const ctx = this.ctx;

    // Master dynamics compressor keeps layered impacts punchy & prevents clipping
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, ctx.currentTime);
    comp.knee.setValueAtTime(16, ctx.currentTime);
    comp.ratio.setValueAtTime(5, ctx.currentTime);
    comp.attack.setValueAtTime(0.003, ctx.currentTime);
    comp.release.setValueAtTime(0.14, ctx.currentTime);

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.92 * this.masterVol;
    this.master.connect(comp).connect(ctx.destination);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = this.sfxMuted ? 0 : this.sfxVol;
    this.sfxBus.connect(this.master);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = this.musicMuted ? 0 : 0.72 * this.musicVol;
    this.musicBus.connect(this.master);

    // Subtle synthesized short-room / street-canyon reverb for cinematic depth
    const convolver = ctx.createConvolver();
    const irLen = Math.floor(ctx.sampleRate * 0.42);
    const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < irLen; i++) {
        const decay = Math.pow(1 - i / irLen, 3.1);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    convolver.buffer = ir;

    const revFilter = ctx.createBiquadFilter();
    revFilter.type = "lowpass";
    revFilter.frequency.value = 2600;

    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.24;
    this.reverbSend.connect(convolver).connect(revFilter).connect(this.master);

    // Cached reusable noise buffers (2 seconds each)
    this.noiseWhite = this._makeWhiteNoise(2.0);
    this.noisePink = this._makePinkNoise(2.0);
    this.distortionCurve = this._makeSoftClipCurve(28);
    this._tidyAfterSounds(ctx);
  }

  // Every sound is a little chain of parts plugged into the mixer. Browsers don't reliably throw the parts away while they
  // are still plugged in, so memory crept up with every shot. When a sound's last source ends, unplug its whole chain.
  _tidyAfterSounds(ctx) {
    const keep = new Set([this.master, this.sfxBus, this.musicBus, this.reverbSend, ctx.destination]);
    const info = new WeakMap(); // part -> { outs, live: sources still feeding it }
    const track = (node) => {
      const it = { outs: [], live: 0 }; info.set(node, it);
      const plug = node.connect;
      node.connect = function (to, ...rest) { it.outs.push(to); return plug.call(node, to, ...rest); };
      return node;
    };
    const downstream = (node, seen = new Set()) => {
      const it = info.get(node);
      if (it) for (const o of it.outs) if (!keep.has(o) && info.has(o) && !seen.has(o)) { seen.add(o); downstream(o, seen); }
      return seen;
    };
    for (const make of ["createGain", "createBiquadFilter", "createWaveShaper", "createStereoPanner", "createDelay"]) {
      if (typeof ctx[make] !== "function") continue;
      const orig = ctx[make].bind(ctx);
      ctx[make] = (...a) => track(orig(...a));
    }
    for (const make of ["createOscillator", "createBufferSource"]) {
      const orig = ctx[make].bind(ctx);
      ctx[make] = (...a) => {
        const src = track(orig(...a)), start = src.start;
        src.start = (...b) => {
          const chain = downstream(src);
          for (const n of chain) info.get(n).live++;
          src.addEventListener("ended", () => {
            try { src.disconnect(); } catch { /* already unplugged */ }
            for (const n of chain) { const it = info.get(n); if (it && --it.live <= 0) { try { n.disconnect(); } catch { /* fine */ } it.outs.length = 0; } }
          }, { once: true });
          return start.apply(src, b);
        };
        return src;
      };
    }
  }

  _makeWhiteNoise(seconds) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  _makePinkNoise(seconds) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.12;
      b6 = white * 0.115926;
    }
    return buf;
  }

  _makeSoftClipCurve(amount = 24) {
    const n = 512;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  _vary(val, pct = 0.07) {
    return val * (1 + (Math.random() * 2 - 1) * pct);
  }

  _playNoise(buf, t, dur, filterType, freqStart, freqEnd, q, volStart, volEnd = 0.001, sendRev = false) {
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const maxOffset = Math.max(0.01, buf.duration - dur - 0.02);
    const offset = Math.random() * maxOffset;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(30, freqStart), t);
    if (freqEnd && freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t + dur);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.0001, volStart), t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volEnd), t + dur);

    src.connect(filter).connect(gain);
    gain.connect(this.sfxBus);
    if (sendRev && this.reverbSend) gain.connect(this.reverbSend);

    src.start(t, offset, dur + 0.01);
  }

  _saveVolumes() {
    try {
      const prev = JSON.parse(window.localStorage.getItem(AUDIO_VOLS_STORAGE_KEY) || "{}");
      window.localStorage.setItem(AUDIO_VOLS_STORAGE_KEY, JSON.stringify({
        ...prev,
        master: this.masterVol,
        music: this.musicVol,
        sfx: this.sfxVol
      }));
    } catch {}
  }

  setMasterVolume(v) {
    this.masterVol = Math.max(0, Math.min(1, Number(v) || 0));
    this._saveVolumes();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92 * this.masterVol, this.ctx.currentTime, 0.02);
    }
    return this.masterVol;
  }

  setMusicVolume(v) {
    this.musicVol = Math.max(0, Math.min(1, Number(v) || 0));
    this._saveVolumes();
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(this.musicMuted ? 0 : 0.72 * this.musicVol, this.ctx.currentTime, 0.02);
    }
    if (this.musicVol <= 0.001) {
      this._pauseAllTracks();
    } else if (this.unlocked && !this.muted && !this.musicMuted && !this.musicPaused && !this.useProceduralFallback) {
      this._ensureTrackPlaying(this.desiredTrackKey, false);
    }
    return this.musicVol;
  }

  setSfxVolume(v) {
    this.sfxVol = Math.max(0, Math.min(1, Number(v) || 0));
    this._saveVolumes();
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.sfxMuted ? 0 : this.sfxVol, this.ctx.currentTime, 0.02);
    }
    return this.sfxVol;
  }

  toggleSfxMute() {
    this.sfxMuted = !this.sfxMuted;
    try {
      window.localStorage.setItem("cc_game_sfx_muted_v1", this.sfxMuted ? "1" : "0");
    } catch {}
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.sfxMuted ? 0 : this.sfxVol, this.ctx.currentTime, 0.02);
    }
    return this.sfxMuted;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92 * this.masterVol, this.ctx.currentTime, 0.02);
    }
    if (this.muted) {
      this._pauseAllTracks();
    } else if (this.unlocked && !this.musicMuted && !this.musicPaused && !this.useProceduralFallback) {
      this._ensureTrackPlaying(this.desiredTrackKey, false);
    }
    return this.muted;
  }

  toggleMusicMute() {
    this.musicMuted = !this.musicMuted;
    try {
      window.localStorage.setItem(MUSIC_MUTE_STORAGE_KEY, this.musicMuted ? "1" : "0");
    } catch {}
    if (this.musicMuted) {
      this._pauseAllTracks();
    } else if (this.unlocked && !this.muted && !this.useProceduralFallback) {
      this._ensureTrackPlaying(this.desiredTrackKey, false);
    }
    return this.musicMuted;
  }

  setMusicDuck(active) {
    this.ducked = !!active;
  }

  duckForSpeech(seconds = 2.6) {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    this.duckUntil = Math.max(this.duckUntil, now + seconds * 1000);
  }

  setBossMode(active) {
    const wasBoss = this.bossMode;
    this.bossMode = !!active;
    if (this.bossMode && !wasBoss) {
      // Restart boss anthem from 0:00 so the epic orchestral build-up hits every showdown!
      this.playTrack("boss", 0.44, true);
    }
  }

  setInteriorMode(active) {
    this.interiorMode = !!active;
  }

  syncMusicContext({ mode = "playing", levelIndex = 0, bossMode = false, interiorMode = false, dialogueOpen = false, keepPaused = false } = {}) {
    this.bossMode = !!bossMode;
    this.interiorMode = !!interiorMode;
    this.ducked = !!dialogueOpen;

    let key = "action";
    let vol = 0.4;
    let restart = false;

    if (mode === "title" || mode === "scores") {
      key = "action";
      vol = 0.3;
    } else if (mode === "story") {
      key = "wasteland";
      vol = 0.24;
    } else if (mode === "levelcomplete") {
      key = "action";
      vol = 0.07; // out of the fanfare's way
    } else if (mode === "victory") {
      key = "action";
      vol = 0.36;
    } else if (mode === "gameover") {
      key = "wasteland";
      vol = 0.18;
    } else if (interiorMode || mode === "interior") {
      key = "wasteland";
      vol = 0.26;
    } else if (bossMode) {
      key = "boss";
      vol = 0.44;
    } else if (levelIndex >= 3) {
      // Levels 4 & 5: Clockwork Foundry & Sky-Fortress Citadel
      key = "cyber";
      vol = 0.4;
    } else if (levelIndex === 1 || levelIndex === 2) {
      // Levels 2 & 3: Subway Depths & Rustwater Docks
      key = "wasteland";
      vol = 0.38;
    } else {
      // Level 1: Ground Zero Boulevard
      key = "action";
      vol = 0.4;
    }

    // A song picked on the jukebox replaces the soundtrack until you stop it. Boss fights and cut scenes keep their own music.
    if (mode === "title") this.jukeStop();
    if (this.juke && (key !== "boss" || this.juke.key === "boss") && !["title", "scores", "story", "levelcomplete", "victory", "gameover"].includes(mode)) {
      key = this.juke.key; vol = 0.55;
    }

    if (mode === "paused" || keepPaused) {
      this.musicPaused = true;
      for (const el of Object.values(this.tracks)) {
        if (el && !el.paused) {
          try {
            el.pause();
          } catch {}
        }
      }
      return;
    }
    this.musicPaused = false;
    if (this.ctx && this.ctx.state !== "running" && this.unlocked) {
      this.ctx.resume().catch(() => {});
    }
    if (mode === "pipboy") {
      vol *= 0.62;
    }

    this.playTrack(key, vol, restart);
  }

  jukePlay({ key, url, onEnd }) {
    if (url) MUSIC_TRACKS[key] = url;
    if (this.juke) this.jukeStop();
    this.juke = { key };
    this.musicPaused = false;
    const t = this._getOrCreateTrack(key);
    if (t && url) { t.loop = false; t.onended = () => { if (this.juke && this.juke.key === key) onEnd(); }; }
    this.unlock();
    this.desiredTrackKey = null;
    this.playTrack(key, 0.55, true);
  }

  jukeStop() {
    const j = this.juke;
    this.juke = null;
    if (j && this.tracks[j.key]) { try { this.tracks[j.key].pause(); } catch {} }
  }

  playTrack(trackKey, baseVol = 0.4, restartFromZero = false) {
    if (!MUSIC_TRACKS[trackKey]) return;
    const changing = this.desiredTrackKey !== trackKey;
    this.desiredTrackKey = trackKey;
    this.desiredBaseVol = baseVol;

    if (restartFromZero && this.tracks[trackKey]) {
      try {
        this.tracks[trackKey].currentTime = 0;
      } catch {}
    }

    if (this.unlocked && !this.muted && !this.musicMuted && !this.useProceduralFallback) {
      if (changing || restartFromZero || !this.activeTrackKey) {
        this._ensureTrackPlaying(trackKey, restartFromZero);
      }
    }
  }

  _getOrCreateTrack(trackKey) {
    if (this.tracks[trackKey]) return this.tracks[trackKey];
    const url = MUSIC_TRACKS[trackKey];
    if (!url || typeof Audio === "undefined") return null;

    const el = new Audio(url);
    el.loop = true;
    el.preload = "none";
    el.volume = 0;
    try {
      el.playsInline = true;
    } catch {}
    el.addEventListener("error", () => {
      if (trackKey.startsWith("mz_")) { if (this.juke && this.juke.key === trackKey) this.juke = null; return; } // a missing song must not kill the soundtrack
      // Gracefully fall back to procedural Web Audio synth if MP3 fails to load
      if (this.desiredTrackKey === trackKey && !this.useProceduralFallback) {
        this.useProceduralFallback = true;
        if (this.unlocked && !this.musicTimer) this.startMusicLoop();
      }
    });
    this.tracks[trackKey] = el;
    return el;
  }

  _ensureTrackPlaying(trackKey, restartFromZero = false) {
    if (!trackKey || this.muted || this.musicMuted || this._hiddenPaused) return;
    const el = this._getOrCreateTrack(trackKey);
    if (!el) return;

    this.activeTrackKey = trackKey;
    if (restartFromZero) {
      try {
        el.currentTime = 0;
      } catch {}
    }
    if (el.paused) {
      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Autoplay may wait until next direct pointer/key gesture — unlock() will retry
        });
      }
    }
  }

  _pauseAllTracks() {
    for (const el of Object.values(this.tracks)) {
      if (!el) continue;
      try {
        el.volume = 0;
        if (!el.paused) el.pause();
      } catch {}
    }
  }

  _startFadeLoop() {
    if (this.fadeTimer) return;
    this.fadeTimer = window.setInterval(() => {
      if (this.useProceduralFallback) return;
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      const speechDucked = now < this.duckUntil;
      const duckFactor = this.ducked ? 0.52 : speechDucked ? 0.58 : 1.0;
      const targetVol = this.fanfare || this.muted || this.musicMuted || this.musicPaused || this._hiddenPaused || this.masterVol <= 0.001 || this.musicVol <= 0.001
        ? 0
        : Math.max(0, Math.min(1, this.desiredBaseVol * duckFactor * this.masterVol * this.musicVol));

      const fadeStep = 0.028; // Smooth ~0.9s crossfade at 60ms interval
      for (const [key, el] of Object.entries(this.tracks)) {
        if (!el) continue;
        const isTarget = key === this.desiredTrackKey && targetVol > 0;
        const goal = isTarget ? targetVol : 0;

        if (isTarget && el.paused && this.unlocked && !this.muted && !this.musicMuted && !this.musicPaused && !this._hiddenPaused) {
          this._ensureTrackPlaying(key, false);
        }

        const cur = el.volume;
        if (Math.abs(cur - goal) <= fadeStep) {
          try { el.volume = goal; } catch {}
          if (goal === 0 && !el.paused) {
            try {
              el.pause();
            } catch {}
          }
        } else if (cur < goal) {
          try { el.volume = Math.min(1, cur + fadeStep); } catch {}
        } else {
          const nextVol = Math.max(0, cur - fadeStep);
          try { el.volume = nextVol; } catch {}
          // iOS Safari keeps HTMLAudioElement.volume read-only at 1.0!
          // If volume refused to drop while fading out to 0, pause immediately so tracks NEVER stack!
          if (goal === 0 && Math.abs(el.volume - cur) < 0.001 && !el.paused) {
            try {
              el.pause();
            } catch {}
          }
        }
      }
    }, 60);
  }

  // === MOVEMENT FOLEY ===

  playJump(isDouble = false) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;

    // 1. Crisp athletic launch thump + pitch spring
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isDouble ? "triangle" : "sine";
    osc.frequency.setValueAtTime(this._vary(isDouble ? 240 : 145, 0.05), t);
    osc.frequency.exponentialRampToValueAtTime(this._vary(isDouble ? 760 : 410, 0.05), t + 0.11);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(isDouble ? 0.22 : 0.19, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.17);

    // 2. Wing / air-burst whoosh (stronger and brighter on double-jump!)
    this._playNoise(
      this.noisePink,
      t,
      isDouble ? 0.16 : 0.1,
      "bandpass",
      isDouble ? 1300 : 750,
      isDouble ? 3400 : 1450,
      1.4,
      isDouble ? 0.26 : 0.14,
      0.001,
      isDouble
    );

    if (isDouble) {
      // Bright harmonic sparkle for mid-air double jump
      const chime = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      chime.type = "sine";
      chime.frequency.setValueAtTime(660, t + 0.02);
      chime.frequency.exponentialRampToValueAtTime(1180, t + 0.15);
      cg.gain.setValueAtTime(0.11, t + 0.02);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      chime.connect(cg).connect(this.sfxBus);
      if (this.reverbSend) cg.connect(this.reverbSend);
      chime.start(t + 0.02);
      chime.stop(t + 0.19);
    }
  }

  playLand() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Heavy boot/talon impact thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(this._vary(128, 0.08), t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.095);
    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.12);

    // Concrete gravel crunch
    this._playNoise(this.noisePink, t, 0.09, "bandpass", 950, 320, 0.9, 0.2, 0.001);
  }

  playStep(interior = false) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    if (interior) {
      // Soft hollow wooden / concrete indoor floor tap
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(this._vary(155, 0.12), t);
      osc.frequency.exponentialRampToValueAtTime(62, t + 0.045);
      gain.gain.setValueAtTime(0.085, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.055);
      this._playNoise(this.noisePink, t, 0.035, "bandpass", this._vary(680, 0.15), 320, 1.8, 0.06, 0.001);
    } else {
      // Gritty rubble street bootstep
      this._playNoise(this.noisePink, t, 0.05, "bandpass", this._vary(820, 0.16), 360, 1.1, 0.1, 0.001);
      const thud = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(this._vary(98, 0.1), t);
      thud.frequency.exponentialRampToValueAtTime(40, t + 0.04);
      tg.gain.setValueAtTime(0.075, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      thud.connect(tg).connect(this.sfxBus);
      thud.start(t);
      thud.stop(t + 0.05);
    }
  }

  playLadderStep() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Metallic steel-rung clank (inharmonic pair)
    [590, 1460].forEach((base, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(this._vary(base, 0.08), t);
      osc.frequency.exponentialRampToValueAtTime(base * 0.85, t + 0.065);
      gain.gain.setValueAtTime(idx === 0 ? 0.1 : 0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.075);
    });
    this._playNoise(this.noiseWhite, t, 0.03, "highpass", 2200, 1500, 0.8, 0.06, 0.001);
  }

  playDash() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Jet-wing air slice whoosh
    this._playNoise(this.noisePink, t, 0.2, "bandpass", 2400, 380, 1.3, 0.34, 0.001, true);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.16);
    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  playJetThrust() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Warm steampunk brass-nozzle rocket jet pulse!
    this._playNoise(this.noisePink, t, 0.13, "bandpass", this._vary(540, 0.12), 240, 0.9, 0.16, 0.008);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(this._vary(88, 0.08), t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 0.11);
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.125);
  }

  // === COMBAT & WEAPONS ===

  playBlaster(isTriple = false) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;

    // 1. Chest-punch kinetic recoil thump
    const kick = this.ctx.createOscillator();
    const kg = this.ctx.createGain();
    kick.type = "sine";
    kick.frequency.setValueAtTime(this._vary(190, 0.06), t);
    kick.frequency.exponentialRampToValueAtTime(42, t + 0.075);
    kg.gain.setValueAtTime(0.32, t);
    kg.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    kick.connect(kg).connect(this.sfxBus);
    kick.start(t);
    kick.stop(t + 0.09);

    // 2. Resonant plasma bolt sweep through soft-clipper
    const osc = this.ctx.createOscillator();
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.distortionCurve;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 2.6;
    filter.frequency.setValueAtTime(this._vary(2200, 0.07), t);
    filter.frequency.exponentialRampToValueAtTime(380, t + 0.12);

    const og = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(this._vary(isTriple ? 1120 : 960, 0.06), t);
    osc.frequency.exponentialRampToValueAtTime(165, t + 0.125);
    og.gain.setValueAtTime(0.2, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.135);

    osc.connect(shaper).connect(filter).connect(og);
    og.connect(this.sfxBus);
    if (this.reverbSend) og.connect(this.reverbSend);
    osc.start(t);
    osc.stop(t + 0.14);

    // 3. Crisp tactical muzzle crack & bolt snap
    this._playNoise(this.noiseWhite, t, 0.055, "bandpass", 2800, 1200, 0.9, 0.24, 0.001, true);

    if (isTriple) {
      // Extra overdrive harmonic shimmer for Triple Blaster
      const ov = this.ctx.createOscillator();
      const ovg = this.ctx.createGain();
      ov.type = "triangle";
      ov.frequency.setValueAtTime(this._vary(1580, 0.05), t);
      ov.frequency.exponentialRampToValueAtTime(420, t + 0.11);
      ovg.gain.setValueAtTime(0.11, t);
      ovg.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      ov.connect(ovg).connect(this.sfxBus);
      ov.start(t);
      ov.stop(t + 0.125);
    }
  }

  // Mike's two punch recordings, picked at random (never the same one three times running).
  _loadPunches() {
    if (this.punches || !this.ctx) return;
    this.punches = [];
    [1, 2].forEach((n) => fetch(`assets/sfx/punch_${n}.mp3?v=572`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no))).then((b) => this.punches.push(b)).catch(() => {}));
  }
  // The magic: short pieces cut from the owner's sound files (assets/sfx/magic_*.mp3)
  _loadMagic() {
    if (this.magic || !this.ctx) return;
    this.magic = {};
    ["shot", "poof", "burst", "arrive", "super", "free1", "free2", "free3", "mist"].forEach((n) => fetch(`assets/sfx/magic_${n}.mp3?v=572`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no))).then((b) => { this.magic[n] = b; }).catch(() => {}));
  }
  _magic(n, vol = 0.5, rate = 1, vary = 0.05, dur = 0) {
    if (this.muted || !this.ctx) return false;
    this._loadMagic(); const b = this.magic[n]; if (!b) return false;
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = b; src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = vol;
    if (dur) { g.gain.setValueAtTime(vol, t + dur * 0.5); g.gain.linearRampToValueAtTime(0, t + dur); }
    src.connect(g).connect(this.sfxBus); src.start(); if (dur) src.stop(t + dur + 0.02);
    return true;
  }
  // One voice for every gun
  playMagic(kind) {
    if (this.muted || !this.ctx) return;
    if (kind === "mist") { this._mist(); return; }
    let ok = true;
    if (kind === "wind") ok = this._magic("shot", 0.42, 1);
    else if (kind === "ribbon") ok = this._magic("shot", 0.36, 1.42);
    else if (kind === "orb") { ok = this._magic("poof", 0.62, 0.92); this._magic("shot", 0.24, 0.66); }
    else if (kind === "curl") { ok = this._magic("poof", 0.44, 1.65, 0.16); this._magic("shot", 0.2, 1.15, 0.12); }
    else if (kind === "spark") { ok = this._magic("shot", 0.34, 1.75, 0.08); this._tones("triangle", [[1568, 0, 0.05, 0.03], [2093, 0.035, 0.06, 0.025]], 0.4); }
    else if (kind === "star") { ok = this._magic("burst", 0.5, 1.12, 0.05, 0.55); this._magic("poof", 0.55, 0.78); }
    else if (kind === "phoenix") { ok = this._magic("shot", 0.36, 0.86); this._tones("triangle", [[1047, 0, 0.08, 0.05], [1319, 0.05, 0.08, 0.05], [1568, 0.1, 0.16, 0.045]], 0.6); }
    else if (kind === "comet") { ok = this._magic("burst", 0.8, 0.82, 0.03); this._magic("poof", 0.8, 0.6); }
    if (!ok) this._tones("triangle", [[880, 0, 0.06, 0.08], [1320, 0.03, 0.08, 0.06]], 0.6);
  }
  // The homemade guns, made out of simple tones and noise
  playGadget(kind) {
    if (this.muted || !this.ctx) return; const t = this.ctx.currentTime; if (kind === "boing") { if (t - (this.lastBoing || 0) < 0.05) return; this.lastBoing = t; }
    const slide = (type, a, b, d, v, at = 0) => { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(this._vary(a, 0.05), t + at); o.frequency.exponentialRampToValueAtTime(b, t + at + d); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(g).connect(this.sfxBus); o.start(t + at); o.stop(t + at + d + 0.02); };
    if (kind === "zap") { this._playNoise(this.noiseWhite, t, 0.16, "bandpass", 3800, 900, 1.2, 0.4, 0.001); slide("sawtooth", 1900, 90, 0.17, 0.12); slide("square", 90, 140, 0.13, 0.07); }
    else if (kind === "record") { slide("triangle", 420, 1150, 0.16, 0.16); slide("sine", 1150, 500, 0.2, 0.08, 0.12); this._playNoise(this.noiseWhite, t, 0.12, "bandpass", 2400, 4200, 2, 0.14, 0.004); }
    else if (kind === "bubble") { slide("sine", 240, 780, 0.13, 0.24); slide("sine", 420, 1200, 0.09, 0.1, 0.07); }
    else if (kind === "gum") { slide("sine", 620, 180, 0.09, 0.26); this._playNoise(this.noisePink, t, 0.05, "lowpass", 1500, 500, 0.8, 0.25, 0.001); }
    else if (kind === "boing") slide("sine", 300 + Math.random() * 160, 760, 0.07, 0.07);
    else if (kind === "frost") { this._playNoise(this.noiseWhite, t, 0.26, "highpass", 5200, 2600, 0.8, 0.22, 0.004); this._tones("sine", [[2093, 0, 0.12, 0.05], [2637, 0.04, 0.12, 0.05], [3136, 0.08, 0.2, 0.04]], 0.7); }
    else if (kind === "horn") { slide("sawtooth", 150, 116, 0.42, 0.2); slide("sawtooth", 226, 174, 0.42, 0.13); slide("square", 75, 58, 0.45, 0.13); this._playNoise(this.noisePink, t, 0.3, "lowpass", 900, 200, 0.7, 0.4, 0.004); }
  }
  playMagicHit() { const n = this.ctx ? this.ctx.currentTime : 0; if (n - (this.lastSoft || 0) < 0.05) return; this.lastSoft = n; this._magic("poof", 0.3, 1.9, 0.12, 0.2); }
  playVortex() { // swirls up, spins, and lets go
    if (this.muted || !this.ctx) return; this._magic("arrive", 0.6, 1.25, 0.02); this._magic("mist", 0.3, 0.55, 0, 1.2);
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(48, t); o.frequency.exponentialRampToValueAtTime(150, t + 1.05); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.5); g.gain.linearRampToValueAtTime(0, t + 1.08); o.connect(g).connect(this.sfxBus); o.start(t); o.stop(t + 1.1);
    setTimeout(() => this.playMagicBoom(), 1040);
  }
  // A real gun, for the insects in the buildings
  playGunshot(big = false) {
    if (this.muted || !this.ctx) return; const t = this.ctx.currentTime;
    this._playNoise(this.noiseWhite, t, 0.035, "highpass", 2600, 1500, 0.7, big ? 0.6 : 0.5, 0.001); // the crack
    this._playNoise(this.noisePink, t, big ? 0.3 : 0.2, "lowpass", 2400, 260, 0.8, big ? 0.75 : 0.6, 0.001, true); // the bang, rolling down the hallway
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(this._vary(big ? 150 : 180, 0.08), t); o.frequency.exponentialRampToValueAtTime(38, t + 0.1); g.gain.setValueAtTime(big ? 0.6 : 0.46, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13); o.connect(g).connect(this.sfxBus); o.start(t); o.stop(t + 0.14);
    this._tones("square", [[2900 + Math.random() * 500, 0.16 + Math.random() * 0.05, 0.02, 0.012]], 0.3); // the shell on the floor
  }
  playMagicBoom() { this._magic("free3", 0.95, 0.72, 0.03); this._magic("burst", 0.55, 0.9, 0.03); }
  // The mist hisses for as long as the trigger is held
  _mist() {
    this._loadMagic(); const b = this.magic && this.magic.mist, t = this.ctx.currentTime; if (!b) return;
    if (!this.mistOn || t > this.mistOn.end) {
      const src = this.ctx.createBufferSource(), g = this.ctx.createGain(); src.buffer = b; src.loop = true; src.loopStart = 1.5; src.loopEnd = 3; src.playbackRate.value = 1.15;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42, t + 0.06); src.connect(g).connect(this.sfxBus); src.start(t, 1.5); this.mistOn = { src, g, end: 0 };
    }
    const m = this.mistOn; m.end = t + 0.42; m.g.gain.cancelScheduledValues(t + 0.06); m.g.gain.setValueAtTime(0.42, t + 0.14); m.g.gain.linearRampToValueAtTime(0, t + 0.4); m.src.stop(m.end);
  }
  playPunch() {
    if (this.muted || !this.ctx) return;
    this._loadPunches();
    if (!this.punches || !this.punches.length) { this.playPunchSwing(); return; }
    let i = Math.floor(Math.random() * this.punches.length);
    if (this.lastPunch && this.lastPunch[0] === i && this.lastPunch[1] === i) i = (i + 1) % this.punches.length;
    this.lastPunch = [i, this.lastPunch ? this.lastPunch[0] : -1];
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = this.punches[i]; src.playbackRate.value = 0.94 + Math.random() * 0.12; g.gain.value = 0.8;
    src.connect(g).connect(this.sfxBus); src.start();
  }

  playPunchSwing() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Snappy martial-arts air whip
    this._playNoise(this.noisePink, t, 0.13, "bandpass", 420, 1650, 1.6, 0.28, 0.001);
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = "triangle";
    body.frequency.setValueAtTime(this._vary(210, 0.08), t);
    body.frequency.exponentialRampToValueAtTime(72, t + 0.11);
    bg.gain.setValueAtTime(0.14, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    body.connect(bg).connect(this.sfxBus);
    body.start(t);
    body.stop(t + 0.125);
  }

  playHit(heavy = false) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const dur = heavy ? 0.22 : 0.14;

    // 1. Sub-bass body impact
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(this._vary(heavy ? 145 : 175, 0.07), t);
    sub.frequency.exponentialRampToValueAtTime(32, t + dur);
    sg.gain.setValueAtTime(heavy ? 0.42 : 0.3, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.01);
    sub.connect(sg).connect(this.sfxBus);
    sub.start(t);
    sub.stop(t + dur + 0.02);

    // 2. Crunchy saturated midrange smack
    const mid = this.ctx.createOscillator();
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.distortionCurve;
    const mg = this.ctx.createGain();
    mid.type = "sawtooth";
    mid.frequency.setValueAtTime(this._vary(heavy ? 240 : 310, 0.08), t);
    mid.frequency.exponentialRampToValueAtTime(58, t + dur * 0.75);
    mg.gain.setValueAtTime(heavy ? 0.2 : 0.14, t);
    mg.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.8);
    mid.connect(shaper).connect(mg).connect(this.sfxBus);
    mid.start(t);
    mid.stop(t + dur);

    // 3. Sharp slap crack transient
    this._playNoise(this.noiseWhite, t, heavy ? 0.1 : 0.065, "bandpass", 1900, 620, 0.85, heavy ? 0.34 : 0.24, 0.001, true);
  }

  playDeflect() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Metallic plasma ricochet ping!
    [1320, 2180].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(this._vary(f, 0.05), t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.14);
      gain.gain.setValueAtTime(idx === 0 ? 0.2 : 0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.23);
    });
    this._playNoise(this.noiseWhite, t, 0.045, "highpass", 3200, 1800, 1.0, 0.16, 0.001);
  }

  playCrateBreak() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Staggered splintering wood + debris crunch
    [0, 0.028, 0.062].forEach((offset, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(this._vary(260 - i * 48, 0.14), t + offset);
      osc.frequency.exponentialRampToValueAtTime(65, t + offset + 0.075);
      gain.gain.setValueAtTime(0.24 - i * 0.04, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.085);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(t + offset);
      osc.stop(t + offset + 0.09);
    });
    this._playNoise(this.noiseWhite, t, 0.16, "bandpass", 1500, 420, 0.85, 0.3, 0.001, true);
  }

  playExplosion(big = false) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const dur = big ? 0.78 : 0.4;

    // 1. White-hot detonation crack
    this._playNoise(this.noiseWhite, t, 0.055, "highpass", 1100, 400, 0.7, big ? 0.42 : 0.3, 0.001, true);

    // 2. Massive rolling fireball roar
    this._playNoise(this.noisePink, t, dur, "lowpass", big ? 920 : 1150, 68, 1.1, big ? 0.52 : 0.38, 0.001, true);

    // 3. Deep seismic sub-boom
    const sub = this.ctx.createOscillator();
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.distortionCurve;
    const sg = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(big ? 115 : 142, t);
    sub.frequency.exponentialRampToValueAtTime(22, t + dur * 0.9);
    sg.gain.setValueAtTime(big ? 0.46 : 0.34, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + dur);
    sub.connect(shaper).connect(sg).connect(this.sfxBus);
    if (this.reverbSend) sg.connect(this.reverbSend);
    sub.start(t);
    sub.stop(t + dur + 0.02);

    // 4. Secondary debris crackle pops
    if (big) {
      [0.14, 0.25, 0.39].forEach((off) => {
        this._playNoise(this.noiseWhite, t + off, 0.06, "bandpass", this._vary(1100, 0.3), 380, 1.2, 0.16, 0.001, true);
      });
    }
  }

  playLaser() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Menacing FM-modulated alien/clockwork enemy bolt (distinct from hero blaster)
    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    carrier.type = "sawtooth";
    carrier.frequency.setValueAtTime(this._vary(720, 0.07), t);
    carrier.frequency.exponentialRampToValueAtTime(165, t + 0.14);

    mod.type = "square";
    mod.frequency.setValueAtTime(185, t);
    modGain.gain.setValueAtTime(140, t);
    modGain.gain.exponentialRampToValueAtTime(15, t + 0.13);

    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    mod.connect(modGain).connect(carrier.frequency);
    carrier.connect(gain).connect(this.sfxBus);
    carrier.start(t);
    mod.start(t);
    carrier.stop(t + 0.16);
    mod.stop(t + 0.16);
  }

  playShieldBlock() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Sci-fi hexagonal force-field deflection chime + electric spark
    [520, 780, 1170].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, t + 0.22);
      gain.gain.setValueAtTime(0.16 - idx * 0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.3);
    });
    this._playNoise(this.noiseWhite, t, 0.1, "bandpass", 3400, 1200, 2.0, 0.18, 0.001, true);
  }

  playPlayerHurt() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Heavy armor crunch + downward alarm grunt
    this.playHit(true);
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.exponentialRampToValueAtTime(180, t + 0.26);

    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(215, t);
    osc.frequency.linearRampToValueAtTime(130, t + 0.11);
    osc.frequency.linearRampToValueAtTime(74, t + 0.27);
    gain.gain.setValueAtTime(0.24, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.29);

    osc.connect(filter).connect(gain).connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  // === DOORS, DIALOGUE, UI & REWARDS ===

  playDoorEnter() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // 1. Heavy steel latch click + door swing creak
    this._playNoise(this.noiseWhite, t, 0.035, "bandpass", 2400, 900, 1.5, 0.2, 0.001);
    const creak = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    creak.type = "sawtooth";
    creak.frequency.setValueAtTime(180, t + 0.02);
    creak.frequency.linearRampToValueAtTime(255, t + 0.16);
    const cf = this.ctx.createBiquadFilter();
    cf.type = "bandpass";
    cf.frequency.value = 540;
    cf.Q.value = 4.5;
    cg.gain.setValueAtTime(0.09, t + 0.02);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    creak.connect(cf).connect(cg).connect(this.sfxBus);
    creak.start(t + 0.02);
    creak.stop(t + 0.19);

    // 2. Warm trader-shop doorway bell chime!
    [783.99, 1046.5].forEach((freq, i) => {
      const bell = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bell.type = "sine";
      bell.frequency.setValueAtTime(freq, t + 0.07 + i * 0.075);
      bg.gain.setValueAtTime(0.14, t + 0.07 + i * 0.075);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.45 + i * 0.075);
      bell.connect(bg).connect(this.sfxBus);
      if (this.reverbSend) bg.connect(this.reverbSend);
      bell.start(t + 0.07 + i * 0.075);
      bell.stop(t + 0.48 + i * 0.075);
    });
  }

  playDoorExit() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Street wind rush + heavy door thud shut
    this._playNoise(this.noisePink, t, 0.22, "bandpass", 700, 1400, 1.0, 0.2, 0.001, true);
    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = "sine";
    thud.frequency.setValueAtTime(112, t + 0.09);
    thud.frequency.exponentialRampToValueAtTime(38, t + 0.21);
    tg.gain.setValueAtTime(0.26, t + 0.09);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    thud.connect(tg).connect(this.sfxBus);
    thud.start(t + 0.09);
    thud.stop(t + 0.23);
  }

  playTalkBlip(pitch = 1.0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Expressive warm character chatter chirp
    const base = 340 * pitch;
    [0, 0.048].forEach((off, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(this._vary(base * (i === 0 ? 1 : 1.18), 0.08), t + off);
      osc.frequency.exponentialRampToValueAtTime(base * (i === 0 ? 1.14 : 0.96), t + off + 0.055);
      gain.gain.setValueAtTime(0.12, t + off);
      gain.gain.exponentialRampToValueAtTime(0.001, t + off + 0.065);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(t + off);
      osc.stop(t + off + 0.07);
    });
  }

  playUiSelect() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 0.06);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.09);
    this._playNoise(this.noiseWhite, t, 0.018, "highpass", 2800, 2800, 1.0, 0.08, 0.001);
  }

  playPowerup() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Lush rising heroic synth-brass arpeggio with shimmer!
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, i) => {
      const start = t + i * 0.052;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2800, start);
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 1.005, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(start);
      osc2.start(start);
      osc.stop(start + 0.36);
      osc2.stop(start + 0.36);
    });
  }

  playPickup(isHealth = false) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = isHealth ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 987.77];
    notes.forEach((freq, i) => {
      const start = t + i * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isHealth ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(isHealth ? 0.16 : 0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (isHealth ? 0.26 : 0.16));
      osc.connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  }

  // Short tones for the warnings and rewards in js/feel.js. notes: [Hz, start, length, volume]
  _tones(type, notes, slide = 1) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    for (const [hz, at, len, vol] of notes) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(), f = this._vary(hz, 0.015);
      o.type = type; o.frequency.setValueAtTime(f, t + at); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + at + len);
      g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(0.001, t + at + len);
      o.connect(g).connect(this.sfxBus); o.start(t + at); o.stop(t + at + len + 0.02);
    }
  }
  // Radio static with somebody talking under it. clear: 0 = nothing but noise, 1 = nearly clean.
  playStatic(len, clear = 0) {
    if (this.muted || !this.ctx || !this.noiseWhite) return;
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(), v = 0.16 - clear * 0.11;
    src.buffer = this.noiseWhite; src.loop = true; f.type = "bandpass"; f.frequency.value = 1700; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(v, t + 0.06);
    for (let k = 0.15; k < len - 0.2; k += 0.11) g.gain.setValueAtTime(v * (0.35 + Math.random() * 0.9), t + k);
    g.gain.linearRampToValueAtTime(0.001, t + len); src.connect(f).connect(g).connect(this.sfxBus); src.start(t); src.stop(t + len + 0.05);
    this._tones("sine", [[1240, 0, 0.09, 0.05], [2100, 0.05, 0.06, 0.03]], 1.4);
  }
  // Rain on the street, louder and softer with the storm (0 = off).
  setRain(power) {
    if (power > 0) this._loadThunder();
    if (!this.ctx || !this.noisePink) return;
    const want = this.muted ? 0 : power, t = this.ctx.currentTime;
    if (!this._rain) {
      if (want <= 0.01) return;
      const src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), hi = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      src.buffer = this.noisePink; src.loop = true; f.type = "highpass"; f.frequency.value = 900; hi.type = "lowpass"; hi.frequency.value = 6500; g.gain.value = 0;
      src.connect(f).connect(hi).connect(g).connect(this.sfxBus); src.start(); this._rain = { src, g };
    }
    this._rain.g.gain.setTargetAtTime(want * 0.13, t, 0.25);
    if (want <= 0) { const r = this._rain; this._rain = null; r.src.stop(t + 1.6); }
  }
  // Real thunder, six recordings Mike picked (assets/sfx/thunder_1..5 are claps, 6 is one long roll), never the same one twice in a row.
  _loadThunder() { if (this.claps || !this.ctx) return; this.claps = {}; for (let n = 1; n <= 6; n++) fetch(`assets/sfx/thunder_${n}.mp3?v=572`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no))).then((b) => { this.claps[n] = b; }).catch(() => {}); }
  playThunder(power = 1) {
    if (this.muted || !this.ctx) return;
    this._loadThunder(); const have = Object.keys(this.claps).filter((n) => n !== this.lastClap && (n !== "6" || !(this.ctx.currentTime < (this.rollTill || 0))));
    if (have.length) {
      const n = have[Math.floor(Math.random() * have.length)], src = this.ctx.createBufferSource(), g = this.ctx.createGain(), pan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null; this.lastClap = n; if (n === "6") this.rollTill = this.ctx.currentTime + 20;
      src.buffer = this.claps[n]; src.playbackRate.value = 0.9 + Math.random() * 0.2; g.gain.value = (n === "6" ? 0.75 : 0.5) * (0.45 + 0.55 * power); src.connect(g); if (pan) { pan.pan.value = Math.random() * 1.2 - 0.6; g.connect(pan).connect(this.sfxBus); } else g.connect(this.sfxBus); src.start(); return;
    }
    const t = this.ctx.currentTime, v = 0.35 + 0.65 * power;
    this._playNoise(this.noiseWhite, t, 0.12, "highpass", 900, 300, 0.6, 0.13 * v, 0.001, true);
    this._playNoise(this.noisePink, t + 0.05, 1.5, "lowpass", 420, 90, 0.8, 0.5 * v, 0.001, true);
    [0.5, 0.95, 1.5].forEach((o, i) => this._playNoise(this.noisePink, t + o + Math.random() * 0.15, 1.3, "lowpass", 190, 55, 0.9, (0.42 - i * 0.1) * v, 0.001, true));
  }
  // The giant robots
  playStomp(v = 1) { if (this.muted || !this.ctx) return; const t = this.ctx.currentTime; this._playNoise(this.noisePink, t, 0.5, "lowpass", 260, 45, 0.9, 0.85 * v, 0.001, true); this._tones("sine", [[62, 0, 0.42, 0.5 * v], [41, 0.03, 0.6, 0.35 * v]], 0.55); this._playNoise(this.noiseWhite, t + 0.02, 0.12, "bandpass", 1500, 500, 1, 0.12 * v, 0.001); }
  playMechHit(v = 1, dull = false) { if (this.muted || !this.ctx) return; const t = this.ctx.currentTime, k = Math.min(1.4, 0.5 + v * 0.6); this._playNoise(this.noiseWhite, t, 0.09, "bandpass", 2600, 700, 0.8, 0.4 * k, 0.001); this._playNoise(this.noisePink, t, 0.55, "lowpass", 520, 60, 0.9, 0.9 * k, 0.001, true); if (!dull) this._tones("square", [[196, 0, 0.5, 0.05 * k], [311, 0.01, 0.42, 0.04 * k], [523, 0.015, 0.3, 0.03 * k], [741, 0.02, 0.22, 0.02 * k]], 0.96); this._tones("sine", [[70, 0, 0.4, 0.5 * k]], 0.5); }
  playMechGun() { if (this.muted || !this.ctx) return; const t = this.ctx.currentTime; this._playNoise(this.noiseWhite, t, 0.09, "bandpass", this._vary(1300, 0.1), 300, 0.9, 0.24, 0.001); this._tones("triangle", [[150, 0, 0.1, 0.2]], 0.4); }
  playMechBeam(len = 1.4) { if (this.muted || !this.ctx) return; const t = this.ctx.currentTime; this._playNoise(this.noisePink, t, len, "bandpass", 500, 1400, 0.8, 0.6, 0.05, true); this._tones("sawtooth", [[55, 0, len, 0.16], [82, 0, len, 0.12], [110, 0.05, len, 0.08]], 1.5); }
  playCrumble(len = 1.6) { if (this.muted || !this.ctx) return; const t = this.ctx.currentTime; this._playNoise(this.noisePink, t, len, "lowpass", 700, 80, 0.7, 0.9, 0.001, true); for (let i = 0; i < 12; i++) this._playNoise(this.noiseWhite, t + Math.random() * len * 0.8, 0.07 + Math.random() * 0.1, "bandpass", 500 + Math.random() * 1800, 200, 1.2, 0.05 + Math.random() * 0.12, 0.001); }
  // Mud closing over something big.
  playGurgle(len) {
    if (this.muted || !this.ctx || !this.noisePink) return;
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    src.buffer = this.noisePink; src.loop = true; f.type = "bandpass"; f.Q.value = 5; f.frequency.setValueAtTime(420, t); g.gain.setValueAtTime(0.001, t);
    for (let k = 0; k < len; k += 0.09) { f.frequency.linearRampToValueAtTime(130 + Math.random() * 330 * (1 - k / len * 0.6), t + k + 0.05); g.gain.linearRampToValueAtTime(0.55 + Math.random() * 0.45, t + k + 0.03); g.gain.linearRampToValueAtTime(0.18, t + k + 0.085); }
    g.gain.linearRampToValueAtTime(0.001, t + len + 0.12); src.connect(f).connect(g).connect(this.sfxBus); src.start(t); src.stop(t + len + 0.2);
  }
  playWake() { const n = 1 + ((this.freeN = (this.freeN || 0) + 1) % 3); if (this._magic(`free${n}`, 0.85, 1, 0.04)) return; this._tones("square", [[1240, 0, 0.05, 0.08], [880, 0.05, 0.07, 0.07]]); this._tones("triangle", [[523, 0.12, 0.1, 0.1], [784, 0.2, 0.16, 0.1]]); } // helmet pops off, somebody wakes up
  // Somebody is free: ta-da-da-DAAA with a crackle of party poppers. full = false is just a little chime, for when several wake up at once.
  playFreed(full) {
    if (!full) { this._tones("triangle", [[1047, 0, 0.09, 0.08], [1319, 0.07, 0.16, 0.08]]); return; }
    this._tones("sawtooth", [[523, 0, 0.1, 0.06], [523, 0.12, 0.08, 0.06], [659, 0.22, 0.1, 0.06], [784, 0.34, 0.5, 0.07], [1047, 0.34, 0.5, 0.05]]);
    this._tones("triangle", [[523, 0, 0.1, 0.11], [523, 0.12, 0.08, 0.11], [659, 0.22, 0.1, 0.11], [784, 0.34, 0.55, 0.12], [1047, 0.34, 0.55, 0.1], [1319, 0.36, 0.5, 0.06]]);
    this._tones("square", [[2400, 0.02, 0.03, 0.03], [1900, 0.09, 0.03, 0.03], [2700, 0.17, 0.03, 0.025]], 0.3);
  }
  playTeleport(out) { this._tones("sawtooth", out ? [[1500, 0, 0.09, 0.05], [900, 0.07, 0.1, 0.05], [420, 0.15, 0.2, 0.06]] : [[320, 0, 0.1, 0.05], [760, 0.08, 0.1, 0.05], [1650, 0.16, 0.24, 0.05]]); }
  playInstall() { this.playShieldBlock(); this._tones("triangle", [[392, 0.18, 0.2, 0.12], [523, 0.32, 0.2, 0.12], [784, 0.46, 0.5, 0.13]]); }
  playPowerUp() { this._tones("sawtooth", [[60, 0, 2.6, 0.12]], 3.2); this._tones("triangle", [[262, 1.4, 1.6, 0.1], [392, 1.7, 1.6, 0.1], [523, 2.0, 1.8, 0.1]]); }
  // Helicopter blades: thump thump thump, coming closer.
  playRotor(len) {
    if (this.muted || !this.ctx || !this.noisePink) return;
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    src.buffer = this.noisePink; src.loop = true; f.type = "lowpass"; f.frequency.value = 340; g.gain.setValueAtTime(0.001, t);
    for (let k = 0; k < len; k += 0.105) { const v = 0.75 * Math.min(1, k / 2.5 + 0.1) * Math.min(1, (len - k) / 1.5); g.gain.setValueAtTime(Math.max(0.001, v), t + k); g.gain.exponentialRampToValueAtTime(Math.max(0.0008, v * 0.12), t + k + 0.095); }
    src.connect(f).connect(g).connect(this.sfxBus); src.start(t); src.stop(t + len + 0.1);
  }
  playWarning() { this._tones("square", [[620, 0, 0.09, 0.07], [620, 0.13, 0.12, 0.08]]); }
  playOpening() { this._tones("triangle", [[784, 0, 0.12, 0.13], [1175, 0.09, 0.2, 0.13]]); }
  playShieldBreak() { this._tones("sawtooth", [[900, 0, 0.18, 0.1], [1340, 0.02, 0.22, 0.07], [210, 0, 0.26, 0.2]], 0.45); this.playCrateBreak(); }
  // One note higher for every kill in the streak, up a cheerful scale.
  playStreak(n) { const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; this._tones("triangle", [[440 * Math.pow(2, scale[Math.min(scale.length - 1, n - 2)] / 12), 0.04, 0.17, 0.11]]); }

  playCheckpoint() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Radio beacon lock + warm triumphant triad
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      const start = t + idx * 0.068;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
      osc.connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(start);
      osc.stop(start + 0.34);
    });
  }

  // A creature bellows: a growl that opens up and sinks, with breath in it. pitch 1 is a big dog, 0.6 is a rhino.
  playCreature(pitch = 1, vol = 1) {
    if (this.muted || !this.ctx) return; const t = this.ctx.currentTime, d = 0.95 / Math.sqrt(pitch), out = this.ctx.createGain(), f = this.ctx.createBiquadFilter(), sh = this.ctx.createWaveShaper(); sh.curve = this.distortionCurve;
    f.type = "bandpass"; f.Q.value = 1.1; f.frequency.setValueAtTime(260 * pitch, t); f.frequency.linearRampToValueAtTime(820 * pitch, t + d * 0.3); f.frequency.exponentialRampToValueAtTime(200 * pitch, t + d);
    out.gain.setValueAtTime(0.001, t); out.gain.linearRampToValueAtTime(0.5 * vol, t + 0.07); out.gain.setValueAtTime(0.5 * vol, t + d * 0.5); out.gain.exponentialRampToValueAtTime(0.001, t + d);
    const shake = this.ctx.createOscillator(), depth = this.ctx.createGain(), am = this.ctx.createGain(); shake.type = "triangle"; shake.frequency.setValueAtTime(34, t); shake.frequency.linearRampToValueAtTime(21, t + d); depth.gain.value = 0.45; am.gain.value = 0.55; shake.connect(depth).connect(am.gain); shake.start(t); shake.stop(t + d);
    for (const [m, v] of [[1, 0.5], [1.49, 0.3], [0.5, 0.45]]) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = "sawtooth"; g.gain.value = v; o.frequency.setValueAtTime(this._vary(92 * pitch * m, 0.05), t); o.frequency.linearRampToValueAtTime(138 * pitch * m, t + d * 0.25); o.frequency.exponentialRampToValueAtTime(58 * pitch * m, t + d); o.connect(g).connect(sh); o.start(t); o.stop(t + d + 0.02); }
    sh.connect(am).connect(f).connect(out).connect(this.sfxBus); if (this.reverbSend) out.connect(this.reverbSend);
    this._playNoise(this.noisePink, t, d * 0.8, "bandpass", 700 * pitch, 300 * pitch, 0.9, 0.22 * vol, 0.001);
  }

  playBossRoar() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Menacing warlord brass-horn + sub rumble!
    [73.42, 110.0, 146.83].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this.distortionCurve;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(680, t);
      filter.frequency.exponentialRampToValueAtTime(160, t + 0.9);
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq * 1.04, t);
      osc.frequency.linearRampToValueAtTime(freq * 0.88, t + 0.9);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.12, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      osc.connect(shaper).connect(filter).connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(t);
      osc.stop(t + 0.98);
    });
    this._playNoise(this.noisePink, t, 0.75, "lowpass", 420, 80, 1.0, 0.22, 0.001, true);
  }

  playSuperMove(charId = "cockatoo") {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    this._magic("burst", 0.6, 1); this._magic("free1", 0.5, 0.9);
    // Dramatic power-surge sub-drop + heroic synth chord + signature FX!
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(160, t);
    sub.frequency.exponentialRampToValueAtTime(34, t + 0.35);
    sg.gain.setValueAtTime(0.42, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    sub.connect(sg).connect(this.sfxBus);
    sub.start(t);
    sub.stop(t + 0.4);

    const chord =
      charId === "petra"
        ? [587.33, 880, 1174.66, 1479.98]
        : charId === "socrates"
          ? [293.66, 440, 587.33, 880]
          : [440, 659.25, 880, 1318.51];
    chord.forEach((f, idx) => {
      const start = t + idx * 0.035;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(3200, start);
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(filter).connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(start);
      osc.stop(start + 0.48);
    });

    this._playNoise(this.noisePink, t, 0.38, "bandpass", 650, 2600, 1.2, 0.3, 0.001, true);
  }

  // v1.3: heavy hit for words slamming onto the screen
  playCutSlam(big = false) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(big ? 150 : 190, t); o.frequency.exponentialRampToValueAtTime(big ? 34 : 52, t + 0.32);
    g.gain.setValueAtTime(big ? 0.5 : 0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + (big ? 0.55 : 0.3));
    o.connect(g).connect(this.sfxBus); o.start(t); o.stop(t + 0.6);
    this._playNoise(this.noiseWhite, t, big ? 0.16 : 0.08, "highpass", 900, 300, 0.7, big ? 0.24 : 0.15, 0.001, big);
  }

  // v1.3: the LEVEL COMPLETE fanfare. Snare pickup, brass call, big held chord. About four seconds.
  // The big one: a minute of orchestra (made with Gemini). It plays as long as the screen is up and fades when you move on.
  playLevelFanfare() {
    if (this.muted) return;
    this.stopLevelFanfare(0);
    const vol = Math.min(1, 0.95 * this.masterVol * Math.max(this.musicMuted ? 0 : this.musicVol, 0));
    if (vol <= 0.01) { this.playShortFanfare(); return; }
    const a = new Audio("assets/music/level_complete.mp3?v=572"); a.volume = vol; this.fanfare = a; // the street music goes quiet while this is set
    const fail = () => { if (this.fanfare === a) { this.fanfare = null; this.playShortFanfare(); } };
    a.onerror = fail; a.onended = () => { if (this.fanfare === a) this.fanfare = null; };
    const p = a.play(); if (p && p.catch) p.catch(fail);
  }
  stopLevelFanfare(sec = 0.7) {
    const a = this.fanfare; this.fanfare = null; if (!a) return;
    a.onerror = a.onended = null; const v = a.volume; let k = 1;
    if (!sec) { a.pause(); return; }
    const id = setInterval(() => { k -= 0.05 / sec; if (k <= 0) { clearInterval(id); a.pause(); } else a.volume = v * k; }, 50);
  }
  playShortFanfare() {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + 0.05;
    const brass = (f, at, dur, vol) => {
      for (const [mul, type, k] of [[1, "sawtooth", 1], [1.004, "sawtooth", 0.7], [0.5, "triangle", 0.8]]) {
        const o = this.ctx.createOscillator(), lp = this.ctx.createBiquadFilter(), g = this.ctx.createGain(), s = t0 + at;
        o.type = type; o.frequency.value = f * mul;
        lp.type = "lowpass"; lp.Q.value = 1.1; lp.frequency.setValueAtTime(500, s); lp.frequency.linearRampToValueAtTime(3000, s + 0.05); lp.frequency.linearRampToValueAtTime(1500, s + dur);
        g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol * k, s + 0.025); g.gain.setValueAtTime(vol * k * 0.82, s + dur * 0.65); g.gain.exponentialRampToValueAtTime(0.0008, s + dur);
        o.connect(lp).connect(g).connect(this.sfxBus); if (this.reverbSend) g.connect(this.reverbSend);
        o.start(s); o.stop(s + dur + 0.05);
      }
    };
    const snare = (at, v) => this._playNoise(this.noiseWhite, t0 + at, 0.09, "highpass", 1500, 900, 0.7, v, 0.001, true);
    for (let i = 0; i < 5; i++) snare(i * 0.045, 0.05 + i * 0.022);
    const G4 = 392, C5 = 523.25, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5;
    brass(G4, 0.22, 0.14, 0.055); brass(G4, 0.36, 0.1, 0.05); brass(C5, 0.48, 0.24, 0.07); snare(0.22, 0.12); snare(0.48, 0.16);
    brass(E5, 0.74, 0.13, 0.06); brass(C5, 0.88, 0.1, 0.05); brass(G5, 1.0, 0.36, 0.075); snare(0.74, 0.12); snare(1.0, 0.16);
    [[220, 277.18, 440, A5], [246.94, 293.66, 392, G5]].forEach((ch, i) => ch.forEach((f) => brass(f, 1.42 + i * 0.3, 0.27, 0.036))); snare(1.42, 0.13); snare(1.72, 0.13);
    for (let i = 0; i < 6; i++) snare(1.86 + i * 0.035, 0.05 + i * 0.015);
    [130.81, 261.63, 329.63, 392, C5, E5, C6].forEach((f) => brass(f, 2.08, 1.9, 0.034)); snare(2.08, 0.24);
    this._playNoise(this.noiseWhite, t0 + 2.08, 1.5, "highpass", 5200, 3600, 0.5, 0.075, 0.001, true); // cymbal
  }

  playVictory() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Heroic dual-voice fanfare with full chord finale!
    const melody = [
      { f: 523.25, off: 0, dur: 0.16 },
      { f: 659.25, off: 0.12, dur: 0.16 },
      { f: 783.99, off: 0.24, dur: 0.18 },
      { f: 1046.5, off: 0.38, dur: 0.65 },
      { f: 783.99, off: 0.38, dur: 0.65 },
      { f: 659.25, off: 0.38, dur: 0.65 }
    ];
    for (const n of melody) {
      const start = t + n.off;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 2400;
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(n.f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + n.dur);
      osc.connect(filter).connect(gain).connect(this.sfxBus);
      if (this.reverbSend) gain.connect(this.reverbSend);
      osc.start(start);
      osc.stop(start + n.dur + 0.03);
    }
  }

  // === DYNAMIC SOUNDTRACK (STREET ACTION / BOSS BATTLE / SAFE-ZONE LOUNGE) ===

  startMusicLoop() {
    const bassPattern = [82.41, 82.41, 98.0, 82.41, 110.0, 82.41, 98.0, 73.42];
    const leadPattern = [329.63, 0, 392.0, 329.63, 440.0, 0, 392.0, 293.66];
    const bossPattern = [73.42, 73.42, 87.31, 73.42, 110.0, 103.83, 87.31, 65.41];
    const loungeChords = [
      [196.0, 246.94, 293.66],
      [174.61, 220.0, 261.63],
      [164.81, 196.0, 246.94],
      [146.83, 196.0, 220.0]
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.useProceduralFallback) return;
      if (this.muted || this.musicMuted || this.musicPaused || this._hiddenPaused || !this.ctx || this.ctx.state !== "running") return;
      const t = this.ctx.currentTime;
      const step = this.beatStep % 16;

      if (this.interiorMode) {
        // Warm, cozy safe-zone trader lounge chord pulse!
        if (step % 8 === 0) {
          const chord = loungeChords[Math.floor(this.beatStep / 8) % loungeChords.length];
          chord.forEach((freq) => {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(freq, t);
            filter.type = "lowpass";
            filter.frequency.value = 620;
            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.032, t + 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
            osc.connect(filter).connect(gain).connect(this.musicBus);
            if (this.reverbSend) gain.connect(this.reverbSend);
            osc.start(t);
            osc.stop(t + 0.98);
          });
        }
        this.beatStep++;
        return;
      }

      const pattern = this.bossMode ? bossPattern : bassPattern;

      // Gritty driving synth bass
      if (step % 2 === 0) {
        const freq = pattern[(step / 2) % pattern.length];
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(this.bossMode ? 540 : 340, t);
        filter.frequency.exponentialRampToValueAtTime(140, t + 0.2);
        gain.gain.setValueAtTime(0.062, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(filter).connect(gain).connect(this.musicBus);
        osc.start(t);
        osc.stop(t + 0.23);
      }

      // Subtle atmospheric synth lead motif on alternate bars
      if (Math.floor(this.beatStep / 16) % 2 === 1 && step % 2 === 0) {
        const lFreq = leadPattern[(step / 2) % leadPattern.length];
        if (lFreq > 0) {
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(this.bossMode ? lFreq * 0.89 : lFreq, t);
          filter.type = "lowpass";
          filter.frequency.value = 1100;
          gain.gain.setValueAtTime(0.022, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
          osc.connect(filter).connect(gain).connect(this.musicBus);
          osc.start(t);
          osc.stop(t + 0.25);
        }
      }

      // Punchy kick drum on 0, 4, 8, 12
      if (step % 4 === 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(118, t);
        osc.frequency.exponentialRampToValueAtTime(34, t + 0.1);
        gain.gain.setValueAtTime(0.095, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain).connect(this.musicBus);
        osc.start(t);
        osc.stop(t + 0.13);
      }

      // Crisp snare on 4 and 12
      if (step === 4 || step === 12) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseWhite;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1800;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.045, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        src.connect(filter).connect(gain).connect(this.musicBus);
        src.start(t, Math.random() * 1.2, 0.09);
      }

      // Subtle closed hi-hat pulse on off-beats
      if (step % 2 === 1) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseWhite;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.value = 6500;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.016, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
        src.connect(filter).connect(gain).connect(this.musicBus);
        src.start(t, Math.random() * 1.2, 0.03);
      }

      this.beatStep++;
    }, 152);
  }
}

export const sound = new SoundEngine();
