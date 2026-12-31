import { fireGun } from "./arsenal.js?v=577";
import { RUN_CYCLE } from "./sprites.js?v=577";
import { devCheatDeath } from "./devmode.js?v=577";
import { sound } from "./audio.js?v=577";
import { magicOf, KINDS } from "./magic.js?v=577";
import { wakeUp } from "./redeyes.js?v=577";
import { TUNE, HITS, askFreeze, wear } from "./feel.js?v=577";
import {
  ARENA_LEFT,
  ARENA_RIGHT,
  GROUND_Y,
  MINIBOSS_ARENA_LEFT,
  MINIBOSS_ARENA_RIGHT,
  WORLD_WIDTH
} from "./level.js?v=577";

const GRAVITY = 2150;

export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

// v1.2: on-screen size of each hero relative to the original art (1 = original).
// Petra was already the small size players liked, so she stays at 1; everyone else is half size.
// Hitboxes, gun height and punch reach all follow this number automatically.
export const HERO_SIZE = { cockatoo: 0.5, petra: 1, socrates: 0.5, betto: 0.5 };
// Nobody on the street is smaller than Petra (86 px, hair and all). Every thug is drawn 211 px tall in his sheet; [picture scale, height on screen].
const BIG = [0.9, 100], GUN = [0.76, 96], MID = [0.65, 92], LIGHT = [0.52, 89];
const THUG = { riot: [0.46, 87], brute: BIG, toad: BIG, tortoise: BIG, tireBruiser: BIG, pipeBadger: BIG, catTrooper: GUN, welderWasp: GUN, chainWolf: GUN, riotLynx: GUN, armadillo: GUN, saboteur: MID, mongrel: MID, pollenBeetle: MID, tomcat: MID, cricket: MID, mole: MID, buzzard: MID, tarantula: MID, panther: MID };
export function thugScale(en) { return en.skin ? (en.skin === "henchHound" ? 0.72 : 0.9) : (THUG[en.type] || LIGHT)[0]; }
function thugSize(en) { return (en.skin ? (en.skin === "henchHound" ? 94 : 98) : (THUG[en.type] || LIGHT)[1]) / (211 * thugScale(en)); }
export const GADGET_SIZE = 0.65;   // drones & turrets
export const BUG_SIZE = 0.62;      // indoor insects

export const HERO_ROSTER = {
  cockatoo: {
    id: "cockatoo",
    name: "Captain Cockatoo",
    callsign: "CAPT. COCKATOO",
    sheet: "hero",
    spriteScale: 0.555,
    bodyW: 28,
    bodyH: 66,
    crouchTrim: 20,
    maxHp: 4,
    maxSpeed: 425,
    jumpVel: -775,
    doubleJumpVel: -695,
    shootCooldown: 0.21,
    bulletColor: "#5ceeff",
    accent: "#5ceeff",
    featherPalette: ["#f5f7fa", "#ffd166"]
  },
  petra: {
    id: "petra",
    name: "Petra",
    callsign: "PETRA",
    sheet: "petra",
    spriteScale: 0.19,
    bodyW: 34,
    bodyH: 58,
    crouchTrim: 18,
    maxHp: 4,
    maxSpeed: 465,
    jumpVel: -815,
    doubleJumpVel: -725,
    shootCooldown: 0.165,
    bulletDamage: 1,
    punchDamage: 1,
    bulletColor: "#ff6ec7",
    accent: "#ff6ec7",
    featherPalette: ["#ff6fa5", "#ffd166"]
  },
  socrates: {
    id: "socrates",
    name: "Socrates",
    callsign: "SGT. SOCRATES",
    sheet: "socrates",
    spriteScale: 0.43,
    bodyW: 28,
    bodyH: 54,
    crouchTrim: 16,
    maxHp: 5,
    maxSpeed: 360,
    jumpVel: -765,
    doubleJumpVel: -690,
    shootCooldown: 0.31,
    bulletDamage: 2,
    punchDamage: 2,
    bulletColor: "#ffb84d",
    accent: "#ffb84d",
    featherPalette: ["#c93b2b", "#4e7037", "#d4a84f"]
  },
  betto: {
    id: "betto",
    name: "Betto",
    callsign: "BETTO",
    sheet: "hero",
    spriteScale: 0.595,
    bodyW: 26,
    bodyH: 74,
    crouchTrim: 22,
    maxHp: 4,
    maxSpeed: 495,
    jumpVel: -825,
    doubleJumpVel: -740,
    shootCooldown: 0.175,
    bulletDamage: 1,
    punchDamage: 1,
    bulletColor: "#48f0d0",
    accent: "#48f0d0",
    featherPalette: ["#56a8f5", "#ffd166", "#64b860"]
  }
};

export class Player {
  constructor(x, y, characterId = "cockatoo") {
    this.w = 50;
    this.h = 108;
    this.characterId = characterId;
    this.reset(x, y, characterId);
  }

  get sz() {
    return HERO_SIZE[this.characterId] || 1;
  }

  get profile() {
    return HERO_ROSTER[this.characterId] || HERO_ROSTER.cockatoo;
  }

  setCharacter(characterId) {
    const prevFootX = typeof this.x === "number" && typeof this.w === "number" ? this.x + this.w * 0.5 : null;
    const prevFootY = typeof this.y === "number" && typeof this.h === "number" ? this.y + this.h : null;
    this.characterId = HERO_ROSTER[characterId] ? characterId : "cockatoo";
    const prof = this.profile;
    this.w = prof.bodyW || 52;
    this.h = prof.bodyH || 116;
    if (prevFootX !== null && prevFootY !== null) {
      this.x = prevFootX - this.w * 0.5;
      this.y = prevFootY - this.h;
    }
  }

  tagSwapTo(newHeroId, fx) {
    if (!HERO_ROSTER[newHeroId] || newHeroId === this.characterId) return false;
    const hpRatio = this.maxHp > 0 ? this.hp / this.maxHp : 1;
    this.setCharacter(newHeroId);
    const prof = this.profile;
    this.maxHp = (prof.maxHp || 4) + (this.bonusMaxHp || 0);
    this.hp = Math.max(1, Math.min(this.maxHp, Math.round(hpRatio * this.maxHp)));
    this.isJetFlying = false;
    this.superBlitzTimer = 0;
    this.invulnTimer = Math.max(this.invulnTimer, 0.45);
    this.scaleX = 0.82;
    this.scaleY = 1.22;
    sound.playPowerup();
    if (fx) {
      fx.addShockwave(this.footX, this.y + 52 * this.sz, 92, prof.bulletColor);
      fx.burstFeathers(this.footX, this.y + 46 * this.sz, 16, prof.featherPalette);
      fx.addPopup(this.footX, this.y - 24, `TAG IN: ${prof.name.toUpperCase()}!`, prof.bulletColor, 18);
    }
    return true;
  }

  reset(x, y, characterId = this.characterId) {
    this.setCharacter(characterId);
    this.x = x;
    this.y = y - this.h;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.wasOnGround = false;
    this.crouching = false;

    const prof = this.profile;
    this.maxHp = (prof.maxHp || 4) + (this.bonusMaxHp || 0);
    this.hp = this.maxHp;
    this.invulnTimer = 0;
    this.hurtTimer = 0;

    // Power-ups & Signature Hero Super Move meter!
    this.shieldCharges = 0;
    this.rapidTimer = 0;
    this.megaTimer = 0;
    this.superCharge = 45;
    this.maxSuper = 100;
    this.superBlitzTimer = 0;
    this.superBlitzHitIds = new Set();
    this.superBlitzHealed = false;
    this.superFlashTimer = 0;

    // Platformer responsiveness
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.jumpsRemaining = 2;

    // Dash & Socrates Brass Peg-Leg Rocket Thruster Flight!
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashMaxCooldown = 0.85;
    // 360° Anti-Swarm Repulsor Shockwave ("GET BACK!" crowd-breaker!) + Money-Sink Upgrades!
    this.repulsorCooldown = 0;
    this.repulsorCharges = this.repulsorCharges || 0;
    this.repulsorFlash = 0;
    this.repulsorTier = this.repulsorTier || 0;
    this.wingDroneActive = Boolean(this.wingDroneActive);
    this.phoenixCore = Boolean(this.phoenixCore);
    this.afterimages = [];
    this.jetFuel = 1.0;
    this.jetMaxFuel = 1.0;
    this.isJetFlying = false;
    this.jetSoundTimer = 0;

    // Punch melee combat & Socrates Rocket-Punch launch
    this.punchTimer = 0;
    this.punchCooldown = 0;
    this.punchHitIds = new Set();
    this.rocketPunchTimer = 0;
    this.stopTimer = 0;
    this.prevSpeedX = 0;

    // Blaster gun combat & directional aim (0 = forward, -PI/4 = up-diagonal, -PI/2 = straight up)
    this.shootTimer = 0;
    this.shootCooldown = 0;
    this.muzzleFlashTimer = 0;
    this.aimAngle = 0;
    this.visualAimAngle = 0;
    this.gunRaise = 0;

    // Ladder climbing state
    this.onLadder = false;
    this.activeLadder = null;
    this.climbAnimTime = 0;

    // Animation & special weapons / boss pass-through grace
    this.runAnimTime = 0;
    this.stepSoundFlag = -1;
    this.scaleX = 1;
    this.scaleY = 1;
    this.idleTime = 0;
    this.bazookaAmmo = 0;
    this.flamethrowerTimer = 0;
    this.special = null; // a homemade gun: js/arsenal.js
    this.passThroughTimer = 0;
  }

  get footX() {
    return this.x + this.w * 0.5;
  }

  get footY() {
    return this.y + this.h;
  }

  get cx() {
    return this.x + this.w * 0.5;
  }

  get cy() {
    return this.y + this.h * 0.5;
  }

  get hitbox() {
    if (this.crouching) {
      // Tactical low crouch hurtbox — scaled to each hero's exact physique!
      const trim = this.profile.crouchTrim || 36;
      return { x: this.x, y: this.y + trim, w: this.w, h: Math.max(24, this.h - trim) };
    }
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  get punchHitbox() {
    const activeMin = this.characterId === "socrates" ? 0.05 : 0.2; // the rest of the time is the held pose
    const activeMax = this.characterId === "socrates" ? 0.36 : 0.44;
    if (this.punchTimer <= activeMin || this.punchTimer > activeMax) return null;
    const reach = (this.characterId === "socrates" ? 88 : 96) * Math.max(0.68, this.sz * 0.68);
    // Ducking: sweep the floor on both sides, for bugs swarming your feet.
    if (this.crouching) return { x: this.footX - reach - 14, y: this.footY - 44, w: (reach + 14) * 2, h: 52 };
    const top = this.y + 18 * this.sz; // all the way down to the feet, so small bugs get hit too
    return { x: this.facing === 1 ? this.x + this.w - 4 : this.x - reach + 4, y: top, w: reach, h: this.footY + 6 - top };
  }

  queueJump() {
    this.jumpBufferTimer = 0.18;
  }

  releaseJump() {
    if (this.vy < -280) {
      this.vy *= 0.56;
    }
  }

  tryShoot(projectiles, fx) {
    const first = projectiles.length, fired = this.fireWeapon(projectiles, fx);
    // Piercing Rounds: ordinary shots go through two villains and hit a third.
    if (this.pierce) for (let i = first; i < projectiles.length; i++) {
      const pr = projectiles[i];
      if (pr.friendly && !pr.isMortar && !pr.piercing) { pr.pierceLeft = (pr.pierceLeft || 0) + 2; pr.hitIds = pr.hitIds || new Set(); }
    }
    return fired;
  }

  fireWeapon(projectiles, fx) {
    if (this.shootCooldown > 0 || this.hurtTimer > 0.12) return false;
    const prof = this.profile;
    const isRapid = this.rapidTimer > 0;
    const isMega = this.megaTimer > 0;
    this.shootCooldown = isRapid ? prof.shootCooldown * 0.56 : prof.shootCooldown;
    this.shootTimer = 0.58;
    this.muzzleFlashTimer = 0.075;
    this.punchTimer = 0;
    this.gunRaise = 1;

    const isPetra = this.characterId === "petra";
    const isSocrates = this.characterId === "socrates";
    const isBetto = this.characterId === "betto";
    const effAim = this.crouching ? Math.max(0, this.aimAngle) : this.aimAngle;
    const worldAngle = this.facing === 1 ? effAim : Math.PI - effAim;
    // Exact upper barrel bore heights measured directly from each hero's standing & crouching sprites
    // so bullets ALWAYS emerge cleanly out of the upper gun barrel bore (never below the barrel!):
    const pivotX = this.footX + this.sz * this.facing * (this.crouching
      ? (isPetra ? 15 : isSocrates ? 24 : 26)
      : (isPetra ? 13 : isSocrates ? 22 : isBetto ? 26 : 28));
    const pivotY = this.crouching
      ? this.footY - this.sz * (isPetra ? 38 : isSocrates ? 95 : isBetto ? 112 : 115)
      : this.footY - this.sz * (isPetra ? 53 : isSocrates ? 98 : isBetto ? 152 : 138);
    const barrelLen = this.sz * (this.crouching
      ? (isPetra ? 24 : 58)
      : (isPetra ? 26 : isSocrates ? 62 : isBetto ? 68 : 66));
    const barrelX = pivotX + Math.cos(worldAngle) * barrelLen;
    const barrelY = pivotY + Math.sin(worldAngle) * barrelLen;
    const baseDmg = (prof.bulletDamage || 1) + (this.bonusDamage || 0) + (this.hasGoldenCannon ? 2 : 0);
    const dmg = isMega ? baseDmg * 2 : baseDmg;

    // Every gun throws its own kind of magic (js/magic.js)
    // Indoors there are only insects, and those really get shot: an ordinary gun, ordinary bullets.
    const magic = magicOf(this), K = KINDS[magic], slugs = this.realGun && magic !== "comet" && magic !== "mist";
    const reach = magic === "comet" || isPetra && this.crouching ? 0 : 30 * this.sz; // the flash goes at the end of whatever is bolted on
    if (!slugs) fx.addMagic(magic, barrelX + Math.cos(worldAngle) * reach, barrelY + Math.sin(worldAngle) * reach, magic === "comet" ? 150 : magic === "mist" ? 54 : 62, 0.16);

    if (this.special) { fireGun(this, projectiles, fx, barrelX + Math.cos(worldAngle) * 14 * this.sz, barrelY + Math.sin(worldAngle) * 14 * this.sz, worldAngle, dmg); return true; }

    // BAZOOKA: a great comet of light, and everybody near where it lands wakes up
    if (this.bazookaAmmo > 0) {
      this.bazookaAmmo--;
      this.shootCooldown = isRapid ? 0.28 : 0.38;
      projectiles.push({
        x: barrelX, y: barrelY, vx: Math.cos(worldAngle) * 820, vy: Math.sin(worldAngle) * 820, gravity: 0, r: 16,
        friendly: true, isBullet: true, isMortar: true, isBazooka: true, blastRadius: 150, damage: isMega ? 10 : 6, life: 1.9, color: K.color, magic, seed: Math.random()
      });
      this.scaleX = 0.84;
      this.scaleY = 1.12;
      sound.playMagic(magic);
      fx.burstSparks(barrelX, barrelY, 14, K.color);
      fx.burstDust(pivotX - this.facing * 26 * this.sz, pivotY, 8, "#c9c4e8");
      fx.shake(4, 0.1);
      return true;
    }

    // MIST BLASTER: a rolling cloud of blue mist. It slows down, spreads out, and keeps working on whoever it touches.
    if (this.flamethrowerTimer > 0) {
      this.shootCooldown = 0.068;
      this.shootTimer = 0.25;
      const fAng = worldAngle + (Math.random() - 0.5) * 0.24, fSpd = 720 + Math.random() * 180;
      projectiles.push({
        x: barrelX + Math.cos(worldAngle) * reach, y: barrelY + Math.sin(worldAngle) * reach, vx: Math.cos(fAng) * fSpd, vy: Math.sin(fAng) * fSpd, gravity: 0, r: 13 + Math.random() * 6,
        friendly: true, isBullet: true, isMistJet: true, setsMist: true, damage: isMega ? 2 : 1, life: 0.56, maxLife: 0.56, color: K.color, magic, seed: Math.random()
      });
      sound.playMagic(magic);
      return true;
    }

    if (slugs) {
      const big = isMega || this.hasGoldenCannon || this.bonusDamage > 0, tipX = barrelX + Math.cos(worldAngle) * reach, tipY = barrelY + Math.sin(worldAngle) * reach;
      for (const dAng of isRapid ? [-0.11, 0, 0.11] : [(Math.random() - 0.5) * 0.03]) {
        const a = worldAngle + dAng;
        projectiles.push({ x: tipX, y: tipY, vx: Math.cos(a) * 1500, vy: Math.sin(a) * 1500, r: big ? 7 : 5, friendly: true, isBullet: true, isSlug: true, damage: dmg, life: 0.8, color: "#ffd98a" });
      }
      fx.addGunFlash(tipX, tipY, worldAngle, big ? 1.3 : 1); fx.addShell(barrelX - this.facing * 16 * this.sz, barrelY, this.facing);
      this.scaleX = 0.9; this.scaleY = 1.06; sound.playGunshot(big);
      return true;
    }
    const speed = (isRapid ? 980 : isSocrates ? 900 : 920) * K.speed, color = K.color, grow = this.bonusDamage >= 2 ? 1.35 : this.bonusDamage >= 1 ? 1.18 : 1; // a rifled barrel makes the magic bigger
    const spreadAngles = isRapid ? [-0.13, 0, 0.13] : [(Math.random() - 0.5) * 0.022];
    for (const dAng of spreadAngles) {
      const a = worldAngle + dAng;
      const pr = {
        x: barrelX, y: barrelY, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        r: Math.max(K.r || 0, isSocrates ? (isMega ? 10 : 7) : (isMega ? 8 : 5)) * (grow > 1 ? 1.12 : 1),
        friendly: true, isBullet: true, damage: dmg, life: Math.max(1.15, 1.06 / K.speed), color, magic, size: grow, seed: Math.random()
      };
      if (K.through) { pr.pierceLeft = K.through; pr.hitIds = new Set(); }
      projectiles.push(pr);
    }

    // Subtle recoil squash & sparks
    this.scaleX = 0.92;
    this.scaleY = 1.05;
    sound.playMagic(magic);
    fx.burstSparks(barrelX, barrelY, isRapid ? 6 : 4, color);
    return true;
  }

  addSuper(amount) {
    const prev = this.superCharge;
    this.superCharge = Math.min(this.maxSuper, this.superCharge + amount);
    if (prev < this.maxSuper && this.superCharge >= this.maxSuper) {
      sound.playPickup(true);
    }
  }

  trySuper(projectiles, fx) {
    if (this.superCharge < this.maxSuper || this.hurtTimer > 0.12) return null;
    this.superCharge = 0;
    this.invulnTimer = Math.max(this.invulnTimer, 0.95);
    this.superFlashTimer = 0.5;
    this.onLadder = false;
    this.activeLadder = null;
    sound.playSuperMove(this.characterId);
    fx.shake(14, 0.34);

    if (this.characterId === "betto") {
      // BETTO SUPER: TURBO ROADRUNNER STAMPEDE — supersonic turquoise blitz + 8 piercing cobalt feather-bolts!
      this.superBlitzTimer = 0.42;
      this.dashTimer = 0.42;
      this.invulnTimer = Math.max(this.invulnTimer, 0.72);
      this.vx = this.facing * 1040;
      this.vy = 0;
      this.scaleX = 1.32;
      this.scaleY = 0.8;
      fx.addShockwave(this.footX, this.y + 52 * this.sz, 145, "#48f0d0");
      fx.burstFeathers(this.footX, this.y + 46 * this.sz, 22, this.profile.featherPalette);
      for (let i = 0; i < 8; i++) {
        const localAng = 0.14 - (i / 7) * 1.45;
        const worldAng = this.facing === 1 ? localAng : Math.PI - localAng;
        projectiles.push({
          x: this.footX + this.facing * 26 * this.sz,
          y: this.y + 48 * this.sz,
          vx: Math.cos(worldAng) * 980,
          vy: Math.sin(worldAng) * 980,
          r: 10,
          friendly: true,
          isBullet: true,
          piercing: true,
          hitIds: new Set(),
          damage: 3,
          life: 1.15,
          color: i % 2 === 0 ? "#48f0d0" : "#ffd166"
        });
      }
      return { sub: "BETTO SUPER MOVE", main: "TURBO ROADRUNNER STAMPEDE!" };
    }

    if (this.characterId === "petra") {
      // PETRA SUPER: PHANTOM BLADE BLITZ — invincible high-speed slicing rush!
      this.superBlitzTimer = 0.44;
      this.superBlitzHitIds.clear();
      this.superBlitzHealed = false;
      this.vx = this.facing * 980;
      this.vy = 0;
      this.scaleX = 1.3;
      this.scaleY = 0.82;
      fx.addShockwave(this.footX, this.y + 52 * this.sz, 130, "#ff6ec7");
      fx.burstFeathers(this.footX, this.y + 46 * this.sz, 18, this.profile.featherPalette);
      return { sub: "PETRA SUPER MOVE", main: "PHANTOM BLADE BLITZ!" };
    }

    if (this.characterId === "socrates") {
      // SOCRATES SUPER: ORBITAL BRASS MORTAR — 5 explosive artillery shells carpet-bombing ahead!
      this.shootTimer = 0.65;
      this.muzzleFlashTimer = 0.09;
      this.gunRaise = 1;
      fx.addShockwave(this.footX, this.y + 48 * this.sz, 120, "#ffb84d");
      fx.burstSparks(this.footX + this.facing * 24 * this.sz, this.y + 20 * this.sz, 22, "#ffd166");
      for (let i = 0; i < 5; i++) {
        const vx = this.facing * (240 + i * 155);
        const vy = -760 - i * 48;
        projectiles.push({
          x: this.footX + this.facing * 22 * this.sz,
          y: this.y + 18 * this.sz,
          vx,
          vy,
          gravity: 1120,
          r: 13,
          friendly: true,
          isBullet: true,
          isMortar: true,
          blastRadius: 135,
          damage: 5,
          life: 2.6,
          color: "#ffb84d"
        });
      }
      return { sub: "SOCRATES SUPER MOVE", main: "ORBITAL BRASS MORTAR!" };
    }

    // CAPTAIN COCKATOO SUPER: FEATHER-STORM BARRAGE — 11 piercing cyan-gold plasma bolts sweeping ground & sky!
    this.shootTimer = 0.65;
    this.muzzleFlashTimer = 0.09;
    this.gunRaise = 1;
    fx.addShockwave(this.footX, this.y + 52 * this.sz, 145, "#5ceeff");
    fx.burstFeathers(this.footX, this.y + 46 * this.sz, 20, this.profile.featherPalette);
    const originX = this.footX + this.facing * 32 * this.sz;
    const originY = this.y + 48 * this.sz;
    for (let i = 0; i < 11; i++) {
      // Sweeps from slightly downward (-12°) all the way up into the sky (-96°) to obliterate ground + flying drones!
      const localAng = 0.16 - (i / 10) * 1.72;
      const worldAng = this.facing === 1 ? localAng : Math.PI - localAng;
      const spd = 960;
      projectiles.push({
        x: originX,
        y: originY,
        vx: Math.cos(worldAng) * spd,
        vy: Math.sin(worldAng) * spd,
        r: 11,
        friendly: true,
        isBullet: true,
        piercing: true,
        hitIds: new Set(),
        damage: 3,
        life: 1.25,
        color: i % 2 === 0 ? "#5ceeff" : "#ffd166"
      });
    }
    return { sub: "CAPTAIN COCKATOO SUPER", main: "FEATHER-STORM BARRAGE!" };
  }

  tryPunch(fx, projectiles = null) {
    if (this.punchCooldown > 0 || this.hurtTimer > 0.12) return false;
    const isSocrates = this.characterId === "socrates";
    this.punchTimer = isSocrates ? 0.42 : 0.46; // holds the pose for 11 frames at 24 fps, so the punch reads
    this.punchCooldown = 0.48;
    this.rocketPunchTimer = isSocrates ? 0.42 : 0;
    this.punchHitIds.clear();
    // Forward combat lunge
    if (this.dashTimer <= 0) {
      this.vx = this.facing * Math.max(Math.abs(this.vx), isSocrates ? 190 : 240);
    }
    this.scaleX = isSocrates ? 1.08 : 1.05; // no squash: he stays the same size as his run
    this.scaleY = isSocrates ? 0.94 : 1;
    sound.playPunch();
    fx.addPunchArc(
      this.footX + this.facing * 44 * this.sz,
      this.y + 46 * this.sz,
      this.facing
    );
    // Socrates signature DETACH & ROCKET PUNCH LAUNCH — fires his flaming bionic fist forward!
    if (isSocrates && projectiles) {
      const dmg = this.megaTimer > 0 ? 6 : 3;
      const launchX = this.footX + this.facing * 52 * this.sz;
      const launchY = this.y + 52 * this.sz;
      projectiles.push({
        x: launchX,
        y: launchY,
        vx: this.facing * 720,
        vy: 0,
        r: 15,
        friendly: true,
        isBullet: true,
        isRocketFist: true,
        facing: this.facing,
        damage: dmg,
        life: 0.46,
        color: "#ff9f2e"
      });
      sound.playMagic("orb");
      fx.burstSparks(launchX, launchY, 12, "#ffae36");
      fx.addPopup(launchX, launchY - 24, "ROCKET PUNCH!", "#ffb84d", 15);
    }
    return true;
  }

  tryDash(fx) {
    if (this.dashTimer > 0) return false;
    if (this.dashCooldown > 0) { // Twin Boost: one more dash straight away
      if (!this.twinDash || !this.dashSpare) return false;
      this.dashSpare = false;
    }
    this.dashTimer = 0.16;
    this.dashCooldown = this.dashMaxCooldown;
    this.invulnTimer = Math.max(this.invulnTimer, 0.2);
    this.vx = this.facing * 860;
    this.vy = 0;
    this.scaleX = 1.24;
    this.scaleY = 0.84;
    sound.playDash();
    fx.burstDust(this.footX - this.facing * 14 * this.sz, this.footY - 24, 10, "#ffd166");
    return true;
  }

  takeDamage(amount, knockDir, fx) {
    if (this.deep) return false; // walking inside the painting (js/depth.js)
    const hurt = this.absorbHit(amount, knockDir, fx);
    if (hurt && amount >= 1) HITS.n++;
    return hurt;
  }

  absorbHit(amount, knockDir, fx) {
    if (this.invulnTimer > 0 || this.hp <= 0) return false;

    // Fractional nibble/chip damage from tiny insect swarms (e.g. 100 tiny cockroaches: 5 nibbles = 1 HP pip, zero stun-lock!)
    if (amount > 0 && amount < 1) {
      if ((this.nibbleCooldown || 0) > 0) return false;
      this.nibbleCooldown = 0.24;
      this.nibbleAccum = (this.nibbleAccum || 0) + amount;
      if (fx) fx.burstSparks(this.footX, this.footY - 14, 4, "#ffb74d");
      if (this.nibbleAccum < 0.999) {
        this.hurtTimer = Math.max(this.hurtTimer, 0.07);
        if ((this._nibblePopupCd || 0) <= 0 && fx) {
          this._nibblePopupCd = 0.95;
          fx.addPopup(this.footX, this.y - 8, "🦗 SWARM NIBBLE!", "#ffd166", 12);
        }
        return false;
      }
      this.nibbleAccum = Math.max(0, this.nibbleAccum - 1);
      amount = 1;
    }

    // Energy Shield absorbs the hit completely!
    if (this.shieldCharges > 0) {
      this.shieldCharges--;
      this.invulnTimer = 0.85;
      this.vx = knockDir * 220;
      sound.playShieldBlock();
      fx.addShockwave(this.footX, this.y + 48 * this.sz, 72, "#5ce06b");
      fx.burstSparks(this.footX, this.y + 48 * this.sz, 16, "#8bf299");
      fx.addPopup(this.footX, this.y - 12, this.shieldCharges > 0 ? "SHIELD BLOCK!" : "SHIELD BROKEN!", "#8bf299", 17);
      fx.shake(7, 0.16);
      return false;
    }

    // Wearable Armor (Kevlar Plate, Titanium Guard, Welded Armor, Power-Armor) absorbs hits & wears down until it breaks off!
    if (this.wornArmor && this.wornArmor.durability > 0) {
      const arm = this.wornArmor;
      arm.durability = Math.max(0, arm.durability - 1);
      this.invulnTimer = 0.85;
      this.vx = knockDir * 235;
      sound.playShieldBlock();
      fx.burstSparks(this.footX, this.y + 52 * this.sz, 16, arm.durability <= 1 ? "#ff6b57" : "#ffd166");
      if (arm.durability > 0) {
        const low = arm.durability <= 2;
        const msg = arm.durability === 1
          ? `⚠ ${arm.shortName} 1/${arm.maxDurability} — REPAIR SOON!`
          : `🛡 ${arm.shortName} ${arm.durability}/${arm.maxDurability}`;
        fx.addPopup(this.footX, this.y - 14, msg, low ? "#ff9f2e" : "#7eefff", low ? 16 : 15);
        fx.shake(6, 0.14);
      } else {
        // Durability reached 0 — the armor shatters and literally falls off onto the street!
        fx.addShockwave(this.footX, this.y + 50 * this.sz, 86, "#ff6b57");
        fx.burstSparks(this.footX, this.y + 50 * this.sz, 26, "#ffd166");
        if (fx.addBrokenArmorDebris) {
          fx.addBrokenArmorDebris(this.footX, this.y + 50 * this.sz, -knockDir, arm);
        }
        fx.addPopup(this.footX, this.y - 18, `💥 ${arm.shortName} BROKE & FELL OFF!`, "#ff5c4d", 18);
        fx.shake(11, 0.24);
        this.wornArmor = null;
        if (typeof this.onArmorBroken === "function") this.onArmorBroken(arm);
      }
      return false;
    }

    this.hp = Math.max(0, this.hp - amount);
    devCheatDeath(this, fx, amount);
    this.invulnTimer = 1.15;
    this.hurtTimer = 0.26;
    this.dashTimer = 0;
    this.vx = knockDir * 310;
    this.vy = -410;
    this.onGround = false;
    this.scaleX = 0.85;
    this.scaleY = 1.15;
    sound.playPlayerHurt();
    fx.shake(12, 0.25);
    fx.burstSparks(this.footX, this.y + 46 * this.sz, 14, "#ff5947");
    return true;
  }

  update(dt, input, platforms, arenaBounds, fx, ladders = [], worldWidth = WORLD_WIDTH) {
    this.idleTime += dt;
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.nibbleCooldown = Math.max(0, (this.nibbleCooldown || 0) - dt);
    this._nibblePopupCd = Math.max(0, (this._nibblePopupCd || 0) - dt);
    this.passThroughTimer = Math.max(0, (this.passThroughTimer || 0) - dt);
    this.hurtTimer = Math.max(0, this.hurtTimer - dt);
    this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.dashCooldown <= 0) this.dashSpare = true;
    this.punchCooldown = Math.max(0, this.punchCooldown - dt);
    this.punchTimer = Math.max(0, this.punchTimer - dt);
    this.rocketPunchTimer = Math.max(0, this.rocketPunchTimer - dt);
    this.stopTimer = Math.max(0, this.stopTimer - dt);
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    this.shootTimer = Math.max(0, this.shootTimer - dt);
    this.muzzleFlashTimer = Math.max(0, this.muzzleFlashTimer - dt);
    this.rapidTimer = Math.max(0, this.rapidTimer - dt);
    this.megaTimer = Math.max(0, this.megaTimer - dt);
    this.flamethrowerTimer = Math.max(0, this.flamethrowerTimer - dt);
    this.superFlashTimer = Math.max(0, this.superFlashTimer - dt);
    this.repulsorCooldown = Math.max(0, (this.repulsorCooldown || 0) - dt);
    this.repulsorFlash = Math.max(0, (this.repulsorFlash || 0) - dt);

    // Recover squash & stretch smoothly + silky 3D turn-pivot easing (no jarring 1-frame mirror snap!)
    this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 14);
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 14);
    this.turnTimer = Math.max(0, (this.turnTimer || 0) - dt);
    if (typeof this._lastTrackFacing !== "number") this._lastTrackFacing = this.facing || 1;
    if (typeof this.visualFacing !== "number") this.visualFacing = this.facing || 1;
    const vfStep = Math.min(1, dt * 18);
    this.visualFacing += (this.facing - this.visualFacing) * vfStep;
    if (Math.abs(this.visualFacing) < 0.14) {
      this.visualFacing = (this.facing || 1) * 0.14;
    }

    const prof = this.profile;
    const rawMoveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    // Low Combat Crouch on street ground; when standing on elevated rooftops/awnings or in mid-air, holding DOWN aims & shoots DOWNWARD!
    const onHighPerch = this.footY < GROUND_Y - 24;
    const wantCrouch = Boolean(
      input.down &&
      this.onGround &&
      !onHighPerch &&
      !this.onLadder &&
      this.dashTimer <= 0 &&
      this.superBlitzTimer <= 0 &&
      this.hurtTimer <= 0
    );
    this.crouching = wantCrouch;
    // Stand-and-Aim Lock OR Crouch: face & aim cleanly left/right WITHOUT running away!
    const lockFeet = Boolean((input.lockAim || wantCrouch || (this.punchTimer > 0 && this.punchTimer < 0.36)) && this.onGround && !this.onLadder);
    if (lockFeet && rawMoveDir !== 0) {
      this.facing = rawMoveDir;
    }
    const moveDir = lockFeet ? 0 : rawMoveDir;
    const climbDir = (input.down ? 1 : 0) - (input.up ? 1 : 0);

    // Compute upward / diagonal / downward / full 360° Mouse or Right-Stick aiming angle!
    let targetAim = 0;
    if (input.aimActive) {
      const ax = input.aimX || 0;
      const ay = input.aimY || 0;
      if (input.mouseAim) {
        // PC/Mac Mouse Mode (only active when NO controller is attached): 360° cursor tracking & backpedal kiting
        if (Math.abs(ax) > 0.08) {
          this.facing = ax >= 0 ? 1 : -1;
        }
        const localX = Math.max(0.001, Math.abs(ax));
        const maxDown = 1.4; // you can always shoot at the floor
        targetAim = Math.max(-Math.PI / 2, Math.min(maxDown, Math.atan2(ay, localX)));
      } else {
        // Pure Xbox / PlayStation Twin-Stick Aim: generous 0.32 horizontal threshold so aiming up never flips you backward!
        if (Math.abs(ax) > 0.32) {
          this.facing = ax >= 0 ? 1 : -1;
        }
        const localX = Math.max(0, ax * this.facing);
        const maxDown = 1.4;
        targetAim = Math.max(-Math.PI / 2, Math.min(maxDown, Math.atan2(ay, localX)));
      }
    } else if (input.aimUp) {
      targetAim = -Math.PI / 2;
    } else if (input.up && !this.onLadder) {
      targetAim = rawMoveDir !== 0 ? -Math.PI / 4 : -Math.PI / 2;
    } else if (input.down && !this.onLadder && (onHighPerch || !this.onGround)) {
      // Standing on a roof/awning or jumping — aim diagonally/steeply downward to blast enemies on the street below!
      targetAim = rawMoveDir !== 0 ? 0.58 : 0.88;
    } else if (wantCrouch && input.floorTarget) {
      const gunY = this.footY - this.sz * (this.characterId === "petra" ? 37 : 100);
      targetAim = Math.max(0, Math.min(1.4, Math.atan2(input.floorTarget.y - gunY, Math.max(6, Math.abs(input.floorTarget.x - this.footX) - 10))));
    }
    this.aimAngle = targetAim;
    this.visualAimAngle += (targetAim - this.visualAimAngle) * Math.min(1, dt * 22);
    const wantRaised = this.shootTimer > 0 || targetAim < -0.15 || targetAim > 0.2;
    const raiseSpeed = wantRaised ? 26 : 7.5;
    this.gunRaise += ((wantRaised ? 1 : 0) - this.gunRaise) * Math.min(1, dt * raiseSpeed);

    // Find overlapping ladder for grabbing / climbing
    let overlapLadder = null;
    for (const l of ladders) {
      const lcx = l.x + l.w * 0.5;
      if (
        Math.abs(this.footX - lcx) <= 30 &&
        this.footY >= l.topY - 8 &&
        this.footY <= l.bottomY + 14
      ) {
        overlapLadder = l;
        break;
      }
    }

    // Grab onto ladder when pressing Up/Down on it!
    if (!this.onLadder && overlapLadder && this.hurtTimer <= 0 && this.dashTimer <= 0) {
      const canClimbUp = input.up && this.footY > overlapLadder.topY + 6;
      const canClimbDown = input.down && this.footY < overlapLadder.bottomY - 4;
      if (canClimbUp || canClimbDown) {
        this.onLadder = true;
        this.activeLadder = overlapLadder;
        this.x = overlapLadder.x + overlapLadder.w * 0.5 - this.w * 0.5;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
        this.jumpsRemaining = 2;
        this.jumpBufferTimer = 0;
        if (canClimbDown && this.footY <= overlapLadder.topY + 12) {
          this.y = overlapLadder.topY + 14 - this.h;
        }
      }
    }

    // Ladder climbing movement
    if (this.onLadder && this.activeLadder) {
      const l = this.activeLadder;
      const climbSpeed = 235;
      this.x += (l.x + l.w * 0.5 - this.w * 0.5 - this.x) * Math.min(1, dt * 18);
      this.vx = 0;
      this.vy = climbDir * climbSpeed;
      this.y += this.vy * dt;
      this.jumpsRemaining = 2;

      if (moveDir !== 0) {
        this.facing = moveDir;
      }

      if (Math.abs(climbDir) > 0) {
        this.climbAnimTime += dt * 7.5;
        const stepIdx = Math.floor(this.climbAnimTime) % 2;
        if (stepIdx !== this.stepSoundFlag) {
          this.stepSoundFlag = stepIdx;
          sound.playLadderStep();
        }
      }

      // Reached top of ladder -> step cleanly onto the upper ledge!
      if (this.footY <= l.topY) {
        this.y = l.topY - this.h;
        this.vy = 0;
        this.onLadder = false;
        this.activeLadder = null;
        this.onGround = true;
        return;
      }

      // Reached bottom of ladder -> step cleanly onto street!
      if (this.footY >= l.bottomY && climbDir > 0) {
        this.y = l.bottomY - this.h;
        this.vy = 0;
        this.onLadder = false;
        this.activeLadder = null;
        this.onGround = true;
        return;
      }

      // Jump off ladder with Middle Mouse / Xbox A, or step off sideways!
      if (this.jumpBufferTimer > 0) {
        this.onLadder = false;
        this.activeLadder = null;
        this.vy = prof.jumpVel * 0.92;
        this.vx = moveDir * prof.maxSpeed * 0.7;
        this.jumpBufferTimer = 0;
        this.jumpsRemaining = 1;
        sound.playJump(false);
        return;
      }

      if (moveDir !== 0 && Math.abs(climbDir) === 0) {
        this.onLadder = false;
        this.activeLadder = null;
        this.vx = moveDir * 220;
      }
      return;
    }

    // Horizontal movement (Socrates gets high-speed air steering while flying on his Peg-Leg Rocket Thruster!)
    const baseMaxSpeed = this.megaTimer > 0 ? prof.maxSpeed * 1.18 : prof.maxSpeed;
    const maxSpeed = this.isJetFlying ? baseMaxSpeed * 1.52 : baseMaxSpeed;

    if (this.superBlitzTimer > 0) {
      this.superBlitzTimer -= dt;
      this.vx = this.facing * 980;
      this.vy = 0;
      this.afterimages.push({
        x: this.footX,
        y: this.footY,
        facing: this.facing,
        frame: "punch",
        alpha: 0.72
      });
      if (Math.random() < 0.65) {
        fx.burstSparks(this.footX, this.y + 52 * this.sz, 3, "#ff6ec7");
      }
    } else if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vy = 0;
      if (Math.random() < 0.75) {
        this.afterimages.push({
          x: this.footX,
          y: this.footY,
          facing: this.facing,
          frame: this.getSpriteFrame(),
          alpha: 0.45
        });
      }
    } else if (this.hurtTimer <= 0) {
      if (moveDir !== 0) {
        // On Xbox/PS Controller, Left Stick ALWAYS faces your movement direction naturally unless Right Stick is actively aiming horizontally!
        const rightStickOverride = Boolean(input.aimActive && !input.mouseAim && Math.abs(input.aimX || 0) > 0.34);
        if (!input.mouseAim && !rightStickOverride) {
          this.facing = moveDir;
        }
        const accel = this.onGround ? 2800 : 1950;
        this.vx += moveDir * accel * dt;
        if (Math.abs(this.vx) > maxSpeed && this.punchTimer <= 0) {
          this.vx = moveDir * maxSpeed;
        }
      } else {
        // Trigger crisp skid-stop animation when braking from a brisk stride!
        if (this.onGround && Math.abs(this.vx) > 195 && this.stopTimer <= 0) {
          this.stopTimer = 0.26;
        }
        const friction = this.onGround ? 2600 : 750;
        if (Math.abs(this.vx) <= friction * dt) {
          this.vx = 0;
        } else {
          this.vx -= Math.sign(this.vx) * friction * dt;
        }
      }
    }

    // Coyote timer
    if (this.onGround) {
      this.coyoteTimer = 0.11;
      this.jumpsRemaining = 2;
      this.isJetFlying = false;
      this.jetFuel = Math.min(this.jetMaxFuel, this.jetFuel + dt * 0.92);
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // SOCRATES SIGNATURE: BRASS PEG-LEG ROCKET THRUSTER — ONLY activates when actively pushing UP while airborne!
    // Never triggers when pushing forward to walk or simply tapping/holding Jump.
    this.jetSoundTimer = Math.max(0, (this.jetSoundTimer || 0) - dt);
    const pushingUp = Boolean(input.up || input.gpUp || input.touchUp);
    const wantsJet =
      this.characterId === "socrates" &&
      !this.onGround &&
      !this.onLadder &&
      this.hurtTimer <= 0 &&
      this.dashTimer <= 0 &&
      pushingUp &&
      this.jetFuel > 0.02;

    if (wantsJet) {
      this.isJetFlying = true;
      this.jetFuel = Math.max(0, this.jetFuel - dt * 0.40);
      // Powerful smooth rocket lift capable of clearing Ratini's towering 420px Titan Mech!
      this.vy = Math.max(-520, this.vy - 3600 * dt);
      if (this.y < 36) {
        this.y = 36;
        if (this.vy < 0) this.vy = 0;
      }
      if (moveDir !== 0) {
        this.facing = moveDir;
        this.vx += moveDir * 2800 * dt;
        const flyMax = baseMaxSpeed * 1.52;
        if (Math.abs(this.vx) > flyMax) this.vx = moveDir * flyMax;
      }
      // Blazing jet thruster sparks & exhaust smoke pouring out of his brass peg-leg!
      if (Math.random() < 0.85) {
        const pegX = this.footX - this.facing * 8 * this.sz;
        const pegY = this.footY + 4;
        fx.burstSparks(pegX, pegY, 2, Math.random() < 0.45 ? "#5ceeff" : "#ffae36");
        if (Math.random() < 0.45) fx.burstDust(pegX, pegY + 8, 1, "#d9c8b0");
      }
      if (this.jetSoundTimer <= 0) {
        sound.playJetThrust();
        this.jetSoundTimer = 0.095;
      }
    } else {
      this.isJetFlying = false;
      if (!this.onGround) {
        this.jetFuel = Math.min(this.jetMaxFuel, this.jetFuel + dt * 0.14);
      }
    }

    // Jump / Double Jump execution
    if (this.jumpBufferTimer > 0 && this.hurtTimer <= 0.1) {
      if (this.coyoteTimer > 0) {
        this.vy = prof.jumpVel;
        this.onGround = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.jumpsRemaining = 1;
        this.dashTimer = 0;
        this.scaleX = 0.84;
        this.scaleY = 1.2;
        sound.playJump(false);
        fx.burstDust(this.footX, this.footY, 8, "#d8cfc2");
      } else if (this.jumpsRemaining > 0) {
        this.vy = prof.doubleJumpVel;
        this.jumpsRemaining--;
        this.jumpBufferTimer = 0;
        this.dashTimer = 0;
        this.scaleX = 0.86;
        this.scaleY = 1.18;
        sound.playJump(true);
        fx.burstFeathers(this.footX, this.footY - 18, 9, prof.featherPalette);
        fx.addShockwave(this.footX, this.footY - 4, 34, prof.featherPalette[0]);
      }
    }

    // Gravity
    if (this.dashTimer <= 0 && this.superBlitzTimer <= 0) {
      this.vy = Math.min(1150, this.vy + GRAVITY * dt);
    }

    // Integrate X
    if (this.facing !== this._lastTrackFacing) {
      this.turnFromFacing = this._lastTrackFacing || -this.facing;
      this.turnDuration = 0.24;
      this.turnTimer = this.turnDuration;
      this._lastTrackFacing = this.facing;
    }
    const prevBottom = this.y + this.h;
    this.x += this.vx * dt;

    // World / Arena clamps (supports Mini-Boss Arena & Final Boss Arena across all 5 levels!)
    const minX = arenaBounds ? arenaBounds.left + 18 : 20;
    const maxX = arenaBounds ? arenaBounds.right - this.w - 18 : worldWidth - 70;
    if (this.x < minX) {
      this.x = minX;
      this.vx = Math.max(0, this.vx);
    }
    if (this.x > maxX) {
      this.x = maxX;
      this.vx = Math.min(0, this.vx);
    }

    // Solid side collisions for non-oneWay blocks (street walls)
    for (const p of platforms) {
      if (p.oneWay) continue;
      if (aabbOverlap(this.hitbox, p)) {
        if (prevBottom > p.y + 12) {
          if (this.vx > 0) this.x = p.x - this.w;
          else if (this.vx < 0) this.x = p.x + p.w;
          this.vx = 0;
        }
      }
    }

    // Integrate Y & landing check
    this.wasOnGround = this.onGround;
    this.onGround = false;
    this.y += this.vy * dt;

    const lastRamp = this.onRamp; this.onRamp = null;
    if (this.vy >= 0) {
      const foot = this.x + this.w * 0.5;
      for (const p of platforms) {
        if (!p.ramp || foot < p.x || foot > p.x + p.w) continue;
        let i = 0; while (i < p.ramp.length - 2 && foot > p.ramp[i + 1][0]) i++;
        const [ax, ay] = p.ramp[i], [bx, by] = p.ramp[i + 1], sy = ay + (by - ay) * (foot - ax) / (bx - ax), stick = lastRamp === p || this.wasOnGround ? 26 : 12;
        if (prevBottom <= sy + stick && this.y + this.h >= sy - (lastRamp === p ? 26 : 0)) { this.y = sy - this.h; this.vy = 0; this.onGround = true; this.onRamp = p; break; }
      }
      if (!this.onGround) for (const p of platforms) {
        const horiz = this.x + this.w - 5 > p.x && this.x + 5 < p.x + p.w;
        if (!horiz) continue;
        if (prevBottom <= p.y + 14 && this.y + this.h >= p.y) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          break;
        }
      }
    }

    // Landing impact juice
    if (this.onGround && !this.wasOnGround) {
      this.scaleX = 1.18;
      this.scaleY = 0.84;
      sound.playLand();
      fx.burstDust(this.footX, this.footY, 9, "#cfc5b8");
    }

    // Run cycle animation & footsteps
    if (this.onGround && Math.abs(this.vx) > 45 && this.punchTimer <= 0) {
      const speedRatio = Math.min(1.4, Math.abs(this.vx) / 360);
      this.runAnimTime += dt * 9.5 * speedRatio;
      const frameIdx = Math.floor(this.runAnimTime) % RUN_CYCLE.length;
      if ((frameIdx === 0 || frameIdx === 2) && frameIdx !== this.stepSoundFlag) {
        this.stepSoundFlag = frameIdx;
        if (this.characterId === "socrates" && frameIdx === 2) {
          sound.playLadderStep();
        } else {
          sound.playStep();
        }
        fx.burstDust(this.footX - this.facing * 12 * this.sz, this.footY, 3, "#b9aea0");
      }
    } else {
      this.stepSoundFlag = -1;
    }

    // Decay afterimages
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].alpha -= dt * 2.8;
      if (this.afterimages[i].alpha <= 0) this.afterimages.splice(i, 1);
    }
  }

  getSpriteFrame() {
    if (this.punchTimer > 0) return "punch";
    if (this.onLadder) {
      return Math.floor(this.climbAnimTime) % 2 === 0 ? "jumpRise" : "jumpTuck";
    }
    if (!this.onGround) {
      if (this.jumpsRemaining === 0 && this.vy < 180) return "jumpTuck";
      if (this.vy < -140) return "jumpRise";
      if (this.vy < 240) return "jumpTuck";
      return "jumpRise";
    }
    if (Math.abs(this.vx) > 45) {
      return RUN_CYCLE[Math.floor(this.runAnimTime) % RUN_CYCLE.length];
    }
    return "idle";
  }
}

let nextEntityId = 1, shieldCrew = 0, snipers = 0;

const MELEE_REACH = 0.6;

export class Enemy {
  constructor(spawn) {
    this.id = nextEntityId++;
    this.type = spawn.type; // 'riot' | 'drone' | 'turret'
    this.x = spawn.x;
    this.y = spawn.y;
    this.patrolMin = spawn.patrolMin ?? spawn.x - 120;
    this.patrolMax = spawn.patrolMax ?? spawn.x + 120;
    this.facing = -1;
    this.visualFacing = -1;
    this.vx = 0;
    this.vy = 0;
    this.hitFlash = 0;
    this.dead = false;
    this.animTime = Math.random() * 6;
    this.fireTimer = 1.2 + Math.random() * 1.1;

    if (this.type === "riot") {
      // Animated Rat Henchman brawler!
      this.w = 64;
      this.h = 104;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 2;
      this.maxHp = 2;
      this.scoreValue = 225;
      this.speed = 135;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchCooldown = 0.4;
      this.jumpCooldown = 1.1;
    } else if (this.type === "panther") {
      // Sleek agile Shadow Cat Assassin with golden brass power gauntlet!
      this.w = 56;
      this.h = 106;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 2;
      this.maxHp = 2;
      this.scoreValue = 275;
      this.speed = 195;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchCooldown = 0.35;
      this.jumpCooldown = 0.9;
    } else if (this.type === "spider") {
      // Clockwork Spider-Beetle insect skitterer & ambusher!
      this.w = 88;
      this.h = 78;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 2;
      this.maxHp = 2;
      this.scoreValue = 250;
      this.speed = 155;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchCooldown = 0.5;
      this.jumpCooldown = 1.4;
      this.fireTimer = 1.7 + Math.random() * 0.9;
    } else if (this.type === "catTrooper") {
      // Burly Red-Coat Cat Heavy Enforcer brawler!
      this.w = 82;
      this.h = 114;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 3;
      this.maxHp = 3;
      this.scoreValue = 325;
      this.speed = 145;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchCooldown = 0.45;
      this.jumpCooldown = 1.6;
    } else if (this.type === "brute") {
      // Henchman 01: The Badger Brute — towering sledgehammer bruiser!
      this.w = 84;
      this.h = 122;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 5;
      this.maxHp = 5;
      this.scoreValue = 420;
      this.speed = 112;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.44;
      this.punchCooldown = 0.7;
      this.jumpCooldown = 2.4;
    } else if (this.type === "ferret") {
      // Henchman 02: The Ferret Enforcer — agile trenchcoat crowbar slasher!
      this.w = 62;
      this.h = 108;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 3;
      this.maxHp = 3;
      this.scoreValue = 290;
      this.speed = 178;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.34;
      this.punchCooldown = 0.45;
      this.jumpCooldown = 1.2;
    } else if (this.type === "saboteur") {
      this.skin = "henchBoomer";
      // Henchman 03: The Opossum Saboteur — pipe-wrench & arcing dynamite demolitions expert!
      this.w = 64;
      this.h = 104;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 3;
      this.maxHp = 3;
      this.scoreValue = 340;
      this.speed = 136;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.38;
      this.punchCooldown = 0.55;
      this.jumpCooldown = 1.8;
      this.fireTimer = 1.6 + Math.random() * 1.1;
    } else if (this.type === "scout") {
      if (snipers++ % 2 === 0) this.skin = "henchHound"; // every other sniper is the Rusted Hound
      // Henchman 04: The Rat Scout — eyepatch crossbow sniper!
      this.w = 60;
      this.h = 102;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 2;
      this.maxHp = 2;
      this.scoreValue = 280;
      this.speed = 158;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.40;
      this.punchCooldown = 0.6;
      this.jumpCooldown = 1.5;
      this.fireTimer = 1.2 + Math.random() * 0.9;
    } else if (this.type === "mongrel") {
      // Squad 01: Junkyard Mongrel — fast hubcap-shield blocker & screwdriver lunger!
      this.w = 60;
      this.h = 98;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 3;
      this.maxHp = 3;
      this.scoreValue = 285;
      this.speed = 188;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.34;
      this.punchCooldown = 0.5;
      this.jumpCooldown = 1.2;
      this.shieldUp = false;
      this.shieldCycle = Math.random() * 3;
    } else if (this.type === "cricket") {
      // Squad 02: Vine-Whip Cricket — tall agile thorny vine-whip lasher!
      this.w = 62;
      this.h = 118;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 3;
      this.maxHp = 3;
      this.scoreValue = 320;
      this.speed = 166;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.40;
      this.punchCooldown = 0.6;
      this.jumpCooldown = 1.1;
    } else if (this.type === "tomcat") {
      // Squad 03: Jetpack Tomcat — hovering soda-rocket bomber patrolling overhead!
      this.w = 68;
      this.h = 98;
      this.baseY = spawn.y;
      this.hp = 3;
      this.maxHp = 3;
      this.scoreValue = 370;
      this.speed = 148;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.42;
      this.fireTimer = 1.5 + Math.random() * 0.9;
    } else if (this.type === "welderWasp") {
      // Squad 04: Sparks-Welder Wasp — armored blowtorch flame-stream bruiser!
      this.w = 76;
      this.h = 112;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 4;
      this.maxHp = 4;
      this.scoreValue = 395;
      this.speed = 122;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.46;
      this.punchCooldown = 0.7;
      this.jumpCooldown = 2.0;
      this.fireTimer = 1.4 + Math.random() * 0.9;
    } else if (this.type === "toad") {
      // Squad 05: Barrel-Chucker Toad — hulking radioactive sludge barrel heaver!
      this.w = 84;
      this.h = 122;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 5;
      this.maxHp = 5;
      this.scoreValue = 435;
      this.speed = 104;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.46;
      this.punchCooldown = 0.8;
      this.jumpCooldown = 2.8;
      this.fireTimer = 1.6 + Math.random() * 1.0;
    } else if (this.type === "mole") {
      // Squad 06: Furnace-Stoker Mole — glowing hot-coal slinger & shovel slammer!
      this.w = 72;
      this.h = 106;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 4;
      this.maxHp = 4;
      this.scoreValue = 375;
      this.speed = 128;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.42;
      this.punchCooldown = 0.65;
      this.jumpCooldown = 2.2;
      this.fireTimer = 1.5 + Math.random() * 0.9;
    } else if (this.type === "buzzard") {
      // Squad 07: Buzzard Bomber — classic sparking black fuse-bomb demolitions vulture!
      this.w = 72;
      this.h = 114;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 3;
      this.maxHp = 3;
      this.scoreValue = 360;
      this.speed = 138;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.42;
      this.punchCooldown = 0.65;
      this.jumpCooldown = 1.9;
      this.fireTimer = 1.6 + Math.random() * 1.0;
    } else if (this.type === "tortoise") {
      // Squad 08: Mortar-Back Tortoise — heavily armored brass shell-mortar artillery tank!
      this.w = 84;
      this.h = 118;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 6;
      this.maxHp = 6;
      this.scoreValue = 475;
      this.speed = 88;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.50;
      this.punchCooldown = 0.9;
      this.jumpCooldown = 3.2;
      this.fireTimer = 1.8 + Math.random() * 1.0;
    } else if (this.type === "staticSpider") {
      // Squad 09: Static-Jumper Spider — spring-sneaker electric ambusher firing blue shock bolts!
      this.w = 68;
      this.h = 104;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 3;
      this.maxHp = 3;
      this.scoreValue = 350;
      this.speed = 182;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.36;
      this.punchCooldown = 0.55;
      this.jumpCooldown = 0.85;
      this.fireTimer = 1.4 + Math.random() * 0.9;
    } else if (this.type === "chainWolf") {
      // Squad 10: Chain-Gang Wolf — fierce prowling hunter with long-reach rusted iron chain whip!
      this.w = 72;
      this.h = 116;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 4;
      this.maxHp = 4;
      this.scoreValue = 410;
      this.speed = 186;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.38;
      this.punchCooldown = 0.55;
      this.jumpCooldown = 1.15;
    } else if (this.type === "tireBruiser") {
      // Wave 2: Tire-Roller Bruiser — hulking spiked-tire bulldog rammer!
      this.w = 82; this.h = 118; this.groundY = spawn.y; this.y = spawn.y - this.h;
      this.onGround = true; this.hp = 4; this.maxHp = 4; this.scoreValue = 390; this.speed = 132;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.42; this.punchCooldown = 0.65; this.jumpCooldown = 2.2;
    } else if (this.type === "pollenBeetle") {
      // Wave 2: Pollen-Bomber Beetle — lobs arcing golden spore bombs!
      this.w = 70; this.h = 108; this.groundY = spawn.y; this.y = spawn.y - this.h;
      this.onGround = true; this.hp = 3; this.maxHp = 3; this.scoreValue = 330; this.speed = 142;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.38; this.punchCooldown = 0.6; this.jumpCooldown = 1.8;
      this.fireTimer = 1.4 + Math.random() * 0.8;
    } else if (this.type === "riotLynx") {
      if (shieldCrew++ % 2 === 0) this.skin = "henchBarkington"; // half of the shield crew is Sir Barkington
      // Wave 2: Riot-Shield Lynx — blocks frontal shots with rusted car-door shield & swings STOP-sign bat!
      this.w = 74; this.h = 116; this.groundY = spawn.y; this.y = spawn.y - this.h;
      this.onGround = true; this.hp = 4; this.maxHp = 4; this.scoreValue = 395; this.speed = 148;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.38; this.punchCooldown = 0.6; this.jumpCooldown = 1.8;
      this.shieldUp = false; this.shieldHp = TUNE.shieldPunches; this.turning = 0;
    } else if (this.type === "drillDrone") {
      // Wave 2: Drill-Stinger Drone — buzzing airborne hard-hat drill bee!
      this.w = 68; this.h = 92; this.baseY = spawn.y;
      this.hp = 2; this.maxHp = 2; this.scoreValue = 320; this.speed = 165;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.36;
      this.fireTimer = 1.3 + Math.random() * 0.8;
    } else if (this.type === "hazmatNewt") {
      // Wave 2: Hazmat Newt — yellow radiation-suit toxic acid sprayer!
      this.w = 64; this.h = 104; this.groundY = spawn.y; this.y = spawn.y - this.h;
      this.onGround = true; this.hp = 3; this.maxHp = 3; this.scoreValue = 345; this.speed = 152;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.38; this.punchCooldown = 0.6; this.jumpCooldown = 1.6;
      this.fireTimer = 1.3 + Math.random() * 0.8;
    } else if (this.type === "greaseRat") {
      // Wave 2: Grease-Monkey Rat — fast scurrying wrench-flinging scrapper!
      this.w = 60; this.h = 102; this.groundY = spawn.y; this.y = spawn.y - this.h;
      this.onGround = true; this.hp = 2; this.maxHp = 2; this.scoreValue = 285; this.speed = 192;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.32; this.punchCooldown = 0.48; this.jumpCooldown = 1.1;
    } else if (this.type === "tinPigeon") {
      // Wave 2: Tin-Wing Pigeon — swooping metal-winged aerial scrap-bomber!
      this.w = 68; this.h = 92; this.baseY = spawn.y;
      this.hp = 2; this.maxHp = 2; this.scoreValue = 330; this.speed = 172;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.38;
      this.fireTimer = 1.4 + Math.random() * 0.8;
    } else if (this.type === "armadillo") {
      // Wave 2: Trench-Digger Armadillo — armored trenchcoat gunner firing rapid drum-mag Tommy gun bursts!
      this.w = 72; this.h = 112; this.groundY = spawn.y; this.y = spawn.y - this.h;
      this.onGround = true; this.hp = 4; this.maxHp = 4; this.scoreValue = 390; this.speed = 128;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.42; this.punchCooldown = 0.7; this.jumpCooldown = 2.4;
      this.fireTimer = 1.3 + Math.random() * 0.8;
    } else if (this.type === "tarantula") {
      // Wave 2: Cable-Whip Tarantula — 4-armed punk spider with long-reach electric cable whips!
      this.w = 72; this.h = 110; this.groundY = spawn.y; this.y = spawn.y - this.h;
      this.onGround = true; this.hp = 3; this.maxHp = 3; this.scoreValue = 365; this.speed = 178;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.36; this.punchCooldown = 0.52; this.jumpCooldown = 1.1;
      this.fireTimer = 1.7 + Math.random() * 0.8;
    } else if (this.type === "pipeBadger") {
      // Wave 2: Exhaust-Pipe Badger — heavy multi-barrel exhaust cannon bruiser!
      this.w = 82; this.h = 120; this.groundY = spawn.y; this.y = spawn.y - this.h;
      this.onGround = true; this.hp = 5; this.maxHp = 5; this.scoreValue = 440; this.speed = 116;
      this.runAnimTime = Math.random() * 4; this.punchTimer = 0; this.punchDuration = 0.46; this.punchCooldown = 0.75; this.jumpCooldown = 2.6;
      this.fireTimer = 1.5 + Math.random() * 0.9;
    } else if (this.type === "roach" || this.type === "ant" || this.type === "mantis" || this.type === "centipede" || this.type === "scorpion") {
      // Multi-species 3D Pixar Indoor Mutant Bugs (supports 0.19x tiny 100-bug swarms up to 1.75x Giant Brood-Alphas!)
      const baseW = this.type === "centipede" ? 116 : this.type === "scorpion" ? 96 : this.type === "mantis" ? 86 : this.type === "ant" ? 84 : 88;
      const baseH = this.type === "mantis" ? 84 : this.type === "scorpion" ? 72 : this.type === "centipede" ? 56 : this.type === "ant" ? 52 : 54;
      const baseHp = this.type === "scorpion" || this.type === "centipede" ? 3 : this.type === "mantis" ? 3 : 2;
      const baseSpd = this.type === "mantis" ? 205 : this.type === "ant" ? 196 : this.type === "roach" ? 190 : this.type === "centipede" ? 168 : 152;
      this.w = Math.max(16, Math.round(baseW));
      this.h = Math.max(12, Math.round(baseH));
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = baseHp;
      this.maxHp = baseHp;
      this.scoreValue = this.type === "scorpion" || this.type === "mantis" ? 290 : this.type === "centipede" ? 270 : 210;
      this.speed = baseSpd;
      this.runAnimTime = Math.random() * 5;
      this.punchTimer = 0;
      this.punchDuration = 0.26;
      this.punchCooldown = 0.5;
      this.jumpCooldown = this.type === "mantis" ? 0.95 : 1.45;
      this.fireTimer = 1.4 + Math.random() * 0.9;
    } else if (this.type === "beetle") {
      // Giant Acid Beetle: heavy horned carapace that spits glowing corrosive acid globs!
      this.w = 96;
      this.h = 68;
      this.groundY = spawn.y;
      this.y = spawn.y - this.h;
      this.onGround = true;
      this.hp = 4;
      this.maxHp = 4;
      this.scoreValue = 360;
      this.speed = 112;
      this.runAnimTime = Math.random() * 4;
      this.punchTimer = 0;
      this.punchDuration = 0.34;
      this.punchCooldown = 0.7;
      this.jumpCooldown = 2.6;
      this.fireTimer = 1.5 + Math.random() * 0.9;
    } else if (this.type === "wasp") {
      // Giant Buzz-Wasp: hovering striped aerial insect that fires venom stingers!
      this.w = 78;
      this.h = 54;
      this.baseY = spawn.y;
      this.hp = 2;
      this.maxHp = 2;
      this.scoreValue = 260;
      this.speed = 148;
      this.fireTimer = 1.4 + Math.random() * 0.8;
    } else if (this.type === "drone") {
      this.w = 56;
      this.h = 44;
      this.baseY = spawn.y;
      this.hp = 1;
      this.maxHp = 1;
      this.scoreValue = 175;
      this.speed = 125;
    } else if (this.type === "turret") {
      this.w = 58; // on a tall tripod: the gun is at chest height, so ordinary shots hit it
      this.h = 128;
      this.x = spawn.x - this.w * 0.5;
      this.y = spawn.y - this.h;
      this.hp = 2;
      this.maxHp = 2;
      this.scoreValue = 250;
    }
    // Warnings before attacks (see update below and drawEnemyWarnings in feel.js)
    this.warnTime = this.type === "scout" ? TUNE.sniperWarn : this.type === "drillDrone" ? TUNE.swoopWarn : TUNE.henchWarn;
    this.warnLeft = 0;
    this.swing = false;
    this.aim = null;
    this.dive = null;
    // Optional Horde Rush override: snappier action-movie HP & relentless pursuit!
    if (spawn.hordeMember) {
      this.hordeMember = true;
      this.hp = Math.min(this.hp, spawn.hordeHp || 2);
      this.maxHp = this.hp;
      this.speed = Math.round((this.speed || 140) * 1.18);
    }
    this.freezeTimer = 0;
    this.stunTimer = 0;
    this.burnTimer = 0;
    this.burnTick = 0;
    this.glueTimer = 0;
    this.glueMaxTimer = 0;
    this.glueStrugglePhase = 0;
    this.repulseVx = 0;

    // Dynamic Bug Size Scaling & 100-Tiny-Cockroach Swarm Support!
    const isIndoorBug =
      this.type === "roach" || this.type === "ant" || this.type === "mantis" ||
      this.type === "centipede" || this.type === "scorpion" || this.type === "beetle" ||
      this.type === "wasp" || this.type === "spider";
    this.isBug = isIndoorBug;
    this.bugScale = isIndoorBug ? (spawn.bugScale || 1.0) : 1.0;
    // Half-size villains: shrink the body around its feet so it still stands on the ground.
    // Time-Warp Park: the storm made some of them HUGE. You can jump on them and over them (stompGiants in js/game.js).
    this.giant = spawn.giant && !isIndoorBug && !["turret", "drone", "tomcat", "welderWasp", "drillDrone", "tinPigeon", "buzzard"].includes(this.type) ? spawn.giant : 0;
    this.sz = isIndoorBug ? 1 : (this.type === "turret" ? 1 : this.type === "drone" ? GADGET_SIZE : thugSize(this));
    if (this.giant) { this.sz *= this.giant; this.hp = this.maxHp = Math.round(this.maxHp * 2.5); this.speed *= 0.86; this.scoreValue = Math.round(this.scoreValue * 2.4); }
    if (this.sz !== 1) {
      const footX = this.x + this.w * 0.5, footY = this.y + this.h;
      this.w = Math.round(this.w * this.sz);
      this.h = Math.round(this.h * this.sz);
      this.x = footX - this.w * 0.5;
      this.y = footY - this.h;
    }
    this.isTinySwarm = Boolean(spawn.isTinySwarm);
    if (Enemy.tougher && !this.isTinySwarm && this.maxHp >= 3) { this.maxHp += Enemy.tougher; this.hp = this.maxHp; } // from Level 2 on (TUNE.tougher)
    this.contactDamage = this.isTinySwarm ? 0.20 : (this.bugScale < 0.65 ? 0.5 : 1);
    if (isIndoorBug && Math.abs(this.bugScale - 1.0) > 0.03) {
      this.w = Math.max(16, Math.round(this.w * this.bugScale));
      this.h = Math.max(11, Math.round(this.h * this.bugScale));
      if (this.type !== "wasp") {
        this.y = (this.groundY || spawn.y) - this.h;
      }
      if (this.isTinySwarm) {
        this.hp = 1;
        this.maxHp = 1;
        this.scoreValue = 18;
        this.speed = Math.round(this.speed * (1.22 + Math.random() * 0.26));
      } else if (this.bugScale < 0.72) {
        this.hp = Math.max(1, Math.round(this.hp * 0.6));
        this.maxHp = this.hp;
        this.speed = Math.round(this.speed * 1.24);
      } else if (this.bugScale > 1.32) {
        this.hp = Math.round(this.hp * this.bugScale * 1.25);
        this.maxHp = this.hp;
        this.scoreValue = Math.round(this.scoreValue * 1.75);
        this.speed = Math.round(this.speed * 0.9);
      }
    }
    if (isIndoorBug && !this.isTinySwarm) {
      // Bugs shrink with everyone else (after their toughness has been worked out above).
      this.bugScale *= BUG_SIZE;
      this.w = Math.max(16, Math.round(this.w * BUG_SIZE));
      this.h = Math.max(11, Math.round(this.h * BUG_SIZE));
      if (this.type !== "wasp") this.y = (this.groundY || spawn.y) - this.h;
    }
    this.prevFacing = this.facing;
    this.turnTimer = 0;
    this.turnDuration = 0.22;
    this.walkAnimTime = Math.random() * 6;
    this.isRunning = false;

    // 3D Hallway Insect Ambush Modes: ceiling drop, back-wall crawl, or rear-flank ambush from behind!
    this.ambushMode = spawn.ambushMode || "floor";
    this.ambushState = "floor";
    this.wallY = spawn.wallY || 300;
    this.flankTriggerX = spawn.flankTriggerX || 520;
    this.flankWaiting = false;
    this.wallTilt = 0;
    if (
      this.type === "roach" || this.type === "ant" || this.type === "mantis" ||
      this.type === "centipede" || this.type === "scorpion" || this.type === "beetle" || this.type === "spider"
    ) {
      if (this.ambushMode === "ceiling") {
        this.ambushState = "ceiling";
        this.y = 76;
        this.onGround = false;
      } else if (this.ambushMode === "wallcrawl") {
        this.ambushState = "wallcrawl";
        this.y = this.wallY;
        this.onGround = false;
      } else if (this.ambushMode === "flank") {
        this.ambushState = "flank";
        this.flankWaiting = true;
      }
    }
  }

  applyStatus(kind, dur) {
    if (kind === "freeze") {
      this.freezeTimer = Math.max(this.freezeTimer, dur);
      this.vx = 0;
    } else if (kind === "stun") {
      this.stunTimer = Math.max(this.stunTimer, dur);
      this.vx = 0;
    } else if (kind === "burn") {
      this.burnTimer = Math.max(this.burnTimer, dur); this.misted = false;
    } else if (kind === "mist") {
      if (this.burnTimer <= 0) this.misted = true;
      this.burnTimer = Math.max(this.burnTimer, dur);
    } else if (kind === "glue") {
      this.glueTimer = Math.max(this.glueTimer, dur);
      this.glueMaxTimer = Math.max(this.glueMaxTimer || dur, dur);
      this.vx = 0;
    }
  }

  get isRobotic() {
    return this.type === "drone" || this.type === "turret" || this.type === "spider";
  }

  get cx() {
    return this.x + this.w * 0.5;
  }

  get cy() {
    return this.y + this.h * 0.5;
  }

  breakShield(fx) {
    this.shieldHp = 0; this.shieldUp = false; this.hitFlash = 0.16;
    this.applyStatus("stun", 1.3);
    sound.playShieldBreak(); askFreeze(TUNE.freezeBreak);
    if (fx) {
      fx.burstDebris(this.cx + this.facing * 20, this.cy, 20, ["#8fa3ad", "#c0392b", "#7df9ff", "#4a535e"]);
      fx.addShockwave(this.cx, this.cy, 90, "#7df9ff"); fx.shake(9, 0.18);
      fx.addPopup(this.cx, this.y - 14, "SHIELD BROKEN!", "#8bf299", 18);
    }
  }

  // src: "bullet", "punch", or nothing for blasts and everything else
  damage(amount, knockDir, fx, src) {
    if (this.flankWaiting) return false;
    // Riot-Shield Lynx: bullets bounce off the front. Punch it, blast it, jump behind him, or hit him while he attacks.
    if (this.shieldHp > 0) {
      const front = this.shieldUp && this.freezeTimer <= 0 && this.stunTimer <= 0 && Math.sign(knockDir) === -this.facing;
      if (front && src === "bullet") {
        this.hitFlash = 0.06; this.blockedShot = true;
        if (fx) {
          fx.burstSparks(this.cx + this.facing * 24 * this.sz, this.cy - 4, 7, "#7df9ff");
          if (!(this.tipAt > this.animTime)) { this.tipAt = this.animTime + 1.1; fx.addPopup(this.cx, this.y - 12, "BLOCKED! PUNCH IT!", "#7df9ff", 14); }
        }
        sound.playDeflect();
        return false;
      }
      if (front && src === "punch") {
        this.shieldHp -= amount; this.vx = knockDir * 150;
        if (this.shieldHp <= 0) this.breakShield(fx);
        else { this.hitFlash = 0.1; sound.playShieldBlock(); if (fx) { fx.burstSparks(this.cx + this.facing * 22, this.cy, 12, "#ffd166"); fx.addPopup(this.cx, this.y - 12, "CRACKED!", "#ffd166", 16); } }
        return false;
      }
      if (!src && amount >= 3) this.breakShield(fx);
    }
    // Junkyard Mongrel blocks frontal chip shots now and then with a hubcap
    if (this.type === "mongrel" && this.shieldUp && this.freezeTimer <= 0 && this.stunTimer <= 0 && amount <= 2 && Math.sign(knockDir) === -this.facing) {
      this.hitFlash = 0.08;
      this.vx = knockDir * 110;
      if (fx) {
        fx.burstSparks(this.cx + this.facing * 24 * this.sz, this.cy - 4, 8, "#7df9ff");
        fx.addPopup(this.cx, this.y - 10, "🛡 HUBCAP BLOCK!", "#7df9ff", 12);
      }
      sound.playDeflect();
      return false;
    }
    // Knocking a ceiling-clinging or wall-crawling insect forces it straight onto the corridor floor!
    if (this.ambushState === "ceiling" || this.ambushState === "wallcrawl") {
      this.ambushState = "floor";
      this.onGround = false;
      this.vy = Math.max(this.vy, 120);
    }
    // Frozen enemies take +50% bonus shatter damage!
    const finalAmt = this.freezeTimer > 0 ? Math.ceil(amount * 1.5) : amount;
    this.hp -= finalAmt >= 50 ? finalAmt : wear(this, finalAmt);
    this.hitFlash = 0.16;
    if (this.type !== "turret" && this.freezeTimer <= 0) {
      this.vx = knockDir * 320;
    }
    fx.burstSparks(this.cx, this.cy, 12, this.freezeTimer > 0 ? "#8cf4ff" : "#ffb74d");
    if (this.hp <= 0) {
      this.dead = true;
      if (this.isTinySwarm) {
        // Lightweight 60fps crunch pop for 100-cockroach swarm kills (zero frame-drop or shake spam!)
        if (fx) fx.burstSparks(this.cx, this.cy, 4, "#a8e05f");
        sound.playHit(false);
        return true;
      }
      if (wakeUp(this, fx)) return true; // a citizen: the helmet flies off and he comes to his senses
      sound.playExplosion(false);
      fx.burstDebris(this.cx, this.cy, 16);
      fx.addShockwave(this.cx, this.cy, 58, "#ff9f2e");
      fx.shake(8, 0.18);
      return true;
    } else {
      if (src === "bullet" && !this.isBug) { sound.playMagicHit(); return false; } // magic lands softly
      sound.playHit(false);
      fx.shake(5, 0.1);
      return false;
    }
  }

  getSpriteFrame() {
    const isHench =
      this.type === "brute" || this.type === "ferret" || this.type === "saboteur" || this.type === "scout" ||
      this.type === "mongrel" || this.type === "cricket" || this.type === "tomcat" || this.type === "welderWasp" ||
      this.type === "toad" || this.type === "mole" || this.type === "buzzard" || this.type === "tortoise" ||
      this.type === "staticSpider" || this.type === "chainWolf" ||
      this.type === "tireBruiser" || this.type === "pollenBeetle" || this.type === "riotLynx" ||
      this.type === "drillDrone" || this.type === "hazmatNewt" || this.type === "greaseRat" ||
      this.type === "tinPigeon" || this.type === "armadillo" || this.type === "tarantula" || this.type === "pipeBadger";
    if (this.punchTimer > 0) {
      if (isHench) {
        const dur = this.punchDuration || 0.38;
        const prog = Math.max(0, Math.min(0.999, 1 - this.punchTimer / dur));
        const idx = Math.floor(prog * 4);
        return `atk${idx}`;
      }
      return "punch";
    }
    if (this.type === "tomcat" || this.type === "drillDrone" || this.type === "tinPigeon") {
      return RUN_CYCLE[Math.floor(this.runAnimTime) % RUN_CYCLE.length];
    }
    if (this.onLadder) {
      return Math.floor(this.climbAnimTime) % 2 === 0 ? "jumpRise" : "jumpTuck";
    }
    if (!this.onGround) {
      return this.vy < -100 ? "jumpRise" : "jumpTuck";
    }
    if (Math.abs(this.vx) > 35 && !(this.still > 0.1)) {
      return RUN_CYCLE[Math.floor(this.runAnimTime) % RUN_CYCLE.length];
    }
    return "idle";
  }

  get punchHitbox() {
    const isMelee =
      this.type === "riot" || this.type === "panther" || this.type === "spider" ||
      this.type === "catTrooper" || this.type === "brute" || this.type === "ferret" ||
      this.type === "saboteur" || this.type === "roach" || this.type === "ant" ||
      this.type === "mantis" || this.type === "centipede" || this.type === "scorpion" ||
      this.type === "beetle" ||
      this.type === "mongrel" || this.type === "cricket" || this.type === "welderWasp" ||
      this.type === "toad" || this.type === "mole" || this.type === "chainWolf" ||
      this.type === "staticSpider" || this.type === "tireBruiser" || this.type === "riotLynx" ||
      this.type === "greaseRat" || this.type === "tarantula" || this.type === "pipeBadger";
    if (!isMelee || this.punchTimer <= 0.04 || this.punchTimer > 0.24) {
      return null;
    }
    const reach =
      this.type === "cricket" || this.type === "chainWolf" || this.type === "tarantula" ? 124 :
      this.type === "brute" || this.type === "toad" || this.type === "tireBruiser" || this.type === "pipeBadger" ? 86 :
      this.type === "welderWasp" || this.type === "mole" || this.type === "riotLynx" ? 78 :
      this.type === "catTrooper" ? 68 :
      this.type === "ferret" || this.type === "mongrel" || this.type === "greaseRat" ? 72 :
      this.type === "panther" || this.type === "staticSpider" ? 64 :
      this.type === "saboteur" ? 60 :
      this.type === "spider" ? 54 : 56;
    const r = reach * MELEE_REACH;
    return {
      x: this.facing === 1 ? this.x + this.w - 4 : this.x - r + 4,
      y: this.y + this.h * 0.18,
      w: r,
      h: this.h * 0.6
    };
  }

  // The moment a swing lands, after the wind-up.
  strike(fx) {
    this.vx = this.facing * (this.type === "ferret" || this.type === "panther" || this.type === "mongrel" || this.type === "chainWolf" ? 265 : this.type === "brute" || this.type === "toad" ? 145 : 195) * (this.isBug ? 1 : 0.55); // a short lunge, so he does not end up on top of you
    if (fx) {
      fx.addPunchArc(
        this.cx + this.facing * (this.type === "cricket" || this.type === "chainWolf" ? 72 : this.type === "brute" ? 52 : this.type === "ferret" ? 44 : 36),
        this.y + (this.type === "spider" ? 30 : 46),
        this.facing
      );
      if (this.type === "brute" || this.type === "toad" || this.type === "mole") {
        fx.addShockwave(this.cx + this.facing * 54 * this.sz, this.groundY - 4, 68, this.type === "toad" ? "#7eff4d" : "#ffae36");
        fx.burstDust(this.cx + this.facing * 54 * this.sz, this.groundY, 10, "#cbbba4");
        fx.shake(6, 0.16);
      } else if (this.type === "cricket") {
        fx.burstSparks(this.cx + this.facing * 72 * this.sz, this.y + 48 * this.sz, 10, "#67e878");
      } else if (this.type === "chainWolf") {
        fx.burstSparks(this.cx + this.facing * 74 * this.sz, this.y + 48 * this.sz, 12, "#ffae36");
      } else if (this.type === "panther" || this.type === "ferret" || this.type === "mongrel") {
        fx.burstSparks(this.cx + this.facing * 42 * this.sz, this.y + 44 * this.sz, 7, "#ffd166");
      }
    }
    sound.playPunchSwing();
  }

  // Drill-Stinger Drone: swoops down at where you were, then back up.
  startDive(player, fx) {
    this.fireTimer = 2.4 + Math.random() * 0.6;
    this.punchTimer = this.punchDuration || 0.36;
    this.dive = { t: 0, x: this.x, y: this.y, dx: (this.markX || player.cx) - this.cx, dy: (this.markY || player.cy) - this.cy };
    this.vx = 0;
    sound.playDash();
  }
  flyDive(dt, fx) {
    const d = this.dive; d.t += dt / TUNE.swoopTime;
    if (d.t >= 1) { this.x = d.x; this.baseY = d.y; this.animTime = 0; this.y = d.y; this.dive = null; return; }
    const down = Math.sin(d.t * Math.PI);
    this.x = d.x + d.dx * down + Math.sign(d.dx || 1) * 46 * Math.sin(d.t * Math.PI * 2);
    this.y = d.y + d.dy * down;
    this.facing = (Math.sign(d.dx) || 1) * (d.t < 0.62 ? 1 : -1);
    if (fx && Math.random() < 0.5) fx.burstSparks(this.cx, this.cy, 1, "#ffd166");
  }

  // Everything a villain does goes through here, so every attack gets a warning first.
  // Up against the edge of his patch he used to keep running on the spot, which looked like shaking. Now he stands.
  update(dt, player, projectiles, fx) {
    const x0 = this.x; this.warned(dt, player, projectiles, fx);
    this.still = Math.abs(this.vx || 0) > 24 && Math.abs(this.x - x0) < 14 * dt ? (this.still || 0) + dt : 0;
  }

  warned(dt, player, projectiles, fx) {
    const view = Enemy.view, warn = this.warnTime, face = this.facing;
    // Nobody shoots from off screen.
    if ((this.x + this.w < view.left || this.x > view.right) && this.fireTimer < warn + 0.06) this.fireTimer = warn + 0.06;
    const before = this.fireTimer, resting = !(this.punchTimer > 0);
    this.think(dt, player, projectiles, fx);
    if (this.dead) { this.warnLeft = 0; return; }
    const extra = dt * (TUNE.fury - 1); // more attacks, but never a shorter warning
    if (this.fireTimer < before && this.fireTimer > warn) this.fireTimer = Math.max(warn, this.fireTimer - extra);
    if (this.punchCooldown > 0) this.punchCooldown = Math.max(0, this.punchCooldown - extra);

    const counting = this.fireTimer < before, fired = this.fireTimer > before;
    if ((!counting && this.fireTimer < warn) || this.fireTimer <= 0) this.fireTimer = warn; // always a full warning
    this.warnLeft = counting && this.fireTimer < warn ? this.fireTimer : 0;

    // A swing starts with a wind-up; the hit comes when punchTimer runs down to 0.24.
    if (resting && this.punchTimer > 0 && !fired && !this.dive) { this.swing = true; this.punchTimer = 0.24 + TUNE.henchWarn; }
    if (this.swing) {
      if (this.punchTimer <= 0) this.swing = false;
      else if (this.punchTimer <= 0.24) { this.swing = false; this.strike(fx); }
      else this.warnLeft = Math.max(this.warnLeft, (this.punchTimer - 0.24) * (warn / TUNE.henchWarn));
    }

    if (this.type === "scout") {
      if (this.warnLeft > TUNE.sniperLock) {
        const x = this.cx + this.facing * 30 * this.sz, y = this.y + 42 * this.sz, dx = player.footX - x;
        const tilt = Math.max(-0.95, Math.min(0.95, Math.atan2(player.cy - y, Math.max(40, Math.abs(dx)))));
        this.aim = { x, y, angle: this.facing > 0 ? tilt : Math.PI - tilt };
      } else if (this.warnLeft <= 0) this.aim = null;
    } else if (this.type === "drillDrone" && this.warnLeft > 0.12) {
      this.markX = this.cx + Math.max(-460, Math.min(460, player.footX - this.cx)); this.markY = player.cy;
    } else if (this.shieldHp > 0) {
      // He needs a moment to turn, so jumping behind him works.
      if (this.facing !== face && this.stunTimer <= 0) {
        this.turning += dt;
        if (this.turning < TUNE.shieldTurn) { this.facing = this.prevFacing = face; this.turnTimer = 0; this.fireTimer = Math.max(this.fireTimer, warn); this.warnLeft = 0; }
        else this.turning = 0;
      } else this.turning = 0;
    }
  }

  think(dt, player, projectiles, fx) {
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);

    // Napalm burn damage over time!
    if (this.burnTimer > 0) {
      this.burnTimer = Math.max(0, this.burnTimer - dt);
      this.burnTick += dt;
      if (this.burnTick >= 0.72) {
        this.burnTick = 0;
        if (fx) {
          fx.burstSparks(this.cx, this.cy - 10, 6, this.misted ? "#7fdcff" : "#ff7b1a");
          fx.addPopup(this.cx, this.y - 8, this.misted ? "-1" : "🔥 -1", this.misted ? "#9fe8ff" : "#ff9f2e", 13);
        }
        this.damage(1, 0, fx);
        if (this.dead) return;
      }
    }

    // Frozen in Cryo ice, EMP-stunned, OR Stuck in Sticky Glue struggling to break free!
    if (this.freezeTimer > 0 || this.stunTimer > 0 || this.glueTimer > 0) {
      if (this.bubbled > 0) { this.bubbled -= dt; if (this.vy > -80) this.vy = -80 + Math.sin(this.bubbled * 6) * 20; } // floating in a bubble (js/arsenal.js)
      if (this.freezeTimer > 0) this.freezeTimer = Math.max(0, this.freezeTimer - dt);
      if (this.stunTimer > 0) this.stunTimer = Math.max(0, this.stunTimer - dt);
      if (this.glueTimer > 0) {
        const wasGlued = this.glueTimer > 0;
        this.glueTimer = Math.max(0, this.glueTimer - dt);
        this.glueStrugglePhase = (this.glueStrugglePhase || 0) + dt * 26;
        if (wasGlued && this.glueTimer <= 0 && fx) {
          fx.burstDebris(this.cx, this.cy, 14, ["#ffd84d", "#ffb703", "#fff3b0", "#e09f3e"]);
          fx.addPopup(this.cx, this.y - 16, "💦 BROKE FREE!", "#ffd84d", 14);
        }
      }
      this.punchTimer = 0;
      this.vx *= Math.pow(0.01, dt);
      // Apply high-velocity 360° Repulsor Shockwave knockback so surrounded thugs fly backward on BOTH sides!
      if (Math.abs(this.repulseVx || 0) > 8 && this.freezeTimer <= 0 && this.glueTimer <= 0 && this.type !== "turret") {
        this.x += this.repulseVx * dt;
        this.repulseVx *= Math.pow(0.022, dt);
      }
      if (this.type !== "drone" && this.type !== "wasp" && this.type !== "tomcat" && this.type !== "drillDrone" && this.type !== "tinPigeon" && this.type !== "turret") {
        this.vy = Math.min(900, this.vy + 1850 * dt);
        this.y += this.vy * dt;
        const standY = this.groundY || GROUND_Y;
        if (this.y + this.h >= standY) {
          this.y = standY - this.h;
          this.vy = 0;
          this.onGround = true;
        }
      }
      return;
    }

    const dx = player.footX - this.cx;
    const dy = player.cy - this.cy;
    const dist = Math.hypot(dx, dy);

    // 1. Rear-Flank Ambush Bug: bursts out from BEHIND the player once they advance deeper down the corridor!
    if (this.flankWaiting) {
      if (player.footX >= this.flankTriggerX) {
        this.flankWaiting = false;
        this.ambushState = "floor";
        this.x = Math.max(70, player.footX - 360);
        this.y = this.groundY - this.h;
        this.facing = 1;
        this.vx = this.speed * 1.65;
        this.onGround = true;
        if (fx) {
          fx.burstDust(this.cx, this.groundY, 10, "#cbbba4");
          fx.addPopup(this.cx, this.y - 12, "⚠ BEHIND YOU!", "#ff5c4d", 13);
        }
      }
      return;
    }

    // 2. Ceiling-Clinging Bug: skitters upside-down across the rafters and DROPS DOWN onto the player!
    if (this.ambushState === "ceiling") {
      this.facing = Math.sign(dx) || this.facing;
      this.vx = this.facing * this.speed * 0.48;
      this.x += this.vx * dt;
      this.x = Math.max(this.patrolMin, Math.min(this.patrolMax - this.w, this.x));
      this.y = 74 + Math.sin(this.animTime * 7) * 3;
      this.runAnimTime += dt * 9;
      if (Math.abs(dx) < 270) {
        this.ambushState = "floor";
        this.onGround = false;
        this.vy = 210;
        this.vx = Math.sign(dx || 1) * this.speed * 0.85;
        if (fx) {
          fx.burstDust(this.cx, this.y + 12 * this.sz, 8, "#cbbba4");
          fx.addPopup(this.cx, this.y + 38 * this.sz, "⚠ DROP AMBUSH!", "#ffd166", 12);
        }
        sound.playPunchSwing();
      }
      return;
    }

    // 3. Back-Wall Crawling Bug: crawls freely along the cracked corridor wall before leaping onto the floor!
    if (this.ambushState === "wallcrawl") {
      this.facing = Math.sign(dx) || this.facing;
      this.vx = this.facing * this.speed * 0.95;
      this.x += this.vx * dt;
      this.x = Math.max(this.patrolMin, Math.min(this.patrolMax - this.w, this.x));
      const targetWallY = Math.max(195, Math.min(445, this.wallY + Math.sin(this.animTime * 2.6 + this.id) * 65));
      this.wallTilt = Math.cos(this.animTime * 2.6 + this.id) * 0.28;
      this.y += (targetWallY - this.y) * Math.min(1, dt * 4.5);
      this.runAnimTime += dt * 11;
      if (Math.abs(dx) < 235) {
        this.ambushState = "floor";
        this.onGround = false;
        this.vy = -120;
        this.vx = Math.sign(dx || 1) * this.speed * 1.25;
        if (fx) fx.burstDust(this.cx, this.cy, 7, "#cbbba4");
      }
      return;
    }

    if (
      this.type === "riot" || this.type === "panther" || this.type === "spider" ||
      this.type === "catTrooper" || this.type === "brute" || this.type === "ferret" ||
      this.type === "saboteur" || this.type === "scout" || this.type === "roach" ||
      this.type === "ant" || this.type === "mantis" || this.type === "centipede" || this.type === "scorpion" ||
      this.type === "beetle" || this.type === "mongrel" || this.type === "cricket" ||
      this.type === "welderWasp" || this.type === "toad" || this.type === "mole" ||
      this.type === "buzzard" || this.type === "tortoise" || this.type === "staticSpider" ||
      this.type === "chainWolf" || this.type === "tireBruiser" || this.type === "pollenBeetle" ||
      this.type === "riotLynx" || this.type === "hazmatNewt" || this.type === "greaseRat" ||
      this.type === "armadillo" || this.type === "tarantula" || this.type === "pipeBadger"
    ) {
      this.punchTimer = Math.max(0, this.punchTimer - dt);
      this.punchCooldown = Math.max(0, this.punchCooldown - dt);
      this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);
      this.turnTimer = Math.max(0, (this.turnTimer || 0) - dt);
      if (typeof this.visualFacing !== "number") this.visualFacing = this.facing || -1;
      this.visualFacing += ((this.facing || -1) - this.visualFacing) * Math.min(1, dt * 14);
      if (Math.abs(this.visualFacing) < 0.15) this.visualFacing = (this.facing || -1) * 0.15;

      // Junkyard Mongrel & Riot-Shield Lynx periodically raise their metal shields!
      if (this.type === "mongrel" || this.type === "riotLynx") {
        this.shieldCycle = (this.shieldCycle || 0) + dt;
        this.shieldUp = this.punchTimer <= 0 && (this.type === "riotLynx" ? this.shieldHp > 0 : (this.shieldCycle % 3.2) < 1.25);
      }

      const aggroRange = this.hordeMember ? 1400 : this.type === "scout" ? TUNE.sniperRange : (
        this.type === "tortoise" || this.type === "toad" || this.type === "buzzard" || this.type === "armadillo" || this.type === "pipeBadger" ? 620 :
        this.type === "scout" || this.type === "welderWasp" || this.type === "staticSpider" || this.type === "hazmatNewt" || this.type === "pollenBeetle" ? 580 :
        this.type === "saboteur" || this.type === "mole" ? 540 :
        this.type === "panther" || this.type === "ferret" || this.type === "cricket" || this.type === "chainWolf" || this.type === "mongrel" || this.type === "tarantula" || this.type === "greaseRat" ? 520 : 460
      );
      const inAggro = dist < aggroRange && (this.hordeMember || Math.abs(dy) < 220);
      const meleeDist =
        this.type === "cricket" || this.type === "chainWolf" ? 138 :
        this.type === "brute" || this.type === "toad" ? 114 :
        this.type === "catTrooper" || this.type === "welderWasp" || this.type === "mole" ? 104 :
        this.type === "ferret" || this.type === "mongrel" ? 102 :
        this.type === "panther" || this.type === "staticSpider" ? 96 :
        this.type === "spider" ? 90 :
        this.type === "saboteur" || this.type === "buzzard" || this.type === "tortoise" ? 86 : 88;

      // Friction on knockback
      if (Math.abs(this.vx) > this.speed * 1.9) {
        this.vx *= Math.pow(0.02, dt);
      } else if (this.punchTimer > 0) {
        this.vx *= Math.pow(0.06, dt);
      } else if (inAggro) {
        this.facing = Math.sign(dx) || this.facing;
        // Rat Scout: stays at mid-range and fires fast steel crossbow bolts!
        if (this.type === "scout") {
          this.fireTimer -= dt;
          if (Math.abs(dx) < 175) {
            // Backpedal slightly for a clean crossbow shot
            this.vx = -this.facing * this.speed * 0.85;
          } else if (Math.abs(dx) > 410) {
            this.vx = this.facing * this.speed * 1.15;
          } else {
            this.vx *= Math.pow(0.05, dt);
          }
          if (this.warnLeft > 0) this.vx = 0; // he stands still to aim
          if (this.fireTimer <= 0 && dist < TUNE.sniperRange && this.aim) {
            this.fireTimer = 2.5 + Math.random() * 0.6;
            this.punchTimer = this.punchDuration || 0.40;
            projectiles.push({
              x: this.aim.x,
              y: this.aim.y,
              vx: Math.cos(this.aim.angle) * TUNE.sniperSpeed,
              vy: Math.sin(this.aim.angle) * TUNE.sniperSpeed,
              r: 7,
              friendly: false,
              isBolt: true,
              life: 1.8,
              color: "#ff5a3c"
            });
            sound.playPunchSwing();
          }
          // Close range melee strike (Badger Brute sledgehammer, Cricket vine whip, Chain Wolf chain lash, Mongrel lunge, etc.)
        } else if (this.type !== "tortoise" && Math.abs(dx) < (this.isBug ? meleeDist * MELEE_REACH : this.queue ? 0 : TUNE.thugRoom + 12) && Math.abs(dy) < 52 && this.punchCooldown <= 0) {
          this.punchTimer = this.punchDuration || 0.28;
          this.punchCooldown =
            this.type === "brute" || this.type === "toad" ? 1.35 :
            this.type === "ferret" || this.type === "panther" || this.type === "mongrel" || this.type === "chainWolf" ? 0.85 : 1.05;
        } else {
          const chaseMult =
            this.type === "panther" || this.type === "chainWolf" ? 1.65 :
            this.type === "ferret" || this.type === "mongrel" || this.type === "staticSpider" ? 1.55 :
            this.type === "cricket" ? 1.48 :
            this.type === "brute" || this.type === "toad" || this.type === "welderWasp" ? 1.18 :
            this.type === "tortoise" ? 0.85 :
            this.type === "saboteur" || this.type === "buzzard" || this.type === "mole" ? 1.15 :
            this.type === "spider" ? 1.5 : 1.55;
          this.vx = this.facing * (this.speed * chaseMult);
          // Room to breathe: he stops in front of you or behind you, never on top of you, and backs off if you walk into him.
          // Only the first one on each side comes close enough to hit. The others line up behind him (queue is set in js/game.js).
          if (!this.isBug) {
            const room = TUNE.thugRoom + Math.min(4, this.queue || 0) * TUNE.thugGap, away = Math.abs(dx);
            if (away < room - 14) this.vx = this.onGround ? -this.facing * this.speed * 1.05 : -this.facing * 60;
            else if (away < room + 8) this.vx = 0;
          }
          // Mortar-Back Tortoise holds artillery range instead of charging face-first!
          const holdAt = TUNE.holdRange[this.type];
          if (holdAt && Math.abs(dx) < holdAt) {
            this.vx = Math.abs(dx) < 160 ? -this.facing * this.speed * 0.8 : 0; // stand and shoot, back off if you get close
          }

          // Acrobatic leaps for Panther, Ferret, Cricket, Chain Wolf, Mongrel & Spring-Sneaker Static Spider!
          if (
            !holdAt && this.type !== "brute" && this.type !== "saboteur" && this.type !== "toad" &&
            this.type !== "tortoise" && this.type !== "welderWasp" && this.type !== "mole" && this.type !== "buzzard" &&
            this.onGround && this.jumpCooldown <= 0 && Math.abs(dx) > (this.isBug ? 120 : 210) && Math.abs(dx) < 380 && !(this.queue > 1)
          ) {
            this.vy =
              this.type === "staticSpider" ? -760 :
              this.type === "panther" || this.type === "cricket" ? -680 :
              this.type === "ferret" || this.type === "chainWolf" ? -630 :
              this.type === "spider" || this.type === "mongrel" ? -600 : -560;
            this.onGround = false;
            this.jumpCooldown = (this.type === "staticSpider" ? 1.15 : this.type === "panther" || this.type === "cricket" ? 1.5 : 2.1) + Math.random() * 0.9;
            if (this.type === "staticSpider" && fx) fx.burstSparks(this.cx, this.groundY - 4, 9, "#5ceeff");
          }

          // Opossum Saboteur & Buzzard Bomber hurl arcing explosives (TNT / Classic Sparking Black Fuse-Bombs)!
          if ((this.type === "saboteur" || this.type === "buzzard") && dist > 155 && dist < 560) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = (this.type === "buzzard" ? 2.4 : 2.65) + Math.random() * 0.65;
              this.punchTimer = this.punchDuration || 0.40;
              const flightT = Math.max(0.55, Math.min(1.08, Math.abs(dx) / 340));
              projectiles.push({
                x: this.cx + this.facing * 24 * this.sz,
                y: this.y + 38 * this.sz,
                vx: dx / flightT,
                vy: -440 - Math.random() * 65,
                r: 14,
                friendly: false,
                isDynamite: true,
                isBlackBomb: this.type === "buzzard",
                fuseTimer: 1.45,
                blastRadius: this.type === "buzzard" ? 105 : 96,
                spin: 0,
                life: 3.0,
                color: "#ff3b30"
              });
              sound.playPunchSwing();
            }
          }

          // Barrel-Chucker Toad heaves spinning glowing radioactive sludge barrels!
          if (this.type === "toad" && dist > 140 && dist < 590) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.45 + Math.random() * 0.6;
              this.punchTimer = this.punchDuration || 0.46;
              const flightT = Math.max(0.65, Math.min(1.15, Math.abs(dx) / 310));
              projectiles.push({
                x: this.cx + this.facing * 28 * this.sz,
                y: this.y + 22 * this.sz,
                vx: dx / flightT,
                vy: -480,
                gravity: 880,
                r: 18,
                friendly: false,
                isSludgeBarrel: true,
                spin: 0,
                life: 2.8,
                color: "#7eff4d"
              });
              sound.playPunchSwing();
            }
          }

          // Mortar-Back Tortoise launches towering high-arcing brass artillery shells from his shell cannon!
          if (this.type === "tortoise" && dist > 140 && dist < 640) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.6 + Math.random() * 0.6;
              this.punchTimer = this.punchDuration || 0.50;
              const flightT = Math.max(0.8, Math.min(1.3, Math.abs(dx) / 280));
              projectiles.push({
                x: this.cx + this.facing * 12 * this.sz,
                y: this.y + 10 * this.sz,
                vx: dx / flightT,
                vy: -620,
                gravity: 960,
                r: 14,
                friendly: false,
                isShellMortar: true,
                life: 3.0,
                color: "#ff9f2e"
              });
              if (fx) {
                fx.burstSparks(this.cx + this.facing * 12 * this.sz, this.y + 8 * this.sz, 12, "#ffd166");
                fx.shake(5, 0.14);
              }
              sound.playExplosion(false);
            }
          }

          // Sparks-Welder Wasp blasts a 3-burst sizzling blue-orange blowtorch fire stream!
          if (this.type === "welderWasp" && dist > 110 && dist < 490) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.15 + Math.random() * 0.5;
              this.punchTimer = this.punchDuration || 0.46;
              for (let k = -1; k <= 1; k++) {
                projectiles.push({
                  x: this.cx + this.facing * 38 * this.sz,
                  y: this.y + 48 * this.sz + k * 8,
                  vx: this.facing * (380 + k * 45),
                  vy: k * 42,
                  r: 10,
                  friendly: false,
                  isHotCoal: true,
                  life: 1.45,
                  color: k === 0 ? "#5ceeff" : "#ff8c2e"
                });
              }
              if (fx) fx.burstSparks(this.cx + this.facing * 42 * this.sz, this.y + 48 * this.sz, 10, "#5ceeff");
              sound.playLaser();
            }
          }

          // Furnace-Stoker Mole scoops and slings a fan of 3 molten glowing furnace coals!
          if (this.type === "mole" && dist > 130 && dist < 520) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.35 + Math.random() * 0.55;
              this.punchTimer = this.punchDuration || 0.42;
              for (let k = 0; k < 3; k++) {
                projectiles.push({
                  x: this.cx + this.facing * 34 * this.sz,
                  y: this.y + 52 * this.sz,
                  vx: this.facing * (270 + k * 65),
                  vy: -260 - k * 55,
                  gravity: 760,
                  r: 9,
                  friendly: false,
                  isHotCoal: true,
                  life: 2.2,
                  color: "#ff6b2b"
                });
              }
              if (fx) fx.burstSparks(this.cx + this.facing * 36 * this.sz, this.y + 52 * this.sz, 10, "#ffae36");
              sound.playPunchSwing();
            }
          }

          // Static-Jumper Spider & Cable-Whip Tarantula zap crackling cyan-blue electric bolts!
          if ((this.type === "staticSpider" || this.type === "tarantula") && dist > 130 && dist < 540) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = (this.type === "tarantula" ? 2.35 : 2.1) + Math.random() * 0.5;
              this.punchTimer = this.punchDuration || 0.36;
              for (const vyOff of (this.type === "tarantula" ? [0] : [-45, 35])) {
                projectiles.push({
                  x: this.cx + this.facing * 30 * this.sz,
                  y: this.y + 44 * this.sz,
                  vx: this.facing * 450,
                  vy: vyOff,
                  r: 9,
                  friendly: false,
                  isElectric: true,
                  life: 2.1,
                  color: "#5ceeff"
                });
              }
              if (fx) fx.burstSparks(this.cx + this.facing * 30 * this.sz, this.y + 44 * this.sz, 10, "#7eefff");
              sound.playLaser();
            }
          }

          // Wave 2 Ranged Attacks: Trench-Digger Armadillo (Tommy Gun burst), Hazmat Newt (acid spray), Pollen Beetle (spore bomb), Exhaust-Pipe Badger (fireball cannon)!
          if (this.type === "armadillo" && dist > 135 && dist < 580) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.15 + Math.random() * 0.55;
              this.punchTimer = this.punchDuration || 0.42;
              for (let b = 0; b < 3; b++) {
                projectiles.push({
                  x: this.cx + this.facing * (34 + b * 14),
                  y: this.y + 52 * this.sz + (b - 1) * 5,
                  vx: this.facing * (500 + b * 25),
                  vy: (b - 1) * 18,
                  r: 7,
                  friendly: false,
                  isBolt: true,
                  life: 2.0,
                  color: "#ffd166"
                });
              }
              sound.playBlaster(false);
            }
          }
          if (this.type === "hazmatNewt" && dist > 120 && dist < 520) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.0 + Math.random() * 0.5;
              this.punchTimer = this.punchDuration || 0.38;
              for (let b = 0; b < 2; b++) {
                projectiles.push({
                  x: this.cx + this.facing * 34 * this.sz,
                  y: this.y + 46 * this.sz,
                  vx: this.facing * (360 + b * 60),
                  vy: -110 - b * 45,
                  gravity: 520,
                  r: 9,
                  friendly: false,
                  life: 2.3,
                  color: "#7eff4d"
                });
              }
              sound.playLaser();
            }
          }
          if (this.type === "pollenBeetle" && dist > 130 && dist < 540) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.3 + Math.random() * 0.5;
              this.punchTimer = this.punchDuration || 0.38;
              projectiles.push({
                x: this.cx + this.facing * 26 * this.sz,
                y: this.y + 38 * this.sz,
                vx: this.facing * 320,
                vy: -340,
                gravity: 780,
                r: 12,
                friendly: false,
                isHotCoal: true,
                life: 2.6,
                color: "#ffe066"
              });
              sound.playPunchSwing();
            }
          }
          if (this.type === "pipeBadger" && dist > 140 && dist < 580) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.35 + Math.random() * 0.6;
              this.punchTimer = this.punchDuration || 0.46;
              for (const vyOff of [-40, 20]) {
                projectiles.push({
                  x: this.cx + this.facing * 42 * this.sz,
                  y: this.y + 36 * this.sz,
                  vx: this.facing * 420,
                  vy: vyOff,
                  r: 12,
                  friendly: false,
                  isHotCoal: true,
                  life: 2.2,
                  color: "#ff6b2b"
                });
              }
              if (fx) fx.burstSparks(this.cx + this.facing * 42 * this.sz, this.y + 36 * this.sz, 10, "#ff9f2e");
              sound.playExplosion(false);
            }
          }

          // Giant Acid Beetle & Venom Rad-Scorpion fire corrosive globs / glowing cyan venom stingers!
          if ((this.type === "beetle" || this.type === "scorpion") && dist > 145 && dist < 520) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = this.type === "scorpion" ? 2.05 : 2.25;
              const spd = this.type === "scorpion" ? 420 : 340;
              projectiles.push({
                x: this.cx + this.facing * 32 * this.sz * (this.bugScale || 1),
                y: this.y + (this.type === "scorpion" ? 14 : 24) * (this.bugScale || 1),
                vx: this.facing * spd,
                vy: this.type === "scorpion" ? Math.max(-65, Math.min(65, dy * 0.35)) : -150,
                gravity: this.type === "scorpion" ? 0 : 460,
                r: Math.max(6, Math.round(9 * Math.min(1.4, this.bugScale || 1))),
                friendly: false,
                life: 2.4,
                color: this.type === "scorpion" ? "#48f0d0" : "#7eff4d"
              });
              sound.playLaser();
            }
          }

          // ALL Armed Street Villains carry real guns in their hands and fire mid-range shots from their gun barrels!
          const isNewlyArmedStreetGunner =
            this.type === "riot" || this.type === "catTrooper" || this.type === "panther" ||
            this.type === "brute" || this.type === "ferret" || this.type === "mongrel" ||
            this.type === "cricket" || this.type === "chainWolf" || this.type === "tireBruiser" ||
            this.type === "riotLynx" || this.type === "greaseRat";
          if (isNewlyArmedStreetGunner && dist > 150 && dist < 540) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              const isHeavyChaingun = this.type === "brute" || this.type === "tireBruiser";
              const isScattergun = this.type === "catTrooper";
              const isPlasma = this.type === "panther" || this.type === "cricket";
              this.fireTimer = (isHeavyChaingun ? 2.25 : 2.15) + Math.random() * 0.65;
              this.punchTimer = 0.28;
              const muzX = this.cx + this.facing * (isHeavyChaingun ? 52 : 40);
              const muzY = this.y + Math.round(this.h * 0.48);
              const shots = isScattergun ? [-36, 36] : isHeavyChaingun ? [-18, 18] : [0];
              // Tilt the shot toward heroes standing on cars, counters or awnings so high ground is never a safe spot.
              const aimVy = Math.max(-300, Math.min(200, (440 * (player.cy - muzY)) / Math.max(120, Math.abs(dx))));
              for (const spread of shots) {
                const vyOff = spread + (Math.abs(player.cy - muzY) > 34 ? aimVy : 0);
                projectiles.push({
                  x: muzX,
                  y: muzY,
                  vx: this.facing * (isPlasma ? 470 : 440),
                  vy: vyOff,
                  r: isHeavyChaingun ? 7 : 5,
                  friendly: false,
                  isBolt: !isPlasma,
                  life: 2.1,
                  color: isPlasma ? "#5ceeff" : "#ffd166"
                });
              }
              if (fx) fx.burstSparks(muzX, muzY, 8, isPlasma ? "#7eefff" : "#ffd166");
              sound.playBlaster(false);
            }
          }

          // Spider also fires occasional red optic plasma bolts from mid-range!
          if (this.type === "spider" && dist > 180 && dist < 480) {
            this.fireTimer -= dt;
            if (this.fireTimer <= 0) {
              this.fireTimer = 2.4;
              this.punchTimer = 0.22;
              projectiles.push({
                x: this.cx + this.facing * 32 * this.sz,
                y: this.y + 28 * this.sz,
                vx: this.facing * 390,
                vy: 0,
                r: 8,
                friendly: false,
                life: 2.3,
                color: "#ff3b30"
              });
              sound.playLaser();
            }
          }
        }
      } else {
        if (this.x <= this.patrolMin) this.facing = 1;
        if (this.x + this.w >= this.patrolMax) this.facing = -1;
        this.vx = this.facing * this.speed;
      }

      // Gravity & ground landing
      if (!this.onGround) {
        this.vy += 1750 * dt;
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (this.y + this.h >= this.groundY) {
        this.y = this.groundY - this.h;
        this.vy = 0;
        this.onGround = true;
      }

      this.x = Math.max(this.patrolMin - 28, Math.min(this.patrolMax - this.w + 28, this.x));

      // Trigger smooth 5-frame Turnaround Cycle whenever a street villain changes facing direction!
      if (this.facing !== this.prevFacing) {
        this.turnFromFacing = this.prevFacing;
        this.prevFacing = this.facing;
        this.turnTimer = this.turnDuration || 0.22;
      }
      this.isRunning = Boolean(inAggro && Math.abs(this.vx) > this.speed * 1.08);

      if (this.onGround && Math.abs(this.vx) > 28 && this.punchTimer <= 0) {
        const animRate = this.type === "spider" || this.type === "roach" || this.type === "ant" || this.type === "centipede" ? 13.5 : this.type === "panther" || this.type === "mantis" ? 11.5 : 9.5;
        const stepDelta = dt * animRate * Math.min(1.55, Math.abs(this.vx) / 155);
        this.runAnimTime += stepDelta;
        this.walkAnimTime = (this.walkAnimTime || 0) + dt * 7.8 * Math.min(1.25, Math.abs(this.vx) / Math.max(60, this.speed));
      }
    } else if (this.type === "drone" || this.type === "wasp" || this.type === "tomcat" || this.type === "drillDrone" || this.type === "tinPigeon") {
      this.punchTimer = Math.max(0, (this.punchTimer || 0) - dt);
      this.turnTimer = Math.max(0, (this.turnTimer || 0) - dt);
      this.runAnimTime = (this.runAnimTime || 0) + dt * 8.5;
      this.walkAnimTime = (this.walkAnimTime || 0) + dt * 6.5;
      if (this.dive) { this.flyDive(dt, fx); return; }
      if (Math.abs(this.vx) > this.speed + 20) {
        this.vx *= Math.pow(0.03, dt);
      } else {
        // Which way he flies and which way he looks are two things. (They used to fight each other, and he shook on the spot.)
        this.flyDir = this.flyDir || this.facing || -1;
        if (this.x <= this.patrolMin) this.flyDir = 1;
        if (this.x + this.w >= this.patrolMax) this.flyDir = -1;
        this.vx += (this.flyDir * this.speed - this.vx) * Math.min(1, dt * 4.5);
      }
      this.x += this.vx * dt;
      // Clamp flying units (especially Horde Rush flyers!) inside arena bounds so knockback can never soft-lock 24/25!
      this.x = Math.max(this.patrolMin - 24, Math.min(this.patrolMax - this.w + 24, this.x));
      const bobAmp = this.type === "wasp" || this.type === "drillDrone" ? 26 : this.type === "tomcat" || this.type === "tinPigeon" ? 20 : 16;
      const bobFreq = this.type === "wasp" || this.type === "drillDrone" ? 4.8 : 3.1;
      this.y = this.baseY + Math.sin(this.animTime * bobFreq) * bobAmp;

      if (dist < (this.hordeMember ? 900 : 580)) {
        this.lookT = Math.max(0, (this.lookT || 0) - dt);
        if (Math.abs(dx) > 46 && Math.sign(dx) !== this.facing && this.lookT <= 0) { this.facing = Math.sign(dx); this.lookT = 0.55; }
        this.isRunning = true;
      } else {
        this.isRunning = false;
        if (this.flyDir) this.facing = this.flyDir;
      }
      if (this.facing !== this.prevFacing) {
        this.turnFromFacing = this.prevFacing;
        this.prevFacing = this.facing;
        this.turnTimer = this.turnDuration || 0.22;
      }
      if (dist < (this.hordeMember ? 900 : 580)) {
        this.fireTimer -= dt;
        if (this.fireTimer <= 0) {
          if (this.type === "drillDrone") {
            this.startDive(player, fx);
          } else if (this.type === "tomcat" || this.type === "tinPigeon") {
            // Jetpack Tomcat & Tin-Wing Pigeon lob arcing incendiary / scrap bombs down from the sky!
            this.fireTimer = 2.3 + Math.random() * 0.5;
            this.punchTimer = this.punchDuration || 0.40;
            const flightT = Math.max(0.55, Math.min(1.0, Math.abs(dx) / 360));
            projectiles.push({
              x: this.cx + this.facing * 24 * this.sz,
              y: this.cy + 8,
              vx: dx / flightT,
              vy: -160,
              r: 13,
              friendly: false,
              isDynamite: true,
              isBlackBomb: true,
              fuseTimer: 1.35,
              blastRadius: 92,
              spin: 0,
              life: 2.8,
              color: "#ff6b2b"
            });
            sound.playPunchSwing();
          } else {
            this.fireTimer = this.type === "wasp" || this.type === "drillDrone" ? 1.85 : 2.15;
            this.punchTimer = this.punchDuration || 0.34;
            const speed = this.type === "wasp" || this.type === "drillDrone" ? 410 : 370;
            const safeDist = Math.max(1, dist);
            projectiles.push({
              x: this.cx + this.facing * 20 * this.sz,
              y: this.cy + 6,
              vx: (dx / safeDist) * speed,
              vy: (dy / safeDist) * speed,
              r: this.type === "wasp" || this.type === "drillDrone" ? 7 : 8,
              friendly: false,
              life: 2.8,
              color: this.type === "wasp" || this.type === "drillDrone" ? "#ffd166" : "#ff4f4f"
            });
            sound.playLaser();
          }
        }
      }
    } else if (this.type === "turret") {
      if (dist < 620) {
        this.facing = Math.sign(dx) || -1;
        this.fireTimer -= dt;
        if (this.fireTimer <= 0) {
          this.fireTimer = 1.95;
          projectiles.push({
            x: this.cx + this.facing * 60,
            y: this.y + this.h - 101,
            vx: this.facing * 430,
            vy: Math.max(-90, Math.min(130, (player.y + player.h * 0.45 - (this.y + this.h - 101)) / Math.max(120, dist) * 430)),
            r: 8,
            friendly: false,
            life: 2.6,
            color: "#ff7b29"
          });
          sound.playLaser();
        }
      }
    }
  }
}

// What the camera can see, set every frame by js/game.js
Enemy.view = { left: -1e9, right: 1e9 };

// === EMPEROR CALIBAN — FLYING HOVER-THRONE FINAL BOSS ===
// Hovers & swoops dynamically across the sky with twin rear thrusters and fires golden plasma blasts
// directly out of the glowing circular crest emblem above his head!
export class IronVultureBoss {
  constructor(arena = null, maxHp = 36, opts = {}) {
    this.id = nextEntityId++;
    this.arenaLeft = arena ? arena.left : ARENA_LEFT;
    this.arenaRight = arena ? arena.right : ARENA_RIGHT;
    this.w = 196;
    this.h = 180;
    this.spawnX = this.arenaRight - 300;
    this.x = this.spawnX;
    this.y = -240; // Swoops down dramatically from the sky!
    this.hoverBaseY = 235;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.canEscape = Boolean(opts && opts.canEscape);
    this.escaped = false;
    this.justFinishedEscape = false;
    this.escapeTaunt = "";
    this.escapeTimer = 0;
    this.hitFlash = 0;
    this.animTime = 0;
    this.runAnimTime = 0;
    this.punchTimer = 0;
    this.aimAngle = Math.PI;
    this.jetActive = true;
    this.craterOpen = false;
    this.stompCrouch = 0;
    this.crestCharge = 0; // 0..1 golden charge flare inside the circle above his head!

    this.state = "hidden"; // 'hidden' | 'introFlyIn' | 'hoverIdle' | 'crestVolley' | 'skyStrafe' | 'crestBeam' | 'hoverDive' | 'escaping'
    this.stateTimer = 1.1;
    this.vx = 0;
    this.vy = 0;
    this.volleyShots = 0;
    this.strafeDir = -1;
  }

  get isInIntro() {
    return this.state === "hidden" || this.state === "introFlyIn" || this.state === "escaping";
  }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 270;
    this.y = -230;
    this.vx = -65;
    this.vy = 280;
    this.facing = -1;
    this.jetActive = true;
    this.crestCharge = 0.6;
    this.state = "introFlyIn";
    this.stateTimer = 1.5;
    sound.playBossRoar();
    fx.shake(10, 0.5);
  }

  get cx() {
    return this.x + this.w * 0.5;
  }

  get cy() {
    return this.y + this.h * 0.5;
  }

  // Exact world coordinates of the glowing golden circular emblem above Caliban's head!
  get crestX() {
    return this.cx - this.facing * (this.w * 0.16);
  }

  get crestY() {
    return this.y + this.h * 0.14;
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    this.hp = Math.max(0, this.hp - amount / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 12, 16, "#ffd166");
    fx.burstSparks(this.cx, this.cy - 6, 10, "#5ceeff");
    fx.shake(7, 0.14);

    // Kingpin Escape Arc: on early campaign levels, Caliban escapes at <=20% HP before you can finish him!
    const escapeThreshold = Math.max(3, Math.ceil(this.maxHp * 0.2));
    if (this.canEscape && this.hp <= escapeThreshold) {
      this.hp = Math.max(1, this.hp);
      this.state = "escaping";
      this.escapeTimer = 2.45;
      this.escapeTaunt = "Enough! My Syndicate owns every block of Ellay — we'll meet again, birds!";
      this.vx = 0;
      this.vy = -35;
      this.crestCharge = 1.0;
      sound.playBossRoar();
      fx.burstDebris(this.cx, this.cy, 34, ["#ffd166", "#5ceeff", "#ff6b57", "#d8e4f0"]);
      fx.addShockwave(this.cx, this.cy, 210, "#ffd166");
      fx.shake(16, 0.42);
      return false;
    }

    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 64, ["#d99b26", "#234a8c", "#c9352b", "#5ceeff", "#ffd166"]);
      fx.addShockwave(this.cx, this.cy, 240, "#ffd166");
      fx.addShockwave(this.cx, this.cy, 150, "#5ceeff");
      fx.shake(26, 0.75);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    this.jetActive = true;

    const enraged = this.hp <= this.maxHp * 0.5;
    const dx = player.footX - this.cx;
    const targetYBase = enraged ? 205 : 235;
    this.aimAngle = Math.atan2((player.y + 42) - this.crestY, player.footX - this.crestX);

    // Thruster trail sparks while flying!
    if (Math.random() < 0.5) {
      fx.burstSparks(this.cx - this.facing * 88, this.y + this.h * 0.78, 1, Math.random() < 0.5 ? "#5ceeff" : "#ff9f2e");
    }

    if (this.state === "escaping") {
      this.escapeTimer -= dt;
      this.facing = Math.sign(dx) || -1;
      if (this.escapeTimer > 1.25) {
        // Phase 1: Hovering high with smoke flares while taunting the squad!
        this.vy = (165 - this.y) * 3.5;
        this.vx = 0;
        if (Math.random() < 0.75) {
          fx.burstSparks(this.cx + (Math.random() - 0.5) * 90, this.y + this.h * 0.85, 2, Math.random() < 0.5 ? "#ff6b57" : "#ffd166");
        }
      } else {
        // Phase 2: Full twin-rocket afterburner blast straight up into the sky!
        if (this.vy > -180) {
          sound.playExplosion(false);
          fx.addShockwave(this.cx, this.y + this.h, 190, "#5ceeff");
          fx.shake(14, 0.35);
        }
        this.vy -= 1450 * dt;
        this.vx = 110;
        fx.burstSparks(this.cx - 32, this.y + this.h, 3, "#5ceeff");
        fx.burstSparks(this.cx + 32, this.y + this.h, 3, "#ff9f2e");
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.y < -280 || this.escapeTimer <= 0) {
        this.dead = true;
        this.escaped = true;
        this.justFinishedEscape = true;
      }
      return;
    }

    if (this.state === "introFlyIn") {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vy *= Math.pow(0.18, dt);
      if (this.y >= 210 || this.stateTimer <= 0) {
        this.y = Math.min(220, this.y);
        this.vx = 0;
        this.vy = 0;
        sound.playBossRoar();
        fx.addShockwave(this.crestX, this.crestY, 150, "#ffd166");
        this.state = "hoverIdle";
        this.stateTimer = 0.7;
      }
      return;
    }

    if (enraged && Math.random() < 0.25) {
      fx.burstSparks(this.cx + (Math.random() - 0.5) * 80, this.cy + (Math.random() - 0.5) * 40, 2, "#ffd166");
    }

    if (this.state === "hoverIdle") {
      this.facing = Math.sign(dx) || -1;
      const desiredY = targetYBase + Math.sin(this.animTime * 2.6) * 32;
      this.vy = (desiredY - this.y) * 4.5;
      // Gently orbit at comfortable mid-range above the player
      const idealX = player.footX + (dx > 0 ? -310 : 310);
      const clampedIdeal = Math.max(this.arenaLeft + 80, Math.min(this.arenaRight - this.w - 80, idealX));
      this.vx = (clampedIdeal - this.x) * 1.9;
      this.crestCharge = Math.max(0.2, this.crestCharge - dt * 1.2);

      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.42) {
          this.state = "crestVolley";
          this.stateTimer = enraged ? 1.85 : 1.65;
          this.volleyShots = enraged ? 5 : 4;
          this.crestCharge = 1.0;
          fx.addShockwave(this.crestX, this.crestY, 72, "#ffd166");
        } else if (roll < 0.75) {
          this.state = "skyStrafe";
          this.stateTimer = enraged ? 1.8 : 2.1;
          this.strafeDir = this.cx > (this.arenaLeft + this.arenaRight) * 0.5 ? -1 : 1;
          this.facing = this.strafeDir;
          this.volleyShots = enraged ? 6 : 4;
          sound.playDash();
        } else {
          this.state = "hoverDive";
          this.stateTimer = 1.9;
          this.volleyShots = 1;
          this.crestCharge = 1.0;
          sound.playBossRoar();
        }
      }
    } else if (this.state === "crestVolley") {
      // Hovers high while charging & firing golden energy orbs straight out of the circle above his head!
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.88;
      const desiredY = 175 + Math.sin(this.animTime * 4) * 18;
      this.vy = (desiredY - this.y) * 5;
      this.crestCharge = 1.0;

      const total = enraged ? 5 : 4;
      const dur = enraged ? 1.85 : 1.65;
      const interval = enraged ? 0.30 : 0.36;
      const elapsed = dur - this.stateTimer;
      const expected = Math.floor(elapsed / interval);
      const fired = total - this.volleyShots;

      if (this.volleyShots > 0 && expected > fired) {
        this.volleyShots--;
        const cx0 = this.crestX;
        const cy0 = this.crestY;
        const baseAng = Math.atan2((player.y + 42) - cy0, player.footX - cx0);
        const spreads = enraged ? [-0.22, 0, 0.22] : [-0.14, 0.14];
        for (const off of spreads) {
          const ang = baseAng + off;
          const spd = enraged ? 450 : 385;
          projectiles.push({
            x: cx0,
            y: cy0,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 12,
            friendly: false,
            life: 3.4,
            color: "#ffd166"
          });
        }
        fx.burstSparks(cx0, cy0, 14, "#ffd166");
        fx.addShockwave(cx0, cy0, 48, "#fff4b8");
        sound.playLaser();
      }

      if (this.stateTimer <= 0) {
        this.state = "hoverIdle";
        this.stateTimer = enraged ? 0.75 : 1.05;
      }
    } else if (this.state === "skyStrafe") {
      // Sweeps across the sky firing golden blasts downward from his overhead crest circle!
      this.vx = this.strafeDir * (enraged ? 470 : 375);
      const desiredY = 160 + Math.sin(this.animTime * 5.2) * 34;
      this.vy = (desiredY - this.y) * 5;
      this.crestCharge = 0.85;

      const total = enraged ? 6 : 4;
      const dur = enraged ? 1.8 : 2.1;
      const interval = dur / (total + 0.5);
      const elapsed = dur - this.stateTimer;
      const expected = Math.floor(elapsed / interval);
      const fired = total - this.volleyShots;

      if (this.volleyShots > 0 && expected > fired) {
        this.volleyShots--;
        const cx0 = this.crestX;
        const cy0 = this.crestY;
        const ang = Math.atan2((player.y + 40) - cy0, player.footX - cx0);
        const spd = enraged ? 430 : 365;
        projectiles.push({
          x: cx0,
          y: cy0,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 11,
          friendly: false,
          life: 3.2,
          color: "#ffae36"
        });
        fx.burstSparks(cx0, cy0, 9, "#ffd166");
        sound.playBlaster(false);
      }

      if (this.x <= this.arenaLeft + 34 && this.strafeDir < 0) this.strafeDir = 1;
      if (this.x + this.w >= this.arenaRight - 34 && this.strafeDir > 0) this.strafeDir = -1;
      this.facing = this.strafeDir;

      if (this.stateTimer <= 0) {
        this.state = "hoverIdle";
        this.stateTimer = enraged ? 0.65 : 0.95;
      }
    } else if (this.state === "hoverDive") {
      // Swoops lower across the arena & pulses a radial golden ring from the circle above his head!
      this.facing = Math.sign(dx) || -1;
      const lowPhase = this.stateTimer > 0.75;
      const desiredY = lowPhase ? 355 : 190;
      this.vy = (desiredY - this.y) * 4.2;
      this.vx = Math.sign(dx) * (enraged ? 240 : 185);
      this.crestCharge = 1.0;

      if (this.volleyShots > 0 && this.stateTimer <= 1.05) {
        this.volleyShots = 0;
        const cx0 = this.crestX;
        const cy0 = this.crestY;
        const count = enraged ? 7 : 5;
        for (let k = 0; k < count; k++) {
          const ang = (Math.PI * 0.15) + (k / (count - 1)) * (Math.PI * 0.7);
          projectiles.push({
            x: cx0,
            y: cy0,
            vx: Math.cos(ang) * 340,
            vy: Math.sin(ang) * 340,
            r: 11,
            friendly: false,
            life: 3.2,
            color: "#ffd166"
          });
        }
        fx.addShockwave(cx0, cy0, 145, "#ffd166");
        fx.burstSparks(cx0, cy0, 24, "#fff2a6");
        sound.playExplosion(false);
      }

      if (this.stateTimer <= 0) {
        this.state = "hoverIdle";
        this.stateTimer = enraged ? 0.7 : 1.05;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.y = Math.max(95, Math.min(GROUND_Y - this.h - 24, this.y));
    this.x = Math.max(this.arenaLeft + 24, Math.min(this.arenaRight - this.w - 24, this.x));
  }
}

// === MID-LEVEL MINI-BOSS: COLOSSAL 2× TITAN RATINI ARMORED SCRAP-MECH ===
export class RatiniMiniBoss {
  constructor(arena = null, maxHp = 150) {
    this.id = nextEntityId++;
    this.arenaLeft = arena ? arena.left : MINIBOSS_ARENA_LEFT;
    this.arenaRight = arena ? arena.right : MINIBOSS_ARENA_RIGHT;
    // TRUE COLOSSAL 2× TITAN SIZE — towers 420px tall! Fly over him with Socrates's Peg-Leg Thruster!
    this.w = 330;
    this.h = 420;
    this.x = this.arenaRight - 390;
    this.y = -480;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.runAnimTime = 0;
    this.sawAngle = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'idle' | 'sawRush' | 'dynamiteToss' | 'gatlingVolley' | 'hopSlam' | 'stunned'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.bombCount = 0;
    this.gatlingCount = 0;
  }

  get isInIntro() {
    return this.state === "hidden" || this.state === "introDrop";
  }

  get cx() {
    return this.x + this.w * 0.5;
  }

  get cy() {
    return this.y + this.h * 0.5;
  }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 395;
    this.y = -480;
    this.vx = 0;
    this.vy = 260;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.6;
    fx.shake(12, 0.45);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    // Heavy Scrap-Titan armor plating mitigates burst damage during active Saw Rush!
    const effDmg = this.state === "sawRush" ? Math.max(1, Math.round(amount * 0.6)) : amount;
    this.hp = Math.max(0, this.hp - effDmg / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 40, 20, "#ffd166");
    fx.shake(7, 0.14);

    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 85, ["#7a5436", "#d9a234", "#4a535e", "#ff7b1a", "#ff3b30"]);
      fx.addShockwave(this.cx, this.cy, 340, "#ffd166");
      fx.addShockwave(this.cx, this.cy, 220, "#ff5436");
      fx.shake(26, 0.78);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    this.sawAngle += dt * (this.state === "sawRush" ? 34 : 13);
    if (Math.abs(this.vx) > 22) {
      const strideSpeed = Math.min(11.5, Math.max(4.5, Math.abs(this.vx) / 42));
      this.runAnimTime += dt * strideSpeed;
    }

    const dx = player.footX - this.cx;
    const hpRatio = this.hp / Math.max(1, this.maxHp);
    const phase2 = hpRatio <= 0.66;
    const enraged = hpRatio <= 0.36;

    if (phase2 && Math.random() < (enraged ? 0.45 : 0.22)) {
      fx.burstSparks(this.cx + (Math.random() - 0.5) * 190, this.y + 110 + Math.random() * 170, 2, enraged ? "#ff453a" : "#ff9f2e");
    }

    if (this.state === "introDrop") {
      this.vy += 1900 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        sound.playExplosion(true);
        sound.playBossRoar();
        fx.shake(26, 0.55);
        fx.burstDust(this.cx, GROUND_Y, 48, "#cfc2b0");
        fx.addShockwave(this.cx, GROUND_Y, 290, "#ffae36");
        this.state = "idle";
        this.stateTimer = 0.65;
      }
      return;
    }

    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      // Menacing heavy mechanical stomp toward the hero between special attacks so his 6-frame mech walk shines!
      if (Math.abs(dx) > 235) {
        this.vx = this.facing * (enraged ? 155 : phase2 ? 130 : 108);
      } else {
        this.vx *= 0.84;
      }
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.36) {
          // Signature Multi-Stick TNT Dynamite Barrage!
          this.state = "dynamiteToss";
          this.stateTimer = enraged ? 2.1 : phase2 ? 1.85 : 1.65;
          this.bombCount = enraged ? 7 : phase2 ? 5 : 4;
        } else if (roll < 0.60) {
          // Heavy Twin-Gatling Molten Plasma Volley!
          this.state = "gatlingVolley";
          this.stateTimer = enraged ? 1.65 : 1.45;
          this.gatlingCount = enraged ? 7 : 5;
          sound.playBossRoar();
        } else if (roll < 0.82) {
          this.state = "sawRush";
          this.stateTimer = enraged ? 1.25 : 1.42;
          this.facing = Math.sign(dx) || -1;
          fx.addShockwave(this.cx, this.cy, 150, "#ffd166");
          sound.playDash();
        } else {
          this.state = "hopSlam";
          this.vy = -840;
          this.vx = Math.max(-340, Math.min(340, dx * 0.78));
          this.stateTimer = 2.1;
          sound.playJump(false);
        }
      }
    } else if (this.state === "sawRush") {
      const charging = this.stateTimer < (enraged ? 0.96 : 1.08);
      if (charging) {
        this.vx = this.facing * (enraged ? 540 : phase2 ? 465 : 405);
        if (Math.random() < 0.72) {
          fx.burstSparks(this.cx + this.facing * 155, this.y + 220, 3, "#ffd166");
        }
      } else {
        this.vx = -this.facing * 38;
      }
      const hitFrontWall = charging && ((this.facing < 0 && this.x <= this.arenaLeft + 18) || (this.facing > 0 && this.x + this.w >= this.arenaRight - 18));
      if (hitFrontWall) {
        this.vx = 0;
        fx.shake(18, 0.34);
        sound.playExplosion(false);
        this.state = "stunned";
        this.stateTimer = enraged ? 0.55 : 0.75;
      } else if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.45 : 0.65;
      }
    } else if (this.state === "gatlingVolley") {
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.85;
      const total = enraged ? 7 : 5;
      const dur = enraged ? 1.65 : 1.45;
      const interval = enraged ? 0.20 : 0.25;
      const elapsed = dur - this.stateTimer;
      const expected = Math.floor(elapsed / interval);
      const fired = total - this.gatlingCount;

      if (this.gatlingCount > 0 && expected > fired) {
        this.gatlingCount--;
        const muzzleX = this.cx + this.facing * 118;
        const muzzleY = this.y + 150 + (fired % 2) * 34;
        const aimDx = player.footX - muzzleX;
        const aimDy = player.y + 42 - muzzleY;
        const baseAng = Math.atan2(aimDy, aimDx);
        const spread = enraged ? [-0.16, 0, 0.16] : [-0.08, 0.08];
        for (const off of spread) {
          const a = baseAng + off;
          const spd = enraged ? 540 : 460;
          projectiles.push({
            x: muzzleX,
            y: muzzleY,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            r: 10,
            friendly: false,
            life: 2.6,
            color: "#ff6b35"
          });
        }
        sound.playBlaster(true);
        fx.burstSparks(muzzleX, muzzleY, 10, "#ffae36");
      }
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.48 : 0.68;
      }
    } else if (this.state === "dynamiteToss") {
      // Ratini leans out of his towering cockpit tossing bundled TNT dynamite sticks toward the player!
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.84;
      const total = enraged ? 7 : phase2 ? 5 : 4;
      const dur = enraged ? 2.1 : phase2 ? 1.85 : 1.65;
      const interval = enraged ? 0.26 : 0.34;
      const elapsed = dur - this.stateTimer;
      const expected = Math.floor(elapsed / interval);
      const fired = total - this.bombCount;

      if (this.bombCount > 0 && expected > fired) {
        this.bombCount--;
        const leadDist = Math.max(-720, Math.min(720, dx + (fired - (total - 1) * 0.5) * 125));
        const flightTime = 0.88 + (fired % 2) * 0.14;
        const throwVx = leadDist / flightTime;
        const startX = this.cx + this.facing * 72;
        const startY = this.y + 68;
        const grav = 1040;
        const throwVy = (GROUND_Y - 12 - startY - 0.5 * grav * flightTime * flightTime) / flightTime;

        projectiles.push({
          x: startX,
          y: startY,
          vx: throwVx,
          vy: Math.min(-340, throwVy),
          gravity: grav,
          r: 14,
          friendly: false,
          isDynamite: true,
          landed: false,
          fuseTimer: 0.68,
          blastRadius: 104,
          spin: 0,
          life: 3.8,
          color: "#ff3b30"
        });
        sound.playPunchSwing();
        fx.burstSparks(startX, startY, 10, "#ffd166");
      }
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.45 : 0.72;
      }
    } else if (this.state === "hopSlam") {
      this.vy += 1780 * dt;
      if (this.y + this.h >= GROUND_Y && this.vy > 0) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        this.vx = 0;
        sound.playExplosion(true);
        fx.shake(24, 0.46);
        fx.burstDust(this.cx, GROUND_Y, 40, "#cfc2b0");
        // Colossal Titan stomp unleashes fast twin seismic shockwaves!
        if (shockwaves) {
          const swSpd = enraged ? 480 : 410;
          shockwaves.push(
            { x: this.cx - 80, y: GROUND_Y - 30, vx: -swSpd, w: 46, h: 30, life: 2.2 },
            { x: this.cx + 80, y: GROUND_Y - 30, vx: swSpd, w: 46, h: 30, life: 2.2 }
          );
        }
        this.state = "stunned";
        this.stateTimer = enraged ? 0.48 : 0.68;
      }
    } else if (this.state === "stunned") {
      this.vx *= 0.82;
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.42 : 0.62;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) {
      this.y = GROUND_Y - this.h;
      this.vy = 0;
    }
    this.x = Math.max(this.arenaLeft + 16, Math.min(this.arenaRight - this.w - 16, this.x));
  }
}


// === LEVEL 2 FINAL BOSS: SLUDGE GATOR — TOXIC SEWER WARLORD ===
// Unique Mechanics: Bouncing Radioactive Sludge Surge, Tail-Whip Toxic Shockwaves,
// and Phase-2 Submerged Sludge-Pool Ambush with 5-Way Toxic Fan Eruption!
const SINK = 0.95, RISE = 0.5; // seconds to go under and to burst out again
export class SludgeGatorBoss {
  constructor(arena = null, maxHp = 62) {
    this.id = nextEntityId++;
    this.bossKind = "gator";
    this.arenaLeft = arena ? arena.left : ARENA_LEFT;
    this.arenaRight = arena ? arena.right : ARENA_RIGHT;
    this.w = 248;
    this.h = 262;
    this.x = this.arenaRight - 310;
    this.y = GROUND_Y - this.h;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.state = "hidden"; // 'hidden' | 'introErupt' | 'idle' | 'sludgeSurge' | 'tailSlam' | 'submergeAmbush'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.submerged = false;
    this.submergeDepth = 0; // 0 = full height, 1 = under toxic pool
    this.shotCount = 0;
    this.didErupt = false;
    this.holes = []; // openings in the ground: { x, t, life, k } k = how far open, 0 to 1
  }

  openHole(life = 1.35) { this.holes.push({ x: this.cx, t: 0, life, k: 0 }); }

  // Somewhere else, not on top of anybody, and more often than not behind their back.
  surprise(px) {
    const lo = this.arenaLeft + 24 + this.w / 2, hi = this.arenaRight - 24 - this.w / 2, spots = [];
    for (let x = lo; x <= hi; x += 20) if (Math.abs(x - px) > 235 && Math.abs(x - px) < 620 && Math.abs(x - this.cx) > 220) spots.push(x);
    const behind = spots.filter((x) => Math.sign(x - px) !== (Math.sign(this.cx - px) || 1)), pool = behind.length && Math.random() < 0.65 ? behind : spots;
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : px > (lo + hi) / 2 ? lo : hi;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introErupt"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 300;
    this.y = GROUND_Y + 40;
    this.submergeDepth = 1;
    this.facing = -1;
    this.state = "introErupt";
    this.stateTimer = 1.25;
    this.openHole(1.7);
    sound.playBossRoar();
    fx.shake(14, 0.5);
    fx.burstDebris(this.cx, GROUND_Y, 28, ["#7eff4d", "#45e6a8", "#354d2b"]);
    fx.addShockwave(this.cx, GROUND_Y, 180, "#7eff4d");
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro || this.submerged) return false;
    this.hp = Math.max(0, this.hp - amount / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 20, 14, "#7eff4d");
    fx.shake(7, 0.14);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 72, ["#7eff4d", "#45e6a8", "#c8963e", "#2d4026"]);
      fx.addShockwave(this.cx, this.cy, 280, "#7eff4d");
      fx.shake(26, 0.75);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    for (const h of this.holes) { h.t += dt; h.k = Math.min(1, h.t / 0.22) * Math.max(0, Math.min(1, (h.life - h.t) / 0.45)); }
    this.holes = this.holes.filter((h) => h.t < h.life);
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introErupt") {
      this.submergeDepth = Math.max(0, this.stateTimer / 1.25);
      this.y = GROUND_Y - this.h * (1 - this.submergeDepth * 0.9);
      if (Math.random() < 0.6) fx.burstSparks(this.cx + (Math.random() - 0.5) * 140, GROUND_Y - 8, 2, "#7eff4d");
      if (this.stateTimer <= 0) {
        this.submergeDepth = 0;
        this.y = GROUND_Y - this.h;
        this.state = "idle";
        this.stateTimer = 0.75;
      }
      return;
    }

    if (this.state === "idle") {
      this.submerged = false;
      this.submergeDepth = 0;
      this.facing = Math.sign(dx) || -1;
      if (Math.abs(dx) > 260) {
        this.vx = this.facing * (enraged ? 155 : 118);
      } else {
        this.vx *= 0.84;
      }
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.42) {
          this.state = "sludgeSurge";
          this.stateTimer = enraged ? 2.0 : 1.75;
          this.shotCount = enraged ? 5 : 3;
          sound.playBossRoar();
        } else if (roll < 0.74) {
          this.state = "tailSlam";
          this.vy = -540;
          this.vx = Math.sign(dx) * 160;
          this.stateTimer = 1.65;
          sound.playJump(false);
        } else {
          this.state = "submergeAmbush";
          this.vx = this.vy = 0; this.y = GROUND_Y - this.h;
          this.gone = enraged ? 0.85 : 1.15; // how long nobody can see him
          this.stateTimer = SINK + this.gone + RISE;
          this.didErupt = this.moved = this.rumbled = false;
          this.openHole();
          sound.playGurgle(SINK);
        }
      }
    } else if (this.state === "sludgeSurge") {
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.85;
      const total = enraged ? 5 : 3;
      const dur = enraged ? 2.0 : 1.75;
      const interval = enraged ? 0.34 : 0.46;
      const expected = Math.floor((dur - this.stateTimer) / interval);
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && expected > fired) {
        this.shotCount--;
        // Fire physically from Sludge Gator's brass sludge-cannon funnel mouth!
        const mx = this.cx + this.facing * 138;
        const my = this.y + this.h - 118;
        const spd = 300 + (fired % 3) * 85;
        projectiles.push({
          x: mx,
          y: my,
          vx: this.facing * spd,
          vy: -360 - (fired % 2) * 90,
          gravity: 920,
          bounces: enraged ? 2 : 1,
          r: 17,
          friendly: false,
          isSludgeBarrel: true,
          life: 4.2,
          color: "#7eff4d"
        });
        fx.burstSparks(mx, my, 12, "#7eff4d");
        sound.playPunchSwing();
      }
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.6 : 0.9;
      }
    } else if (this.state === "tailSlam") {
      this.vy += 1750 * dt;
      if (this.y + this.h >= GROUND_Y && this.vy > 0) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        this.vx = 0;
        sound.playExplosion(true);
        fx.shake(20, 0.38);
        fx.burstDebris(this.cx, GROUND_Y, 26, ["#7eff4d", "#45e6a8", "#354d2b"]);
        if (shockwaves) {
          const swSpd = enraged ? 470 : 385;
          shockwaves.push(
            { x: this.cx - 60, y: GROUND_Y - 30, vx: -swSpd, w: 48, h: 30, life: 2.3, color: "#7eff4d" },
            { x: this.cx + 60, y: GROUND_Y - 30, vx: swSpd, w: 48, h: 30, life: 2.3, color: "#7eff4d" }
          );
        }
        this.state = "idle";
        this.stateTimer = enraged ? 0.65 : 0.95;
      }
    } else if (this.state === "submergeAmbush") {
      const elapsed = SINK + this.gone + RISE - this.stateTimer;
      this.vx = 0;
      if (elapsed < SINK) { // down he goes, wriggling, where everybody can see it. You can still hit him until he is chest deep.
        const k = elapsed / SINK;
        this.submergeDepth = k * k * (3 - 2 * k) * 0.35 + k * 0.65;
        this.submerged = this.submergeDepth > 0.6;
        if (Math.random() < 0.55) fx.burstDust(this.cx + (Math.random() - 0.5) * 190, GROUND_Y, 1, "#5d5a3c");
      } else if (this.stateTimer > RISE) { // nothing to see: no pool, no sign, no warning about where
        this.submerged = true;
        this.submergeDepth = 1;
        if (!this.moved) { this.moved = true; this.x = this.surprise(player.footX) - this.w / 2; }
        if (!this.rumbled && this.stateTimer < RISE + 0.4) { this.rumbled = true; fx.shake(5, 0.4); sound.playGurgle(0.4); } // the whole floor trembles just before
      } else {
        this.submerged = this.stateTimer > RISE * 0.55;
        this.submergeDepth = Math.max(0, this.stateTimer / RISE) ** 2;
        if (!this.didErupt) {
          this.didErupt = true;
          this.openHole();
          fx.burstDebris(this.cx, GROUND_Y, 26, ["#5d5a3c", "#3c3a2a", "#7d8a45", "#6b6255"]);
          this.facing = Math.sign(player.footX - this.cx) || -1;
          sound.playBossRoar();
          fx.shake(18, 0.35);
          const count = enraged ? 5 : 3;
          for (let k = 0; k < count; k++) {
            const frac = count === 1 ? 0 : (k / (count - 1)) - 0.5;
            projectiles.push({
              x: this.cx + this.facing * 50,
              y: GROUND_Y - 120,
              vx: this.facing * (310 + Math.abs(frac) * 140),
              vy: -420 + frac * 160,
              gravity: 880,
              bounces: 1,
              r: 15,
              friendly: false,
              isSludgeBarrel: true,
              life: 3.4,
              color: "#7eff4d"
            });
          }
        }
      }
      if (this.stateTimer <= 0) {
        this.submerged = false;
        this.submergeDepth = 0;
        this.state = "idle";
        this.stateTimer = enraged ? 0.65 : 0.95;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) {
      this.y = GROUND_Y - this.h;
      this.vy = 0;
    }
    this.x = Math.max(this.arenaLeft + 24, Math.min(this.arenaRight - this.w - 24, this.x));
  }
}

// === LEVEL 3 FINAL BOSS: GENERAL FANG — CYBERNETIC WARLORD ===
// Unique Mechanics: Twin-Jetpack Sky Hover & Flare Volley, Vertical Red Naval Airstrike Beacons,
// and Blazing Molten Plasma-Claw Pier Dash!
export class GeneralFangBoss {
  constructor(arena = null, maxHp = 68) {
    this.id = nextEntityId++;
    this.bossKind = "fang";
    this.arenaLeft = arena ? arena.left : ARENA_LEFT;
    this.arenaRight = arena ? arena.right : ARENA_RIGHT;
    this.w = 196;
    this.h = 256;
    this.x = this.arenaRight - 270;
    this.y = -280;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'idle' | 'jetpackHover' | 'airstrikeFlares' | 'plasmaClawDash'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.jetOn = false;
    this.shotCount = 0;
    this.airstrikes = []; // [{ x, timer, maxTimer, struck }]
    this.strafeDir = -1;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 270;
    this.y = -280;
    this.vy = 320;
    this.jetOn = true;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.4;
    sound.playBossRoar();
    fx.shake(12, 0.45);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    this.hp = Math.max(0, this.hp - amount / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 18, 14, "#ff9f2e");
    fx.shake(7, 0.14);
    if (this.hp <= 0) {
      this.dead = true;
      this.airstrikes = [];
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 74, ["#ff6b2b", "#ffd166", "#3d5239", "#c8963e"]);
      fx.addShockwave(this.cx, this.cy, 270, "#ff9f2e");
      fx.shake(26, 0.75);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    // Update active Naval Airstrike warning beams -> drop mortar shells from the sky!
    for (let i = this.airstrikes.length - 1; i >= 0; i--) {
      const as = this.airstrikes[i];
      as.timer -= dt;
      if (as.timer <= 0 && !as.struck) {
        as.struck = true;
        projectiles.push({
          x: as.x,
          y: 26,
          vx: 0,
          vy: 760,
          gravity: 500,
          r: 16,
          friendly: false,
          isShellMortar: true,
          life: 1.5,
          color: "#ff453a"
        });
        sound.playExplosion(false);
        this.airstrikes.splice(i, 1);
      }
    }

    if (this.state === "introDrop") {
      this.jetOn = true;
      this.vy += 900 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        this.jetOn = false;
        fx.shake(18, 0.35);
        fx.addShockwave(this.cx, GROUND_Y, 200, "#ff9f2e");
        this.state = "idle";
        this.stateTimer = 0.7;
      }
      return;
    }

    if (this.state === "idle") {
      this.jetOn = false;
      this.facing = Math.sign(dx) || -1;
      if (this.y + this.h < GROUND_Y) {
        this.vy += 1550 * dt;
      } else {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
      }
      this.vx = Math.abs(dx) > 250 ? this.facing * (enraged ? 185 : 140) : this.vx * 0.84;

      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.36) {
          this.state = "jetpackHover";
          this.stateTimer = enraged ? 2.2 : 2.0;
          this.strafeDir = this.cx > (this.arenaLeft + this.arenaRight) * 0.5 ? -1 : 1;
          this.shotCount = enraged ? 6 : 4;
          this.jetOn = true;
          sound.playDash();
        } else if (roll < 0.68) {
          this.state = "airstrikeFlares";
          this.stateTimer = 1.45;
          this.shotCount = enraged ? 5 : 3;
          sound.playBossRoar();
          fx.addShockwave(this.cx, this.y + 40, 120, "#ff453a");
        } else {
          this.state = "plasmaClawDash";
          this.stateTimer = enraged ? 1.25 : 1.45;
          this.facing = Math.sign(dx) || -1;
          fx.addShockwave(this.cx + this.facing * 60, this.cy, 125, "#ff7b1a");
          sound.playDash();
        }
      }
    } else if (this.state === "jetpackHover") {
      this.jetOn = true;
      const desiredY = 148 + Math.sin(this.animTime * 4.5) * 28;
      this.vy = (desiredY - this.y) * 5.2;
      this.vx = this.strafeDir * (enraged ? 430 : 340);
      if (this.x <= this.arenaLeft + 40 && this.strafeDir < 0) this.strafeDir = 1;
      if (this.x + this.w >= this.arenaRight - 40 && this.strafeDir > 0) this.strafeDir = -1;
      this.facing = this.strafeDir;

      const total = enraged ? 6 : 4;
      const dur = enraged ? 2.2 : 2.0;
      const expected = Math.floor(((dur - this.stateTimer) / dur) * (total + 0.4));
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && expected > fired) {
        this.shotCount--;
        const mx = this.cx + this.facing * 50;
        const my = this.cy + 20;
        const ang = Math.atan2((player.y + 40) - my, player.footX - mx);
        const spd = enraged ? 470 : 390;
        projectiles.push({
          x: mx,
          y: my,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 11,
          friendly: false,
          isHotCoal: true,
          life: 3.0,
          color: "#ff9f2e"
        });
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) {
        this.jetOn = false;
        this.state = "idle";
        this.stateTimer = enraged ? 0.65 : 0.9;
      }
    } else if (this.state === "airstrikeFlares") {
      this.jetOn = false;
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.82;
      if (this.y + this.h < GROUND_Y) this.vy += 1600 * dt;
      if (this.shotCount > 0 && this.stateTimer < 1.15) {
        const count = this.shotCount;
        this.shotCount = 0;
        for (let k = 0; k < count; k++) {
          const targetX = Math.max(
            this.arenaLeft + 75,
            Math.min(this.arenaRight - 75, player.footX + (k - (count - 1) * 0.5) * 165)
          );
          this.airstrikes.push({ x: targetX, timer: 0.78 + k * 0.16, maxTimer: 0.78 + k * 0.16, struck: false });
        }
        fx.burstSparks(this.cx + this.facing * 40, this.y + 30, 18, "#ff453a");
        sound.playLaser();
      }
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.75 : 1.05;
      }
    } else if (this.state === "plasmaClawDash") {
      this.jetOn = true;
      if (this.y + this.h < GROUND_Y) this.vy += 1700 * dt;
      const charging = this.stateTimer < (enraged ? 0.96 : 1.08);
      if (charging) {
        this.vx = this.facing * (enraged ? 620 : 520);
        if (Math.random() < 0.8) {
          fx.burstSparks(this.cx + this.facing * 82, this.cy + 14, 3, "#ff7b1a");
        }
      } else {
        this.vx = -this.facing * 45;
      }
      const hitFrontWall = charging && ((this.facing < 0 && this.x <= this.arenaLeft + 24) || (this.facing > 0 && this.x + this.w >= this.arenaRight - 24));
      if (this.stateTimer <= 0 || hitFrontWall) {
        this.vx = 0;
        this.jetOn = false;
        this.state = "idle";
        this.stateTimer = enraged ? 0.6 : 0.88;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) {
      this.y = GROUND_Y - this.h;
      this.vy = 0;
    }
    this.x = Math.max(this.arenaLeft + 20, Math.min(this.arenaRight - this.w - 20, this.x));
  }
}

// === LEVEL 4 FINAL BOSS: LORD RATCHET — CLOCKWORK STEAM EXO-SUIT ===
// Unique Mechanics: Giant Rebounding Brass Saw-Gears, Crackling Cyan Tesla-Coil Sweep,
// and Phase-2 Molten Furnace Core Coal Eruption!
export class LordRatchetBoss {
  constructor(arena = null, maxHp = 76) {
    this.id = nextEntityId++;
    this.bossKind = "ratchet";
    this.arenaLeft = arena ? arena.left : ARENA_LEFT;
    this.arenaRight = arena ? arena.right : ARENA_RIGHT;
    this.w = 262;
    this.h = 290;
    this.x = this.arenaRight - 320;
    this.y = -340;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'idle' | 'sawGearToss' | 'teslaSweep' | 'furnaceMeltdown'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.shotCount = 0;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 320;
    this.y = -340;
    this.vy = 260;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.5;
    sound.playBossRoar();
    fx.shake(14, 0.5);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    this.hp = Math.max(0, this.hp - amount / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 20, 16, "#5ceeff");
    fx.shake(7, 0.14);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 80, ["#c8963e", "#5ceeff", "#ff7b1a", "#3c4652"]);
      fx.addShockwave(this.cx, this.cy, 300, "#ffd166");
      fx.addShockwave(this.cx, this.cy, 200, "#5ceeff");
      fx.shake(28, 0.78);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introDrop") {
      this.vy += 1800 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        sound.playExplosion(true);
        fx.shake(22, 0.45);
        fx.addShockwave(this.cx, GROUND_Y, 240, "#ffae36");
        this.state = "idle";
        this.stateTimer = 0.75;
      }
      return;
    }

    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.abs(dx) > 290 ? this.facing * (enraged ? 145 : 108) : this.vx * 0.85;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.38) {
          this.state = "sawGearToss";
          this.stateTimer = enraged ? 1.85 : 1.65;
          this.shotCount = enraged ? 3 : 2;
          sound.playPunchSwing();
        } else if (roll < 0.72) {
          this.state = "teslaSweep";
          this.stateTimer = enraged ? 1.9 : 1.7;
          this.shotCount = enraged ? 6 : 4;
          fx.addShockwave(this.cx + this.facing * 92, this.cy, 95, "#5ceeff");
          sound.playLaser();
        } else {
          this.state = "furnaceMeltdown";
          this.stateTimer = 1.6;
          this.shotCount = enraged ? 8 : 5;
          sound.playBossRoar();
          fx.shake(14, 0.35);
          fx.addShockwave(this.cx, this.cy, 150, "#ff7b1a");
        }
      }
    } else if (this.state === "sawGearToss") {
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.84;
      const total = enraged ? 3 : 2;
      const dur = enraged ? 1.85 : 1.65;
      const expected = Math.floor(((dur - this.stateTimer) / dur) * (total + 0.4));
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && expected > fired) {
        this.shotCount--;
        const mx = this.cx + this.facing * 105;
        const my = this.y + 156;
        projectiles.push({
          x: mx,
          y: my,
          vx: this.facing * (enraged ? 410 : 340),
          vy: -220 - fired * 95,
          gravity: 840,
          bounces: 3,
          r: 22,
          friendly: false,
          isSawGear: true,
          life: 4.6,
          color: "#ffd166"
        });
        fx.burstSparks(mx, my, 12, "#ffd166");
        sound.playPunchSwing();
      }
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.65 : 0.95;
      }
    } else if (this.state === "teslaSweep") {
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.86;
      const total = enraged ? 6 : 4;
      const dur = enraged ? 1.9 : 1.7;
      const expected = Math.floor(((dur - this.stateTimer) / dur) * (total + 0.4));
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && expected > fired) {
        this.shotCount--;
        const mx = this.cx + this.facing * 108;
        const my = this.y + 148;
        const baseAng = Math.atan2((player.y + 42) - my, player.footX - mx);
        const sweepOff = ((fired / Math.max(1, total - 1)) - 0.5) * 0.34;
        const ang = baseAng + sweepOff;
        const spd = enraged ? 490 : 415;
        projectiles.push({
          x: mx,
          y: my,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 11,
          friendly: false,
          isElectric: true,
          life: 3.0,
          color: "#5ceeff"
        });
        fx.burstSparks(mx, my, 10, "#7eefff");
        sound.playLaser();
      }
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.62 : 0.92;
      }
    } else if (this.state === "furnaceMeltdown") {
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.82;
      if (this.shotCount > 0 && this.stateTimer < 1.2) {
        const count = this.shotCount;
        this.shotCount = 0;
        for (let k = 0; k < count; k++) {
          const frac = (k / Math.max(1, count - 1)) - 0.5;
          projectiles.push({
            x: this.cx + frac * 60,
            y: this.y + 135,
            vx: frac * 780 + (Math.random() - 0.5) * 90,
            vy: -560 - Math.random() * 190,
            gravity: 960,
            r: 12,
            friendly: false,
            isHotCoal: true,
            life: 3.0,
            color: "#ff6b2b"
          });
        }
        fx.burstSparks(this.cx, this.y + 135, 24, "#ff9f2e");
        sound.playExplosion(false);
      }
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.68 : 1.0;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) {
      this.y = GROUND_Y - this.h;
      this.vy = 0;
    }
    this.x = Math.max(this.arenaLeft + 20, Math.min(this.arenaRight - this.w - 20, this.x));
  }
}

// === LEVEL 5 MID-BOSS: OVERLORD GRIZZ — CYBER-GRIZZLY JUGGERNAUT ===
// Unique Mechanics: Flaming Diesel Twin-Piston Bull-Charge (wall-slam stun!),
// Seismic Double-Fist Ground Slam + Falling Rivets, and Fiery Shock-Knuckle Blasts!
export class OverlordGrizzMiniBoss {
  constructor(arena = null, maxHp = 195) {
    this.id = nextEntityId++;
    this.bossKind = "grizz";
    this.arenaLeft = arena ? arena.left : MINIBOSS_ARENA_LEFT;
    this.arenaRight = arena ? arena.right : MINIBOSS_ARENA_RIGHT;
    this.w = 268;
    this.h = 324;
    this.x = this.arenaRight - 340;
    this.y = -380;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.runAnimTime = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'idle' | 'batteringCharge' | 'seismicSlam' | 'knuckleBlast' | 'stunned'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.shotCount = 0;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 340;
    this.y = -380;
    this.vy = 280;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.5;
    sound.playBossRoar();
    fx.shake(14, 0.5);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    // Stunned after smashing into the bulkhead = 1.5x counter-damage!
    const effDmg = this.state === "stunned" ? Math.ceil(amount * 1.5) : amount;
    this.hp = Math.max(0, this.hp - effDmg / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 24, 18, "#ff5c4d");
    fx.shake(7, 0.14);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 85, ["#ff5c4d", "#ffae36", "#5c3b28", "#4d5560"]);
      fx.addShockwave(this.cx, this.cy, 330, "#ff7b1a");
      fx.shake(26, 0.78);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    if (Math.abs(this.vx) > 25) this.runAnimTime += dt * 7;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introDrop") {
      this.vy += 1950 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        sound.playExplosion(true);
        sound.playBossRoar();
        fx.shake(26, 0.55);
        fx.burstDust(this.cx, GROUND_Y, 44, "#cfc2b0");
        fx.addShockwave(this.cx, GROUND_Y, 280, "#ff5c4d");
        this.state = "idle";
        this.stateTimer = 0.7;
      }
      return;
    }

    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.abs(dx) > 220 ? this.facing * (enraged ? 175 : 132) : this.vx * 0.84;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.42) {
          this.state = "batteringCharge";
          this.stateTimer = enraged ? 1.45 : 1.6;
          this.facing = Math.sign(dx) || -1;
          fx.addShockwave(this.cx, this.cy, 150, "#ff5c4d");
          sound.playBossRoar();
        } else if (roll < 0.74) {
          this.state = "seismicSlam";
          this.vy = -860;
          this.vx = Math.max(-360, Math.min(360, dx * 0.8));
          this.stateTimer = 2.0;
          sound.playJump(false);
        } else {
          this.state = "knuckleBlast";
          this.stateTimer = enraged ? 1.7 : 1.45;
          this.shotCount = enraged ? 5 : 3;
          sound.playBossRoar();
        }
      }
    } else if (this.state === "batteringCharge") {
      const charging = this.stateTimer < (enraged ? 1.1 : 1.22);
      if (charging) {
        this.vx = this.facing * (enraged ? 630 : 535);
        if (Math.random() < 0.85) {
          fx.burstSparks(this.cx - this.facing * 60, this.y + 38, 3, "#ff7b1a");
        }
      } else {
        this.vx = -this.facing * 45;
      }
      const hitFrontWall = charging && ((this.facing < 0 && this.x <= this.arenaLeft + 18) || (this.facing > 0 && this.x + this.w >= this.arenaRight - 18));
      if (hitFrontWall) {
        this.vx = 0;
        fx.shake(22, 0.4);
        sound.playExplosion(true);
        fx.addShockwave(this.cx, this.cy, 175, "#ffd166");
        fx.addPopup(this.cx, this.y - 16, "💫 STUNNED! 1.5× DMG!", "#ffd166", 16);
        this.state = "stunned";
        this.stateTimer = enraged ? 1.15 : 1.45;
      } else if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.55 : 0.8;
      }
    } else if (this.state === "seismicSlam") {
      this.vy += 1820 * dt;
      if (this.y + this.h >= GROUND_Y && this.vy > 0) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        this.vx = 0;
        sound.playExplosion(true);
        fx.shake(26, 0.48);
        fx.burstDust(this.cx, GROUND_Y, 42, "#cfc2b0");
        if (shockwaves) {
          const swSpd = enraged ? 500 : 420;
          shockwaves.push(
            { x: this.cx - 75, y: GROUND_Y - 34, vx: -swSpd, w: 50, h: 34, life: 2.3, color: "#ff5c4d" },
            { x: this.cx + 75, y: GROUND_Y - 34, vx: swSpd, w: 50, h: 34, life: 2.3, color: "#ff5c4d" }
          );
        }
        // Shake loose falling molten sky-fortress rivets!
        const rivets = enraged ? 4 : 2;
        for (let r = 0; r < rivets; r++) {
          const rx = this.arenaLeft + 120 + ((r + 0.5) / rivets) * (this.arenaRight - this.arenaLeft - 240);
          projectiles.push({
            x: rx,
            y: 32,
            vx: 0,
            vy: 240,
            gravity: 620,
            r: 11,
            friendly: false,
            isHotCoal: true,
            life: 2.5,
            color: "#ff9f2e"
          });
        }
        this.state = "idle";
        this.stateTimer = enraged ? 0.65 : 0.95;
      }
    } else if (this.state === "knuckleBlast") {
      this.facing = Math.sign(dx) || -1;
      this.vx *= 0.84;
      const total = enraged ? 5 : 3;
      const dur = enraged ? 1.7 : 1.45;
      const expected = Math.floor(((dur - this.stateTimer) / dur) * (total + 0.4));
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && expected > fired) {
        this.shotCount--;
        const mx = this.cx + this.facing * 105;
        const my = this.y + 180;
        projectiles.push({
          x: mx,
          y: my,
          vx: this.facing * (enraged ? 520 : 440),
          vy: (fired % 2 === 0 ? -35 : 22),
          r: 15,
          friendly: false,
          isHotCoal: true,
          life: 2.8,
          color: "#ff5c4d"
        });
        fx.burstSparks(mx, my, 12, "#ffae36");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.58 : 0.85;
      }
    } else if (this.state === "stunned") {
      this.vx *= 0.82;
      if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.5 : 0.72;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) {
      this.y = GROUND_Y - this.h;
      this.vy = 0;
    }
    this.x = Math.max(this.arenaLeft + 16, Math.min(this.arenaRight - this.w - 16, this.x));
  }
}

// === LEVEL 2 UNIQUE MID-BOSS: CABLE-WHIP TARANTULA ===
// Four-armed subway brute wielding sparking live high-voltage transit cables:
// Whip-Arc Lightning Bolts, Electrified Leaping Slam + Dual Volt Shockwaves, and Rapid Cable Barrage!
export class CableTarantulaMiniBoss {
  constructor(arena = null, maxHp = 118) {
    this.id = nextEntityId++;
    this.bossKind = "tarantula";
    this.arenaLeft = arena ? arena.left : MINIBOSS_ARENA_LEFT;
    this.arenaRight = arena ? arena.right : MINIBOSS_ARENA_RIGHT;
    this.w = 246;
    this.h = 282;
    this.x = this.arenaRight - 310;
    this.y = -340;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.runAnimTime = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'idle' | 'voltWhip' | 'shockLeap' | 'cableBarrage'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.shotCount = 0;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 310;
    this.y = -340;
    this.vy = 260;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.4;
    sound.playBossRoar();
    fx.shake(12, 0.45);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    this.hp = Math.max(0, this.hp - amount / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 18, 16, "#5ceeff");
    fx.shake(6, 0.12);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 72, ["#5ceeff", "#ffd166", "#5c3b28", "#2d3848"]);
      fx.addShockwave(this.cx, this.cy, 290, "#5ceeff");
      fx.shake(22, 0.65);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    if (Math.abs(this.vx) > 25) this.runAnimTime += dt * 7;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introDrop") {
      this.vy += 1900 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        sound.playExplosion(true);
        fx.shake(20, 0.45);
        fx.burstSparks(this.cx, GROUND_Y, 34, "#5ceeff");
        fx.addShockwave(this.cx, GROUND_Y, 240, "#5ceeff");
        this.state = "idle";
        this.stateTimer = 0.65;
      }
      return;
    }

    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.abs(dx) > 260 ? this.facing * (enraged ? 185 : 140) : this.vx * 0.85;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.40) {
          this.state = "voltWhip";
          this.stateTimer = enraged ? 1.55 : 1.35;
          this.shotCount = enraged ? 4 : 3;
          sound.playBossRoar();
        } else if (roll < 0.72) {
          this.state = "shockLeap";
          this.vy = -880;
          this.vx = Math.max(-410, Math.min(410, dx * 0.85));
          this.stateTimer = 2.0;
          sound.playJump(false);
        } else {
          this.state = "cableBarrage";
          this.stateTimer = 1.65;
          this.shotCount = enraged ? 6 : 4;
          sound.playBossRoar();
        }
      }
    } else if (this.state === "voltWhip") {
      this.vx *= 0.82;
      this.facing = Math.sign(dx) || -1;
      const total = enraged ? 4 : 3;
      const interval = (enraged ? 1.55 : 1.35) / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.35) * interval) {
        this.shotCount--;
        const mx = this.cx + this.facing * 88;
        const my = this.cy - 22;
        const ang = Math.atan2((player.y + 42) - my, player.footX - mx) + (fired - 1) * 0.14;
        const spd = enraged ? 520 : 440;
        projectiles.push({
          x: mx, y: my,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          r: 13, friendly: false, life: 2.8, color: "#5ceeff"
        });
        fx.burstSparks(mx, my, 12, "#5ceeff");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) { this.state = "idle"; this.stateTimer = enraged ? 0.55 : 0.82; }
    } else if (this.state === "shockLeap") {
      this.vy += 1850 * dt;
      if (this.y + this.h >= GROUND_Y && this.vy > 0) {
        this.y = GROUND_Y - this.h;
        this.vy = 0; this.vx = 0;
        sound.playExplosion(true);
        fx.shake(20, 0.4);
        fx.burstSparks(this.cx, GROUND_Y, 32, "#5ceeff");
        if (shockwaves) {
          const spd = enraged ? 480 : 400;
          shockwaves.push(
            { x: this.cx - 65, y: GROUND_Y - 32, vx: -spd, w: 46, h: 32, life: 2.2, color: "#5ceeff" },
            { x: this.cx + 65, y: GROUND_Y - 32, vx: spd, w: 46, h: 32, life: 2.2, color: "#5ceeff" }
          );
        }
        this.state = "idle";
        this.stateTimer = enraged ? 0.62 : 0.9;
      }
    } else if (this.state === "cableBarrage") {
      this.vx *= 0.8;
      this.facing = Math.sign(dx) || -1;
      const total = enraged ? 6 : 4;
      const interval = 1.65 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.3) * interval) {
        this.shotCount--;
        const mx = this.cx + this.facing * 72;
        const my = this.y + 42;
        projectiles.push({
          x: mx, y: my,
          vx: this.facing * (240 + fired * 55),
          vy: -360 - (fired % 2) * 80,
          gravity: 820,
          r: 12, friendly: false, life: 2.8, color: "#ffd166"
        });
        fx.burstSparks(mx, my, 10, "#ffd166");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) { this.state = "idle"; this.stateTimer = enraged ? 0.58 : 0.85; }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; }
    this.x = Math.max(this.arenaLeft + 16, Math.min(this.arenaRight - this.w - 16, this.x));
  }
}


// === LEVEL 3 UNIQUE MID-BOSS: SPARKS-WELDER WASP ===
// Armored aerial shipyard wasp hovering over Scrap Harbor with a plasma blowtorch!
// Swooping Torch Strafes, Fan of Plasma Fireballs, and Falling Welding-Spark Bombs!
export class SparksWaspMiniBoss {
  constructor(arena = null, maxHp = 124) {
    this.id = nextEntityId++;
    this.bossKind = "wasp";
    this.arenaLeft = arena ? arena.left : MINIBOSS_ARENA_LEFT;
    this.arenaRight = arena ? arena.right : MINIBOSS_ARENA_RIGHT;
    this.w = 228;
    this.h = 258;
    this.x = this.arenaRight - 300;
    this.y = -300;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.state = "hidden"; // 'hidden' | 'introFlyIn' | 'hoverIdle' | 'torchFan' | 'swoopStrafe' | 'sparkDrop'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.shotCount = 0;
    this.strafeDir = -1;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introFlyIn"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 300;
    this.y = -280;
    this.vy = 260;
    this.facing = -1;
    this.state = "introFlyIn";
    this.stateTimer = 1.4;
    sound.playBossRoar();
    fx.shake(10, 0.4);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    this.hp = Math.max(0, this.hp - amount / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 10, 16, "#ffae36");
    fx.shake(6, 0.12);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 76, ["#ffae36", "#ff5c4d", "#ffd166", "#5ceeff"]);
      fx.addShockwave(this.cx, this.cy, 300, "#ffae36");
      fx.shake(22, 0.68);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introFlyIn") {
      this.y += this.vy * dt;
      this.vy *= Math.pow(0.22, dt);
      if (this.y >= 220 || this.stateTimer <= 0) {
        this.y = Math.min(230, this.y);
        this.vy = 0;
        fx.addShockwave(this.cx, this.cy, 170, "#ffae36");
        this.state = "hoverIdle";
        this.stateTimer = 0.65;
      }
      return;
    }

    if (this.state === "hoverIdle") {
      this.facing = Math.sign(dx) || -1;
      const desiredY = (enraged ? 210 : 250) + Math.sin(this.animTime * 3.2) * 28;
      this.vy = (desiredY - this.y) * 4.5;
      const idealX = player.footX + (dx > 0 ? -290 : 290);
      const clampedX = Math.max(this.arenaLeft + 60, Math.min(this.arenaRight - this.w - 60, idealX));
      this.vx = (clampedX - this.x) * 2.1;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.42) {
          this.state = "torchFan";
          this.stateTimer = 1.45;
          this.shotCount = enraged ? 5 : 3;
          sound.playBossRoar();
        } else if (roll < 0.74) {
          this.state = "swoopStrafe";
          this.stateTimer = 1.65;
          this.strafeDir = dx >= 0 ? 1 : -1;
          this.facing = this.strafeDir;
          this.shotCount = enraged ? 4 : 3;
          sound.playJump(false);
        } else {
          this.state = "sparkDrop";
          this.stateTimer = 1.5;
          this.shotCount = enraged ? 5 : 4;
          sound.playBossRoar();
        }
      }
    } else if (this.state === "torchFan") {
      this.vx *= 0.84;
      this.vy = (275 - this.y) * 3.5;
      this.facing = Math.sign(dx) || -1;
      const total = enraged ? 5 : 3;
      const interval = 1.45 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.35) * interval) {
        this.shotCount--;
        // Spawn welding plasma fan strictly from Wasp Boss's brass blowtorch nozzle tip (NOT his chest!)
        const mx = this.cx + this.facing * 124;
        const my = this.y + this.h - 134;
        const baseAng = Math.atan2((player.y + 42) - my, player.footX - mx);
        for (const spread of [-0.18, 0, 0.18]) {
          projectiles.push({
            x: mx, y: my,
            vx: Math.cos(baseAng + spread) * (enraged ? 490 : 410),
            vy: Math.sin(baseAng + spread) * (enraged ? 490 : 410),
            r: 12, friendly: false, isHotCoal: true, life: 2.6, color: "#ff9f2e"
          });
        }
        fx.burstSparks(mx, my, 12, "#ffae36");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) { this.state = "hoverIdle"; this.stateTimer = enraged ? 0.55 : 0.8; }
    } else if (this.state === "swoopStrafe") {
      // Always face the player while hovering/strafing and shoot from his blowtorch nozzle!
      this.facing = Math.sign(dx) || -1;
      this.vx = this.strafeDir * (enraged ? 520 : 430);
      const swoopY = 170 + Math.sin((1.65 - this.stateTimer) * Math.PI * 0.9) * 165;
      this.vy = (swoopY - this.y) * 5.0;
      const total = enraged ? 4 : 3;
      const interval = 1.65 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.3) * interval) {
        this.shotCount--;
        const mx = this.cx + this.facing * 124;
        const my = this.y + this.h - 134;
        projectiles.push({
          x: mx, y: my,
          vx: this.facing * 160, vy: 280,
          gravity: 540, r: 12, friendly: false, isHotCoal: true, life: 2.5, color: "#ff5c4d"
        });
        fx.burstSparks(mx, my, 8, "#ffae36");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0 || (this.strafeDir < 0 && this.x <= this.arenaLeft + 36) || (this.strafeDir > 0 && this.x + this.w >= this.arenaRight - 36)) {
        this.state = "hoverIdle";
        this.stateTimer = enraged ? 0.55 : 0.8;
      }
    } else if (this.state === "sparkDrop") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.max(-340, Math.min(340, dx * 2.2));
      this.vy = (145 - this.y) * 4.0;
      const total = enraged ? 5 : 4;
      const interval = 1.5 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.3) * interval) {
        this.shotCount--;
        const mx = this.cx + this.facing * 124;
        const my = this.y + this.h - 134;
        projectiles.push({
          x: mx, y: my,
          vx: this.facing * 120 + (Math.random() - 0.5) * 90, vy: 240,
          gravity: 650, r: 13, friendly: false, isHotCoal: true, life: 2.6, color: "#ffd166"
        });
        fx.burstSparks(mx, my, 10, "#ffd166");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) { this.state = "hoverIdle"; this.stateTimer = enraged ? 0.55 : 0.82; }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.y = Math.max(80, Math.min(GROUND_Y - this.h - 28, this.y));
    this.x = Math.max(this.arenaLeft + 20, Math.min(this.arenaRight - this.w - 20, this.x));
  }
}

// === LEVEL 4 UNIQUE MID-BOSS: TIRE-ROLLER BRUISER ===
// Massive foundry bulldog wearing a spiked monster-truck tire collar:
// Blistering Steamroller Wall-Crash Charge (1.5x stun counter!), Seismic Stomp, and Spinning Lug-Nut Volleys!
export class TireBruiserMiniBoss {
  constructor(arena = null, maxHp = 136) {
    this.id = nextEntityId++;
    this.bossKind = "bruiser";
    this.arenaLeft = arena ? arena.left : MINIBOSS_ARENA_LEFT;
    this.arenaRight = arena ? arena.right : MINIBOSS_ARENA_RIGHT;
    this.w = 248;
    this.h = 286;
    this.x = this.arenaRight - 320;
    this.y = -350;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.runAnimTime = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'idle' | 'tireCharge' | 'quakeStomp' | 'lugVolley' | 'stunned'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.shotCount = 0;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 320;
    this.y = -350;
    this.vy = 280;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.4;
    sound.playBossRoar();
    fx.shake(14, 0.5);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    const effDmg = this.state === "stunned" ? Math.ceil(amount * 1.5) : amount;
    this.hp = Math.max(0, this.hp - effDmg / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 18, 16, "#ffb84d");
    fx.shake(7, 0.14);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 80, ["#ffb84d", "#ff6b57", "#4d5560", "#22262c"]);
      fx.addShockwave(this.cx, this.cy, 310, "#ffb84d");
      fx.shake(24, 0.72);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    if (Math.abs(this.vx) > 25) this.runAnimTime += dt * 7;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introDrop") {
      this.vy += 1950 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        sound.playExplosion(true);
        fx.shake(24, 0.5);
        fx.burstDust(this.cx, GROUND_Y, 38, "#cfc2b0");
        fx.addShockwave(this.cx, GROUND_Y, 260, "#ffb84d");
        this.state = "idle";
        this.stateTimer = 0.68;
      }
      return;
    }

    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.abs(dx) > 220 ? this.facing * (enraged ? 175 : 135) : this.vx * 0.84;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.44) {
          this.state = "tireCharge";
          this.stateTimer = enraged ? 1.45 : 1.62;
          this.facing = Math.sign(dx) || -1;
          fx.addShockwave(this.cx, this.cy, 150, "#ffb84d");
          sound.playBossRoar();
        } else if (roll < 0.74) {
          this.state = "quakeStomp";
          this.vy = -840;
          this.vx = Math.max(-340, Math.min(340, dx * 0.78));
          this.stateTimer = 2.0;
          sound.playJump(false);
        } else {
          this.state = "lugVolley";
          this.stateTimer = 1.5;
          this.shotCount = enraged ? 5 : 3;
          sound.playBossRoar();
        }
      }
    } else if (this.state === "tireCharge") {
      const charging = this.stateTimer < (enraged ? 1.1 : 1.24);
      if (charging) {
        this.vx = this.facing * (enraged ? 610 : 520);
        if (Math.random() < 0.8) fx.burstDust(this.cx - this.facing * 50, GROUND_Y, 2, "#8f8578");
      } else {
        this.vx = -this.facing * 45;
      }
      const hitWall = charging && ((this.facing < 0 && this.x <= this.arenaLeft + 18) || (this.facing > 0 && this.x + this.w >= this.arenaRight - 18));
      if (hitWall) {
        this.vx = 0;
        fx.shake(20, 0.38);
        sound.playExplosion(true);
        fx.addShockwave(this.cx, this.cy, 170, "#ffd166");
        fx.addPopup(this.cx, this.y - 16, "💫 STUNNED! 1.5× DMG!", "#ffd166", 16);
        this.state = "stunned";
        this.stateTimer = enraged ? 1.15 : 1.45;
      } else if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.55 : 0.8;
      }
    } else if (this.state === "quakeStomp") {
      this.vy += 1820 * dt;
      if (this.y + this.h >= GROUND_Y && this.vy > 0) {
        this.y = GROUND_Y - this.h;
        this.vy = 0; this.vx = 0;
        sound.playExplosion(true);
        fx.shake(24, 0.45);
        fx.burstDust(this.cx, GROUND_Y, 40, "#cfc2b0");
        if (shockwaves) {
          const swSpd = enraged ? 490 : 410;
          shockwaves.push(
            { x: this.cx - 72, y: GROUND_Y - 34, vx: -swSpd, w: 48, h: 34, life: 2.3, color: "#ffb84d" },
            { x: this.cx + 72, y: GROUND_Y - 34, vx: swSpd, w: 48, h: 34, life: 2.3, color: "#ffb84d" }
          );
        }
        this.state = "idle";
        this.stateTimer = enraged ? 0.62 : 0.92;
      }
    } else if (this.state === "lugVolley") {
      this.vx *= 0.82;
      this.facing = Math.sign(dx) || -1;
      const total = enraged ? 5 : 3;
      const interval = 1.5 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.35) * interval) {
        this.shotCount--;
        const mx = this.cx + this.facing * 85;
        const my = this.cy - 20;
        projectiles.push({
          x: mx, y: my,
          vx: this.facing * (enraged ? 510 : 430),
          vy: (fired % 2 === 0 ? -45 : 20),
          r: 14, friendly: false, isHotCoal: true, life: 2.7, color: "#ffb84d"
        });
        fx.burstSparks(mx, my, 10, "#ffb84d");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) { this.state = "idle"; this.stateTimer = enraged ? 0.56 : 0.84; }
    } else if (this.state === "stunned") {
      this.vx *= 0.82;
      if (this.stateTimer <= 0) { this.state = "idle"; this.stateTimer = enraged ? 0.5 : 0.72; }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; }
    this.x = Math.max(this.arenaLeft + 16, Math.min(this.arenaRight - this.w - 16, this.x));
  }
}

// === LEVEL 6 UNIQUE MID-BOSS: BARREL-CHUCKER TOAD ===
// Hulking mutant bullfrog lobbing glowing radioactive waste drums & earth-shaking toxic belly-flops!
export class BarrelToadMiniBoss {
  constructor(arena = null, maxHp = 148) {
    this.id = nextEntityId++;
    this.bossKind = "toad";
    this.arenaLeft = arena ? arena.left : MINIBOSS_ARENA_LEFT;
    this.arenaRight = arena ? arena.right : MINIBOSS_ARENA_RIGHT;
    this.w = 246;
    this.h = 278;
    this.x = this.arenaRight - 310;
    this.y = -340;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'idle' | 'barrelToss' | 'frogLeap' | 'acidSpit'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.shotCount = 0;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 310;
    this.y = -340;
    this.vy = 260;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.4;
    sound.playBossRoar();
    fx.shake(12, 0.45);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    this.hp = Math.max(0, this.hp - amount / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 18, 16, "#7eff4d");
    fx.shake(6, 0.12);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 76, ["#7eff4d", "#45e6a8", "#ffd166", "#3d5e3a"]);
      fx.addShockwave(this.cx, this.cy, 295, "#7eff4d");
      fx.shake(22, 0.68);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introDrop") {
      this.vy += 1920 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        sound.playExplosion(true);
        fx.shake(22, 0.45);
        fx.burstSparks(this.cx, GROUND_Y, 34, "#7eff4d");
        fx.addShockwave(this.cx, GROUND_Y, 250, "#7eff4d");
        this.state = "idle";
        this.stateTimer = 0.65;
      }
      return;
    }

    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.abs(dx) > 250 ? this.facing * (enraged ? 175 : 132) : this.vx * 0.85;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.44) {
          this.state = "barrelToss";
          this.stateTimer = 1.65;
          this.shotCount = enraged ? 4 : 3;
          sound.playBossRoar();
        } else if (roll < 0.76) {
          this.state = "frogLeap";
          this.vy = -940;
          this.vx = Math.max(-440, Math.min(440, dx * 0.92));
          this.stateTimer = 2.1;
          sound.playJump(false);
        } else {
          this.state = "acidSpit";
          this.stateTimer = 1.45;
          this.shotCount = enraged ? 5 : 3;
          sound.playBossRoar();
        }
      }
    } else if (this.state === "barrelToss") {
      this.vx *= 0.82;
      this.facing = Math.sign(dx) || -1;
      const total = enraged ? 4 : 3;
      const interval = 1.65 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.35) * interval) {
        this.shotCount--;
        const mx = this.cx + this.facing * 50;
        const my = this.y + 38;
        projectiles.push({
          x: mx, y: my,
          vx: this.facing * (270 + fired * 75),
          vy: -430 - (fired % 2) * 70,
          gravity: 880,
          r: 17, friendly: false, isAcid: true, life: 3.0, color: "#7eff4d"
        });
        fx.burstSparks(mx, my, 14, "#7eff4d");
        sound.playExplosion(false);
      }
      if (this.stateTimer <= 0) { this.state = "idle"; this.stateTimer = enraged ? 0.52 : 0.82; }
    } else if (this.state === "frogLeap") {
      this.vy += 1920 * dt;
      if (this.y + this.h >= GROUND_Y && this.vy > 0) {
        this.y = GROUND_Y - this.h;
        this.vy = 0; this.vx = 0;
        sound.playExplosion(true);
        fx.shake(22, 0.44);
        fx.burstSparks(this.cx, GROUND_Y, 36, "#7eff4d");
        if (shockwaves) {
          const spd = enraged ? 490 : 410;
          shockwaves.push(
            { x: this.cx - 68, y: GROUND_Y - 34, vx: -spd, w: 48, h: 34, life: 2.3, color: "#7eff4d" },
            { x: this.cx + 68, y: GROUND_Y - 34, vx: spd, w: 48, h: 34, life: 2.3, color: "#7eff4d" }
          );
        }
        this.state = "idle";
        this.stateTimer = enraged ? 0.6 : 0.88;
      }
    } else if (this.state === "acidSpit") {
      this.vx *= 0.82;
      this.facing = Math.sign(dx) || -1;
      const total = enraged ? 5 : 3;
      const interval = 1.45 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.32) * interval) {
        this.shotCount--;
        const mx = this.cx + this.facing * 80;
        const my = this.y + 84;
        const ang = Math.atan2((player.y + 42) - my, player.footX - mx) + (fired - 1) * 0.1;
        projectiles.push({
          x: mx, y: my,
          vx: Math.cos(ang) * (enraged ? 510 : 430),
          vy: Math.sin(ang) * (enraged ? 510 : 430),
          r: 13, friendly: false, isAcid: true, life: 2.8, color: "#7eff4d"
        });
        fx.burstSparks(mx, my, 10, "#7eff4d");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) { this.state = "idle"; this.stateTimer = enraged ? 0.55 : 0.82; }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; }
    this.x = Math.max(this.arenaLeft + 16, Math.min(this.arenaRight - this.w - 16, this.x));
  }
}

// === LEVEL 6 CHAPTER FINAL BOSS: MORTAR-BACK TORTOISE ===
// Heavy armored shell-tank firing high-altitude sky mortar barrages, rapid shell-ram charges, and trench-shovel seismic slams!
export class MortarTortoiseBoss {
  constructor(arena = null, maxHp = 165) {
    this.id = nextEntityId++;
    this.bossKind = "tortoise";
    this.arenaLeft = arena ? arena.left : ARENA_LEFT;
    this.arenaRight = arena ? arena.right : ARENA_RIGHT;
    this.w = 248;
    this.h = 296;
    this.x = this.arenaRight - 320;
    this.y = -360;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'idle' | 'mortarBarrage' | 'shellRam' | 'shovelSlam' | 'stunned'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.shotCount = 0;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 320;
    this.y = -360;
    this.vy = 280;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.45;
    sound.playBossRoar();
    fx.shake(15, 0.5);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    const effDmg = this.state === "stunned" ? Math.ceil(amount * 1.5) : amount;
    this.hp = Math.max(0, this.hp - effDmg / TUNE.hardBoss);
    this.hitFlash = 0.14;
    sound.playHit(true);
    fx.burstSparks(this.cx, this.cy - 22, 18, "#ffd166");
    fx.shake(7, 0.14);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 88, ["#ffd166", "#ff7b1a", "#7eff4d", "#5a4d3c"]);
      fx.addShockwave(this.cx, this.cy, 330, "#ffd166");
      fx.shake(26, 0.78);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introDrop") {
      this.vy += 1950 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        sound.playExplosion(true);
        fx.shake(26, 0.52);
        fx.burstDust(this.cx, GROUND_Y, 44, "#cfc2b0");
        fx.addShockwave(this.cx, GROUND_Y, 280, "#ffd166");
        this.state = "idle";
        this.stateTimer = 0.7;
      }
      return;
    }

    if (this.state === "idle") {
      this.facing = Math.sign(dx) || -1;
      this.vx = Math.abs(dx) > 280 ? this.facing * (enraged ? 150 : 112) : this.vx * 0.85;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.45) {
          this.state = "mortarBarrage";
          this.stateTimer = 1.9;
          this.shotCount = enraged ? 6 : 4;
          sound.playBossRoar();
        } else if (roll < 0.76) {
          this.state = "shellRam";
          this.stateTimer = enraged ? 1.5 : 1.65;
          this.facing = Math.sign(dx) || -1;
          fx.addShockwave(this.cx, this.cy, 155, "#ffd166");
          sound.playBossRoar();
        } else {
          this.state = "shovelSlam";
          this.vy = -820;
          this.vx = Math.max(-320, Math.min(320, dx * 0.75));
          this.stateTimer = 2.0;
          sound.playJump(false);
        }
      }
    } else if (this.state === "mortarBarrage") {
      this.vx *= 0.82;
      this.facing = Math.sign(dx) || -1;
      const total = enraged ? 6 : 4;
      const interval = 1.9 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.3) * interval) {
        this.shotCount--;
        // Launch mortar upward from back cannon + rain artillery shell onto player's zone!
        const mx = this.cx - this.facing * 20;
        const my = this.y + 18;
        fx.burstSparks(mx, my, 18, "#ffd166");
        fx.addShockwave(mx, my, 85, "#ff9f2e");
        sound.playExplosion(false);
        const dropX = Math.max(this.arenaLeft + 80, Math.min(this.arenaRight - 80, player.footX + (fired - total * 0.5) * 115));
        projectiles.push({
          x: dropX, y: 24,
          vx: (Math.random() - 0.5) * 40,
          vy: 260,
          gravity: 640,
          r: 15, friendly: false, isHotCoal: true, life: 2.6, color: "#ff7b1a"
        });
      }
      if (this.stateTimer <= 0) { this.state = "idle"; this.stateTimer = enraged ? 0.58 : 0.85; }
    } else if (this.state === "shellRam") {
      const charging = this.stateTimer < (enraged ? 1.15 : 1.28);
      if (charging) {
        this.vx = this.facing * (enraged ? 620 : 520);
        if (Math.random() < 0.8) fx.burstSparks(this.cx, GROUND_Y - 12, 2, "#ffd166");
      } else {
        this.vx = -this.facing * 40;
      }
      const hitWall = charging && ((this.facing < 0 && this.x <= this.arenaLeft + 18) || (this.facing > 0 && this.x + this.w >= this.arenaRight - 18));
      if (hitWall) {
        this.vx = 0;
        fx.shake(22, 0.4);
        sound.playExplosion(true);
        fx.addPopup(this.cx, this.y - 16, "💫 SHELL CRACKED! 1.5× DMG!", "#ffd166", 16);
        this.state = "stunned";
        this.stateTimer = enraged ? 1.15 : 1.5;
      } else if (this.stateTimer <= 0) {
        this.state = "idle";
        this.stateTimer = enraged ? 0.55 : 0.82;
      }
    } else if (this.state === "shovelSlam") {
      this.vy += 1840 * dt;
      if (this.y + this.h >= GROUND_Y && this.vy > 0) {
        this.y = GROUND_Y - this.h;
        this.vy = 0; this.vx = 0;
        sound.playExplosion(true);
        fx.shake(24, 0.46);
        fx.burstDust(this.cx, GROUND_Y, 42, "#cfc2b0");
        if (shockwaves) {
          const spd = enraged ? 510 : 420;
          shockwaves.push(
            { x: this.cx - 72, y: GROUND_Y - 34, vx: -spd, w: 50, h: 34, life: 2.4, color: "#ffd166" },
            { x: this.cx + 72, y: GROUND_Y - 34, vx: spd, w: 50, h: 34, life: 2.4, color: "#ffd166" }
          );
        }
        this.state = "idle";
        this.stateTimer = enraged ? 0.62 : 0.92;
      }
    } else if (this.state === "stunned") {
      this.vx *= 0.82;
      if (this.stateTimer <= 0) { this.state = "idle"; this.stateTimer = enraged ? 0.5 : 0.72; }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; }
    this.x = Math.max(this.arenaLeft + 16, Math.min(this.arenaRight - this.w - 16, this.x));
  }
}

// === LEVEL 7 UNIQUE MID-BOSS: RIOT-SHIELD LYNX ===
// Caliban's elite City Hall Guard: raises a rusted steel car-door riot shield (blocks 50% damage during shieldStance!),
// then lunges with a spiked STOP-sign war-club & flashbang volleys!
export class RiotLynxMiniBoss {
  constructor(arena = null, maxHp = 158) {
    this.id = nextEntityId++;
    this.bossKind = "lynx";
    this.arenaLeft = arena ? arena.left : MINIBOSS_ARENA_LEFT;
    this.arenaRight = arena ? arena.right : MINIBOSS_ARENA_RIGHT;
    this.w = 232;
    this.h = 278;
    this.x = this.arenaRight - 300;
    this.y = -340;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.facing = -1;
    this.active = false;
    this.dead = false;
    this.hitFlash = 0;
    this.animTime = 0;
    this.state = "hidden"; // 'hidden' | 'introDrop' | 'shieldAdvance' | 'clubLunge' | 'flashVolley' | 'recover'
    this.stateTimer = 0.8;
    this.vx = 0;
    this.vy = 0;
    this.shotCount = 0;
  }

  get isInIntro() { return this.state === "hidden" || this.state === "introDrop"; }
  get shieldUp() { return this.state === "shieldAdvance"; }
  get cx() { return this.x + this.w * 0.5; }
  get cy() { return this.y + this.h * 0.5; }

  startIntro(fx) {
    this.active = true;
    this.x = this.arenaRight - 300;
    this.y = -340;
    this.vy = 280;
    this.facing = -1;
    this.state = "introDrop";
    this.stateTimer = 1.4;
    sound.playBossRoar();
    fx.shake(12, 0.45);
  }

  damage(amount, fx) {
    if (!this.active || this.dead || this.isInIntro) return false;
    // Steel car-door riot shield deflects 50% of incoming shots during shieldAdvance!
    const effDmg = this.shieldUp ? Math.max(1, Math.floor(amount * 0.5)) : amount;
    this.hp = Math.max(0, this.hp - effDmg / TUNE.hardBoss);
    this.hitFlash = 0.12;
    sound.playHit(true);
    fx.burstSparks(this.cx + this.facing * 44, this.cy - 12, this.shieldUp ? 12 : 16, this.shieldUp ? "#5ceeff" : "#ff5c7a");
    if (this.shieldUp && Math.random() < 0.35) {
      fx.addPopup(this.cx, this.y - 10, "🛡 SHIELDED!", "#5ceeff", 13);
    }
    fx.shake(6, 0.12);
    if (this.hp <= 0) {
      this.dead = true;
      sound.playExplosion(true);
      fx.burstDebris(this.cx, this.cy, 80, ["#ff5c7a", "#ffd166", "#5ceeff", "#59483b"]);
      fx.addShockwave(this.cx, this.cy, 310, "#ff5c7a");
      fx.shake(24, 0.72);
      return true;
    }
    return false;
  }

  update(dt, player, projectiles, shockwaves, fx) {
    if (!this.active || this.dead) return;
    this.animTime += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.stateTimer -= dt;
    const dx = player.footX - this.cx;
    const enraged = this.hp <= this.maxHp * 0.5;

    if (this.state === "introDrop") {
      this.vy += 1950 * dt;
      this.y += this.vy * dt;
      if (this.y + this.h >= GROUND_Y) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        sound.playExplosion(true);
        fx.shake(20, 0.42);
        fx.burstSparks(this.cx, GROUND_Y, 28, "#ffd166");
        fx.addShockwave(this.cx, GROUND_Y, 230, "#ff5c7a");
        this.state = "shieldAdvance";
        this.stateTimer = 1.25;
      }
      return;
    }

    if (this.state === "shieldAdvance") {
      this.facing = Math.sign(dx) || -1;
      this.vx = this.facing * (enraged ? 180 : 135);
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.5) {
          this.state = "clubLunge";
          this.stateTimer = 1.25;
          this.facing = Math.sign(dx) || -1;
          this.vy = -640;
          this.vx = this.facing * (enraged ? 590 : 495);
          sound.playBossRoar();
        } else {
          this.state = "flashVolley";
          this.stateTimer = 1.4;
          this.shotCount = enraged ? 5 : 3;
          sound.playBossRoar();
        }
      }
    } else if (this.state === "clubLunge") {
      this.vy += 1750 * dt;
      if (this.y + this.h >= GROUND_Y && this.vy > 0) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        this.vx *= 0.4;
        sound.playExplosion(false);
        fx.shake(16, 0.3);
        if (shockwaves) {
          shockwaves.push({ x: this.cx + this.facing * 50, y: GROUND_Y - 30, vx: this.facing * (enraged ? 500 : 420), w: 46, h: 30, life: 2.0, color: "#ff5c7a" });
        }
        this.state = "recover";
        this.stateTimer = enraged ? 0.65 : 0.95;
      } else if (this.stateTimer <= 0) {
        this.state = "recover";
        this.stateTimer = 0.7;
      }
    } else if (this.state === "flashVolley") {
      this.vx *= 0.82;
      this.facing = Math.sign(dx) || -1;
      const total = enraged ? 5 : 3;
      const interval = 1.4 / total;
      const fired = total - this.shotCount;
      if (this.shotCount > 0 && this.stateTimer <= (total - fired - 0.32) * interval) {
        this.shotCount--;
        const mx = this.cx + this.facing * 75;
        const my = this.cy - 20;
        const ang = Math.atan2((player.y + 42) - my, player.footX - mx) + (fired - 1) * 0.12;
        projectiles.push({
          x: mx, y: my,
          vx: Math.cos(ang) * (enraged ? 530 : 450),
          vy: Math.sin(ang) * (enraged ? 530 : 450),
          r: 12, friendly: false, life: 2.6, color: "#ffd166"
        });
        fx.burstSparks(mx, my, 10, "#ffd166");
        sound.playBlaster(true);
      }
      if (this.stateTimer <= 0) { this.state = "recover"; this.stateTimer = enraged ? 0.6 : 0.85; }
    } else if (this.state === "recover") {
      this.vx *= 0.82;
      if (this.stateTimer <= 0) {
        this.state = "shieldAdvance";
        this.stateTimer = enraged ? 1.1 : 1.45;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y + this.h > GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; }
    this.x = Math.max(this.arenaLeft + 16, Math.min(this.arenaRight - this.w - 16, this.x));
  }
}
