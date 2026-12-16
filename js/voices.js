// Hero Combat Quips, Recorded Voice Clip Loader, & Toggleable Speech Engine
// Automatically plays real recorded MP3/WAV clips from assets/voices/<id>.mp3 if present,
// and lets the player disable robotic browser TTS with 1 click while keeping comic bubbles!

export const COMBAT_QUIPS = {
  cockatoo: {
    start: [
      { id: "cockatoo_start_01", text: "Look at this place... somebody really forgot to take out the trash!" },
      { id: "cockatoo_start_02", text: "Time to ruffle some syndicate feathers!" }
    ],
    kill: [
      { id: "cockatoo_kill_01", text: "Tell Caliban I've got plenty more where that came from!" },
      { id: "cockatoo_kill_02", text: "Ooh, that's gonna void your warranty!" },
      { id: "cockatoo_kill_03", text: "Next time try ducking, pal!" },
      { id: "cockatoo_kill_04", text: "Don't worry—I'm sure that'll buff right out!" },
      { id: "cockatoo_kill_05", text: "Special delivery from the Feathered Freedom Fighters!" }
    ],
    combo: [
      { id: "cockatoo_combo_01", text: "Whoa, somebody call the cleanup crew—I'm on fire!" },
      { id: "cockatoo_combo_02", text: "Three-piece combo, extra crispy!" }
    ],
    hurt: [
      { id: "cockatoo_hurt_01", text: "Hey! Watch the crest—it takes two hours to style this!" },
      { id: "cockatoo_hurt_02", text: "Ow! Cheap shot, pal!" }
    ],
    powerup: [
      { id: "cockatoo_powerup_01", text: "Ooh, shiny! Don't mind if I do!" },
      { id: "cockatoo_powerup_02", text: "Now THAT'S what I call an upgrade!" }
    ],
    super: [
      { id: "cockatoo_super_01", text: "Hope you brought an umbrella—FEATHER-STORM incoming!" }
    ],
    miniboss: [
      { id: "cockatoo_miniboss_01", text: "Cute scrap-walker, Ratini! Did you build that out of a toaster?" }
    ],
    boss: [
      { id: "cockatoo_boss_01", text: "A giant robot cat? Seriously, Caliban? Compensating much?" }
    ],
    victory: [
      { id: "cockatoo_victory_01", text: "And THAT is how a cockatoo cleans up downtown!" }
    ]
  },

  socrates: {
    start: [
      { id: "socrates_start_01", text: "Hmph! Back in the Feather-Corps we cleared twice this rubble before reveille!" },
      { id: "socrates_start_02", text: "My brass leg's aching already... somebody's gonna pay for that!" }
    ],
    kill: [
      { id: "socrates_kill_01", text: "Sit down, maggot! You're dismissed!" },
      { id: "socrates_kill_02", text: "Bah! Kids today can't even take a proper brass shell!" },
      { id: "socrates_kill_03", text: "Stay down and polish my peg-leg!" },
      { id: "socrates_kill_04", text: "That's what happens when you skip basic training!" },
      { id: "socrates_kill_05", text: "Hmph! Scrap metal—just like the good old days!" }
    ],
    combo: [
      { id: "socrates_combo_01", text: "Still got it! Somebody write that down!" },
      { id: "socrates_combo_02", text: "Not bad for an old warbird with a brass leg, eh?" }
    ],
    hurt: [
      { id: "socrates_hurt_01", text: "Blast it! Right in the bad knee!" },
      { id: "socrates_hurt_02", text: "Why you little—get off my battlefield!" }
    ],
    powerup: [
      { id: "socrates_powerup_01", text: "Finally! Some proper military-grade hardware!" },
      { id: "socrates_powerup_02", text: "Now THIS has some real kick to it!" }
    ],
    super: [
      { id: "socrates_super_01", text: "INCOMING ARTILLERY! Cover your ears, rookies!" }
    ],
    miniboss: [
      { id: "socrates_miniboss_01", text: "Ratini! Get out of that rusted tin bucket before I kick a dent in it!" }
    ],
    boss: [
      { id: "socrates_boss_01", text: "A giant tin-can alley cat?! I've scrapped bigger tanks with a butter knife!" }
    ],
    victory: [
      { id: "socrates_victory_01", text: "Mission accomplished! Now somebody get me a hot mug of oil and a chair!" }
    ]
  },

  petra: {
    start: [
      { id: "petra_start_01", text: "Alright boys, try to keep up—I've got a city to save!" },
      { id: "petra_start_02", text: "Time to turn up the heat in Sector 07!" }
    ],
    kill: [
      { id: "petra_kill_01", text: "Too slow, sweetheart!" },
      { id: "petra_kill_02", text: "Boom! Put that in your syndicate report!" },
      { id: "petra_kill_03", text: "Nice try, scrap-heap—not even close!" },
      { id: "petra_kill_04", text: "Who's next? I'm just getting warmed up!" },
      { id: "petra_kill_05", text: "Don't blink—you'll miss my best move!" }
    ],
    combo: [
      { id: "petra_combo_01", text: "Unstoppable! Eat plasma dust!" },
      { id: "petra_combo_02", text: "Catch me if you can—spoiler: you can't!" }
    ],
    hurt: [
      { id: "petra_hurt_01", text: "Oh, you did NOT just scuff my boots!" },
      { id: "petra_hurt_02", text: "Big mistake, pal—now I'm mad!" }
    ],
    powerup: [
      { id: "petra_powerup_01", text: "Oh yeah—now we're talking!" },
      { id: "petra_powerup_02", text: "Ooh, this is gonna be fun!" }
    ],
    super: [
      { id: "petra_super_01", text: "Blink and you'll miss me—PHANTOM BLADE!" }
    ],
    miniboss: [
      { id: "petra_miniboss_01", text: "Aww, Ratini brought a giant toy! Let's break it!" }
    ],
    boss: [
      { id: "petra_boss_01", text: "A giant metal cat? Let's see how fast you rust, Caliban!" }
    ],
    victory: [
      { id: "petra_victory_01", text: "Flawless! Tell the syndicate Petra sends her regards!" }
    ]
  },

  betto: {
    start: [
      { id: "betto_start_01", text: "Remember: if you run faster than your problems, you're just tired AND have problems!" },
      { id: "betto_start_02", text: "Always shoot where the bad guy IS, not where he WASN'T. Write that down!" },
      { id: "betto_start_03", text: "A wise bird once told me: don't blink with your eyes open. Deep, right?" }
    ],
    kill: [
      { id: "betto_kill_01", text: "Never fight on an empty stomach—unless it's somebody else's stomach!" },
      { id: "betto_kill_02", text: "Knowledge is power! Which explains why my nightlight never turns on!" },
      { id: "betto_kill_03", text: "Confucius say: he who ducks too late gets a free haircut!" },
      { id: "betto_kill_04", text: "A bird in the hand is worth... wait, why am I holding a bird?!" },
      { id: "betto_kill_05", text: "If life gives you lemons, throw 'em at a robot and run!" }
    ],
    combo: [
      { id: "betto_combo_01", text: "Two wrongs don't make a right, but three blasts make a pile of scrap!" },
      { id: "betto_combo_02", text: "You can't spell 'victory' without 'beep'! Wait... yes you can!" }
    ],
    hurt: [
      { id: "betto_hurt_01", text: "Ow! What doesn't kill you hurts REALLY bad!" },
      { id: "betto_hurt_02", text: "Hey! Pain is just weakness leaving the... nope, that's definitely just pain!" }
    ],
    powerup: [
      { id: "betto_powerup_01", text: "Ooh! Finders keepers, losers... probably also looking for this!" },
      { id: "betto_powerup_02", text: "You know what they say: never look a gift laser in the barrel!" }
    ],
    super: [
      { id: "betto_super_01", text: "Early bird gets the worm—TURBO BIRD GETS EVERYBODY! STAMPEDE!" }
    ],
    miniboss: [
      { id: "betto_miniboss_01", text: "Whoa, big rat! Remember: the bigger they are, the... uh, heavier they are!" }
    ],
    boss: [
      { id: "betto_boss_01", text: "A flying chair?! My grandma had one of those, except it didn't shoot lasers!" }
    ],
    victory: [
      { id: "betto_victory_01", text: "When one door closes, another door is probably also locked. We won anyway!" }
    ]
  }
};

// Optional manifest of real recorded voice files in assets/voices/
// Add filenames here (or drop .mp3/.wav matching any line ID!) once recorded with Gemini Voices!
const RECORDED_CLIPS = new Set();

class VoiceManager {
  constructor() {
    this.ttsEnabled = this._loadPref();
    this.muted = false;
    this.cooldown = 0;
    this.lastPicked = new Map();
    this.activeQuip = null; // { text, heroId, timer, maxTimer }
    this.currentAudio = null;
    this.voices = [];
    this.onSpeak = null;

    this.muted = false;
    this.voiceVol = 1.0;
    this.masterVol = 1.0;
    try {
      const vols = JSON.parse(localStorage.getItem("cc_game_audio_vols_v1") || "{}");
      if (typeof vols.voices === "number") this.voiceVol = Math.max(0, Math.min(1, vols.voices));
      if (typeof vols.master === "number") this.masterVol = Math.max(0, Math.min(1, vols.master));
    } catch {}
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const refresh = () => {
        this.voices = window.speechSynthesis.getVoices() || [];
      };
      refresh();
      window.speechSynthesis.onvoiceschanged = refresh;
    }
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) this.stopSpeech();
      });
    }
  }

  _loadPref() {
    try {
      const v = localStorage.getItem("ff_voice_tts");
      return v === null ? true : v === "1";
    } catch {
      return true;
    }
  }

  toggleTts() {
    this.ttsEnabled = !this.ttsEnabled;
    try {
      localStorage.setItem("ff_voice_tts", this.ttsEnabled ? "1" : "0");
    } catch {}
    if (!this.ttsEnabled) {
      this.stopSpeech();
    }
    return this.ttsEnabled;
  }

  setMuted(m) {
    this.muted = m;
    if (m) this.stopSpeech();
  }

  setVolume(v) {
    this.voiceVol = Math.max(0, Math.min(1, Number(v) || 0));
    try {
      const prev = JSON.parse(localStorage.getItem("cc_game_audio_vols_v1") || "{}");
      localStorage.setItem("cc_game_audio_vols_v1", JSON.stringify({ ...prev, voices: this.voiceVol }));
    } catch {}
    if (this.currentAudio) {
      try {
        this.currentAudio.volume = Math.max(0, Math.min(1, 0.92 * this.voiceVol * this.masterVol));
      } catch {}
    }
    return this.voiceVol;
  }

  setMasterVolume(v) {
    this.masterVol = Math.max(0, Math.min(1, Number(v) || 0));
    if (this.currentAudio) {
      try {
        this.currentAudio.volume = Math.max(0, Math.min(1, 0.92 * this.voiceVol * this.masterVol));
      } catch {}
    }
  }

  stopSpeech() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
      } catch {}
      this.currentAudio = null;
    }
    this.muted = false;
    this.voiceVol = 1.0;
    this.masterVol = 1.0;
    try {
      const vols = JSON.parse(localStorage.getItem("cc_game_audio_vols_v1") || "{}");
      if (typeof vols.voices === "number") this.voiceVol = Math.max(0, Math.min(1, vols.voices));
      if (typeof vols.master === "number") this.masterVol = Math.max(0, Math.min(1, vols.master));
    } catch {}
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }

  update(dt) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.activeQuip) {
      this.activeQuip.timer -= dt;
      if (this.activeQuip.timer <= 0) {
        this.activeQuip = null;
      }
    }
  }

  sayCombatQuip(heroId, eventType, force = false) {
    const bank = COMBAT_QUIPS[heroId] || COMBAT_QUIPS.cockatoo;
    const list = bank[eventType];
    if (!list || list.length === 0) return;
    if (!force && this.cooldown > 0) return;

    // Avoid repeating the exact same line twice in a row
    const key = `${heroId}:${eventType}`;
    const lastIdx = this.lastPicked.get(key) ?? -1;
    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === lastIdx) {
      idx = (idx + 1) % list.length;
    }
    this.lastPicked.set(key, idx);

    const line = list[idx];
    const duration = Math.max(2.6, Math.min(4.4, 1.5 + line.text.length * 0.042));
    this.activeQuip = {
      id: line.id,
      text: line.text,
      heroId,
      timer: duration,
      maxTimer: duration
    };
    this.cooldown = force ? 2.4 : 4.6;

    this.speakLine(line.id, line.text, heroId);
  }

  speakNpcLine(lineId, text, npcId) {
    this.speakLine(lineId, text, npcId);
  }

  speakLine(lineId, text, speaker = "cockatoo") {
    if (this.muted || this.voiceVol <= 0.001 || this.masterVol <= 0.001) return;

    // 1. Always prefer real recorded MP3/WAV voice clips if present!
    if (lineId && RECORDED_CLIPS.has(lineId)) {
      this.stopSpeech();
      const audio = new Audio(`assets/voices/${lineId}.mp3`);
      audio.volume = Math.max(0, Math.min(1, 0.92 * this.voiceVol * this.masterVol));
      this.currentAudio = audio;
      if (this.onSpeak) this.onSpeak(3.4);
      audio.play().catch(() => {});
      return;
    }

    // 2. Otherwise use toggleable browser TTS (easily disabled with the 🗣 HUD button or V key!)
    if (!this.ttsEnabled) return;
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const profile = this._voiceProfile(speaker);
      utter.pitch = profile.pitch;
      utter.rate = profile.rate;
      utter.volume = Math.max(0, Math.min(1, 0.78 * this.voiceVol * this.masterVol));
      const chosen = this._pickVoice(profile.female);
      if (chosen) utter.voice = chosen;
      if (this.onSpeak) {
        const estSec = Math.max(1.8, Math.min(5.0, 0.9 + (text ? text.length : 20) * 0.055));
        this.onSpeak(estSec);
      }
      window.speechSynthesis.speak(utter);
    } catch {}
  }

  _voiceProfile(speaker) {
    switch (speaker) {
      case "petra":
      case "roxie":
      case "echo":
      case "maggie":
      case "doc":
        return { pitch: 1.18, rate: 1.1, female: true };
      case "socrates":
      case "bartender":
      case "sarge":
      case "wrench":
        return { pitch: 0.76, rate: 0.96, female: false };
      case "bolt":
        return { pitch: 0.92, rate: 1.08, female: false };
      case "betto":
        return { pitch: 1.22, rate: 1.16, female: false };
      default:
        return { pitch: 1.04, rate: 1.08, female: false };
    }
  }

  _pickVoice(preferFemale) {
    const en = this.voices.filter((v) => /^en/i.test(v.lang));
    if (!en.length) return null;
    const femaleHints = /samantha|victoria|karen|moira|tessa|ava|allison|susan|zoe|aria|jenny/i;
    const maleHints = /daniel|alex|tom|aaron|oliver|fred|arthur|evan|nathan|guy/i;
    const good = en.filter((v) => !/compact|novelty|whisper|trinoids|zarvox|cellos|bells|boing|bubbles/i.test(v.name));
    const pool = good.length ? good : en;
    const match = pool.find((v) => (preferFemale ? femaleHints.test(v.name) : maleHints.test(v.name)));
    return match || pool[0];
  }
}

export const voices = new VoiceManager();
