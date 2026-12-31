# HANDOFF: read this first

## IN PROGRESS, NOT PUBLISHED: the new story (branch `new-story`, local only, Mike said "let's not put it up yet")
Script: Claude Doc "Captain Cockatoo: the new story script". Built so far: the opening and Level 1. Levels 2 to 14 still tell the OLD story (Blackpaw and all).
- `js/homestory.js` draws the opening at home and the back of the truck. `js/briefing.js` BRIEFINGS[1] and `truck` have the lines. `js/street1.js` has the billboards, water stand, truck and street lines.
- Lines called `s5_1_*` are not recorded: words show instead. To record: `assets/voices/<id>.mp3` + RECORDED_CLIPS.
- `setHired()` in `js/redeyes.js`: Levels 1 and 2 have goons who quit (no red eyes, no party). `openHeroes()` in `js/game.js`: who is unlocked when you play alone (Betto L2, Petra L4, Socrates L7; with friends everybody).
- Before publishing: bump the `?v=` number and the version everywhere, and give Levels 2+ the new story.

> **This is the current game: v3.0.68, "The Radio Tower".** It is what is on GitHub and on the live site. The version before it v2.3.00, is commit `7972df9`. The helmet backstory version was dropped.


## v3.0.68: The Deep gets its first real painting (open water, by Mike)
- `assets/undersea/open_water.webp` (phones: `_small`) is the middle part of his 8 to 1 painting, `art-source/undersea/backgrounds/open_water.jpg`. It arrived 322 pixels tall and was enlarged 4 times with `tools/upscale/esrgan_cpu.py` (Real-ESRGAN models, `pip install ncnn`, no graphics card needed, 3 minutes). A bigger original from him would still be better.
- It scrolls at 0.555 sideways and 0.64 up and down, so it never repeats before the battleship. Rocks are cut from its cliff (`cliff.webp`), kelp and sand are drawn to match. The rocks used to come out as steel boxes: that line of code was behind a comment.
- MIKE'S TRICK for wide paintings: tell Gemini that one 16 by 9 picture is "one field", then ask for a picture six fields wide. Ask for backgrounds that way.
- Still stand-ins: inside the battleship, the drowned city (and the orca's bay).

## v3.0.67: sharper characters. The "Sharpen art" job is finished
- In (assets/hi, computers only): boss portraits for the briefings, 10 boss knockouts, Ratini on foot, 13 townspeople and 5 acting sheets, Chip, Roxie, Doc Featherstone and Madam Plume's poses, the mice (front, side, three-quarter), hostages, crates, gun barrels, the explosive barrel, the safe, Socrates walking left (goggle and cape put back, last cell is the old drawing because the new one lost his boot).
- `tools/sharpen/unstain.py`: run after putback.py on characters. Takes the colour back from our original wherever the sharpener stained something.
- LEFT OUT after looking: everything already in assets/hi (gang, hero and boss walk sheets: no sharper, and Caliban's face changed between steps). Milo, Dr. Hoot (both), Harry (both), Hobart's knockout, Socrates' stance and stop, mouse from behind: the character changed. Flying Wasp (face changes between drawings), gas pump, hydrant (stains), dynamite (lost its spark). freed_cheer, ratini_poses, Andy's poses: too much memory for what you see. Items and small guns: tiny on screen, not fetched. Crouch, punch and boss attack pictures: the game doesn't draw them any more.
- js/mouths.js now measures by `img.q`, so talking mouths work on double size pictures. Any new loader: use `hiPic` and `hiCell`.

## v3.0.66: playtest fixes (Gemini's list) and sharper rooms
- Gemini tested v3.0.62 and made its own zip. DO NOT merge that zip: it is older than the goggle, The Deep and levels 1 to 14. The list was checked against this version instead.
- Fixed: `fitHud()` shrinks the top panels in narrow windows; in the giant robot fight only settings and pause stay at the top (`.in-mech`); settings card fits the frame; power-up timers sit under the level panel; combo words clear of the pause button in ring.html; title buttons wrap as whole buttons; speech bubbles stay on screen; `quitToTitle()` keeps the ride you were playing picked; a held key or stick no longer moves the choice off RETRY; Blackpaw's name card sits above the words; nobody shoots during the opening banner (2.6 s safe, first shots 1.8 s later); real faces in the HUD.
- Not changed: captions still start OFF (Mike's rule), they come on by themselves when the game is muted. The walk "ghosting" isn't there: `drawSpriteFrameBlended` draws one solid drawing. Choppy walks need more drawings.
- Sharper art in: 15 hallways, the 6 war room paintings and Blackpaw's two arm pieces, the factory front (assets/hi, computers only). `tools/sharpen/truecolor.py` = run after putback.py on BACKGROUNDS: detail from the new picture, colour from ours, back to ours where something was invented.
- Left alone after looking at full size: the streets and level panoramas (m_) and shop interiors. Ours were already that size and the new ones are no sharper, some softer. The other ext_ buildings aren't drawn anywhere in the game. `m_pano_3_03` never finished and isn't needed.
- The characters followed in v3.0.67.

## v3.0.65: LEVELS 1 TO 14, no halves (Mike's rule: always whole numbers in order)
- 1 Sector 07, 2 Flooded Subways, 3 Harbor Fight, 4 The Deep, 5 Shadow-Cat Docks, 6 Clockwork Foundry, 7 The Climb, 8 Sky-Fortress, 9 Time-Warp Park, 10 Ratini's Ring, 11 Grounded, 12 City Hall Citadel, 13 Skyline Chase, 14 The Showdown.
- EVERY LEVEL NUMBER WRITTEN BELOW THIS ENTRY IS AN OLD ONE. The inside numbers (levelIndex, flight numbers, `level_3.webp`) never move, so old saves work. The number players see is `shown` in js/level.js and `RIDES` in js/game.js, plus the title pills, the zone names and the painted cards (`tools/cards14.py` repaints those).

## v3.0.64: THE DEEP, the undersea level, first version (js/undersea.js, js/seaart.js, assets/undersea/)
- LEVEL 3 and a half. Harbor Fight ends, the orca rams the boat, it sinks, everybody swims: open water, a sunken battleship (two valves open the hatch), a drowned city, the mutant orca, up to the Docks. `boatHooks.arrived` in game.js starts it, `seaHooks.docked` goes on to Level 4. `flight.sea`, save stage `"sea"` (checkpoint in `climbFloor`), title pill `data-ride="sea"`. The other level numbers did not move: the "3½" can become a real 4 once the art is finished (the painted cards have numbers on them, `tools/cards11.py`).
- Tune at the top of js/undersea.js: `RULES` (tank, swim speed, orca hits), `FISH`, `TRAPS` (ambushes), `VENTS` (air), `CREW`, `LOOT`, `WALLS`, `STOPS` (checkpoints).
- Air: 24 seconds in a tank, streams of bubbles fill it, empty costs one heart every 2.8 seconds. The orca's blowhole gives air too. Only attacks hurt.
- Orca (`orca()`): charge (the line turns solid red = he won't change his mind; make him hit the rocks and he is dizzy, double damage), tail waves with one gap, dive and come up under you, calls guppies below half. He swims by bending ONE drawing (`put(..., { wave })`), so his head never changes. Creatures the same.
- Heroes: Captain finished. Petra has two swim drawings; her out-of-air and passed-out pictures are the ones Mike wants redone, and punch and hit are faked with the swim drawing. Betto has no drawings yet: he steers a brass diving pod (`pod()`). Socrates can't be picked (you get somebody else); as a fourth player he steers a pod by remote control. When new art comes: put it in `art-source/undersea/`, run `tools/undersea/cut.py`, then `pack.py`, and add the sheet name in `drawHero`.
- STAND-INS: the backgrounds are the game's own paintings tinted blue (`blue()`). Still to come from Mike: open water, inside the battleship, drowned city. No title card yet.
- Socrates' 8 lines are not recorded (`VOICE_SCRIPT_UNDERSEA.txt`): words on the screen until then.
- The Aerial Wire is NOT in the wreck: the briefing for Level 4 says Fang has it on his flagpole. There is a Mile Zero CD in the wreck instead. Ask Mike before moving the Wire.
- Tested with a bot (every hero finishes it), not on a real phone or controller.

## v3.0.63: the clockwork goggle, everywhere
- Behind Socrates' glass is now the gear and dial from Mike's reference picture in EVERY drawing: walks, actions, crouch, punch, rocket, poses, close-ups, talking heads, painted mouths, bikes, cheer, portraits, 9 level cards. Never an eye there, never a lid over it: only his other eye blinks. The knocked-out drawing had no goggle at all and has one now.
- The button on his cape is gone from the game drawings (still on `socrates_crouch_left`, where it is green, and on the painted Level 1 card).
- How: `tools/socrates/` (`apply.py <out folder>/` writes everything; `fit.json` = the glass in each drawing). NEW Socrates art: add it in `loc.py` and `init.py`, run `fit.py`, look at the previews, then `apply.py`. Work from the art before this version (git) so the buttons aren't done twice.
- `og_team_share.jpg` and `app_icon.png` still show the old character designs (green owl). Mike has to repaint those.

## v3.0.62: more players, tougher villains; a way out of the rooms at home
- js/feel.js: `hardBy` (villains: 1, 1.25, 1.6, 2 times the hits), `hardBossBy` (bosses: 1, 1.4, 1.9, 2.4), `crewFuryBy` (attack a little more often on the street) for 1 to 4 players. `setCrew()` runs every frame, so it follows people joining and leaving. Damage is divided, health is not changed. Street, skyscrapers, Climb, rides, harbor, Grounded. Not in the giant robot fight.
- Shadowed Sylvan: a sign top left in every room says how to leave. B (circle, Shift) steps back out, or tap the sign.

## v3.0.61: up to four players
- Players 2, 3 and 4 are `MATES` in js/game.js: one slot each with his controls, controller and health card. They live in `state.player2 / player3 / player4`; `party()` is everybody. Seats and colors: js/join.js (`SEATS`, `TAG_COLORS`).
- The join screen shows as many cards as there are controllers (keyboard + mouse counts as Player 1), up to four. During play a new controller joins by pressing A. Four heroes, so four different players; with four in, LB does nothing.
- Works on the street, in the skyscrapers, on every ride, The Climb (four bikes on the roof), the harbor boat, home, and the giant robot (driver, cannon, fist, bathtub). Shops are still entered by Player 1. Ratini's Ring is still one player.
- Enemies are not tougher with more players yet. With four players Grounded still puts Betto in the cage although somebody is playing him.

## v3.0.60: smaller, tougher Ratini; Map and Credits in the pause menu
- Ratini on foot is a little shorter than the Captain (`k = 0.29` in `drawRatiniFoot`, was 0.5). On his Level 1 visit he takes 10 points (shot 1, punch 2, `TOUGH` in js/rival.js) before he runs. The first hit makes him complain, then he carries on.
- Pause menu: MAP opens the city map, CREDITS plays the credits and comes back to the pause menu (B or Esc closes them at once).

## v3.0.59: go home from inside a building
- Shadowed Sylvan on the map no longer says "step outside first". From a shop or a hallway building `teleportToDistrict` puts you back on the street first (`exitBuilding`, `putBackOnStreet`), then takes you home, and you come back to that street door. Still not during a ride or a locked fight.
- The map page's bottom line says what the buttons do there (A: go there).

## v3.0.58: Dr. Pinfeather's real backpack, and Back opens the map
- The owner's drawings of him with the teleport pack are in (`assets/climb/pinfeather/pack_*.webp`): front when he pops in, point and wave while he talks, back when he leaves. The lightning and flames were taken out of the drawings and are drawn live in `js/climbpin.js` (`bolt`, `jets`). `PICS` holds the measurements.
- Back / View on a controller, and Android's Back, open the city map (same button closes it). It opened the pack / the pause card before. That is the way home to Shadowed Sylvan. Not during a ride: the map opens but the button says to finish the ride first.

## v3.0.57: full screen really is full screen
- The browser's own full screen (green button on a Mac, F11) can keep its toolbar. The first click in the game now switches to the page's full screen, which hides it (`browserFillsScreen`, `toggleFullscreenMode` in js/game.js). Phones ask for the navigation bar to hide too.
- In Chrome and Edge, Esc pauses without leaving full screen; hold Esc to leave. Once a player leaves, the game doesn't force it back until they ask or reload.

## v3.0.56: gentler climb
- Mike: steps of 5% per street instead of 10% (`furyBy` 1 to 1.35), one extra health from Level 4 on, never two.

## v3.0.55: harder and harder
- `furyBy` and `tougherBy` in js/feel.js: one number per street (Levels 1, 2, 4, 5, 7, 8, 10, 11). `setHeat()` picks them in `buildFreshRun`. This replaces the two fixed numbers from v3.0.54.
- Skyscrapers: `ease` per tower in `TOWERS` (js/highrise.js), 0.74, 0.8, 0.85, 0.9. Rides (boat, Climb, ring, Grounded, Showdown) keep their own difficulty.

## v3.0.54: more bite
- Two numbers at the top of `TUNE` in js/feel.js: `fury: 1.35` (villains swing and shoot more often, warnings keep their length) and `tougher: 1` (villains with 3 health or more get 1 extra from Level 2 on; Level 1 stays friendly).
- Mike: it has to stay challenging, but only real attacks may hurt. Bots can't judge difficulty (they shoot too fast and results jump around): ask Mike.

## v3.0.53: only real attacks hurt
- Touching a villain or boss pushes you back (`bumpHero`), it no longer costs health. `ramming()` in js/game.js decides what still counts: charging beasts, biting swarms, the fast charge or dive of `RAMMERS`, and bosses that run you over. Both players.

## v3.0.52: fair deaths
- The knocked-out screen says what got you and what to do about it (`GOT_BY`, `sayWhatGotYou` in js/game.js; every hit on player 1 sets `p.hurtBy`). Rides other than the towers keep the old text.
- A villain's shot fired off screen can't hurt player 1 until it has been visible for a third of a second (`pr.unseen`).

## v3.0.51: Ratini's first visit
- `js/rival.js` (`level.rival`, Level 1 only): between x 1450 and 3300, once no enemy is near (from 2000 on in any case), he drops in, his landing stuns his own men, insults you, calls his boys, nobody comes, he runs off. Hit him any time: he yelps, drops 10 vials and runs. All his lines were already recorded. It sets up the mech fight and the ring.

## v3.0.50: teaches one thing at a time
- `js/teach.js`: in the first run of Level 1 a small card shows one lesson (walk, jump, punch, shoot, dash, bomb, switch hero), waits until you do it or 14 seconds, then a quiet stretch. Remembered in localStorage `cc_taught`. The button strip at the bottom is hidden meanwhile.
- The controls left the title screen: CONTROLS button there and in the pause menu, with "TEACH ME AGAIN".
- The unfinished smoother walk (body glides between drawings) is not in the game.

## v3.0.49: punches land harder
- Longer freeze, a small shake and sparks at the fist on every punch (js/game.js, "Punch enemies"). A longer freeze for bosses.

## Next up (Mike, after Wednesday Dec 30)
- Smooth hero walks from Gemini video: start pictures, prompt and steps are in `art-source/walks/README.md`. Captain first.
- More paintings to walk into, like the tents (`js/depth.js`). He loved it.

## v3.0.48: a real health bar
- The green pieces that said ARMOR were always health. Now it is one big HEALTH bar at the top (`drawLife` in js/game.js, `.life` in style.css): green, yellow, orange, red; a notch per hit; white shows what you just lost; it pulses on the last hit. Player 2 has the same.
- SHIELD is its own thin row under it (`drawWard`): blue = shields, grey = worn armor. Only there while you have some. Those take hits before health does.
- `watchLife()` checks every frame, so nobody has to remember to redraw it.

## v3.0.47: the skyscraper climbs are about 20% easier
- One number in `js/highrise.js`: `EASE = 0.8` (1 = the first version, lower = easier). It covers all four towers: thrown furniture, falling furniture, guards' shots, the foreman's attacks and health, and the short safe time after a hit. Test bots took 15% fewer hits per minute and 30% fewer per climb.

## v3.0.46: playtest fixes
- Paintings (`js/depth.js`): `leavePictures()` in js/game.js clears `p.deep` and `p.zoff` for both players. It runs in `buildFreshRun` and at the start of every climb and ride. Before this, a hero still inside a painting carried that spot into the next level and could not fight or be seen. A new ride must call it too.
- Layout fixes are together at the end of style.css ("v3.0.46"): title screen fits 1280x720, pause buttons wrap, upright phone LEVEL COMPLETE, one PAUSE button on touch, level name banner, pack tabs and item names, no save message over the open pack.

## v3.0.45: Dr. Pinfeather teleports around The Climb
- `js/climbpin.js` (`Pin`, owned by `Climb` as `this.pin`): he pops in with a teleport backpack, says a line, tosses a bomb (two from floor 7 up) and pops out. About 2 seconds after you reach a floor, then every 6 to 10 seconds. Timing in the constants at the top. Not while the squad is landing; at the end he watches the tower fall and says the "Ka-boom" line.
- Bombs: 1.5 second fuse with a red ring. They hurt you and his own people. Shoot one and it goes off early.
- His mouth: `picture()` squeezes the open mouth in his own drawings (`PICS` holds where it is). The backpack and straps are drawn in code.
- Lines: `PINFEATHER_LINES` in js/game.js. 1 to 4 are recorded. 5 to 16 wait for a recording (`VOICE_SCRIPT_PINFEATHER.txt`) and stay unused until their id is in `RECORDED_CLIPS`. Heroes don't talk over him (`climbHooks.quip`).

## v3.0.44: The Climb is twice as tall, and you have to earn the ride home
- `js/climb.js`: 12 floors (was 6). Floors 6 to 11 are new: hooks, rolling girders, two hooks and a lift, lifts, hooks, the last lift. Everything is counted from `SLABS` (`TOP`, `ROOF`), so a new floor is just more lines in the lists. `INSIDE` = floors with walls, the rest is open steel.
- `GIRDERS`: `ride` goes up when you step on it, `lift` goes up and down by itself, `roll` rolls on a rail. You are carried along on all three.
- Many more bad guys, more on every floor (`CREW`).
- The roof (`roofFight`): nobody is there. Three waves (`WAVES`), then the squad flies in and lands, he presses the remote, his own empty bike (`assets/sky/ride_empty.webp`) comes by itself, he steps up to it and they all take off while the tower falls. Timing in `PICKUP`, parking spots in `PARK`. In co-op both bikes come.
- Owner's standing order: push to GitHub after every set of revisions.

## Ratini's Ring v1.23: LEVEL 8½, in the game since v3.0.43 (ring.html, js/ring.js, js/ringbout.js, assets/ring/)
- Where it sits: Level 8's finish card (Ratini snatches the Power Tube), then `startRing()` in game.js, then briefing 7 and GROUNDED (Level 9). It is a ride: `RIDES.ring`, `NEXT_RIDE[6]`, save stage `"ring"` (the round is kept in `climbFloor`), title pill `data-ride="ring"`. The other level numbers did not move.
- How it runs: `js/ringbout.js` opens `ring.html?game=1` in a frame on top of the game. The game's own loop, sound and controllers stop (`state.mode === "ring"`). The frame posts `round`, `won` or `quit` back. `ring.html` still works alone too. Every lost bout makes the next one a bit easier (`ease`).
- Voices: every line has a file name in js/ring.js. No file in `assets/voices/` = caption only. Ratini's 21 (`ring_rat_*`) are in since v1.13, made by Mike with his own Ratini voice on Fish Audio. The Captain's 19 (`ring_cap_*`) are in since v1.14. Petra's 12 (`ring_petra_*`) are in since v1.15; `petra(what)` = her shouts from the side, one at most every 16 seconds. The referee's 26 (`ring_ref_*`, Fish voice, raised 4 half tones the same way) are in since v1.18. `ring_ratini_*` are redone in the new voice since v1.21 (that batch came out deeper, so it went up a bit more). Nothing left to record (`VOICE_SCRIPT_RING.txt`). A corner scene waits for its line to finish; `MAD` = when his eyes turn red, timed to `ring_rat_06`.
- Lip sync (v1.16): `tools/ring/mouths.py` bakes half open and open mouths for the guard poses, the corner close-ups and the referee (`assets/ring/mouths.webp`, `js/ringmouths.js`) and the talking faces for the caption box (`talkers.webp`). `tools/ring/lips.py` writes `js/ringlips.js` from the recordings. RUN lips.py AFTER ADDING ANY CLIP: a line that isn't in ringlips.js is caption only. New clips or art: raise the `?v=` too.
- Ratini's ring clips are his Fish recordings raised 4 half tones with `tools/ring/ratini_voice.py` (`ring_ratini_*` too). Treat new ones the same way.
- v1.20: everybody walks. Ratini steps in every pose (`LEGS_RAT` covers hit, gut, dizzy and swing too), waddles, and runs off on his own legs; the referee steps too. Petra is off screen until she has something to say: she hurries in from the left (`assets/ring/petra_walk.webp`, made by `tools/ring/petrawalk.py` from her game walk with the blaster taken out), yells from behind the ropes, turns and strolls off. Her line starts when she gets there; until then `busy()` holds the others.
- v1.19 (Mike's rules): NOBODY IS EVER CUT OFF. All lines go through `speak()`; whoever is talking finishes, the next one waits in `queue` (overlap only in the last 0.3 seconds, `talking()` in ring.html). The referee's counting waits too. Only the player's skip stops a voice. No subtitles: the caption box only shows when the voices are off or a line has no recording. The scene is drawn smaller (`Z` in `draw`) and fades to black behind the crowd.
- The referee has his own art since v1.19: `tools/ring/refs.py` cuts Gemini's seven blue-screen poses and gives each one three mouths (`assets/ring/referee.webp`, `js/ringref.js`). `REFACTS` = his poses per line, `refWalk` = where he stands. The shopkeeper turtle isn't used here any more.
- v1.17: Socrates is out of this level (Mike's call); Petra coaches both breaks. She walks up BEHIND the ropes on the LEFT when she talks (`drawPetra`, `petraWalks`) and changes pose in the middle of a line (`ACTS`, `PETS`; only poses with painted mouths in `assets/faces`). Nobody starts a line while he is being punched; he says his bit afterwards (`struck`, `afterwards`).
- The referee talks (`REFEREE` in ring.js) and answers Petra.
- A boxing match, Captain against Ratini, for the Power Tube. It has its own version number (`VERSION` in js/ring.js; also raise `?v=` in ring.html).
- v1.11: `corner_thug` repainted, open empty hand so the horseshoe and the brick can both sit on it. The old `thug.webp` is still used for the leg grab.
- v1.9: corner close-ups painted by Gemini: `corner_captain`, `corner_petra`, `ratini_corner` (two pictures side by side: smug, furious; the horseshoe drops into the cuff at 253, 305). `drawCorner` = one shot on a wide screen, two comic panels on an upright phone. The Captain has a knockout pose. Smug Ratini is full size since v1.10. The others came from screenshots at about half of Gemini's full size: swap in the originals for the shop version.
- v1.7: walking without walk drawings. `pose()` cuts the legs off the standing poses (`LEGS_RAT`, `LEGS_CAP` = hip height, where left and right leg split, crotch height; a patch of trousers stays behind the legs so no hole opens) and steps them. `steps()` measures how far each fighter really moved, so the feet don't skate. `STRIDE` = step length.
- v1.6: speed. The fight always runs at real speed (small steps, `steps` in ring.html); slow machines draw less sharp instead (`crisp`). Hall and mat are painted once (`bake`), pictures are unpacked once (`pic`). Punches, dodge and walking are about a quarter to a third faster. Ratini circles by himself (`circ`). Front and back views show from `TURN` = 0.42, with a quick turn (`spin`).
- v1.5: the Captain's side poses (`capside` in cut.py, all in `captain_views.webp`; `captain_box.webp` is gone). Corner scenes are close-ups of just the fighter and his coach (`zoom`, `near`, `tall` in `drawCorner`). `ratini_corner.webp` is two old small drawings enlarged: replace it with one big new painting.
- v1.4: Mike's new boxing poses. Ratini: side, front, back, one flat knockout (`assets/ring/ratini_box.webp`). Captain: front and back (`captain_views.webp`). Cut from Gemini blue-screen sheets by `tools/ring/cut.py`, which also writes `js/ringart.js`. `depth()` picks the view: beyond `TURN` they are drawn from the front and back, and they can punch that way too. When one stands in front of the other they are slid apart on the screen (`sideV`, `apart` in `draw`).
- v1.3: depth and circling. `z` = front to back. Hold up or down and they circle (`orbit`). `apart()` keeps them from overlapping, lets the Captain shove Ratini, and turns them side on when somebody swings. Big swings can be sidestepped (`R.aim`).
- v1.2: body blow and uppercut (`PUNCH`), named combos (`COMBOS`), corner scenes between rounds (`CORNER`, `drawCorner`): he hides a horseshoe, then a brick, in his glove (`load`). Finishing a combo knocks it out.
- Tune: `HERO`, `PUNCH`, `COMBOS`, `ROUNDS`, `MOVES`. The same punch over and over makes him swing back and nothing stops that swing (`mad`, `armor`).
- `RAT` = where his fists and eyes are in each drawing of `ratini_foot.webp`. The gloves are drawn by code. `bent()` bends a picture while the feet stay put. Fighters are drawn as if the Captain is on the left and mirrored when he isn't (`dir`).
- STILL NEEDED: 3/4 views (front and back) of both for the turns, Ratini gloating and running in gloves, recordings of the new lines (captions show until then).
- Not tested on a real phone or a real controller by Claude.

## Waiting for Wednesday, Dec 30, 2026 (art is saved in `art-source/`, the game does not load it)

**1. Clockwork goggle: DONE in v3.0.63.**

**2. The undersea level: first version is in since v3.0.64.** What is still missing:
- `orca/`: complete. Use ONE head for the four swim drawings (the teeth differ a little). Bubbles come out of the blowhole.
- `creatures/`: 12, one drawing each. Bend the body and tail in code to make them swim. Remove the names under them and the painted glow on the two with a lamp. Manta: wings up, mid, level, down. Reef Gulper and Angler Brute also have a closed mouth, for a chomp.
- `captain/`: complete. Punch comes straight out of the swim drawing (near hand keeps the gun). Take the tank and body for the punch from `swim_3`, its own are speckled.
- `petra/`: two swim drawings are good. Still to come from Mike: opposite kick, punch, hit, out of air (this one has the Captain's gun and gloves), out face up (his gloves), out face down with eyes closed.
- Betto: all still to come. Backgrounds still to come: open water, inside the battleship, drowned city.
- `socrates_infirmary/`: he is hurt and talks from bed. Three mouths, asleep, thumbs up, pointing. Take only the beak and eyelid from the others, onto one base picture. Oil drip and heart monitor can move in code.
- Keep `art-source/` out of the paid build. It is only for making things.

## v3.0.42: you climb the skyscraper from the street, no cut; pause shows the level
- The tower stands on the street now (`drawTowerFoot` in js/highrise.js, the same picture the climb uses). Touch the wreck, or press up at the ladder, and `checkRoad` swaps to the climb without a fade: same spot, same picture, then the camera goes up with you. `streetPicture()` in js/game.js photographs the empty street (`bare` in renderGame), so you look down on the real one. It is thrown away afterwards (memory).
- `enter()` starts from the street camera (phone zoom too). `wide()` pulls the camera back as you climb (`this.z`, 1 to 0.8, less on phones) so the city shows on both sides. `clouds()` = clouds above row 6. `FOOT` = the first ladder, two rows long.
- Walk left at the bottom and you are back on the street (`towerHooks.back`). If you had already climbed part of it, it still fades straight to that floor.
- Pause screen: level number, name and place (`syncPauseCard` in js/game.js).

## v3.0.41: no more glow in the storms
- Mike's call: characters keep their normal colors in a toxic storm. The green tint and halo (`beginGlow`, `endGlow` in js/storm.js) are gone for good. Don't bring them back. Sky, rain, puddles, lightning and thunder are the same.

## v3.0.40: The Showdown, shields that hug the robots
- `drawShield` in js/mechcrew.js: no more oval. Every frame it takes the robot's own outline, swells it and lights the edge. Faint while the shield is up, bright when it is held, a white flash where it is hit, stutters when it is nearly gone. Three small canvases (`makeSkin`), smaller on phones.

## v3.0.39: one face per hero, first sharpened art, a rougher Grounded

**Faces (js/poses.js).** Owner's rule: the eyes must stay registered. Mouth and blink pictures used to be whole repainted heads, so eyes, goggle and brows changed with every mouth. Now `assets/story/talk_*.webp` is always the close-up itself with ONLY the beak (or eyelids) swapped, made by `tools/sharpen/onehead.py`. Never use a whole generated head for a mouth.
- `drawTalker()` keeps the eyes on the same spot of the screen when a pose changes (`EYES`). Measure a new close-up and add it there.
- Socrates (REPLACED in v3.0.63, he has the clockwork now): every drawing had the same goggle with the same eye behind it. No circuits, no strap between the eyes, no cape button.
- The full figures (`assets/hi/poses`, 3 times the size, listed in `HI_3`) carry the close-up's head, and `assets/faces/<hero><n>.webp` the same mouths.

**Sharpened art.** `tools/sharpen/putback.py` (line up, match colours, cut out) then `apply.py`. In so far: hero poses, the Captain's four close-up paintings, credits, victory, cheers, helicopter, two flyers.
- LOOK at every picture next to the original before using it. The sharpener invents things. Rejected: Vespera (got a library), medals (gibberish lettering), thugs, v_fang, v_grizz, v_ratchet, v_lynx, Petra 09, Captain 09, Betto 02, 07, 19 and cheer.
- Hover bikes (`ride_*`, `bikes`, `turn_*`) and the flying bosses (`p_*`): `putback.py`, then `stills.py` (whatever doesn't move in the original comes from ONE sharpened frame, so nothing flickers), then `socbike.py` (one goggle for Socrates: the turnaround used to have two). `hiCell` in js/skyrun.js handles the double size sheets.
- Waiting: the bosses on foot. Their heads move in every frame, so check that details don't change from frame to frame.

**Grounded (js/grounded.js).** Bridges wider and in the middle of the road; `GRACE` = how far past the edge you can hang; let go of up/down and the bike pulls back onto the planks. Six gaps you can only clear with the boost (`CRACKS` with null + a full width `RAMPS`). 41 villains instead of 13 (`CREW.push`). 31 patches of loose rock instead of 7 that kick the bike around at speed (`r.kick`). Holding right in a jump no longer tips you into a wipeout. The bomber clock is 66 seconds. The ground no longer smears into stripes on the high hills.

## v3.0.38: Level 3 is HARBOR FIGHT, a 3D boat battle (js/harborride.js, js/harbor/)
- Replaces the side view Boat Chase. You drive freely over 3D waves: three waves of boats, then Sludge Gator. The save name is still `boat` and the inside number is still flight 3, so old saves work.
- `js/harborride.js` is what the game talks to (same calls as the other rides). It downloads the 3D part during the Level 3 briefing, and frees the graphics memory when you leave.
- If 3D won't start, `js/boatrun.js` (the old Boat Chase) plays instead. Keep that file. Test it with `window.NO_3D = 1`.
- `js/harbor/harborrun.js`: the level. Tune `RULES`, `FOES` (hp = hits) and `ROUNDS` at the top. `STOPS` = checkpoints (wave 3 and Gator).
- `js/harbor/sea.js`: `WAVES` sets how rough the sea is. `height()` and the shader use the same formula: never change one alone. `js/harbor/models.js`: boats, wrecks, ramps, characters.
- Three.js r180 (MIT license, notice is in the file) is in `js/harbor/three.*.min.js`. No other game's code was used. Hull pictures in `assets/harbor/` are cut from our own `boat_hero`, `boat_enemy` and `shipwreck`.
- Two players share one boat: Player 1 drives and shoots, Player 2 has the bow gun. A knocked out driver hands over the wheel for 8 seconds.
- Hop = jump button, boost and ram = dash, stomp = land on a boat, ramps + left/right = barrel roll.
- STILL NEEDED: Betto from behind (`assets/betto_back_sheet.png`, 7 across, 240 x 340 each, like Petra's). Until then he stands sideways. Hook it up in `HEROES` in models.js.
- Not tested on a real phone, real controller or real graphics card yet. It lowers its own resolution when a machine is slow.

## v3.0.37: The Showdown, rebuilt as a slugfest (js/mech.js, js/mechcrew.js)
- No more joints to aim for and no beacon. Any hit counts: shield first, then the robot itself. Limbs fall off Caliban at 75, 52, 32 and 15 percent (`BREAKS`). `wornPic` paints cracks and holes over the art as either robot wears out.
- No ammunition. Everything makes heat (`warm`, `HEAT`). At 100 a robot overloads (`overload`) and stands still, shield off, for up to 5 seconds. Betto or Blackpaw bring ours back sooner (`filled`).
- Shield: LB, Q or down. Chest blast: X+Y (X+R), works from behind the shield, and blows out Caliban's furnace if they meet. Kick: B or Shift. Jets: hold jump.
- One color per weapon: `HUE` in js/mechlines.js.
- Tuning: `HIT` (how hard he hits us), `TOUGH` (how much of our damage counts), gravity `G`, `walk`, and 0.74 in `body` (swing speed).

## v3.0.36 The Feathernator, second round

- Eye ray (RB / E) instead of the head cannon, recharges by itself. Combos in `drive()` in `js/mech.js`: jump + punch = FEATHER HAMMER, super + shove = ARMS AWAY (both arms fly behind him; hits in the back do 1.9 times the damage, for both robots 1.4 on you).
- Air support in `js/mechcrew.js`: Betto (rockets, teleports) and General Blackpaw in a flying jeep (shells). `z` = depth, -1 behind the buildings, +1 in front of the camera.
- Turning: `front()` in `js/mech.js` shows a front painting (`assets/mech/h_front.webp`, `v_front.webp`). Pilots in round windows: `drawPilot()`.
- Buildings have side walls, a back and two hazy rows behind them (`js/bricks.js`: `walls()`, `drawFar()`, `B` = depth).
- All close-ups come from the sharpened art now: `assets/story/close_*.webp` plus `talk_*.webp` (mouths and blinks), `TALK` in `js/poses.js`.
- 241 new voice clips from Fish Audio (Petra, Socrates, Betto, Caliban "Deep Voice", Vespera).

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

- Captain | `s3_7_1` | Then we knock it down.
- Captain | `s4_0_3` | Everything we love is standing on these streets. So nobody gets past us. Not tonight.
- Captain | `s4_away_1` | Arms away! Get around behind him!
- Captain | `s4_back_1` | He turned around! Hit him in the back!
- Captain | `s4_bomb_1` | Hats off, Caliban!
- Captain | `s4_bomb_2` | This one's from all of Ellay!
- Captain | `s4_limb_1` | One less thing to hit us with!
- Captain | `s4_limb_2` | It's coming off! Don't let up!
- General Blackpaw | `s2_e_4` | You wanted to rebuild it, Your Majesty. So sweep.
- General Blackpaw | `s4_paw_1` | Command is in the air. Did you think I'd watch this on a screen?
- General Blackpaw | `s4_paw_p_1` | Ammunition for Agent Petra. Make it count.
- General Blackpaw | `s4_paw_p_2` | Reloaded, Agent. Give him my regards.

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

**NEXT BIG LEVEL: UNDERSEA (Mike, Dec 28, 2026). Not started, art is being made.** Becomes Level 4, straight after Harbor Fight, and leads to the Docks. Something rams the boat, it sinks, and the heroes dive with air tanks that bubbles refill: past mutant creatures, through a sunken battleship (the Aerial Wire is in it) and a drowned city, to a mutant orca. Socrates is NOT in this level and can't be picked: he is in the infirmary and talks on the radio. Heroes underwater: Captain (art done), Petra (part done), Betto (to do).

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

- **The Climb**, a vertical level after Level 4. Six floors (twelve since v3.0.44): ladders and rolling barrels, planks that fall, a windy beam (hold down to brace), swinging hooks, a crane ride with welder wasps, and the roof with a Mile Zero CD and the hover bikes. Every floor is a checkpoint. Works for all four heroes and two players. It is on the level select as LVL 4½.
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
