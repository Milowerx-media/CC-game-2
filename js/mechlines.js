// What the crew shouts during the giant robot fight (js/mech.js). Each line has a recording name; until it is recorded the words show next to a little picture.
const L = (who, pose, id, ...texts) => texts.map((text, i) => ({ who, pose, text, id: `s4_${id}_${i + 1}` }));
export const LINES = {
  cat: L("betto", "11", "cat", "Uh, guys? Who ordered the giant cat?"),
  hide: [ // nothing works yet: his joints are hidden in the armor. These come one after the other.
    ...L("petra", "12", "hide_p", "I'm hitting him and nothing's happening!"), ...L("socrates", "14", "hide_s", "My rockets bounce right off! What's he made of, bad manners?"),
    ...L("betto", "09", "hide_t", "I shot him! He went CLANG! Is that good?"), ...L("cockatoo", "11", "hide_c", "He's got to have a weak spot. Find me his joints!"), ...L("petra", "06", "hide_q", "I can't see them. It's all smoke and armor out here!")
  ],
  beacon: L("blackpaw", "01", "beacon", "Hold on, squad. I'm lighting him up."),
  seen: L("cockatoo", "02", "seen", "There! The orange! Hit everything that glows!"),
  hitP: L("petra", "18", "hit_p", "That's working! Keep him still!", "Right in the shoulder pad. Those are SO last century.", "He felt that one!"),
  hitS: L("socrates", "10", "hit_s", "Direct hit! Write that one down!", "That's coming loose! I know loose when I hear it!", "Now we're cooking!"),
  hitT: L("betto", "15", "hit_t", "What do you call a robot with bad knees? Anything you want, he can't catch you!", "I'm helping! Am I helping?", "What do you call a giant cat? Um. SIR?", "Why did the robot cross the road? Because we threw him!", "I shot the orange thing! It was the good orange thing, right?"),
  dryP: L("petra", "12", "dry_p", "I'm empty! Betto, sweetie, bullets!", "Click? I don't do click. Reload me!"),
  dryS: L("socrates", "14", "dry_s", "I'm out! Where's my ammo, kid?", "Fist's empty! Betto! Rockets! Now!"),
  dryC: L("cockatoo", "11", "dry_c", "No bomb in the hat! Betto, I need another one!"),
  fetch: L("betto", "09", "fetch", "I'm on it! What was it again?", "Back in a second! Nobody win without me!", "Going shopping! Anybody want a snack?"),
  heavy: L("betto", "11", "heavy", "I got the big one! It's heavy! Is it supposed to tick?", "Mega bomb coming through! Don't sneeze!"),
  loadP: L("betto", "20", "load_p", "Bullets for Petra! Sign here!", "Fresh bullets! They're still warm!"),
  loadS: L("betto", "15", "load_s", "Rockets for the Sergeant! Pointy side out, right?", "Special delivery! No tipping! The robot might fall over!"),
  loadC: L("betto", "20", "load_c", "Bomb's in the hat! I repeat, there's a bomb in your hat!", "Head's loaded, Captain! That sounded better in MY head!"),
  bomb: L("cockatoo", "20", "bomb", "Hats off, Caliban!", "This one's from all of Ellay!"),
  offS: L("socrates", "18", "off_s", "He took my arm off! I'm IN the arm! Good thing I made it fly!"),
  offP: L("petra", "18", "off_p", "Excuse me! That was attached! Fine. I fly better alone!"),
  backS: L("socrates", "10", "back_s", "Fist's back on. Nobody tell the warranty people."),
  backP: L("petra", "06", "back_p", "Did you miss me? Of course you did."),
  behind: L("betto", "11", "behind", "Behind you! No, the other behind you!", "Captain! Turn around! Turn AROUND!"),
  wreck: L("socrates", "06", "wreck", "I'll fix that building later."),
  limb: L("cockatoo", "20", "limb", "One less thing to hit us with!", "It's coming off! Don't let up!")
};
