# HANDOFF: read this first

> **This is the current game: v3.0.02, "The Radio Tower".** It is what is on GitHub and on the live site. The version before it v2.3.00, is commit `7972df9`. The helmet backstory version was dropped.


## v3.0.35 The Feathernator

- The fight is in `js/mech.js` (bodies, moves, Caliban), `js/mechcrew.js` (opening movie, triggers and ammunition, Betto's bathtub, Blackpaw's beacon, arms that come off, radio chatter) and `js/mechlines.js` (what they shout).
- Left trigger = Socrates (6 rockets), right trigger = Petra (44 shells), RB / E = the bomb on the head. `FULL` and `GAP` in `mechcrew.js`. Betto has to leave the picture to fetch more.
- His joints take no damage until the beacon goes up after about 20 seconds. `INTRO` = the timing of the opening.
- `js/bricks.js`: the street has no end. Buildings are made when you get close and remembered with their holes. `drawFront` = ruins in front of the camera.
- Cockpit scenes: `SEAT()` in `js/briefing.js`, `seat()` and `ROOMS` in `js/tower.js`. New art script: tools are not in the repo, pictures are in `assets/mech` and `assets/story`.

## v3.0.34 The squad tells the story

- Briefings are a conversation now (`js/briefing.js`): Betto asks, Petra has the intel, Socrates knows the machines, the Captain decides, Blackpaw opens and says what matters. Name cards in the first briefing: `WHO(line, "ROLE")`.

## v3.0.33 The Showdown

- New Level 12: two giant robots fight in the city. `js/mech.js` (fight, `JOINTS`, `CORE`, `HOLDS` = how far his bar drops per limb) and `js/bricks.js` (buildings that break block by block). Art in `assets/mech/`. Player 1 drives, players 2 to 4 take the cannon, fist and plane.
- New story: the tower hacks Caliban's private channel. `js/briefing.js` (`CAL()` = Caliban on the radio, `PX()` = a painting from `assets/story/`), `js/tower.js`.
- Grappling hook, two per skyscraper (`js/highrise.js`). Boat chase: smaller boats, ramps, saved crew swim or fly off (`js/boatrun.js`). Storm: thunder clips `assets/sfx/thunder_*.mp3`, green glow (`js/storm.js`).

### Lines still to record (captions show until then)

- Betto | `s2_2_2` | Is that Caliban? He sounds bossy even when he whispers.
- Betto | `s2_3_3` | A really, really big chicken?
- Betto | `s2_7_3` | So we can't turn it off?
- Betto | `s2_9_5` | It's YOU, Captain! It's a giant YOU!
- Betto | `s2_c_2` | That's not a building. That's a KITTY. That's a really big, really angry KITTY.
- Betto | `s2_e_2` | They're using his robot to fix the houses!
- Betto | `s2_r_1` | It's the guys we saved! They came back for US!
- Betto | `s3_1_1` | I have a question! Who's Caliban, and why is he so mad at buildings?
- Betto | `s3_1_4` | Why do his guys all have red eyes? Are they tired?
- Betto | `s3_2_2` | Can the whip reach me if I stand really, really still?
- Betto | `s3_3_1` | I like her voice. It makes me sleepy.
- Betto | `s3_3_3` | Ooh, what are the pretty red lights for?
- Betto | `s3_4_2` | Is there anything in there that WON'T hurt me?
- Betto | `s3_5_1` | Who's the angry one with all the dynamite?
- Betto | `s3_5_4` | And if the floor lights up?
- Betto | `s3_6_1` | What's a time rift?
- Betto | `s3_7_2` | How do I shoot a guy who's all shield?
- Betto | `s3_9_2` | Please, somebody tell me we have a plan.
- Betto | `s3_c_2` | Then how do we get up to the hover bikes?
- Betto | `s4_0_1` | Do I get a robot arm too? What do I get? Is that a BATHTUB?
- Betto | `s4_behind_1` | Behind you! No, the other behind you!
- Betto | `s4_behind_2` | Captain! Turn around! Turn AROUND!
- Betto | `s4_cat_1` | Uh, guys? Who ordered the giant cat?
- Betto | `s4_fetch_1` | I'm on it! What was it again?
- Betto | `s4_fetch_2` | Back in a second! Nobody win without me!
- Betto | `s4_fetch_3` | Going shopping! Anybody want a snack?
- Betto | `s4_heavy_1` | I got the big one! It's heavy! Is it supposed to tick?
- Betto | `s4_heavy_2` | Mega bomb coming through! Don't sneeze!
- Betto | `s4_hide_t_1` | I shot him! He went CLANG! Is that good?
- Betto | `s4_hit_t_1` | What do you call a robot with bad knees? Anything you want, he can't catch you!
- Betto | `s4_hit_t_2` | I'm helping! Am I helping?
- Betto | `s4_hit_t_3` | What do you call a giant cat? Um. SIR?
- Betto | `s4_hit_t_4` | Why did the robot cross the road? Because we threw him!
- Betto | `s4_hit_t_5` | I shot the orange thing! It was the good orange thing, right?
- Betto | `s4_load_c_1` | Bomb's in the hat! I repeat, there's a bomb in your hat!
- Betto | `s4_load_c_2` | Head's loaded, Captain! That sounded better in MY head!
- Betto | `s4_load_p_1` | Bullets for Petra! Sign here!
- Betto | `s4_load_p_2` | Fresh bullets! They're still warm!
- Betto | `s4_load_s_1` | Rockets for the Sergeant! Pointy side out, right?
- Betto | `s4_load_s_2` | Special delivery! No tipping! The robot might fall over!
- Caliban | `mech_cal_1` | You built a toy? How adorable. I built a throne that walks!
- Caliban | `mech_cal_2` | That was my FAVORITE arm!
- Caliban | `mech_cal_3` | I don't need arms to crush you!
- Caliban | `mech_cal_4` | I can do this on ONE LEG!
- Caliban | `mech_cal_5` | Legs are for peasants!
- Caliban | `mech_cal_6` | No! NO! This city is MINE!
- Caliban | `s2_9_1` | You thought THAT was my throne? That was a CHAIR. THIS is my throne!
- Caliban | `s2_e_3` | This is humiliating.
- Caliban, on the radio | `cal_whisper_2` | Where is my water, Gator?
- Caliban, on the radio | `cal_whisper_3` | Faster with those legs!
- Caliban, on the radio | `cal_whisper_4` | Hotter, Ratchet. Hotter!
- Caliban, on the radio | `cal_whisper_5` | Is the head ready yet?
- Caliban, on the radio | `cal_whisper_6` | Soon, my pets. Soon.
- Caliban, on the radio | `cal_whisper_7` | Fire up the furnace. It is time.
- Caliban, on the radio | `s2_2_1` | Gator? It's me. Yes, on the private channel. My furnace runs hot. I want every drop of cooling water in that subway by Friday.
- Caliban, on the radio | `s2_3_1` | Fang, where is my steel? I want the legs FIRST. Forty stories do not stand up by themselves.
- Caliban, on the radio | `s2_4_1` | Ratchet, melt the whole harbor if you must. I want armor no bird can peck through.
- Caliban, on the radio | `s2_6_2` | Sleep, my pets. Lift. Weld. Build. Your emperor is almost ready.
- Caliban, on the radio | `s2_8_1` | Did you enjoy my little show? Oh, I knew you were listening. I WANTED you to hear the end coming.
- Caliban, on the radio | `s2_c_3` | When it wakes, I will burn this city down to the ground. And then I will build it back up. In MY image.
- Captain | `s3_7_1` | Then we knock it down.
- Captain | `s4_0_3` | Everything we love is standing on these streets. So nobody gets past us. Not tonight.
- Captain | `s4_bomb_1` | Hats off, Caliban!
- Captain | `s4_bomb_2` | This one's from all of Ellay!
- Captain | `s4_dry_c_1` | No bomb in the hat! Betto, I need another one!
- Captain | `s4_hide_c_1` | He's got to have a weak spot. Find me his joints!
- Captain | `s4_limb_1` | One less thing to hit us with!
- Captain | `s4_limb_2` | It's coming off! Don't let up!
- Captain | `s4_seen_1` | There! The orange! Hit everything that glows!
- General Blackpaw | `s2_e_4` | You wanted to rebuild it, Your Majesty. So sweep.
- General Blackpaw | `s4_beacon_1` | Hold on, squad. I'm lighting him up.
- Petra | `s2_2_3` | That's the private channel. He doesn't know we're on it. So what does one cat need a furnace that big for?
- Petra | `s2_3_2` | Legs? What's forty stories tall and has LEGS?
- Petra | `s2_6_3` | That's it. That's the voice in their heads. One more push and we can jam it.
- Petra | `s2_7_2` | He moved the signal. It isn't in a studio anymore. It's inside the robot.
- Petra | `s2_c_1` | I followed the signal to a foundry that isn't on any map. You all need to see this.
- Petra | `s2_e_1` | Look at their eyes. All of them. He's out of their heads for good.
- Petra | `s3_1_2` | He's a cat with an army and the only radio station in town. It used to be this one. Radio Free Wasteland. Everybody in Ellay could hear it.
- Petra | `s3_1_5` | That's Caliban's voice in their heads, Betto. He talks, and they obey.
- Petra | `s3_1_6` | He's got a second channel, too. A private one. That's where the real orders go out.
- Petra | `s3_2_1` | CABLE-WHIP TARANTULA is halfway in. Eight legs, one whip, no manners.
- Petra | `s3_3_2` | That's the trick, Betto. That show is how he gets in their heads.
- Petra | `s3_3_4` | Those are flares. They mean airstrike. See red, move your tail. And SPARKS-WELDER WASP is up in the cranes.
- Petra | `s3_4_1` | Grab the TUNING COIL while you're at it. With that I can trace his signal to whatever he's building.
- Petra | `s3_5_2` | DR. PINFEATHER. Loves dynamite, hates everybody. He's wired the whole bridge to blow.
- Petra | `s3_6_3` | MORTAR-BACK THE TORTOISE has the far gate. When he starts shelling, keep moving and don't stop.
- Petra | `s3_7_3` | You don't. Get behind him. Or use a bomb. A bomb is always nice.
- Petra | `s3_8_1` | Every goon with a jetpack is covering him. Climb, dive, keep firing. If one gets behind you, hold back and swing around.
- Petra | `s3_9_1` | He's walking on the city. Everything we freed is under his feet.
- Petra | `s3_c_1` | So that's what the thugs are for. They're asleep, and they're building it for him.
- Petra | `s3_c_4` | Hooks on chains. Grab one when it swings at you, let go, catch the next. It's a trapeze, with dynamite.
- Petra | `s4_0_5` | Finally, a gun that goes with my hair.
- Petra | `s4_back_p_1` | Did you miss me? Of course you did.
- Petra | `s4_dry_p_1` | I'm empty! Betto, sweetie, bullets!
- Petra | `s4_dry_p_2` | Click? I don't do click. Reload me!
- Petra | `s4_hide_p_1` | I'm hitting him and nothing's happening!
- Petra | `s4_hide_q_1` | I can't see them. It's all smoke and armor out here!
- Petra | `s4_hit_p_1` | That's working! Keep him still!
- Petra | `s4_hit_p_2` | Right in the shoulder pad. Those are SO last century.
- Petra | `s4_hit_p_3` | He felt that one!
- Petra | `s4_off_p_1` | Excuse me! That was attached! Fine. I fly better alone!
- Socrates | `s2_4_2` | Steel, cooling water, armor plate. He's not running a radio station. He's building something.
- Socrates | `s2_6_1` | Signal board's in. Now we can hear everything he tells them. Even the quiet part.
- Socrates | `s2_7_1` | Good news and bad news. The tower can jam him now. But only for a minute.
- Socrates | `s2_9_4` | Remember how I kept asking you for spare parts?
- Socrates | `s2_9_6` | I call him the FEATHERNATOR. Captain, you're in the head. I've got the left arm, Petra's got the right. Betto, you bring the ammo.
- Socrates | `s2_c_5` | He's got a giant robot. You know what I've got? Forty years of spare parts.
- Socrates | `s2_r_2` | Fight with honor, kid. Sometimes it comes back with a helicopter.
- Socrates | `s3_1_3` | Then he broke my transmitter into seven parts and gave one to each of his bosses. If nobody can talk, nobody can team up.
- Socrates | `s3_1_7` | Get me those seven parts and we'll hear every word he says.
- Socrates | `s3_1_8` | And he's got my RECEIVER in there. Bring it home in one piece. ONE. I'll be counting.
- Socrates | `s3_2_3` | Yes, kid. So jump it. Then break Gator's tanks and bring me that POWER CELL.
- Socrates | `s3_3_5` | Fang wrapped our AERIAL WIRE around his flagpole. I want that back.
- Socrates | `s3_4_3` | Saw blades, lightning, and TIRE-ROLLER BRUISER on the floor. So, no. Jump high and keep your toes in.
- Socrates | `s3_5_3` | He's got my SIGNAL BOARD, too. Try not to blow it up. He will try to blow YOU up.
- Socrates | `s3_5_5` | Don't be standing on it!
- Socrates | `s3_6_2` | He made one in the park. It's a hole in yesterday, kid. Mutants, dinosaurs, and BARREL-CHUCKER THE TOAD in the middle of it.
- Socrates | `s3_7_4` | Then it's HOBART, Caliban's muscle. When he jumps, get out from under that shadow. When he charges, make him hit the wall.
- Socrates | `s3_7_5` | He's got the last part, the HANDSET. With that, we can talk to every home in Ellay at once.
- Socrates | `s3_c_3` | We climb, kid. All the way to the roof. He wired the whole building, so don't stop to enjoy the view.
- Socrates | `s4_0_2` | It's a FLYING bathtub. And nobody touches my coffee.
- Socrates | `s4_0_4` | Forty years of spare parts and no manual. If something beeps, don't tell me.
- Socrates | `s4_back_s_1` | Fist's back on. Nobody tell the warranty people.
- Socrates | `s4_dry_s_1` | I'm out! Where's my ammo, kid?
- Socrates | `s4_dry_s_2` | Fist's empty! Betto! Rockets! Now!
- Socrates | `s4_hide_s_1` | My rockets bounce right off! What's he made of, bad manners?
- Socrates | `s4_hit_s_1` | Direct hit! Write that one down!
- Socrates | `s4_hit_s_2` | That's coming loose! I know loose when I hear it!
- Socrates | `s4_hit_s_3` | Now we're cooking!
- Socrates | `s4_off_s_1` | He took my arm off! I'm IN the arm! Good thing I made it fly!
- Socrates | `s4_wreck_1` | I'll fix that building later.
- Vespera | `s2_3_4` | Good evening, Ellay! Vespera Vermin here on Caliban FM. Those big booms at night? Thunder, darlings. Only thunder. Go back to sleep, little birds.

## v3.0.32 (Dec 27, 2026)
- **Skyscrapers**: `PACE` 1.22 speeds up the whole climb. A ladder on every row, double jump (`airJump` in climb.js), furniture sized to the heroes, faster throws, things raining from the sky all the time, and a hole through every floor so you can fall all the way down (the 100 floor one has a solid floor every 12 rows and at the market).
- **Creatures are rare now**: one a street, 40 % chance at the top of a building. They drop from the sky, burst up through the road or leap in from the side (`Beast.enter`), with a freeze and slow motion when they land. `WILD.seen` keeps kinds from repeating.
- **Socrates and Pinfeather**: 7 dad jokes, 4 takes each (`socrates_pin_01..07`, plus b, c, d). `pinBag` in voices.js deals them out.
- **Title screen**: up and down go to the second row of levels (`titleUpDown`).

## v3.0.31 (Dec 27, 2026)
- **Creatures**: `js/beasts.js`, 24 of Mike's designs from "The Secret book of monsters and aliens". `Beast extends Enemy`, lives in `state.enemies` with `en.beast` set, so every gun, bomb and fist already works on it. `updateBeasts` (called after `stompGiants`) picks where one appears: about every 2150 px of street, once in the middle of each horde rush, and once on each building floor. It charges, skids, roars, turns and charges again (4 or 5 times), then leaves. It hits heroes (1) and Syndicate (3, thrown and stunned). Villains go for it if it is closer than the hero (`closerBeast`), and their shots and fists hurt it. Land on its back to bounce off.
  - Art: `assets/beasts/<kind>.webp`, 3 x 2 drawings (run, run, run / attack, hurt, knocked out), facing right. Numbers in table `B`. `LEVELS` says which street has which.
- **Attack warnings are back**: since v3.0.20 `Enemy` had two methods called `think`, so the wind-up before a shot or a swing never ran. The first is now `warned`.
- **Skyscrapers** (`js/highrise.js`): plans F S B X M; City Hall's MIDTOWN SPIRE has 100 floors with Syndicate fortresses, rope bridges, swinging hooks, a foreman on the roof and Pip's Sky Market halfway. The climbed floor is saved.
- **Shadowed Sylvan** (`js/sylvan.js`): the home base, from the map. 8 things to build. Saved in localStorage `cc_sylvan_v1`.
- **Six homemade guns** (`js/arsenal.js`), one kind or two per street.
- **Each shop once** (`SHOPS_HERE` in `js/level.js`).
- **Time-Warp Park**: half the villains are giants you can jump on.
- **Pinfeather** is Socrates's size. Seven new insults wait for recording: ids `socrates_pin_01..07`, they play once the ids are in `RECORDED_CLIPS`.

## v3.0.30: skyscraper climbs, walking into the picture, real dust, why water is money
- `js/highrise.js` (Highrise, a Climb): halfway through Sector 07, Shadow-Cat Docks, Time-Warp Park and City Hall the road is buried under a collapsed tower. Walk into it and you climb the skyscraper: ladders, broken ledges, balconies. TOWERS lists where, how tall, how busy. Every third row is solid and a checkpoint. BIG things cost a heart and drop you a floor, SMALL ones make you wobble, PRIZES (gold ring) are caught. Roof crew, then the zip line. `clearRoad` / `holdRoad` / `drawDeadEnd` are the wreck on the street; `startTower` / `leaveTower` / `checkRoad` in game.js. The street stays loaded behind it. `state.flight.tower` marks it.
- The door raids are off (RAIDS in level.js is empty; the code in js/raid.js is still there). Those doors are bug buildings again.
- `js/depth.js`: up/down on any street steps back and forth a little (drawing only). SCENES has the paintings with real paths: walk areas, what hides you, loot. So far only the cavern with the two bridges (Level 2). Fights call you back to the street; villains lose you while you are inside.
- `drawDust` in depth.js is the dust everywhere now: specks fixed to the place, not to the screen.
- First vial ever: banner about poisoned rivers (`waterLore`). Clips still to record: `squad_break` (Captain), `water_lore` (General). Add the mp3 and the id in RECORDED_CLIPS.
- `tools/hrbot.py [level] [0 real, 1 no damage, 2 nothing thrown]` climbs the towers by itself.

## v3.0.29: Grounded opens with the whole team in the air
- `js/squadrun.js` (SquadRun, a SkyRun with a script): poster, all four fly over Ellay, the Captain sends everybody off (Betto shrinks into the distance, Socrates climbs away at 45 degrees, Petra speeds off ahead), three waves of drones on parachutes (5, 7, 9), then flak brings you down while the General says `grounded_down`. It runs straight into `startGrounded(0, true)`; score carries over. SCRIPT and WAVES at the top hold the timing.
- It replaces the old flight 7 and its boss. A knockout during the drones restarts at the drones (`flight.dist = 1`).
- If somebody plays Betto, Petra or Socrates, the Captain takes that hero's way out.
- Captain line `squad_break` ("Okay, team! Break off and search the city for the handset!") is caption only until Mike records it: add the mp3 to assets/voices and the id to RECORDED_CLIPS.

## v3.0.28: the General's real voice in Grounded

- His 8 lines are Mike's own recordings (`blackpaw_added.wav`), cut from the last good take, same 3.3 semitone treatment as his other 41.
- Art sharpening in progress: `Claude/Sharpen art` on the Mac (916 pictures through Draw Things). `manifest.json` there says how each picture goes back into its sheet. Match colours to the originals when putting them back.

## v3.0.27: voices for Grounded

- 15 clips, `assets/voices/grounded_*.mp3`. Betto, Petra, Socrates and Caliban are their usual Fish voices. The General is Mike's Milo voice from Fish, lowered 3.3 semitones, the same treatment as his real Blackpaw recordings (8.5 sounded like a monster).
- Lines never cut each other off: the bomber clock starts with the General's "Bombers inbound!" and the flight out waits for the last word.

## v3.0.26: GROUNDED (Level 9) and 11 levels

- New level `js/grounded.js`, art in `assets/ground/`. Plugs in like Climb/SkyRun. Everything about the course is in the lists at the top: HILLS, CRACKS, RAMPS, STUFF, RUBBLE, CREW, SIGNS, LOOT, STOPS.
- x = along, z = depth (0 near, 1 far), h = height. The ground is painted column by column into 384 px tiles from `dirt.webp` (class Tile), a few columns per frame.
- Order: Time-Warp Park, flight 7 (ends with "WE'RE HIT!"), poster, Grounded, City Hall. Captive = first of CATCH nobody is playing. The bomber clock (FUSE) only starts after the rescue.
- Dialogue ids are `grounded_*`. Recorded in v3.0.27.
- LEVEL NUMBERS: inside numbers (`num`, `levelIndex`, saves, voice ids, art names) did NOT change. Players see `shown` (js/level.js) and `RIDES` (js/game.js): Boat Chase 3, The Climb 6, Grounded 9. Old saves still work.
- The numbers on the posters are part of the picture: `tools/cards11.py` repainted them.
- `tools/gdbot.py [checkpoint] [hero]` rides the level by itself, for testing.

## v3.0.25: the four heroes repainted
- The playing art now matches the cutscenes and posters: the Captain in gold armor, Petra blonde in green, Socrates and Betto sharper. All by Gemini. Decision by Mike (Dec 27): cutscene look everywhere.
- New `js/heroart.js` + `assets/<hero>_act_sheet.png`: idle, jump, fall, kneel, wind-up, punch, dash, hurt. `heroPose()` picks one; walking still uses the side sheets. `TIP` = end of the gun per drawing.
- Wearing armor turns the Captain's gold to steel (`hero_armor_*`, made from the same drawings).
- Shop and ladder views have 7 cells (6 steps + standing). Betto has his own `npc_betto_walk.png`; the blue NPC Strider keeps the old one. Socrates mirrors when he faces left (`socratesSideLeft` is no longer loaded).
- `portrait_*.jpg` repainted; the talking portrait swings the painted lower beak (`HERO_TALK_FACE_SPECS`, pixel coordinates).
- Petra from behind is her standing drawing with the legs moved by hand: Gemini refused that sheet.
- Build scripts (outside the repo): hero2.py (cut out), buildheroes.py, shopsheets.py.

## v3.0.24: breakable walls and room raids
- `js/blocks.js`: `Grid`, 40 px blocks (brick, concrete, wood, steel, glass, door, sandbag, crate). `level.grids` holds them. Heroes, villains, shots, bombs, barrels and fists all go through it. Pieces with nothing holding them fall and stun whoever is under them. `addHuts()` puts huts and sandbag walls on empty stretches of every street.
- `js/raid.js`: hideouts. `PLANS` are the four buildings (easy to add more), `RaidPlan` is the plan screen, `raidThink` is what villains see and hear, `updateRaid` the alarm, prisoners and stars. Doors with `raid: true` (names in `RAIDS` in `js/level.js`): Level 1 Precinct #7, Level 3 Pier Cafe, Level 4 Foundry Vault, Level 7 High Court.
- Stars: everyone free and every villain out, never hurt, no alarm. Water 15 / 30 / 50, once per run.
- Hold down and punch to break the floor under you. Punch an unaware villain from behind for a quiet knockout. Raids use the magic guns, not the real gun.
- Art by Gemini: `raid_blocks.webp`, `raid_rooms.webp`, `raid_hostages.webp`.

## v3.0.23 (Dec 26, 2026)
- Petra is fully voiced: her last 42 lines are in (one take each).

## v3.0.22 (Dec 26, 2026)
- **Harry's Records** (`records` room, Levels 1, 2, 5, 7) and **Andy's Tech Vault** (`techvault`, Levels 1, 3, 6), both painted with Gemini. Milo moved from the Bazaar to Harry's.
- **Harry** (bulldog): vintage music gear, 12 rock stories, warms up like Milo (`econ.harryLikes`), gives `harrys_cd` on visit 5. **Andy** (bear): top shelf gear (`andy_*` effects in game.js), 20 IT and Google facts. Keep the facts true when adding more.
- Their art: `npc_<name>_walk.png` (4 x 4: front, three-quarter, side, back), `npc_<name>_poses.webp` (4 x 2, twice the size), painted mouths and blinks per pose in `assets/faces/folk<name>_<pose>.webp`.
- Clips still to record: `npc_harry_*` (32), `npc_andy_*` (22). All of Petra's older lines are re-recorded in her new voice.

## v3.0.21 (Dec 26, 2026)
- **Milo speaks**: 30 lines in two takes each (`npc_milo_*`), in the voice of Mike Milo. He is in the credits as Milo too.

## v3.0.20 (Dec 26, 2026)
- **Ratini** is now a little guy (a bit taller than the Captain) inside a huge robot. `js/ratini.js`: `drawRatini` (robot, `ratini_poses.webp`, faces right), `drawRatiniFoot` (`ratini_foot.webp`), `ratini_empty.webp`. The old rat art is only a small henchman (`riot`) and is never called Ratini. Heroes only say lines naming Ratini while he is on screen (`voices.ratiniHere`).
- **Roxy**: two painted rooms, lobby then theater (`roxy: true` on the door, `hall_roxy_*.webp`, 1280 wide).
- **Insect buildings use a real gun** (`player.realGun`, `playGunshot`, muzzle flash and shells). People are still only stunned.
- **Painted mouths and blinks**: `js/faces.js`, `js/facedata.js` (generated), `assets/faces/`.
- **Sharper art**: `assets/hi/` + `js/hiart.js` (made by `tools/make_hires.py` from upscaled copies). Computers load these, phones keep the small ones.
- **Milo** warms up one step per visit (`econ.miloLikes`) and gives his Mile Zero CD on the fifth (`milos_cd`, sells for 1,000). New facts are chats 9 to 12.
- Vortex bomb repainted, all voice clips leveled to the same loudness (-16 LUFS), Vespera voiced, floating embers gone, duplicate street cars gone, no size change on counter jumps, Bolt keeps one head.

## v3.0.19: magic instead of gunshots
- `js/magic.js`: every gun throws its own magic. `KINDS` holds the picture cell, size, speed and behaviour; `magicOf(p)` picks the kind; `steerMagic` bends or wobbles a shot; `drawMagic`, `drawBurst`, `drawMisted` draw. Art by Gemini: `assets/fx_shots.webp`, `fx_bursts.webp`, `fx_mist.webp`.
- Sounds cut from the owner's files: `assets/sfx/magic_*.mp3`, played by `sound.playMagic(kind)`, `playMagicHit`, `playMagicBoom`, `playWake`. Villains keep the old blaster sound.
- The flamethrower is now the Mist Blaster (blue mist). Inside the code the pickup is still called `flamethrower`.
- Nothing floats over freed citizens any more. Credits: Emperor Caliban, Bernard Worthington.

## v3.0.18 (December 26, 2026)
- Emperor Caliban has his voice: Fish Audio library voice "Deep Voice" by Samuel Oheneba Ache... (id e422370a73e4439b8ccc10d58b78819b). It is NOT in Fish's Licensed list; Mike chose it knowing that. To swap him: 8 files, tower_8_3, caliban_intro, caliban_half, defeat_caliban, each with an _alt second reading.
- His lines are quieter now, he waits for the heroes to finish talking, and he says his last line in Level 8.

## v3.0.17 (December 26, 2026)
- Credits: js/credits.js. Names are in `CREDITS` at the top; a sixth voice starts a second page. Paintings: assets/story/credit_*.webp (Gemini). Plays after the end story, before the final score. Open the game with `#credits` on the address and click once to watch only the credits.
- LEVEL COMPLETE: js/levelcuts.js draws a party (assets/story/victory.webp, cheer_*.webp, medals.webp: S, A, B, C, spare iron).
- Cutscene captions are off by default (Settings, `gameSettings.captions`). They still show for a line that has no recording, or when voices are off.
- Level 1 opening: roll call right after Blackpaw's first line, using recorded street lines (`*_start_*`).
- Milo: `MILO_CHATS` in js/interior.js, animation and Mile Zero only. Recording names npc_milo_chat_<chat>_<line>.

## v3.0.16 (December 26, 2026)
- Hover riders with poses: `POSED`, `act()`, `drawPosedHeavy()` in js/skyrun.js (Hobart, Dr. Pinfeather at the Captain's size: `assets/sky/p_*.webp`). Caliban: `assets/sky/p_caliban.webp`, 8 frames bent out of his two old pictures (Gemini would not paint him).
- Bikes and boats: bombs on LT / L2 / G / right click / BOMB button (`dropBomb`, `moveBombs`, `burst`, `BOMB` = 3 carried, one back every 5 seconds). Both players.
- Ratini's robot: js/ratini.js. Bare axle in the art, ONE spinning blade (`assets/ratini_blade.webp`). Used in the street fight, the getaway and the sky.
- Guns: js/barrels.js bolts a glowing barrel (`assets/gun_barrels.webp`) onto the painted gun for whatever is active. js/reveal.js is the "look what you got" screen (safes and new guns); the main loop holds still while `reveal.active`.
- Punch sounds: assets/sfx/punch_1.mp3 and punch_2.mp3 (Mike's files), `sound.playPunch()`.
- Shopkeepers and the jetpack cat repainted in the 3D style; js/folkposes.js numbers re-measured. Betto's idle cell has two legs now.
- Close-ups: `drawClose()` in js/poses.js, `closeUp()` in briefing.js, `squadClose()` in tower.js. Pictures: assets/story/close_*.webp.
- The human's radio voice: tools/radio_voice.py. The radio picture drifts out of focus (js/radio.js).

## Mind control (Story Preview 4)
Every thug is a citizen with Caliban's voice in his head, carried by his radio station (Caliban FM). They have glowing RED EYES. Beaten, the red goes out, they wake up and run home (parachutes on the rides). The bosses are bad on purpose. All of it is in `js/redeyes.js` (`EYES` = eye position in every drawing). No helmets on anybody.
New villains (`skin` in `js/entities.js`): Sir Barkington (every other shield thug), The Rusted Hound (every other sniper), Boomer Badger (the bomber).
The Ratini/helmet backstory was tried in a separate copy (`CC-game-4 The Helmet`) and SIDELINED by the owner. Don't bring it back unless he asks.

## v3.0.15 (December 26)
- Voices: Betto (77 lines, Fish Audio, 1.7 semitones up) and all of Socrates (16 picks by the owner, the rest from Fish). Second takes are `<id>_alt.mp3`. Blackpaw re-rendered 0.8 semitones down with doubled starts cut.
- js/storm.js toxic storm (weather only). js/radio.js radio + silhouette for the human voice. js/folkposes.js shopkeepers with 8 poses (Roxie, Chip, Doc Featherstone, Dr. Hoot, Madam Plume). js/tomcat.js jetpack cat.
- furniture.js RAMPS = slopes for heroes only. renderer.js FRONT_PIECES = cut-outs of tables and pews drawn over the characters (assets/fg_*.webp).
- Bosses: KO sheets assets/boss_<kind>_ko.webp, timing in bossanim.js KO_TIME/koPose. Pinfeather is the Captain's size and taunts.
- Flyers: flyDir (movement) and facing (look) are separate; they used to fight and shake.
- Turrets are 128 px tall on a tripod. Selling keeps its place in the list; healing items ask twice (holdHealing).
- Talking: nobody is cut off. Quips wait or are skipped; the shop NEXT button waits for the line to end.
- assets/music/level_complete.mp3 made with Gemini by the owner.

## v3.0.14 Gemini items, water and crates, thugs give you room, counters
- New art: `assets/items/bazooka|flamethrower|repulsor_core|bobby_pins.png`, `assets/crates.webp` (5 faces, `CRATE_FACE` in renderer.js), `assets/hydrant_water.webp` (4 frames, `drawHydrantWater`). Cut by `tools/cut_gemini_items.py`.
- Thugs: `TUNE.thugRoom` / `thugGap` in feel.js. One per side comes close enough to hit, the rest queue behind him (`queue`, set in game.js).
- Voices: no line repeats until 5 others have been said (`LINE_GAP`). A second take is `<id>_alt.mp3` and alternates (`nextTake`). `ENTRANCE` = the first thing a hero says; Socrates uses start_03 or start_05 as soon as one is recorded.
- Shops: Space / X / Jump button hops, and onto the counter if near (`COUNTERS` in interior.js).
- Beaks in the war room swing on their hinge (`swing` in poses.js). The camera no longer drifts before the Captain's close-up.

## v3.0.13 Shop people full size with moving mouths, thug sizes, Petra's lines
- Shop people are person size again; whoever runs the place stands behind the counter (`BEHIND` in `js/interior.js`). The half-size perches are gone.
- Mouths: `js/mouths.js` has the lip line of every `assets/npc_<name>.png`. Replace a picture, measure its mouth again. Works in the room and in the talk box.
- Thug heights: `THUG` in `js/entities.js`. Petra is 86 px; nobody is under 89 or over 100.
- 19 new Petra clips.

## v3.0.12 Sharp thugs in the "red eyes" scene
`thugs()` in `js/briefing.js` draws from `assets/story/thugs_big.webp` and `thugs_free_big.webp` (boomer, lynx, wolf), enlarged with an ESRGAN upscaler (`tools/upscale`: prep.py, up.mjs, pack.py). To feature a different thug, make his large picture the same way. Never scale the 256 px gameplay sheets up on screen.

## v3.0.11 Sludge Gator goes underground
He visibly sinks into a dark mud hole (`SINK` seconds), is gone with no pool or label (`this.gone`), then bursts out elsewhere (`surprise()` in `SludgeGatorBoss`, never within 235 px of the player). A small floor tremble comes 0.4 s before, without showing where. Holes are `boss.holes`, drawn in `drawSludgeGatorBoss`.

## The story

Caliban broke the transmitter at Radio Free Wasteland (the tower painted in the first street) into seven parts, one per boss. Every part you win clears up a voice in the static. After Level 7 he grabs the finished transmitter, which is why Level 8 is a chase. At the end the Captain broadcasts, Ellay lights up, and a human answers. **The human is heard and never seen.** That is the setup for the next game. Caliban heard the voice first and wants to keep the humans away: "You'd be PETS again!"

| Want to change | Go to |
| --- | --- |
| The seven parts, their names and art | `PARTS` at the top of `js/tower.js` |
| What the squad, Blackpaw, the voice and Vespera say | `js/briefing.js` |
| The tower at night, the rescue, the closing card | `StoryScene` in `js/tower.js` |
| The helicopter art | `CHOPPER` in `js/tower.js`, pictures in `assets/story/`. |
| The song in the ending | `music:` in the `end` lines of `js/briefing.js` ("Silver Lining") |
| The part a boss drops | `partItem` in `handleBossDefeated`, `js/game.js` |

### Planned next, in this order (owner's ideas)

1. Maybe a stretch where the helicopter flies the squad toward Level 6.
2. **Boat chase: DONE** (`js/boatrun.js`). It replaces the bike flight to Level 3. `boat: true` on a flight in `js/skyrun.js` switches it on. `boatCourse()` is the course, the `FOES` block at the top is every boat and floating thing, `swell()` is the shape of the water. Art: `assets/story/` (`harbor`, `shipwreck`, `sea_*`, `boat_*`).
3. **Sunken battleship** level: the third part (Aerial Wire) is in the wreck. Swimming with a breathing mask, air bubbles refill the tank, mutant fish, starfish, dolphins and an orca boss, and a drowning scene for each hero.
4. **Ten new villains** from the owner's art pack: Dr. Futenstein, Duchess Clawdia, Sir Barkington, Don Coo, Muck-Tooth, The Rusted Hound, Vespera Vermin, Boomer Badger, Madame Slink, Alderman Squeaks. Only Vespera is used so far (Caliban's radio host, on the war room screen). The sheets have one drawing per direction, so a walk cycle and an attack pose are still needed, with no background.

Two AI tools take turns on this game: **Claude** and **Antigravity**. Only one works at a time, always in this folder.

1. Read this file before changing anything.
2. When you finish, add an entry to the log at the bottom: what changed, what is left.
3. Bump `GAME_VERSION` in `js/game.js` and the version text in `index.html`.
4. Change every `?v=174` in `js/*.js` and `index.html` to the next number, all at once. If two files load the same module with different numbers, the game breaks.

The owner doesn't code. Explain changes in plain language.

## Decisions the owner made (do not undo)

- **Everyone is half size.** Heroes felt too big and fights were too crowded. Petra kept her size because hers was the size he liked. Bosses stay huge on purpose.
- **Half health:** 4 hits, Socrates 5. Dying fast is the point. Reference games: Broforce and Door Kickers.
- **Humans are a legend.** They built this world, vanished, and nobody has ever seen one. The world is human-sized and the characters are small in it. Shopkeepers stand on counters, shelves and stools.
- **Heroes jump in front of cars** and can stand on hoods and roofs.
- **Hover bikes fly on one plane.** Everyone is at the same depth. Buildings are background scenery only: nobody dodges them and nothing hits them.
- **General Blackpaw is a good guy, all about honor.** The art packs file him under the Syndicate, but he is the team's commander and never a traitor.
- **Hooks can only be grabbed while they swing toward you** (The Climb). `canGrab` and `coming` in `js/climb.js`. Don't loosen it.
- **He likes safe puzzles** where you have to figure something out.

## The goal: sell this game (prime directive from the owner)

He wants to sell it on Steam, Android and wherever else he can, at the lowest possible cost, without losing money. Think about that with every change and steer him the right way in plain language. Don't lecture.

- Voices and art in the final build need commercial rights. Voices made on Fish Audio's free plan are for personal use only.
- The computer voice (browser speech) is a stand-in. It sounds different on every machine, so the paid version should use recordings.
- Size: about 250 MB, of which 103 MB is music. Keep new art as webp and new voices as small mono mp3.
- This repo is public, so the whole game and the songs can be downloaded for free. Make it private before the paid version is finished.
- No paid services at run time. The game should run with no server.
- `steam-wrapper/` is the desktop version. Its version number is behind the game's.

## Where things are

| Want to change | Go to |
| --- | --- |
| **How it feels**: attack warnings, boss openings, combo heat, vanishing loot, freeze frames, shields, snipers, swoops, big upgrades, rank prizes | `TUNE` at the top of `js/feel.js`. Every number is there with a note. |
| What each crew does | `update` and `think` in the Enemy class, `js/entities.js`. Shield: `riotLynx`. Sniper: `scout`. Swooper: `drillDrone`. Gunners that keep their distance: `holdRange`. |
| Hero lines still to record | `VOICE_SCRIPT.txt`: every line in the game that has no recording yet, by character, Blackpaw first. Add recorded names to `RECORDED_CLIPS` in `js/voices.js`. |
| Character sizes | `HERO_SIZE`, `VILLAIN_SIZE`, `GADGET_SIZE`, `BUG_SIZE` at the top of `js/entities.js`. Hitboxes, gun height and reach follow. |
| Hero health | `maxHp` in `HERO_ROSTER`, `js/entities.js` |
| Cars and furniture you can stand on | `js/furniture.js`. Numbers are measured on the painted strips. If a `pano_*.jpg` is replaced, re-measure its row. |
| Where shopkeepers stand | `PERCHES` in `js/interior.js` |
| Doors you can enter | `drawRealDoor` in `js/renderer.js`, art `assets/door_*.webp`. Green = shop, red boarded = bug building. Level 1 doors hang in doorways painted in the street art: exact numbers are in the door lists in `js/level.js` (`jamb`). Where nothing is painted, `fitDoors` uses a rubble mound (`door_mound1` to `3`). Inside bug buildings the exit and stairs are on angled side walls (`drawSideWallDoor`). |
| Covers on the background seams | `SEAM_COVERS` in `js/renderer.js` (one letter per seam), art `assets/seam_*.webp` |
| Lockpick screen | `js/lockpick.js`, art `assets/lock_plate.webp`, `lock_pin.webp`, `lock_driver.webp`. Positions are at the top of the file. |
| Small web copies of the art | `tools/make_web_art.py` writes `assets/web/` and `js/webart.js` |
| Jukebox and Mile Zero CDs | `js/jukebox.js` (how to add a song is at the top), covers in `assets/albums/` |
| Hover bike flights between levels | `FLIGHTS` in `js/skyrun.js`, started by `startFlight` in `js/game.js` |
| Ratini's getaway (end of Level 1) | `ratini_flee` in `js/game.js` and `drawBossDefeatSequence` in `js/renderer.js`, art `assets/ratini_mech_empty.webp` |
| Hover bike art | `assets/sky/bikes.webp` (4 riders, top row faces right, bottom row left), `fire.webp` (8 frames), `jetpack.webp`, `tower1-3.webp`. `ride_<hero>.webp` is the 6-frame wind loop, `turn_<hero>.webp` the turnaround (three quarter, front, three quarter), sizes in `TURN`. Backgrounds `bg_*.webp` tile sideways (`LAYERS`), obstacles are `ob_*.webp`, bosses on hover disks `v_*.webp`. Measured spots are in `BIKE` at the top of the class in `js/skyrun.js`. |
| Hover bike level (Level 8) | `js/skyrun.js`. Course: `buildCourse()`. Villains: `FOES`. Checkpoints: `CHECKPOINTS`. |
| LEVEL COMPLETE screen and level title cards | `js/levelcuts.js`, styles `.cut-*` at the end of `style.css`, sounds `playCutSlam` and `playLevelFanfare` in `js/audio.js`. Card art: `assets/cards/level_1.webp` to `level_8.webp`. |
| Developer mode and the bug log | `js/devmode.js`. Skip logic: `devSkipAhead` in `js/game.js`. When the owner sends `CC-bug-report.html`, it holds his notes, screenshots, positions and any errors. |
| Blackpaw's briefings | `js/briefing.js`: every line, who says it, and the war room scene. Art `assets/briefing/war_room.webp`. Recording script: `VOICE_SCRIPT.txt`. |
| Dr. Pinfeather and Hobart | `js/syndicate.js` (behaviour and drawing), art `assets/boss_pinfeather_*.webp`, `boss_hobart_*.webp` |
| Acting poses for cutscenes | art `assets/poses/`, drawing and mouth positions `js/poses.js` (`drawPose`) |
| The Climb (vertical level between 4 and 5) | `js/climb.js`. Layout lists at the top, hook feel in the constants at the end of the class (`SWING`, `REACH`, `CHAIN`, `TURN_GRACE`). Started by `startClimb` in `js/game.js`. |
| Talking beaks | `js/beaks.js`. Beak positions are measured per frame on each side-on hero sheet. Replace a sheet and that row must be measured again. |
| Shopkeeper voices | `clips` lists next to the `lines` in `js/interior.js`, clip names registered in `js/voices.js`. Subtitles match what the recordings say, so change both together. |
| Size of heroes seen from behind | `BACK_VIEW_SCALE` in `js/renderer.js` (doors, ladders) and `heroScale` in `js/interior.js` (shops) |
| Fuse box and code lock puzzles | `js/puzzles.js`. Which safe gets which: `SAFE_KINDS` in `js/game.js`. |

## Traps

- Drawing code in `drawPlayerArt` and `drawEnemy` uses the ORIGINAL full-size pixel numbers and the canvas is shrunk around it. Don't halve numbers in there.
- In co-op, Player 1's controller is locked once Player 2 joins (`p1PadLocked` in `pollGamepad`). Removing that brings back the bug where any button on pad 2 took over Player 1.
- With one controller in co-op, the pad is Player 2 and the keyboard is Player 1 (`isPadLentToPlayer2`).
- Voice clips in `assets/voices` are leveled to -16 LUFS. Level new recordings the same way or they will be louder or quieter than the rest.
- Level 8 has no `state.boss` or `state.miniBoss`. It runs `updateSky`, not `updatePlaying`.

## Still to do

- Socrates' walk sheets show a peg leg in frame 1 and two boots in frames 2 to 5 (that is how the owner's art came). Ask before changing.
- The Level 8 title card was assembled by Claude from the owner's bike art. Swap in his if he paints one.

- Coach Stripes (`maggie` in the code) and Grizzly say "Reactor Core", "Crater Plaza" and "Trading Post" style names from an older script. The first Grizzly clip was trimmed to "Well I'll be feathered!" because it went on to name a different shop.
- The upstairs "infested building" hallways have no furniture to climb yet.
- Test on a real Android phone and with two real controllers.
- Difficulty tuning after friends play it.

## Log

### v2.3.00, Claude, Dec 25 2026: release QC pass, merged with v2.2.00

Bots played full campaigns on keyboard, controller and touch, alone and in co-op, plus random button mashing in every menu. Fixed 45 problems. The ones to know about:

- **Bosses:** a boss killed by a super move left the arena locked forever. `updatePlaying` now ends the fight whenever a boss is dead, whatever killed him. Keep that check.
- **Memory:** hit-flash copies of sheets are made on demand (`_flashFor` in `js/sprites.js`), sounds unplug themselves when done (`_tidyAfterSounds` in `js/audio.js`), and only this level's and the next level's street paintings are kept.
- **Input:** the last device touched wins (`lastDevice`, `noteDevice`). Mouse, keys, controller and touch all work at any time. Touch and keys-only players get auto-aim (`nearestVillain`).
- **Co-op:** a second controller joins by pressing A. It no longer joins by itself or takes over Player 1.
- **Saves:** all upgrades, Level 8 and The Climb are saved. After a boss dies (`state.levelCleared`) nothing may save over the next level.
- **Phones:** switching apps pauses, Back steps back one screen, the screen stays on, key hints like "(A / SPACE)" are hidden (`syncButtonHints`).
- **Art on the live site:** big PNGs have small WebP copies in `assets/web/`. Playing locally always uses the PNGs. After replacing a PNG run `python3 tools/make_web_art.py`, or the live site keeps showing the old picture.
- **Rank:** S = no knockouts in under 4 minutes, A = no knockouts, B = one or two, C = more. Combo multiplier stops at x8.
- Two knockouts at the same spot: you restart with a shield and a full super (`helpingHand`).

### v2.2.00, Claude, Dec 25 2026

- **Every attack has a warning.** Villains flash a yellow "!" for 0.25 seconds, bosses hold the pose with a red "!" for 0.5. Nobody shoots from off screen. `Enemy.update` wraps `think`, and `runBoss` wraps every boss's own `update`, so new villains and bosses get this without extra code.
- **Openings:** dodge a big boss move and he is dizzy for 1.1 seconds and takes double damage. Bosses have 15 percent more health to balance it.
- **Combo heat** at x3, x6 and x10: more loot, warmer screen edges, rising notes. Getting hit still ends it. It waits while you are in a shop or at a safe.
- **Rare loot that vanishes** after 4 seconds, worth 8 vials.
- **Freeze frames** on explosions and shield breaks, never on ordinary shots.
- **Crews:** riot shields stop bullets from the front (two punches, a blast, or jumping behind him), rat scouts are snipers with a red sight line, drill drones swoop, gunners keep their distance. Mixed into Levels 1 to 7.
- **Big upgrades** in shops: Piercing Rounds, Twin Boost, Big Boom Core. Two per run.
- **Barrels** show a ring when villains are in the blast, pay a bonus for two or more, and sometimes drop a vial. Gas pumps drop loot.
- **Score screen** adds best combo, hits taken, best score for that level, and vials for your rank.
- FIXED: CONTINUE used to lose paid upgrades (drone, revive core, repulsor, golden cannon, relics).
- **General Blackpaw's computer voice** is much lower and slower. His 29 lines still need recording.
- Hero lines: goes through every recorded line before repeating one.
- The owner turned down: damage numbers, a shop before every boss, more health for Socrates.

### v2.1.02, Claude, Dec 25 2026

- **A jukebox in every trading room:** Supply, Clinic, Repair, Armory, Bazaar and Bunker, plus the one already painted in The Rusty Tap. They are the bar's own jukebox, cut out, sized and lit per room (`assets/jukebox/`), and stand flat against the back wall because the art only faces front. Don't put one on an angled side wall. Positions: `jukebox:` in each room in `js/interior.js`.

### v2.1.01, Claude, Dec 25 2026

- All 13 songs of **My American Dream** are in the jukebox (`dream_01` to `dream_13` in `assets/music/mile_zero/`). All three released Mile Zero albums are now complete: 32 songs.

### v2.1.00, Claude, Dec 25 2026

- **The Climb**, a vertical level after Level 4. Six floors: ladders and rolling barrels, planks that fall, a windy beam (hold down to brace), swinging hooks, a crane ride with welder wasps, and the roof with a Mile Zero CD and the hover bikes. Every floor is a checkpoint. Works for all four heroes and two players. It is on the level select as LVL 4½.
- **Hooks:** a hook glows yellow when it is coming your way and looks dull when it is not. Letting go keeps your swing speed. Neighbouring hooks swing opposite each other so the next one comes to meet you. Hook to hook without landing builds a combo, and swinging into a villain kicks him away.
- Dr. Pinfeather blows up the floors below (noise and dust only) and the tower falls when you reach the bikes.
- Order now: Level 4, Blackpaw, The Climb, Blackpaw, flight, Level 5.
- Ideas the owner has been offered but has not picked yet: outrunning the collapse, a wrecking ball to ride, Pinfeather taunting from windows, a lightning storm at the top.
- Art that would help: each hero hanging by one arm, painted scaffolding, ladder, beam and hook. Those are drawn in code for now.

### v2.0.01, Claude, Dec 25 2026

- Blackpaw talks about honor in Levels 1, 3, 8 and the finale.

### v2.0.00, Claude, Dec 24 2026

- **General Blackpaw explains every level** in the war room, and the squad answers with a cheer. It plays before Level 1, then after every LEVEL COMPLETE before the bikes take off, and once more after Caliban falls. Plays by itself, any press moves it along, B or Esc skips. Beaks and Blackpaw's jaw move while they talk. The old briefing cards are gone.
- **Two new bosses from the owner's art.** DR. PINFEATHER is the final boss of Level 5: dynamite throws, a rigged floor, and a run that drops sticks. HOBART is the final boss of Level 7: jumps on you, charges, throws steel feathers. Both get dazed and take extra damage then. They replace the two earlier fights with Caliban, who is now only fought in Level 8. Both also show up on hover disks in Level 8.
- **60 acting poses for cutscenes** are ready in `assets/poses/<character>/` (cut again from the full sheets, because some single files had clipped hands or bits of the next pose). Four are used in the two boss fights (`POSES` in `js/syndicate.js`). The rest are waiting for cutscenes:
  - `blackpaw`: 01_hands_behind_back, 02_arms_crossed_smirk, 03_hand_on_chin, 04_glance_over_shoulder, 05_adjust_lapel, 06_dismissive_wave, 07_calm_negotiation, 08_one_finger_point, 09_hands_in_pockets, 10_slow_cold_nod, 11_check_watch, 12_pinch_snout, 13_palm_down_settle, 14_cold_point_offscreen, 15_look_down_nose, 16_side_eye_glare, 17_sarcastic_slow_clap, 18_smooth_collar, 19_mid_exit_dismiss, 20_steepled_fingers
  - `hobart`: 01_crack_knuckles_sneer, 02_fist_into_palm, 03_accusing_finger_scowl, 04_lean_forward_glare, 05_arms_crossed_bitter, 06_flex_muscles_angry, 07_thumb_across_throat, 08_sneer_tilt_down, 09_point_down_shouting, 10_clenched_fists_rage, 11_stride_glare_shoulder, 12_mocking_slow_clap, 13_rub_jaw_grimace, 14_dismissive_curled_lip, 15_hands_on_hips_laugh, 16_watching_you_point, 17_cocked_fist_grin, 18_hunched_brooding, 19_stomp_boot_angry, 20_tap_gauntlet_spikes
  - `pinfeather`: 01_rub_hands_grin, 02_clutch_head_delight, 03_belly_laugh_wide, 04_whisper_conspiratorial, 05_wild_idea_point_up, 06_goblin_crouch_peek, 07_wave_arms_frantic, 08_hunched_claw_twitch, 09_jump_cheer_fists, 10_off_balance_giggle_tongue, 11_squint_suspicious_close, 12_tap_temple_madly, 13_hands_behind_head_innocent, 14_fake_shock_clutch_chest, 15_shush_crazy_grin, 16_double_point_snarl, 17_tiptoes_eager_chin, 18_shrug_vacant_stare, 19_tiptoe_sneak_curled, 20_facepalm_spinning_eyes
- **80 hero acting poses** too, same place. The squad acts with them in the war room (`js/poses.js` lists the ones in use, which way each one faces, and where the mouth is on the talking ones; a line picks its pose in `js/briefing.js`). All of them:
  - `cockatoo`: 01_hands_on_hips_smile, 02_point_rally_command, 03_arms_crossed_smirk, 04_sharp_salute, 05_fist_raised_cheer, 06_briefing_lean_forward, 07_reassuring_thumbs_up, 08_hero_landing_crouch, 09_stroke_beak_think, 10_fist_pump_grin, 11_startled_jump_back, 12_shrug_sheepish, 13_neck_rub_chuckle, 14_angry_finger_warn, 15_arms_wide_welcome, 16_scan_horizon_squint, 17_rub_fists_ready, 18_exaggerated_facepalm, 19_point_to_chest, 20_battle_ready_stance
  - `petra`: 01_hands_on_hips_smirk, 02_arms_crossed_eyebrow, 03_decisive_point_call, 04_casual_hair_flip, 05_wink_wait_for_it, 06_tap_temple_clever, 07_chin_analyze_clue, 08_warm_reassuring_smile, 09_unimpressed_eye_roll, 10_determined_combat_fist, 11_annoyed_facepalm, 12_surprised_gasp_back, 13_stealth_spy_crouch, 14_sarcastic_slow_clap, 15_glare_point_accuse, 16_victorious_fist_pump, 17_elegant_shrug_wry, 18_beckon_daring_smirk, 19_warm_laugh_chest, 20_martial_arts_stance
  - `socrates`: 01_arms_crossed_frown, 02_adjust_monocle, 03_stroke_chin_think, 04_robot_arm_point_order, 05_eyes_closed_disapprove, 06_eyebrow_raise_skeptic, 07_military_salute, 08_one_finger_caution, 09_whisper_strategy, 10_hands_on_belt_proud, 11_flex_robot_arm, 12_heavy_shrug_sarcastic, 13_forehead_groan, 14_alert_glance_shoulder, 15_angry_bark_fist, 16_brace_peg_leg_ready, 17_dismissive_wave, 18_surprised_double_take, 19_gruff_belly_chuckle, 20_arms_folded_approve
  - `betto`: 01_double_finger_guns, 02_arms_crossed_smug, 03_eager_sprint_crouch, 04_wild_shrug_grin, 05_excited_idea_point, 06_curious_lean_forward, 07_victory_hop_cheer, 08_rub_hands_gleeful, 09_mock_salute_grin, 10_scratch_crest_confused, 11_panicked_jump_squawk, 12_belly_laugh_sideways, 13_tiptoe_sneak_nervous, 14_dramatic_complain, 15_fist_bump_wink, 16_dizzy_wobble_spiral, 17_angry_puffed_squawk, 18_wipe_sweat_relieved, 19_cool_lean_overalls, 20_double_thumbs_brag
- `IronVultureBoss` (Caliban on foot) is still in `js/entities.js` but nothing uses it.

### v1.9.00, Claude, Dec 24 2026

- **No more depth in the hover bike flights** (owner's call). Bikes, villains, shots and pickups share one plane. Up and down climb and dive; jump and dash still do too. Buildings scroll by as two rows of parallax scenery (`drawScenery`), no collisions.
- With no buildings to dodge the flights were nearly empty, so villains now come in waves (`wave` in `courseKit`), take more hits, shoot sooner and can't be killed off screen. Bosses on disks have about twice the health. To tune: `foes` in `FLIGHTS`, `hp` and `fire` in `FOES`.
- Caliban's flame jet burns one of three heights (`BANDS`) instead of a lane, and he charges at your height.
- Betto has his own punch, from the owner's drawings: `assets/betto_punch.webp` (wind up, arm out, impact), drawn in `drawPlayerArt` in `js/renderer.js`. The left-facing drawings were mirror images, so the game flips the right-facing ones.

### v1.8.00, Claude, Dec 24 2026

- **Hover bikes rebuilt with the owner's art from Gemini:** painted sky, far city, near city and rooftops, clouds between them, water tower, billboard, chimney and steeple obstacles, wind-blown riders, explosions. Turning around now swings through the three quarter and front views.
- **Not sluggish any more:** the full-screen tint passes, glow shadows and brightness filter are gone (tints are baked once per flight). Drawing a flight takes about half as long at the same resolution. If a machine still can't keep up, the picture drops to standard resolution by itself (`watchFrameRate` in `js/game.js`). Bikes also accelerate and steer much faster.
- **Bosses you beat come back on hover disks** about two thirds of the way through each flight (`boss` in `FLIGHTS`, stats in `FOES`), and all through Level 8.
- **No more word balloons.** Beaks open and close while a hero's line plays, on foot and on the bikes. Hero Speech Bubbles in Settings brings the balloons back and is off by default. Bosses say their defeat line out loud. The flight radio text only shows when voices are off. Shop dialogue boxes and townsfolk tips keep their text, because the tips have no recordings.
- Petra's punch is 3 percent smaller.

### v1.7.00, Claude, Dec 24 2026
- Jukebox in The Rusty Tap with songs by the owner's band, Mile Zero: `js/jukebox.js`, mp3s in `assets/music/mile_zero/`. Songs keep playing after you leave, except in boss fights. "Hope and Nightmares" is unreleased: never put it in the game or on GitHub.
- Three Mile Zero CDs (`cd: true` in `js/economy.js`) are the most valuable finds, 150 vials each. Safes 15 percent, mini-bosses 20 percent, a rooftop now and then. Each one unlocks its whole album. SELL ALL never sells them.
- Punch: same size as the walk art, arm at full stretch, pose held 11 frames (at 24 fps). Art: `hero_punch.webp`, `petra_punch.webp`. Betto has no punch drawing yet.
- Bug buildings: heroes stop at the side walls instead of walking through them (`walkBounds` in `js/level.js`).
- Cleaned a floating gun tip and white specks out of Captain's walk sheets.

### v1.6.02, Claude, Dec 24 2026
- Lockpick screen uses the owner's painted lock, pin and screwdriver. The center disc turns with the tools in it, with shadows, and the pin snaps in two when it breaks. Same rules and difficulty as before.
- The TURN LOCK button named the wrong key (D moves the pin). It now says Space.

### v1.6.01, Claude, Dec 24 2026
- FIXED: heroes, villains and bosses vanishing. The flamethrower and repulsor pickups each had one `ctx.restore()` too many, which threw away the camera, so everything drawn after them landed off screen. Every `ctx.save()` needs exactly one `ctx.restore()`. `reView()` in the main render function is now a safety net.
- Pillars, brick stacks, rock columns and old trees with rubble or tires stand on every seam between two backgrounds.
- The game no longer copies whole background paintings mid-run, so no freeze the first time you enter an area.

### v1.6.00, Claude, Dec 24 2026
- Hover bike flight to the next level after every LEVEL COMPLETE (Levels 1 to 6), each with its own course and weather. Level 7 still leads straight into Level 8.
- Doors only where a doorway is painted. Everywhere else the shop is dug into a rubble mound. Interior exits and stairs are 3/4 doors on side walls.
- Level 1 has one boss: Ratini, at the end of the street. When his mech topples he jumps out and runs away. Caliban is no longer in Level 1.
- You can shoot at the floor (mouse, right stick, or duck and fire). Punch (X on keyboard, X or square on a pad) now reaches the floor. Duck and punch sweeps both sides.
- Heroes shimmer after a hit instead of blinking out.
- Bosses with an arms-up pose (tarantula, bulldog, toad, lynx, tortoise) keep the same size in every pose.
- Roxie stands on the floor and is a little taller than the Captain. Coach Stripes moved to the Grand Bazaar (he was in a room no level uses). Recorded shopkeepers say hello when you walk up.
- Developer mode: life never drops. DEATHS counts how often a real player would have died.

### v1.5.00, Claude, Dec 24 2026
- Level 8 rebuilt around the owner's bike and thruster-fire art. Skyscrapers you must pass in front of or behind (they go see-through when you're behind one), four parallax layers with mist between them, cannons fire from the nose, hold left to swing around and shoot behind you. Depth is shallower so bikes stay big.
- Every Level 8 villain wears a jetpack. New: ferrets that attack from behind.
- Level 8 boss is Emperor Caliban in his hover chair: bolt fan, burning lane, jetpack guards, and a ramming charge.
- Story change to fit: Caliban now escapes at the end of Level 7 and is beaten for good in Level 8.
- A real door on every place you can enter, including exits and stairs. Safes no longer sit in front of doors, and E picks whichever is closer.
- Socrates: clean head and eye from the side (both directions and left crouch), new front, 3/4 and back sheets, all from the owner's design sheet.
- Level 6 gate background replaced with the owner's version. Truck perches re-measured. Petra's line no longer names the movie.

### v1.4.00, Claude, Dec 24 2026
- Developer mode (Settings): can't die, skip ahead, finish level, log bugs with a screenshot, save them as one report file. Developer runs don't go on the scoreboard.
- Heroes no longer shrink when seen from behind on doors and ladders. Socrates was worst (57 percent of his size). He was also too small in shops from the front and back.
- Socrates' missing head top repaired as a stopgap.
- Real voices for Grizzly, Roxie and Coach Stripes (20 clips from 18 recordings).
- Shopkeepers no longer call Betto "Captain Cockatoo".
- Sharper Level 5 title card from the owner.

### v1.3.00, Claude, Dec 24 2026
- Hard cuts between levels, Broforce style: boss dies, LEVEL COMPLETE! slams in with a fanfare, score count-up and rank, then the next level's title card, then straight into play. The talking briefing is now optional between levels (Y on the title card). It still plays when a game starts from the title screen.
- New back-view walk sheets for Captain and Petra (6 frames each), from the owner's art.
- Fixed: SKIP TO ACTION did nothing from the keyboard (B and Esc). Fixed: a one-frame error when a boss died while shots were in the air.

### v1.2.00, Claude, Dec 24 2026
- Half-size characters, half health, smaller health packs.
- Two-player fixed: controller mix-up, Player 2 punch crash, keyboard player unable to shoot with one pad, Player 2 shield pickup doing nothing, Player 2 immune to melee, bosses and hazards, villains ignoring Player 2.
- Cars, counters, benches, shelves and more are solid in all 7 street levels. Some villains start on top of them, and gunmen aim up.
- Shopkeepers moved onto counters and shelves. Human legend added to the Level 1 briefing.
- New Level 8, Skyline Chase (hover bikes, 1 or 2 players).
- New safe puzzles: fuse box and code lock. Neither uses bobby pins.
- All 53 voice clips leveled to the same loudness.


## Bosses that really walk (Story Preview 5)
- `js/bossanim.js` picks one of 16 drawings per boss; `js/bosssheets.js` holds cell size, feet, scale and walk order (written by the sheet builder, not by hand).
- `assets/boss_<kind>_anim.webp`: 4 x 4 cells. Rows 1-2 walking, row 3 brace / aim / fire / lower, row 4 crouch / rear up / slam / dizzy. All face right.
- Feet turn over with the distance walked. The fire drawing shows when a shot really leaves (`shotCount` drops or `step` rises). The slam drawing shows on landing.
- `use` = other drawings for one attack, `slam` / `dash` = other drawing for those moments, `left` = copies for facing left (the Lynx's STOP sign).
- All eleven Syndicate bosses have a sheet. If one ever fails to load, the old single picture is used.

## Milo
- Shopkeeper in the Grand Wasteland Bazaar: `js/interior.js` (words), `js/economy.js` (stock), `assets/npc_milo.png`.
- He strolls the floor: `assets/npc_milo_walk.png` (1024 x 1024, 4 x 4: front, 3/4, side, back).

## Two players (Story Preview 6)
- `bossTarget` (who a boss chases), `blastPlayer2` (explosions reach him), `bringPlayer2Along` (stairs and buildings), `standing` in game.js.
- Player 1 falling on his last heart no longer ends the game while Player 2 is up. Falling costs Player 2 a heart too.
- Shops show Player 1 only; the street waits.

## Freed citizens (v3.0.02)
Beaten thugs shake their head, jump three times under confetti with a fanfare (`playFreed`), wear a green FREE! tag and glow, and run off to the RIGHT. Red eyes = enemy, green = friend. All in `js/redeyes.js` (`SHAKE`, `HOP`, `RUN`, `drawConfetti`). Their drawings still hold guns until cheering art exists.

## Voices finishing their lines, and the cheering citizens (v3.0.02)
- A briefing line now waits until the voice has really finished (`_stillSpeaking()` in `js/voices.js`, `done()` in `js/briefing.js`), then a half second breath. Pressing NEXT still skips.
- `VOICE_SCRIPT.txt` replaces the older recording lists. To remake it: `tools/voice_dump.py` (needs the test harness) then `python3 tools/voice_script.py dump.json out.pdf`.
- Shopkeeper lines have stable recording names from `npcLineId()` in `js/game.js`: npc_<who>_hello_<n> and npc_<who>_again_<n>, plus the hero's name when the line is written for one hero.
- Freed citizens use `assets/freed_cheer.webp` (cut by `tools/freed_cheer.py`): three jumps, three fist pumps, then run off right, nothing in their hands. The old brute has no cheer drawing and still uses his old one.

## Blackpaw's recorded voice (v3.0.03)
- All 41 of his lines are recorded: `assets/voices/<id>.mp3`, 128k mono, matched to the loudness of the other clips (-16 LUFS). The captions in `js/briefing.js` follow what he says in the recording.
- v3.0.04: his voice is 2.5 semitones deeper than Mike recorded it, same speed, with a little more low end (`tools/blackpaw_voice.py`, the `make()` settings).
- v3.0.05: 66 more Captain Cockatoo lines recorded (story, quips, helping teammates), pitch untouched. Captions match what he says.
- v3.0.06: on Blackpaw's "See the red eyes on those thugs?" three thugs come out of the dark, eyes first, timed to his recording; on the next line they wake up and cheer. `thugs()` in `js/briefing.js`.

## Blackpaw's poses, the Captain's close-ups, Ratini's jokes (v3.0.07)
- The war room is six paintings, one per Blackpaw pose: `assets/briefing/room_<table|cross|screen|lean|heart|explain>.webp`, lined up so only he moves. `ACT` in `js/briefing.js` says which pose goes with which line, `DOG` has his mouth and eyes for each. `room_screen_arm.webp` is his pointing arm, drawn in front of the screen.
- Full body Blackpaw in the same design: `assets/poses/blackpaw` (cut by `tools/dogcut.py`). He stands with the squad in the tower scenes.
- When the Captain talks in a tower scene we cut to a close-up of just him: `assets/story/captain_<brave|worried|shrug|radio>.webp`, `captain()` in `js/tower.js`. The pose on his line picks the mood.
- Listeners never change pose. The drawings of the heroes differ too much from pose to pose. Socrates pose 20 is not used: it has a bandage where his robot arm should be.
- Ratini says Mike's ten lines in the scrap mech fight and on the rides (`RATINI_LINES` in `js/game.js`, clips ratini_1 to ratini_10).
- Two players: `js/join.js` is the "Who's playing?" screen. Each player presses A on his own controller, first press is Player 1. `seats` says who has what, and `pollGamepad` / `pollPlayer2Gamepad` in `js/game.js` go by it. The mouse never joins by itself. The keyboard joins with Enter and always plays Player 1. The pause menu has a PLAYERS button to do it again mid-game.
- v3.0.08: recorded voices for the human on the radio (19 lines, with a light radio sound), Madam Plume (6), Dr. Pinfeather (6) and Ratini (9, two semitones down). Any shopkeeper with a recorded hello now greets you when you walk up.
- v3.0.09: Dr. Pinfeather is 3 semitones higher and 12% faster than recorded.
- v3.0.10: the squad stands still while people talk. Listeners change pose between lines with both feet locked in place: `tools/plant_feet.py` makes `assets/poses/planted` and `js/planted.js` (add a pose number to WANT and run it). `drawPlanted()` in `js/poses.js`.
