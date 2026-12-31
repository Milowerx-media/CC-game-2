// The briefings. The whole squad tells the story: Betto asks, Petra has the intel, Socrates knows the machines, the Captain decides.
// General Blackpaw is one of the good guys and he is all about honor. He opens the meeting and says what matters, and that's all.
// To change what anybody says, edit BRIEFINGS. who: blackpaw, cockatoo, petra, socrates, betto, or "all" (everybody shouts).
// The last value on a hero's line is the acting pose he does it in (numbers are in js/poses.js, which also says how to add more).
// show = which villain goes up on the right-hand screen while the line plays (see TARGETS).
// Recorded voices: every line has an id, like brief_1_1 or tower_2_1. Put the mp3 in assets/voices and add the id to
// RECORDED_CLIPS in js/voices.js. Until then the browser's computer voice reads it. js/briefing.js is also the script for recording.
import { hiPic } from "./hires.js?v=578";
import { faceOver } from "./faces.js?v=578";
import { sound } from "./audio.js?v=578";
import { talkOpen } from "./beaks.js?v=578";
import { drawPlanted, loadPlanted, loadClose, hasClose, drawTalker } from "./poses.js?v=578";
import { StoryScene } from "./tower.js?v=578";
import { drawCheer, drawConfetti, drawEyes } from "./redeyes.js?v=578";

const B = (text, show) => ({ who: "blackpaw", text, show }), C = (text, pose) => ({ who: "cockatoo", text, pose }), P = (text, pose) => ({ who: "petra", text, pose }),
  S = (text, pose) => ({ who: "socrates", text, pose }), T = (text, pose) => ({ who: "betto", text, pose }), ALL = (text) => ({ who: "all", text });

// === THE RADIO TOWER ===
// The story: Caliban hypnotizes the city over the radio. The squad rebuilds the old tower to break into his private channel, piece by piece,
// and what they hear is worse than they thought: he is building a robot forty stories tall.
// Lines with TW(parts, line) play in front of the tower at night with that many parts bolted on. CAL() is Caliban on the private channel, PX() a painting.
// These have their own recording names, tower_<level>_<line>, so the numbers of the older lines never change.
const HU = (text) => ({ who: "human", text }), V = (text) => ({ who: "villain", text }), VV = (text) => ({ who: "vespera", text, show: "vespera" }), ID = (b, id) => ({ ...b, id });
const CAL = (text) => ({ who: "villain", text, radio: true }); // Caliban on his private channel: he has no idea they are listening
const PX = (art, b, more = {}) => ({ ...b, scene: "pic", art, ...more }); // a painting from assets/story, with a slow move across it
const WHO = (b, role) => ({ ...b, role }); // the name card the first time somebody opens his mouth
const SEAT = (room, b) => ({ ...b, scene: "seat", room }); // 0 the head, 1 the left arm, 2 the right arm. js/tower.js moves the camera from one to the next
const TW = (parts, b, more = {}) => ({ ...b, scene: "tower", parts, ...more }), RS = (step, b, more = {}) => ({ ...b, scene: "rescue", step, ...more });

export const BRIEFINGS = {
  1: [
    ID(WHO(B("Squad, eyes on me. General Blackpaw here. Caliban's Syndicate just bombed downtown Ellay to rubble, and they think nobody's coming to stop them.", "caliban"), "THE BOSS. RUNS ON HONOR."), "brief_1_1"),
    // Roll call: everybody checks in, in their own words, with a name card. These are lines they already recorded for the start of a level.
    ID(WHO(C("Cockatoo is in the building! Everybody look busy!", "03"), "LEADS THE TEAM. JUMPS FIRST."), "cockatoo_start_07"),
    ID(WHO(S("Sergeant Socrates, reporting for demolition duty!", "10"), "BUILDS IT. FIXES IT. BLOWS IT UP."), "socrates_start_07"),
    ID(WHO(P("Agent Petra on the clock. Syndicate's worst nightmare!", "18"), "SPY. KNOWS EVERYTHING FIRST."), "petra_start_07"),
    ID(WHO(T("Today's forecast: 100% chance of me looking awesome and kinda confused!", "20"), "FASTEST BIRD ALIVE. HAS QUESTIONS."), "betto_start_05"),
    // Betto asks what everybody at home wants to know, and the squad answers.
    ID(TW(0, T("I have a question! Who's Caliban, and why is he so mad at buildings?", "15"), { cam: [150, 0, 1150] }), "s3_1_1"),
    ID(TW(0, P("He's a cat with an army and the only radio station in town. It used to be this one. Radio Free Wasteland. Everybody in Ellay could hear it.", "06"), { cam: [0, 60, 1450] }), "s3_1_2"),
    ID(TW(0, S("Then he broke my transmitter into seven parts and gave one to each of his bosses. If nobody can talk, nobody can team up.", "06"), { cam: [0, 105, 1400] }), "s3_1_3"),
    ID(TW(0, T("Why do his guys all have red eyes? Are they tired?", "11")), "s3_1_4"),
    ID(TW(0, P("That's Caliban's voice in their heads, Betto. He talks, and they obey."), { thugs: "red", hold: 7 }), "s3_1_5"),
    ID(TW(0, B("They're not bad. They're our neighbors. Bring them down, and they snap out of it."), { thugs: "free", hold: 5.8 }), "tower_mind_3"),
    ID(TW(0, S("I set everybody's weapons to stun. Nobody gets hurt. It just knocks Caliban out of their heads.", "10"), { cam: [0, 105, 1400] }), "tower_mind_4"),
    ID(TW(0, P("He's got a second channel, too. A private one. That's where the real orders go out.", "01"), { cam: [150, 0, 1150] }), "s3_1_6"),
    ID(TW(0, S("Get me those seven parts and we'll hear every word he says.", "10")), "s3_1_7"),
    ID(TW(0, C("Then we go get them back. All seven.", "02")), "tower_1_3"),
    ID(B("RATINI is running the boulevard for him from inside a giant scrap mech. Push east, take back the street, and turn that mech into a parking problem.", "ratini"), "brief_1_2"),
    ID(S("And he's got my RECEIVER in there. Bring it home in one piece. ONE. I'll be counting.", "06"), "s3_1_8"),
    ID(B("Shops are open, and any Syndicate safe you crack is yours. But remember who we are. We fight with honor, and nobody gets left behind."), "brief_1_3"),
    ID(C("They say giants built this city. Nobody's ever seen one. But somebody has to have built all this stuff!", "15"), "brief_1_4"),
    ID(T("Remember, team: if you stand behind a wall, the bad guys can't see you. And neither can you!", "09"), "brief_1_5"),
    ID(ALL("LET'S GO KICK SOME ASS!"), "brief_1_6")
  ],
  2: [
    ID(TW(1, S("Receiver's in. Don't get excited. All you'll ever hear on this thing is static.", "06"), { sfx: "install" }), "tower_2_1"),
    ID(TW(1, CAL("Gator? It's me. Yes, on the private channel. My furnace runs hot. I want every drop of cooling water in that subway by Friday."), { cam: [120, 0, 1000] }), "s2_2_1"),
    ID(TW(1, T("Is that Caliban? He sounds bossy even when he whispers.", "09")), "s2_2_2"),
    ID(TW(1, P("That's the private channel. He doesn't know we're on it. So what does one cat need a furnace that big for?", "18")), "s2_2_3"),
    ID(B("Nice work up top. Ratini ran for the subways, and SLUDGE GATOR burst the cooling mains down there. The whole metro is glowing.", "gator"), "brief_2_1"),
    ID({ ...P("CABLE-WHIP TARANTULA is halfway in. Eight legs, one whip, no manners.", "01"), show: "tarantula" }, "s3_2_1"),
    ID(T("Can the whip reach me if I stand really, really still?", "09"), "s3_2_2"),
    ID({ ...S("Yes, kid. So jump it. Then break Gator's tanks and bring me that POWER CELL.", "06"), show: "gator" }, "s3_2_3"),
    ID(B("The Grand Bazaar is still trading underground, so stock up. And nobody drink the water."), "brief_2_3"),
    ID(P("Flooded, radioactive and full of reptiles. I've been on worse dates.", "06"), "brief_2_4"),
    ID(T("What if I already drank the water?", "09"), "brief_2_5"),
    ID(ALL("SEE YA LATER, ALLIGATOR!"), "brief_2_6")
  ],
  3: [
    ID(TW(2, CAL("Fang, where is my steel? I want the legs FIRST. Forty stories do not stand up by themselves."), { sfx: "install", cam: [120, 0, 1000] }), "s2_3_1"),
    ID(TW(2, P("Legs? What's forty stories tall and has LEGS?", "18")), "s2_3_2"),
    ID(TW(2, T("A really, really big chicken?", "09")), "s2_3_3"),
    ID(VV("Good evening, Ellay! Vespera Vermin here on Caliban FM. Those big booms at night? Thunder, darlings. Only thunder. Go back to sleep, little birds."), "s2_3_4"),
    ID(T("I like her voice. It makes me sleepy.", "15"), "s3_3_1"),
    ID(P("That's the trick, Betto. That show is how he gets in their heads.", "18"), "s3_3_2"),
    ID(B("There's a storm over Scrap Harbor, and GENERAL FANG has locked down the piers. He wears a general's uniform with no honor in it. I take that personally.", "fang"), "brief_3_1"),
    ID({ ...T("Ooh, what are the pretty red lights for?", "11"), show: "wasp" }, "s3_3_3"),
    ID(P("Those are flares. They mean airstrike. See red, move your tail. And SPARKS-WELDER WASP is up in the cranes.", "06"), "s3_3_4"),
    ID({ ...S("Fang wrapped our AERIAL WIRE around his flagpole. I want that back.", "06"), show: "fang" }, "s3_3_5"),
    ID(S("So, the bikes won't fly in that storm. So I fixed us up with a boat. Well, at least it resembles a boat.", "10"), "boat_3_1"),
    ID(C("They got a general. We got a general. I like ours better.", "03"), "brief_3_4"),
    ID(S("Never did like cats. Never did like boats. Tonight I get both.", "06"), "brief_3_5"),
    ID(ALL("LET'S SINK THAT TIGER!"), "brief_3_6")
  ],
  4: [
    ID(TW(3, CAL("Ratchet, melt the whole harbor if you must. I want armor no bird can peck through."), { sfx: "install", cam: [120, 0, 1000] }), "s2_4_1"),
    ID(TW(3, S("Steel, cooling water, armor plate. He's not running a radio station. He's building something.", "06")), "s2_4_2"),
    ID(B("Socrates, you may want to sit down for this. LORD RATCHET stole your old foundry and bolted himself into a steam suit.", "ratchet"), "brief_4_1"),
    ID(S("That's MY foundry! I'm going to take him apart and label the pieces!", "10"), "brief_4_2"),
    ID({ ...P("Grab the TUNING COIL while you're at it. With that I can trace his signal to whatever he's building.", "06"), show: "ratchet" }, "s3_4_1"),
    ID({ ...T("Is there anything in there that WON'T hurt me?", "09"), show: "bruiser" }, "s3_4_2"),
    ID(S("Saw blades, lightning, and TIRE-ROLLER BRUISER on the floor. So, no. Jump high and keep your toes in.", "06"), "s3_4_3"),
    ID(B("There's a Sky-Elevator at the far end. It goes straight up to the hover bikes. That's our way to Caliban's airship."), "brief_4_4"),
    ID(T("Safety tip: molten lava is just spicy soup you can only drink zero times!", "15"), "brief_4_5"),
    ID(ALL("LET'S BREAK SOME GEARS!"), "brief_4_6")
  ],
  climb: [
    ID(TW(4, S("Tuning coil's in. I built that coil myself, forty years ago. Still the best part in there.", "10"), { sfx: "install" }), "tower_climb_1"),
    ID(TW(4, P("I followed the signal to a foundry that isn't on any map. You all need to see this.", "06")), "s2_c_1"),
    ID(PX("mech_foundry", T("That's not a building. That's a KITTY. That's a really big, really angry KITTY.", "11"), { sfx: "boom", hold: 4.5, from: [0.5, 0.92, 2.2], to: [0.5, 0.3, 1.5] }), "s2_c_2"),
    ID(PX("mech_foundry", CAL("When it wakes, I will burn this city down to the ground. And then I will build it back up. In MY image."), { from: [0.5, 0.22, 2.4], to: [0.5, 0.5, 1.02] }), "s2_c_3"),
    ID(PX("mech_foundry", P("So that's what the thugs are for. They're asleep, and they're building it for him."), { from: [0.18, 0.9, 2.3], to: [0.82, 0.9, 2.3] }), "s3_c_1"),
    ID(TW(4, S("He's got a giant robot. You know what I've got? Forty years of spare parts.", "10"), { cam: [0, 105, 1400] }), "s2_c_5"),
    ID(B("Change of plan. DR. PINFEATHER got to the Sky-Elevator before we did. It's in about nine thousand pieces.", "pinfeather"), "brief_climb_1"),
    ID(T("Then how do we get up to the hover bikes?", "09"), "s3_c_2"),
    ID({ ...S("We climb, kid. All the way to the roof. He wired the whole building, so don't stop to enjoy the view.", "06"), show: "pinfeather" }, "s3_c_3"),
    ID(P("Hooks on chains. Grab one when it swings at you, let go, catch the next. It's a trapeze, with dynamite.", "18"), "s3_c_4"),
    ID(S("I have a peg leg, a bad knee and a fear of heights. Let's go.", "06"), "brief_climb_4"),
    ID(T("I'm a bird! I could just fly up there! Wait. No I can't.", "09"), "brief_climb_5"),
    ID(ALL("GOING UP!"), "brief_climb_6")
  ],
  5: [
    ID(B("There she is. Caliban's Sky-Fortress, ten thousand feet up, with a second bomb on board. OVERLORD GRIZZ has the flight deck.", "grizz"), "brief_5_1"),
    ID({ ...T("Who's the angry one with all the dynamite?", "09"), show: "pinfeather" }, "s3_5_1"),
    ID(P("DR. PINFEATHER. Loves dynamite, hates everybody. He's wired the whole bridge to blow.", "06"), "s3_5_2"),
    ID(S("He's got my SIGNAL BOARD, too. Try not to blow it up. He will try to blow YOU up.", "10"), "s3_5_3"),
    ID(T("And if the floor lights up?", "11"), "s3_5_4"),
    ID(S("Don't be standing on it!", "18"), "s3_5_5"),
    ID(P("Short fuse, big mouth. My favorite kind of target.", "01"), "brief_5_4"),
    ID(T("Falling ten thousand feet doesn't hurt at all. It's the stopping!", "20"), "brief_5_5"),
    ID(ALL("WE'LL KICK HIS ASS OUT OF THE SKY!"), "brief_5_6")
  ],
  6: [
    ID(TW(5, S("Signal board's in. Now we can hear everything he tells them. Even the quiet part.", "10"), { sfx: "install" }), "s2_6_1"),
    ID(TW(5, CAL("Sleep, my pets. Lift. Weld. Build. Your emperor is almost ready."), { cam: [120, 0, 1000] }), "s2_6_2"),
    ID(TW(5, P("That's it. That's the voice in their heads. One more push and we can jam it.", "18")), "s2_6_3"),
    ID(B("Good news: the fortress is down. Bad news: Caliban bailed out in an escape pod and landed in the old botanical park.", "caliban"), "brief_6_1"),
    ID(T("What's a time rift?", "09"), "s3_6_1"),
    ID({ ...S("He made one in the park. It's a hole in yesterday, kid. Mutants, dinosaurs, and BARREL-CHUCKER THE TOAD in the middle of it.", "06"), show: "toad" }, "s3_6_2"),
    ID({ ...P("MORTAR-BACK THE TORTOISE has the far gate. When he starts shelling, keep moving and don't stop.", "01"), show: "tortoise" }, "s3_6_3"),
    ID(B("Mortar-Back is hauling the POWER TUBE around in that shell. Handle it like an egg. No offense.", "tortoise"), "tower_6_6"),
    ID(S("Dinosaurs. Big, loud and related to us. But hey, every family's got a crazy uncle, am I right?", "06"), "brief_6_4"),
    ID(T("Never race a turtle uphill! Unless you have legs!", "15"), "brief_6_5"),
    ID(ALL("TIME TO MAKE 'EM EXTINCT!"), "brief_6_6")
  ],
  7: [
    ID(TW(6, S("Good news and bad news. The tower can jam him now. But only for a minute.", "06"), { sfx: "install" }), "s2_7_1"),
    ID(TW(6, P("He moved the signal. It isn't in a studio anymore. It's inside the robot.", "01")), "s2_7_2"),
    ID(TW(6, T("So we can't turn it off?", "09")), "s2_7_3"),
    ID(TW(6, C("Then we knock it down.", "02")), "s3_7_1"),
    ID(B("This is the big one. Caliban is holed up in City Hall and he's running out of places to hide. RIOT-SHIELD THE LYNX is on the gate.", "lynx"), "brief_7_1"),
    ID(T("How do I shoot a guy who's all shield?", "09"), "s3_7_2"),
    ID(P("You don't. Get behind him. Or use a bomb. A bomb is always nice.", "18"), "s3_7_3"),
    ID({ ...S("Then it's HOBART, Caliban's muscle. When he jumps, get out from under that shadow. When he charges, make him hit the wall.", "06"), show: "hobart" }, "s3_7_4"),
    ID(P("Purple tights? Oh, this is going to be fun.", "18"), "brief_7_4"),
    ID(S("He's got the last part, the HANDSET. With that, we can talk to every home in Ellay at once.", "10"), "s3_7_5"),
    ID(C("He's big. We're mad. I like our odds.", "03"), "brief_7_5"),
    ID(ALL("CITY HALL IS OURS!"), "brief_7_6")
  ],
  8: [
    ID(TW(7, S("That's all seven. Would you look at that. She's lit up like a birthday cake.", "10"), { sfx: "lights", from: [560, 60, 1150], cam: [0, 60, 1450], pan: 6 }), "tower_8_1"),
    ID(TW(7, CAL("Did you enjoy my little show? Oh, I knew you were listening. I WANTED you to hear the end coming."), { dark: true, sfx: "boom", team: { cockatoo: "11", petra: "12", socrates: "18", betto: "11" }, cam: [0, 105, 1400] }), "s2_8_1"),
    ID(TW(7, P("He took the whole transmitter! It's on the throne!", "18"), { dark: true, team: { cockatoo: "11", petra: "12", socrates: "14", betto: "11" } }), "tower_8_4"),
    ID(TW(7, C("Then that's where we're going.", "02"), { dark: true }), "tower_8_5"),
    ID({ ...P("Every goon with a jetpack is covering him. Climb, dive, keep firing. If one gets behind you, hold back and swing around.", "01"), show: "hobart" }, "s3_8_1"),
    ID(B("When that throne lights up, find the gap in the flames. Bring him down, but bring that transmitter home in one piece. You too.", "caliban"), "tower_8_6"),
    ID(T("I'm a bird, riding a bike, that flies. This is the best day of my life.", "20"), "brief_8_4"),
    ID(C("For Ellay! And everybody who ever hid under a table from that cat!", "20"), "brief_8_5"),
    ID(ALL("LET'S GO KICK HIS ASS!"), "brief_8_6")
  ],
  rescue: [
    ID(RS(0, T("Is it just me, or is the ground getting bigger?", "11")), "rescue_1"),
    ID(RS(1, P("The bikes are gone, the ship's going down, and I just did my hair. Anybody got a plan?", "12")), "rescue_2"),
    ID(RS(2, S("In my day the plan was: don't crash.", "14")), "rescue_3"),
    ID(RS(2, C("What is THAT?", "11"), { sfx: "chopper", hold: 3 }), "rescue_4"),
    ID(PX("chopper_friends", T("It's the guys we saved! They came back for US!", "11"), { sfx: "chopper", hold: 4.5, from: [0.34, 0.5, 2.0], to: [0.52, 0.5, 1.02] }), "s2_r_1"),
    ID(PX("chopper_friends", S("Fight with honor, kid. Sometimes it comes back with a helicopter.", "10"), { from: [0.62, 0.6, 1.7], to: [0.5, 0.5, 1.1] }), "s2_r_2"),
    ID(PX("chopper_friends", ALL("EVERYBODY IN!"), { sfx: "chopper", hold: 3 }), "rescue_8")
  ],
  showdown: [
    ID(PX("mech_foundry", V("You thought THAT was my throne? That was a CHAIR. THIS is my throne!"), { sfx: "boom", hold: 4, from: [0.5, 0.16, 3], to: [0.5, 0.5, 1.02] }), "s2_9_1"),
    ID({ ...P("He's walking on the city. Everything we freed is under his feet.", "12"), show: "caliban" }, "s3_9_1"),
    ID(T("Please, somebody tell me we have a plan.", "11"), "s3_9_2"),
    ID(S("Remember how I kept asking you for spare parts?", "10"), "s2_9_4"),
    ID(PX("mech_reveal", T("It's YOU, Captain! It's a giant YOU!", "11"), { sfx: "lights", hold: 5, from: [0.45, 0.95, 2.3], to: [0.52, 0.22, 1.9] }), "s2_9_5"),
    ID(PX("mech_reveal", S("I call him the FEATHERNATOR. Captain, you're in the head. I've got the left arm, Petra's got the right. Betto, you bring the ammo.", "10"), { from: [0.52, 0.3, 1.8], to: [0.5, 0.5, 1.02] }), "s2_9_6"),
    ID(T("Do I get a robot arm too? What do I get? Is that a BATHTUB?", "11"), "s4_0_1"),
    ID(S("It's a FLYING bathtub. And nobody touches my coffee.", "06"), "s4_0_2"),
    ID(PX("mech_poster", ALL("LET'S GO KICK HIS ASS!"), { hold: 3 }), "brief_8_6")
  ],
  cockpit: [ // inside the Feathernator: the Captain in the head, down to Socrates in the left arm, over to Petra in the right one
    ID(SEAT(0, C("Everything we love is standing on these streets. So nobody gets past us. Not tonight.", "02")), "s4_0_3"),
    ID(SEAT(1, S("Forty years of spare parts and no manual. If something beeps, don't tell me.", "10")), "s4_0_4"),
    ID(SEAT(2, P("Finally, a gun that goes with my hair.", "18")), "s4_0_5")
  ],
  end: [
    ID(PX("ending_sunrise", B("Command to squad. The throne is down. Caliban is finished. Ellay is free."), { from: [0.5, 0.2, 2.2], to: [0.5, 0.5, 1.02] }), "brief_end_1"),
    ID(TW(7, P("Look at their eyes. All of them. He's out of their heads for good.", "08"), { thugs: "free", hold: 5 }), "s2_e_1"),
    ID(TW(7, S("Transmitter's back where it belongs. Go on, Captain. It's your call.", "10"), { sfx: "install", cam: [0, 90, 1350] }), "tower_end_1"),
    ID(TW(7, C("Ellay, this is Captain Cockatoo. Caliban is gone. You can come out now. You're safe.", "15"), { send: true, cam: [0, 80, 1350] }), "tower_end_2"),
    ID(TW(7, B("Look at them. That's what we were fighting for. You did it with honor, every one of you."), { crowd: true, empty: true, sfx: "lights", music: "love_03_silver_lining.mp3", from: [900, 120, 1380], cam: [2690, 120, 1380], pan: 10, hold: 11 }), "tower_end_3"),
    ID(PX("ending_sunrise", T("They're using his robot to fix the houses!", "11"), { from: [0.24, 0.72, 2.1], to: [0.78, 0.72, 2.1], pan: 7, hold: 6 }), "s2_e_2"),
    ID(PX("ending_broom", V("This is humiliating."), { hold: 3.6, from: [0.35, 0.44, 2], to: [0.38, 0.46, 1.6] }), "s2_e_3"),
    ID(PX("ending_broom", B("You wanted to rebuild it, Your Majesty. So sweep."), { hold: 4.5, from: [0.68, 0.3, 1.5], to: [0.5, 0.5, 1.02] }), "s2_e_4"),
    ID(TW(7, T("Can we keep the music on? This is the best day of my life.", "20"), { lit: true, cam: [0, 90, 1500] }), "tower_end_4"),
    { who: "none", text: "", scene: "card", hold: 8, id: "tower_end_12" }
  ]
};
// Name the new lines, so each one has a file name to record.
for (const key in BRIEFINGS) { let n = 0; for (const b of BRIEFINGS[key]) if (!b.id) b.id = `tower_${key}_${++n}`; }

const CLIMB_PIC = "assets/cards/the_climb.webp";
const TARGETS = {
  ratini: ["RATINI", "assets/sky/v_ratini.webp"], tarantula: ["CABLE-WHIP TARANTULA", "assets/boss_tarantula_idle.png"], gator: ["SLUDGE GATOR", "assets/boss_gator_idle.png"],
  wasp: ["SPARKS-WELDER WASP", "assets/boss_wasp_idle.png"], fang: ["GENERAL FANG", "assets/boss_fang_idle.png"], bruiser: ["TIRE-ROLLER BRUISER", "assets/boss_bruiser_idle.png"],
  ratchet: ["LORD RATCHET", "assets/boss_ratchet_idle.png"], grizz: ["OVERLORD GRIZZ", "assets/boss_grizz_idle.png"], pinfeather: ["DR. PINFEATHER", "assets/boss_pinfeather_attack.webp"],
  toad: ["BARREL-CHUCKER TOAD", "assets/boss_toad_idle.png"], tortoise: ["MORTAR-BACK TORTOISE", "assets/boss_tortoise_idle.png"], lynx: ["RIOT-SHIELD LYNX", "assets/boss_lynx_idle.png"],
  vespera: ["CALIBAN FM", "assets/story/vespera.webp", "live"], hobart: ["HOBART", "assets/boss_hobart_idle.webp"], caliban: ["EMPEROR CALIBAN", "assets/caliban_hover_chair.png"]
};
const NAMES = { blackpaw: ["GENERAL BLACKPAW", "#ffc845"], cockatoo: ["CAPTAIN COCKATOO", "#8ff0a4"], petra: ["AGENT PETRA", "#ff8fc8"], socrates: ["SERGEANT SOCRATES", "#ff8a5c"], betto: ["BETTO", "#7cc8ff"], all: ["THE FREEDOM FIGHTERS", "#fff"], human: ["VOICE ON THE RADIO", "#7eefff"], villain: ["EMPEROR CALIBAN", "#ff6a4a"], vespera: ["VESPERA VERMIN, CALIBAN FM", "#b98cff"] };
// Where the squad stands: x, feet y, size, which way they face, the poses they listen in (it changes from line to line), and the cheer.
const SQUAD = [
  { id: "socrates", x: 122, y: 636, s: 0.9, f: 1, idle: ["01", "10", "03"], cheer: "11" },
  { id: "cockatoo", x: 300, y: 664, s: 1.03, f: 1, idle: ["03", "20", "09"], cheer: "10" },
  { id: "petra", x: 1146, y: 640, s: 0.82, f: -1, idle: ["01", "06", "09"], cheer: "16" },
  { id: "betto", x: 1000, y: 664, s: 0.98, f: -1, idle: ["20", "10", "09"], cheer: "07" }
];
const pics = new Map();
function pic(src) {
  if (!pics.has(src)) { const i = new Image(); i.src = `${src}?v=578`; pics.set(src, i); }
  const i = pics.get(src);
  return i.complete && i.naturalWidth ? i : null;
}

const W = 1280, H = 720, K = W / 1344; // the war room painting is 1344 wide
// General Blackpaw's six war room poses. Each is the whole room painted again (assets/briefing/room_<pose>.webp), lined up so only he moves.
// lip = his closed mouth from left to right, chin = the bottom of his jaw from right to left, hinge = 1 opens only at the right end, 0 opens in the middle.
const DOG = {
  cross: { lip: [[660.2, 209.3], [667.1, 212.8], [679.4, 208.4], [695.9, 205.7], [709.5, 209.5], [714.5, 213.4]], chin: [[713.4, 217.5], [706.8, 222.9], [693.1, 226.0], [679.4, 224.3], [668.5, 218.8]], eyes: [[666.3, 155.0], [712.3, 156.7]], hinge: 0.6 },
  screen: { lip: [[666.2, 210.6], [671.1, 213.4], [684.8, 212.0], [704.0, 208.4], [714.9, 211.2], [721.0, 216.1]], chin: [[719.9, 220.2], [712.2, 225.7], [698.5, 229.0], [684.8, 225.7], [673.9, 218.8]], eyes: [[671.7, 157.2], [717.1, 160.0]], hinge: 0.6 },
  lean: { lip: [[641.5, 249.0], [649.7, 255.0], [662.8, 252.2], [672.4, 250.3], [683.4, 252.2], [696.8, 255.0], [705.3, 249.0]], chin: [[696.2, 260.5], [684.7, 265.9], [672.4, 267.3], [660.1, 265.4], [650.5, 260.5]], eyes: [[646.9, 184.6], [699.2, 186.0]], hinge: 0 },
  heart: { lip: [[641.1, 213.4], [646.6, 217.5], [657.5, 209.3], [673.9, 202.4], [690.4, 209.3], [700.0, 216.6], [705.4, 213.4]], chin: [[698.6, 220.2], [690.4, 223.8], [673.9, 226.0], [657.5, 223.8], [648.7, 219.9]], eyes: [[648.7, 158.0], [698.6, 158.0]], hinge: 0 },
  explain: { lip: [[638.3, 209.3], [646.5, 218.3], [657.4, 221.6], [672.5, 216.6], [687.6, 220.2], [699.9, 216.6], [710.8, 205.1]], chin: [[704.5, 224.3], [690.3, 235.3], [673.9, 238.6], [657.4, 234.7], [643.2, 223.2]], eyes: [[645.9, 164.9], [696.6, 164.1]], hinge: 0 },
  table: { lip: [[682.5, 187.3], [686.1, 196.9], [695.7, 206.5], [709.4, 212.8], [727.2, 215.6], [736.8, 217.5], [741.7, 218.3]], chin: [[740.9, 224.3], [731.3, 231.2], [717.6, 232.5], [703.9, 227.1], [692.9, 216.1], [684.2, 198.3]], eyes: [[700.6, 156.4], [745.8, 161.9]], hinge: 0.7 },
};
const rooms = {}, sharp = (n) => { const i = rooms[n] || (rooms[n] = hiPic(`assets/briefing/${n}.webp?v=578`)); return i.complete && i.naturalWidth ? i : null; };
const roomOf = (p) => sharp(`room_${p}`);
// Which pose goes with which line. A line that isn't here keeps the pose he is in.
const ACT = {
  brief_1_1: "table", brief_1_2: "screen", tower_1_4: "explain", brief_1_3: "heart", brief_2_1: "screen", brief_2_2: "lean", tower_2_5: "table", brief_2_3: "cross",
  tower_mind_2: "cross", brief_3_1: "heart", brief_3_2: "lean", tower_3_7: "screen", brief_3_3: "explain", brief_4_1: "cross", tower_4_4: "explain", brief_4_3: "lean", brief_4_4: "table",
  brief_climb_1: "cross", brief_climb_2: "table", brief_climb_3: "explain", brief_5_1: "screen", brief_5_2: "cross", tower_5_1: "explain", brief_5_3: "lean",
  brief_6_1: "explain", brief_6_2: "screen", brief_6_3: "lean", tower_6_6: "cross", brief_7_1: "table", brief_7_2: "cross", brief_7_3: "screen", tower_7_5: "explain",
  brief_8_2: "lean", tower_8_6: "heart", brief_end_1: "heart"
};

export class Briefing {
  constructor(canvas) { this.canvas = canvas; this.t = 0; this.beatT = 0; this.show = null; this.num = 1; this.scene = new StoryScene(); this.dog = "table"; roomOf("table"); }

  // num = level number, or "end" for the finale
  open(num) {
    this.num = num; this.t = 0; this.show = null; this.showT = 0; this.key = num;
    this.dog = this.dogWas = (BRIEFINGS[num] || []).map((b) => ACT[b.id]).find(Boolean) || "table"; this.dogT = 9;
    for (const b of BRIEFINGS[num] || []) if (ACT[b.id]) roomOf(ACT[b.id]);
    sharp("room_screen_arm"); sharp("room_explain_arm");
    if ((BRIEFINGS[num] || []).some((b) => b.thugs)) ["thugs_big", "thugs_free_big"].forEach((n) => pic(`assets/story/${n}.webp`));
    for (const b of BRIEFINGS[num] || []) if (b.show) pic(TARGETS[b.show][1]);
    for (const h of SQUAD) for (const n of [...h.idle, h.cheer]) loadPlanted(h.id, n);
    for (const b of BRIEFINGS[num] || []) if (b.pose) { loadPlanted(b.who, b.pose); loadClose(b.who, b.pose); }
    this.scene.preload(BRIEFINGS[num] || []); this.fresh = true;
    if (num !== "end" && num !== "rescue" && num !== "cockpit") pic(num === "climb" ? CLIMB_PIC : `assets/cards/level_${num}.webp`);
  }

  beat(b) {
    this.b = b; this.beatT = 0; this.n = (this.n || 0) + 1;
    if (ACT[b.id] && ACT[b.id] !== this.dog) { this.dogWas = this.dog; this.dog = ACT[b.id]; this.dogT = 0; }
    if (b.show && b.show !== this.show) { this.show = b.show; this.showT = 0; sound.playUiSelect(); }
    if (b.who === "all") sound.playCutSlam(true);
    if (b.who === "vespera") sound.playStatic(1.2, 0.6);
    const list = BRIEFINGS[this.key] || [], next = list[list.indexOf(b) + 1]; this.scene.hold = Boolean(next && next.scene === "tower" && next.who === "cockatoo"); // about to cut to his close-up: the camera waits
    if (b.scene) this.scene.start(b, this.fresh || !this.wasScene);
    this.wasScene = Boolean(b.scene); this.fresh = false;
  }

  // How long a line stays up if nobody presses anything. He always gets to finish what he is saying, then takes a breath.
  // audible = there is a voice to listen to. Without one it stays up long enough to read.
  done(talking, audible = true) {
    if (this.b.cut) return this.beatT > 1 && ((this.spoke && !talking) || this.beatT > 12);
    if (talking && audible) return this.beatT > 45;
    if (this.b.hold && this.beatT < this.b.hold) return false;
    const read = this.b.who === "all" ? 2.3 : 1.3 + this.b.text.length * 0.05;
    if (this.spoke && audible) return this.quietT > 0.55 && this.beatT > 1.6;
    return this.beatT > read;
  }

  update(dt, talking) { this.t += dt; this.beatT += dt; this.quietT = talking ? 0 : (this.quietT || 0) + dt; this.showT += dt; this.dogT += dt; this.spoke = talking || (this.beatT > 0.1 && this.spoke); }

  draw(assets, time, talking) {
    const c = this.canvas, dpr = Math.min(2, (c.clientWidth || W) * (window.devicePixelRatio || 1) / W) > 1.2 ? 2 : 1;
    if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
    const ctx = c.getContext("2d"), b = this.b;
    if (!b) return;
    const cheer = b.who === "all", open = talking ? talkOpen(time) : 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0b0d11"; ctx.fillRect(0, 0, W, H);
    if (b.scene) {
      this.scene.draw(ctx, b, this.beatT, time, open);
      if (b.scene === "card") return;
      if (b.thugs) this.thugs(ctx, assets, b.thugs, this.beatT, time);
      const shade = ctx.createLinearGradient(0, 540, 0, H); if (!cheer && this.words === false) ctx.globalAlpha = 0; shade.addColorStop(0, "rgba(6,8,12,0)"); shade.addColorStop(0.5, "rgba(6,8,12,0.72)"); shade.addColorStop(1, "rgba(6,8,12,0.94)");
      ctx.fillStyle = shade; ctx.fillRect(0, 540, W, 180); ctx.globalAlpha = 1;
      if (cheer) this.shout(ctx, b.text); else if (this.words !== false) this.caption(ctx, b);
      const f0 = Math.max(0, 1 - this.t / 0.45); if (f0 > 0) { ctx.fillStyle = `rgba(0,0,0,${f0})`; ctx.fillRect(0, 0, W, H); }
      return;
    }
    // Cut to whoever is talking: a new line, a new shot, so nobody is seen snapping from one pose to another.
    const near = this.closeOn(b);
    if (near && this.closeUp(ctx, b, near, open)) { this.finish(ctx, b, cheer); return; }
    ctx.save();
    // General Blackpaw gets a wide shot when he points at things and a close one when he talks to them. Shakes on the cheer.
    const tight = b.who === "blackpaw" && ["cross", "lean", "heart"].includes(this.dog) && this.dogT > 0.16;
    this.cam = tight ? [645, this.dog === "lean" ? 128 : 78, 1.7] : b.who === "blackpaw" ? [690, 250, 1.07] : cheer ? [640, 400, 1.02] : b.who === "vespera" ? [1025, 280, 1.5] : [640, 360, 1];
    const [cx, cy, z] = this.cam, kick = cheer ? Math.max(0, 1 - this.beatT / 0.6) * 9 : 0;
    ctx.translate(cx + (Math.random() - 0.5) * kick, cy + (Math.random() - 0.5) * kick); ctx.scale(z, z); ctx.translate(-cx, -cy);

    const was = roomOf(this.dogWas), next = roomOf(this.dog), mix = next ? Math.min(1, this.dogT / 0.16) : 0, room = mix >= 1 ? next : was || next;
    if (room) {
      ctx.save(); ctx.scale(K, K); ctx.drawImage(room, 0, 0, 1344, 756);
      if (mix > 0 && mix < 1) { ctx.globalAlpha = mix; ctx.drawImage(next, 0, 0, 1344, 756); ctx.globalAlpha = 1; } // a quick dissolve from one pose to the next
      else if (room === next) this.face(ctx, room, DOG[this.dog], b.who === "blackpaw" || cheer ? open : 0, time, this.dog);
      // the hologram city breathes
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(675, 610); ctx.scale(1, 0.42);
      const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 400); g.addColorStop(0, `rgba(255,150,50,${0.2 + Math.sin(time * 3) * 0.07 + Math.random() * 0.03})`); g.addColorStop(1, "rgba(255,120,30,0)");
      ctx.fillStyle = g; ctx.fillRect(-400, -400, 800, 800);
      ctx.restore();
    }
    this.screen(ctx, 84, 128, 372, 240, time, "left");
    this.screen(ctx, 850, 150, 350, 262, time, "right");
    // his arm goes in front of the screens: [picture, x, y, width, height] in the painting
    const reach = mix >= 1 && { screen: ["room_screen_arm", 790, 120, 200, 220], explain: ["room_explain_arm", 410, 310, 120, 130] }[this.dog], arm = reach && sharp(reach[0]);
    if (arm) ctx.drawImage(arm, reach[1] * K, reach[2] * K, reach[3] * K, reach[4] * K);
    SQUAD.forEach((h, i) => this.hero(ctx, assets, h, i, time, cheer, cheer || b.who === h.id ? open : 0));
    ctx.restore();

    this.finish(ctx, b, cheer);
  }

  // Head and shoulders of one of the squad, with the war room out of focus behind.
  closeOn(b) { const h = SQUAD.find((q) => q.id === b.who); return h && b.pose && hasClose(h.id, b.pose) ? h : null; }
  closeUp(ctx, b, h, open) {
    if (!loadClose(h.id, b.pose)) return false;
    const room = roomOf(this.dog), c = this.soft || (this.soft = document.createElement("canvas")), left = h.f > 0;
    if (room) {
      c.width = 128; c.height = 72; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; const q = room.naturalWidth / 1344; g.drawImage(room, (left ? 0 : 560) * q, 60 * q, 784 * q, 441 * q, 0, 0, 128, 72);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; for (let i = 0; i < 4; i++) { ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(c, (i % 2) * 14 - 24, (i >> 1) * 14 - 24, W + 48, H + 48); } ctx.globalAlpha = 1;
    }
    const g = ctx.createRadialGradient(left ? 520 : 760, 280, 60, left ? 520 : 760, 320, 820); g.addColorStop(0, "rgba(255,190,110,0.16)"); g.addColorStop(1, "rgba(6,8,14,0.72)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    return drawTalker(ctx, h.id, b.pose, left ? 520 : 760, 724, 690, h.f, open);
  }

  finish(ctx, b, cheer) {
    // bottom shade, then the line
    const sh = ctx.createLinearGradient(0, 470, 0, H); sh.addColorStop(0, "rgba(6,8,12,0)"); sh.addColorStop(0.5, "rgba(6,8,12,0.72)"); sh.addColorStop(1, "rgba(6,8,12,0.95)");
    ctx.globalAlpha = !cheer && this.words === false ? 0.3 : 1; ctx.fillStyle = sh; ctx.fillRect(0, 470, W, 250); ctx.globalAlpha = 1;
    if (cheer) this.shout(ctx, b.text); else if (this.words !== false) this.caption(ctx, b);
    if (b.role) this.nameCard(ctx, b);
    ctx.textAlign = "left"; ctx.font = "900 15px Inter, sans-serif"; ctx.fillStyle = "#ffc845";
    ctx.fillText(this.num === "end" ? "WAR ROOM // MISSION COMPLETE" : `WAR ROOM // ${{ climb: "LEVEL 7 BRIEFING", showdown: "LEVEL 14 BRIEFING", 3: "HARBOR BRIEFING", 7: "CITY HALL BRIEFING" }[this.num] || `LEVEL ${{ 4: 6, 5: 8, 6: 9, 8: 13 }[this.num] || this.num} BRIEFING`}`, 34, 38);
    const f = Math.max(0, 1 - this.t / 0.45); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  // Who is this? A name card that slams in on the empty side of the picture.
  nameCard(ctx, b) {
    const [name, color] = NAMES[b.who], h = SQUAD.find((q) => q.id === b.who), right = !h || h.f > 0, k = Math.min(1, Math.max(0, this.beatT - 0.12) / 0.22), e = 1 - (1 - k) ** 3; if (k <= 0) return;
    ctx.save(); ctx.font = "400 46px CutHeadline, Impact, sans-serif"; const nw = ctx.measureText(name).width; ctx.font = "800 19px Inter, sans-serif"; const w = Math.max(nw, ctx.measureText(b.role).width) + 56, x = !h ? (this.words !== false ? 44 : (W - w) / 2) - (1 - e) * 900 : right ? W - w - 44 + (1 - e) * 700 : 44 - (1 - e) * 700, y = h || this.words !== false ? 432 : 588; // above the words, when there are words
    ctx.fillStyle = "rgba(8,10,16,0.88)"; ctx.beginPath(); ctx.moveTo(x + 14, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 14, y + 108); ctx.lineTo(x, y + 108); ctx.closePath(); ctx.fill(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x + 14, y); ctx.lineTo(x + 24, y); ctx.lineTo(x + 10, y + 108); ctx.lineTo(x, y + 108); ctx.closePath(); ctx.fill();
    ctx.textAlign = "left"; ctx.font = "400 46px CutHeadline, Impact, sans-serif"; ctx.fillStyle = color; ctx.fillText(name, x + 32, y + 56); ctx.font = "800 19px Inter, sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText(b.role, x + 30, y + 88); ctx.restore();
  }

  // "See the red eyes on those thugs?" Three of them step out of the dark, eyes first. On the next line they snap out of it.
  // Drawn from their own large pictures (tools/upscale), because the gameplay sheets go soft at this size. The small ones only step in while those load.
  thugs(ctx, assets, how, t, time) {
    const bigBad = pic("assets/story/thugs_big.webp"), bigFree = pic("assets/story/thugs_free_big.webp");
    ctx.imageSmoothingQuality = "high";
    const k = (a, len) => { const q = Math.min(1, Math.max(0, (t - a) / len)); return q * q * (3 - 2 * q); }, red = how === "red", dark = red ? k(2.2, 0.5) : 1;
    if (dark <= 0) return;
    ctx.fillStyle = `rgba(6,6,14,${0.66 * dark})`; ctx.fillRect(0, 0, W, H);
    const wake = red ? 0 : k(2.9, 0.3); // he says "bring them down, and they snap out of it"
    if (wake > 0) { const g = ctx.createRadialGradient(640, 330, 20, 640, 330, 620); g.addColorStop(0, `rgba(120,255,160,${0.34 * wake})`); g.addColorStop(1, "rgba(60,220,110,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    [["henchBoomer", 300, 610, 1.95, 0.35], ["henchLynx", 1020, 610, 1.95, 0.55], ["henchWolf", 640, 640, 2.35, 0]].forEach(([sheet, x, y, s, late], i) => {
      const eyes = red ? k(2.55 + late * 0.8, 0.2) : 1, lit = red ? k(3.15 + late, 0.7) : 1, near = red ? 0.94 + 0.06 * k(2.4, 3) : 1;
      if (wake > 0.5) {
        const p = Math.max(0, t - 3 - i * 0.12), hop = Math.abs(Math.sin(p * 7.5)), up = hop > 0.25;
        ctx.save(); ctx.translate(x, y - hop * 46); const q = s / 0.88 / 2.7, ok = bigFree ? (ctx.drawImage(bigFree, (i * 2 + (up ? 1 : 0)) * 605, 0, 605, 648, -302.5 * q, -642.6 * q, 605 * q, 648 * q), true) : drawCheer(ctx, sheet, up ? 1 : 0, s); ctx.restore(); if (ok) return;
      }
      const flip = i === 1 ? -1 : 1, breathe = 1 + Math.sin(time * 2.2 + i) * 0.008;
      // painted on its own first, so he can be blacked out until the light finds him
      const c = this.thugPic || (this.thugPic = document.createElement("canvas")), N = 640; c.width = c.height = N; const g = c.getContext("2d");
      if (bigBad) { g.save(); g.imageSmoothingQuality = "high"; g.translate(N / 2, N - 24); g.scale(flip * s / 2.5, s / 2.5); g.drawImage(bigBad, i * 640, 0, 640, 640, -320, -610, 640, 640); g.restore(); }
      else assets.drawSpriteFrame(g, sheet, "walk1", N / 2, N - 24, { facing: flip, scale: s, bare: true });
      g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(5,5,14,${(0.97 - 0.75 * lit).toFixed(2)})`; g.fillRect(0, 0, N, N); g.globalCompositeOperation = "source-over";
      ctx.save(); ctx.translate(x, y); ctx.scale(near, near * breathe); ctx.drawImage(c, -N / 2, -N + 24);
      const glow = eyes * (1 - wake) * (0.9 + Math.sin(time * 9 + i) * 0.1);
      if (glow > 0) { ctx.scale(flip * s, s); ctx.globalAlpha = glow; drawEyes(ctx, sheet, { x: 256, y: 0 }, -128, -244); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = glow * 0.8; drawEyes(ctx, sheet, { x: 256, y: 0 }, -128, -244); }
      ctx.restore();
    });
    if (wake > 0 && this.cheered !== this.n) { this.cheered = this.n; sound.playFreed(true); }
    if (wake > 0) [300, 1020, 640].forEach((x, i) => drawConfetti(ctx, x, 330, t - 3 - i * 0.12, i + 3, 640, 34));
  }

  // Blackpaw's jaw drops with the words, and he blinks now and then.
  face(ctx, room, dog, open, time, name) {
    if (name && faceOver(ctx, `blackpaw${name}`, open)) return;
    const { lip, chin, eyes, hinge } = dog, x0 = lip[0][0], wide = lip[lip.length - 1][0] - x0;
    const curve = (pts, more) => { if (more) ctx.lineTo(...pts[0]); else { ctx.beginPath(); ctx.moveTo(...pts[0]); } for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); ctx.lineTo(...pts[pts.length - 1]); };
    if (open > 0.03) {
      const d = open * 11, at = (x) => { const q = Math.min(1, Math.max(0, (x - x0) / wide)); return Math.sin(Math.PI * q) ** 0.7 * (1 - hinge) + Math.min(1, q * 1.8) * hinge * (q > 0.94 ? 0.7 : 1); };
      const drop = ([x, y]) => [x, y + d * at(x)], low = lip.map(drop), back = [...low].reverse(), jaw = chin.map(([x, y]) => [x, y + d + 1]);
      // the lower jaw, slid down
      ctx.save(); curve(low); curve(jaw, true); ctx.closePath(); ctx.clip();
      const top = Math.min(...lip.map((p) => p[1])) - 3, h = Math.max(...chin.map((p) => p[1])) - top + 4; ctx.drawImage(room, x0 - 4, top, wide + 8, h, x0 - 4, top + d, wide + 8, h); ctx.restore();
      // the inside of the mouth
      ctx.save(); curve(lip); curve(back, true); ctx.closePath(); ctx.fillStyle = "#3a0d10"; ctx.fill(); ctx.clip();
      const mx = x0 + wide * (0.5 + hinge * 0.22), my = low[low.length >> 1][1]; ctx.fillStyle = "#c4575c"; ctx.beginPath(); ctx.ellipse(mx, my + 1.5, wide * 0.24, d * 0.42, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    if (time % 3.7 < 0.13) { ctx.fillStyle = "#70401f"; for (const [x, y] of eyes) { ctx.beginPath(); ctx.ellipse(x, y, 11, 6.5, 0.03, 0, 7); ctx.fill(); } }
  }

  screen(ctx, x, y, w, h, time, side) {
    ctx.save();
    ctx.fillStyle = "#14181d"; ctx.beginPath(); ctx.roundRect(x - 12, y - 12, w + 24, h + 24, 12); ctx.fill();
    ctx.strokeStyle = "#56616b"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#2c343c"; ctx.fillRect(x + w * 0.5 - 14, y - 60, 28, 50); // hangs from the pipes
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = "#06222b"; ctx.fillRect(x, y, w, h);
    let label = "ELLAY";
    if (side === "left") {
      const img = pic(this.num === "climb" ? CLIMB_PIC : this.num === "end" ? "assets/cards/level_8.webp" : `assets/cards/level_${this.num}.webp`);
      if (img) { const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * (1.03 + Math.sin(time * 0.4) * 0.03); ctx.drawImage(img, x + w / 2 - img.naturalWidth * s / 2, y + h / 2 - img.naturalHeight * s / 2, img.naturalWidth * s, img.naturalHeight * s); }
      label = this.num === "end" ? "ELLAY: LIBERATED" : "";
    } else {
      ctx.strokeStyle = "rgba(92,238,255,0.2)"; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < w; i += 29) { ctx.moveTo(x + i, y); ctx.lineTo(x + i, y + h); }
      for (let i = 0; i < h; i += 29) { ctx.moveTo(x, y + i); ctx.lineTo(x + w, y + i); }
      ctx.stroke();
      const t = this.show && TARGETS[this.show], img = t && pic(t[1]);
      if (img) {
        const s = Math.min((h - 44) / img.naturalHeight, (w - 30) / img.naturalWidth), iw = img.naturalWidth * s, ih = img.naturalHeight * s, cut = Math.min(1, this.showT / 0.35);
        if (t[2]) { // a live broadcast fills the screen, with a bad picture
          const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), jump = Math.random() < 0.08 ? (Math.random() - 0.5) * 26 : 0;
          ctx.drawImage(img, x + (w - img.naturalWidth * k) / 2 + jump, y + (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
          ctx.fillStyle = `rgba(150,90,255,${0.1 + Math.random() * 0.06})`; ctx.fillRect(x, y, w, h); label = `ON AIR: ${t[0]}`;
        } else { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h * cut); ctx.clip(); ctx.drawImage(img, x + (w - iw) / 2, y + h - 6 - ih, iw, ih); ctx.restore();
        label = `TARGET: ${t[0]}`; }
      } else label = this.num === "end" ? "ALL CLEAR" : "SYNDICATE WATCH";
    }
    ctx.fillStyle = side === "left" ? "rgba(6,34,43,0.85)" : "rgba(120,20,14,0.9)"; if (label) ctx.fillRect(x, y, w, 30);
    ctx.fillStyle = "#fff"; ctx.font = "900 15px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText(label, x + w / 2, y + 21);
    ctx.fillStyle = "rgba(0,0,0,0.16)"; for (let i = 0; i < h; i += 4) ctx.fillRect(x, y + i, w, 1.4);
    ctx.fillStyle = "rgba(160,240,255,0.10)"; ctx.fillRect(x, y + ((time * 70) % (h + 50)) - 50, w, 40);
    ctx.restore();
  }

  hero(ctx, assets, h, i, time, cheer, open) {
    const hop = cheer ? Math.abs(Math.sin(this.beatT * 8.5 + i * 0.9)) * 30 : 0; // only a cheer gets anybody off the ground
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.ellipse(h.x, h.y + 3, 66, 10, 0, 0, 7); ctx.fill();
    // Listeners shift pose now and then, always between two lines, and never all at once. Their feet stay put.
    const n = cheer ? h.cheer : this.b.who === h.id && this.b.pose ? this.b.pose : h.idle[((this.n + i) >> 1) % h.idle.length];
    if (!drawPlanted(ctx, h.id, n, h.x, h.y - hop, h.s, h.f, open)) drawPlanted(ctx, h.id, h.idle[0], h.x, h.y - hop, h.s, h.f, 0);
    ctx.restore();
  }

  caption(ctx, b) {
    const [who, color] = NAMES[b.who], name = b.radio ? `${who}, PRIVATE CHANNEL` : who;
    ctx.textAlign = "left"; ctx.font = "900 19px Inter, sans-serif"; ctx.fillStyle = color; const low = b.scene ? 34 : 0; ctx.fillText(name, 180, 592 + low);
    ctx.font = "600 25px Inter, sans-serif"; ctx.fillStyle = "#fff";
    let row = "", y = 626 + low;
    for (const w of b.text.split(" ")) { const t = row ? `${row} ${w}` : w; if (ctx.measureText(t).width > 920) { ctx.fillText(row, 180, y); row = w; y += 32; } else row = t; }
    ctx.fillText(row, 180, y);
  }

  shout(ctx, text) {
    const s = 1 + Math.max(0, 1 - this.beatT / 0.16) * 1.3;
    ctx.save(); ctx.translate(W / 2, 610); ctx.scale(s, s); ctx.rotate(-0.025);
    let size = 74; ctx.textAlign = "center";
    do { ctx.font = `italic 900 ${size}px Anton, Inter, sans-serif`; size -= 4; } while (ctx.measureText(text).width > 1130);
    ctx.lineJoin = "round"; ctx.lineWidth = 16; ctx.strokeStyle = "#1a0a08"; ctx.strokeText(text, 0, 24); ctx.fillStyle = "#ffd23f"; ctx.fillText(text, 0, 24);
    ctx.restore();
  }
}
