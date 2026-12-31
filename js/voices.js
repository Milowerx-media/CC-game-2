// Hero Combat Quips, Recorded Voice Clip Loader, & Toggleable Speech Engine
// Automatically plays real recorded MP3/WAV clips from assets/voices/<id>.mp3 if present,
// and lets the player disable robotic browser TTS with 1 click while keeping comic bubbles!

export const COMBAT_QUIPS = {
  cockatoo: {
    start: [
      { id: "cockatoo_start_01", text: "Look at this place... somebody really forgot to take out the trash!" },
      { id: "cockatoo_start_02", text: "Time to ruffle some syndicate feathers!" },
      { id: "cockatoo_start_03", text: "Crest is combed, blaster's charged, let's roll!" },
      { id: "cockatoo_start_04", text: "Ellay used to be a nice neighborhood before Caliban moved in!" },
      { id: "cockatoo_start_05", text: "Alright Freedom Fighters, let's give these goons a wake-up call!" },
      { id: "cockatoo_start_06", text: "Smells like burnt wiring and bad decisions — my favorite!" },
      { id: "cockatoo_start_07", text: "Cockatoo is in the building! Everybody look busy!" }
    ],
    kill: [
      { id: "cockatoo_kill_01", text: "Tell Caliban I've got plenty more where that came from!" },
      { id: "cockatoo_kill_02", text: "Ooh, that's gonna void your warranty!" },
      { id: "cockatoo_kill_03", text: "Next time try ducking, pal!" },
      { id: "cockatoo_kill_04", text: "Don't worry—I'm sure that'll buff right out!" },
      { id: "cockatoo_kill_05", text: "Special delivery from the Feathered Freedom Fighters!" },
      { id: "cockatoo_kill_06", text: "Lights out, scrap-head!" },
      { id: "cockatoo_kill_07", text: "Boom! That's one less street thug on Ellay's payroll!" },
      { id: "cockatoo_kill_08", text: "Fly south for the winter, pal!" },
      { id: "cockatoo_kill_09", text: "Hope you saved the receipt for that armor!" },
      { id: "cockatoo_kill_10", text: "Say goodnight to the bad guy!" },
      { id: "cockatoo_kill_11", text: "You call that an ambush? I've seen tougher pigeons!" },
      { id: "cockatoo_kill_12", text: "Order up—one knuckle sandwich to go!" },
      { id: "cockatoo_kill_13", text: "Should've stayed in bed today, buddy!" },
      { id: "cockatoo_kill_14", text: "Clean sweep! Somebody get a broom!" },
      { id: "cockatoo_kill_15", text: "That's what you get for messing with a cockatoo!" },
      { id: "cockatoo_kill_16", text: "Whoops! Did I break your shiny gadget?" },
      { id: "cockatoo_kill_17", text: "Down goes another Syndicate stooge!" },
      { id: "cockatoo_kill_18", text: "Featherweight champion of Sector Seven, baby!" },
      { id: "cockatoo_kill_19", text: "Keep the change, you rusty varmint!" },
      { id: "cockatoo_kill_20", text: "Check, please! Next table!" }
    ],
    combo: [
      { id: "cockatoo_combo_01", text: "Whoa, somebody call the cleanup crew—I'm on fire!" },
      { id: "cockatoo_combo_02", text: "Three-piece combo, extra crispy!" },
      { id: "cockatoo_combo_03", text: "Did anybody get that on camera?!" },
      { id: "cockatoo_combo_04", text: "Boom, boom, BOOM! Like knocking down bowling pins!" },
      { id: "cockatoo_combo_05", text: "Can't stop, won't stop—Captain's in the zone!" },
      { id: "cockatoo_combo_06", text: "Somebody cue the heroic trumpet music!" },
      { id: "cockatoo_combo_07", text: "Whoa—even I didn't know I could move that fast!" }
    ],
    hurt: [
      { id: "cockatoo_hurt_01", text: "Hey! Watch the crest—it takes two hours to style this!" },
      { id: "cockatoo_hurt_02", text: "Ow! Cheap shot, pal!" },
      { id: "cockatoo_hurt_03", text: "Okay, NOW you've officially ruined my mood!" },
      { id: "cockatoo_hurt_04", text: "Hey! That's dry-clean only!" },
      { id: "cockatoo_hurt_05", text: "Oof! Alright, no more Mr. Nice Bird!" },
      { id: "cockatoo_hurt_06", text: "Watch the plumage, buddy!" },
      { id: "cockatoo_hurt_07", text: "Ow! You're gonna pay for that scratch!" }
    ],
    powerup: [
      { id: "cockatoo_powerup_01", text: "Ooh, shiny! Don't mind if I do!" },
      { id: "cockatoo_powerup_02", text: "Now THAT'S what I call an upgrade!" },
      { id: "cockatoo_powerup_03", text: "Jackpot! Just what the Captain ordered!" },
      { id: "cockatoo_powerup_04", text: "Ooh yeah, feel that extra firepower!" },
      { id: "cockatoo_powerup_05", text: "Don't mind if I borrow this permanently!" },
      { id: "cockatoo_powerup_06", text: "Look out Syndicate—I just leveled up my toy box!" }
    ],
    super: [
      { id: "cockatoo_super_01", text: "Hope you brought an umbrella—FEATHER-STORM incoming!" },
      { id: "cockatoo_super_02", text: "Clearing the whole boulevard in three... two... ONE!" },
      { id: "cockatoo_super_03", text: "Maximum plumage! FEATHER-STORM OVERRIDE!" },
      { id: "cockatoo_super_04", text: "Watch the skies, creeps—here comes the Captain's special!" }
    ],
    miniboss: [
      { id: "cockatoo_miniboss_01", text: "Cute scrap-walker, Ratini! Did you build that out of a toaster?" },
      { id: "cockatoo_miniboss_02", text: "Whoa, big ugly boss alert! Good thing I brought extra ammo!" },
      { id: "cockatoo_miniboss_03", text: "Step right up, heavyweight—let's see what you got!" },
      { id: "cockatoo_miniboss_04", text: "You're blocking the street, pal, and I don't pay tolls!" }
    ],
    boss: [
      { id: "cockatoo_boss_01", text: "A giant robot cat? Seriously, Caliban? Compensating much?" },
      { id: "cockatoo_boss_02", text: "End of the line, big guy! Ellay belongs to the birds!" },
      { id: "cockatoo_boss_03", text: "Alright, main event time—let's bring the house down!" },
      { id: "cockatoo_boss_04", text: "Big chair, big ego, bigger target! Let's dance!" }
    ],
    victory: [
      { id: "cockatoo_victory_01", text: "And THAT is how a cockatoo cleans up downtown!" },
      { id: "cockatoo_victory_02", text: "Another district liberated! Somebody get me a beer!" },
      { id: "cockatoo_victory_03", text: "Tell Caliban we're just getting started!" },
      { id: "cockatoo_victory_04", text: "Mission complete—and not a single crest feather out of place!" }
    ]
  },

  socrates: {
    start: [
      { id: "socrates_start_01", text: "Hmph! Back in the Feather-Corps we cleared twice this rubble before reveille!" },
      { id: "socrates_start_03", text: "Lock and load, soldiers! No mercy for Caliban's rabble!" },
      { id: "socrates_start_04", text: "Brass leg oiled, cigars stowed, cannon loaded—move out!" },
      { id: "socrates_start_05", text: "Let's show these tin-pot hoodlums what real discipline looks like!" },
      { id: "socrates_start_06", text: "Keep your eyes peeled and your powder dry, rookies!" },
      { id: "socrates_start_07", text: "Sergeant Socrates reporting for demolition duty!" }
    ],
    kill: [
      { id: "socrates_kill_01", text: "Sit down, maggot! You're dismissed!" },
      { id: "socrates_kill_02", text: "Bah! Kids today can't even take a proper brass shell!" },
      { id: "socrates_kill_03", text: "Stay down and polish my peg-leg!" },
      { id: "socrates_kill_04", text: "That's what happens when you skip basic training!" },
      { id: "socrates_kill_05", text: "Hmph! Scrap metal—just like the good old days!" },
      { id: "socrates_kill_06", text: "Drop and give me twenty—oh wait, you're already down!" },
      { id: "socrates_kill_07", text: "Target neutralized! Next clown in line!" },
      { id: "socrates_kill_08", text: "You call that cover?! Pathetic!" },
      { id: "socrates_kill_09", text: "Sent straight to the scrapheap with honors!" },
      { id: "socrates_kill_10", text: "Never bring a peashooter to a Sergeant's war!" },
      { id: "socrates_kill_11", text: "Heh! Still sharper than half these young recruits!" },
      { id: "socrates_kill_12", text: "Boom! That'll rattle your rivets loose!" },
      { id: "socrates_kill_13", text: "Back in '98 we didn't even need plasma—just grit!" },
      { id: "socrates_kill_14", text: "You're out of uniform AND out of luck!" },
      { id: "socrates_kill_15", text: "Chalk another one up for the old warbird!" },
      { id: "socrates_kill_16", text: "Discharged! Permanently!" },
      { id: "socrates_kill_17", text: "Tell your commander Socrates says hi!" },
      { id: "socrates_kill_18", text: "That's regulation firepower right there!" },
      { id: "socrates_kill_19", text: "Hmph! Barely warmed up my barrel!" },
      { id: "socrates_kill_20", text: "Fall in line—flat on the pavement!" }
    ],
    combo: [
      { id: "socrates_combo_01", text: "Still got it! Somebody write that down!" },
      { id: "socrates_combo_02", text: "Not bad for an old warbird with a brass leg, eh?" },
      { id: "socrates_combo_03", text: "Textbook flanking! Put that in the field manual!" },
      { id: "socrates_combo_04", text: "Stack 'em like sandbags, boys!" },
      { id: "socrates_combo_05", text: "Hah! Just like the Battle of Rust Creek!" },
      { id: "socrates_combo_06", text: "Give this veteran a medal—and more shells!" },
      { id: "socrates_combo_07", text: "That's five-star military precision right there!" }
    ],
    hurt: [
      { id: "socrates_start_02", text: "My brass leg's aching already... somebody's gonna pay for that!" }, // recorded as an entrance, but it belongs here
      { id: "socrates_hurt_01", text: "Blast it! Right in the bad knee!" },
      { id: "socrates_hurt_02", text: "Why you little—get off my battlefield!" },
      { id: "socrates_hurt_03", text: "Gah! You just dented my favorite brass plate!" },
      { id: "socrates_hurt_04", text: "Tis merely a flesh wound—now eat artillery!" },
      { id: "socrates_hurt_05", text: "Insubordination! I'll court-martial your whole squad!" },
      { id: "socrates_hurt_06", text: "Oof! That's gonna make my rheumatism flare up!" },
      { id: "socrates_hurt_07", text: "Hit an old veteran, will ya?! Bad move!" }
    ],
    powerup: [
      { id: "socrates_powerup_01", text: "Finally! Some proper military-grade hardware!" },
      { id: "socrates_powerup_02", text: "Now THIS has some real kick to it!" },
      { id: "socrates_powerup_03", text: "Quartermaster would weep tears of joy seeing this!" },
      { id: "socrates_powerup_04", text: "Heavy ordnance secured—stand clear!" },
      { id: "socrates_powerup_05", text: "Heh! Reminds me of my old trench mortar!" },
      { id: "socrates_powerup_06", text: "Now we're cooking with rocket fuel!" }
    ],
    super: [
      { id: "socrates_super_01", text: "INCOMING ARTILLERY! Cover your ears, rookies!" },
      { id: "socrates_super_02", text: "FIRE FOR EFFECT! Rain steel on 'em!" },
      { id: "socrates_super_03", text: "Peg-leg thrusters full blast—LIGHT 'EM UP!" },
      { id: "socrates_super_04", text: "Danger close! Sergeant's dropping the hammer!" }
    ],
    miniboss: [
      { id: "socrates_miniboss_01", text: "Ratini! Get out of that rusted tin bucket before I kick a dent in it!" },
      { id: "socrates_miniboss_02", text: "Heavy armor spotted! Aim for the joints and don't flinch!" },
      { id: "socrates_miniboss_03", text: "So you're the local muscle? Let's test your welds!" },
      { id: "socrates_miniboss_04", text: "I've seen scarier tin cans in my ration kit!" }
    ],
    boss: [
      { id: "socrates_boss_01", text: "A giant tin-can alley cat?! I've scrapped bigger tanks with a butter knife!" },
      { id: "socrates_boss_02", text: "All units converge! Bring this warlord crashing down!" },
      { id: "socrates_boss_03", text: "Been waiting forty years for a proper boss fight—charge!" },
      { id: "socrates_boss_04", text: "Your empire ends on my watch, Caliban!" }
    ],
    victory: [
      { id: "socrates_victory_01", text: "Mission accomplished! Now somebody get me a hot mug of oil and a chair!" },
      { id: "socrates_victory_02", text: "Sector secured! Outstanding hustle, Freedom Fighters!" },
      { id: "socrates_victory_03", text: "Another glorious victory for the Corps!" },
      { id: "socrates_victory_04", text: "Dismissed, Syndicate! Pack your bags!" }
    ]
  },

  petra: {
    start: [
      { id: "petra_start_01", text: "Alright boys, try to keep up—I've got a city to save!" },
      { id: "petra_start_02", text: "Time to turn up the heat in Sector 07!" },
      { id: "petra_start_03", text: "Blades honed, visor clear—let's make this stylish!" },
      { id: "petra_start_04", text: "Stay sharp, squad. I'm taking point!" },
      { id: "petra_start_05", text: "Caliban's goons won't even hear me coming!" },
      { id: "petra_start_06", text: "Ready to dance? Let's crash their party!" },
      { id: "petra_start_07", text: "Agent Petra on the clock—Syndicate's worst nightmare!" }
    ],
    kill: [
      { id: "petra_kill_01", text: "Too slow, sweetheart!" },
      { id: "petra_kill_02", text: "Boom! Put that in your syndicate report!" },
      { id: "petra_kill_03", text: "Nice try, scrap-heap—not even close!" },
      { id: "petra_kill_04", text: "Who's next? I'm just getting warmed up!" },
      { id: "petra_kill_05", text: "Don't blink—you'll miss my best move!" },
      { id: "petra_kill_06", text: "Clean strike! Next!" },
      { id: "petra_kill_07", text: "Better luck in your next rebuild, tin-can!" },
      { id: "petra_kill_08", text: "Style points: ten out of ten!" },
      { id: "petra_kill_09", text: "Didn't even break a sweat!" },
      { id: "petra_kill_10", text: "Watch the footwork—that's how a pro does it!" },
      { id: "petra_kill_11", text: "Outclassed and outmaneuvered!" },
      { id: "petra_kill_12", text: "Cross another bogey off the list!" },
      { id: "petra_kill_13", text: "Sorry—was I moving too fast for you?" },
      { id: "petra_kill_14", text: "Right on target! Bullseye!" },
      { id: "petra_kill_15", text: "Take a seat and watch how it's done!" },
      { id: "petra_kill_16", text: "Syndicate really scrapes the bottom of the barrel, huh?" },
      { id: "petra_kill_17", text: "Tag—you're scrapped!" },
      { id: "petra_kill_18", text: "Swift, silent, and seriously good!" },
      { id: "petra_kill_19", text: "That's what happens when you step into my lane!" },
      { id: "petra_kill_20", text: "Case closed!" }
    ],
    combo: [
      { id: "petra_combo_01", text: "Unstoppable! Eat plasma dust!" },
      { id: "petra_combo_02", text: "Catch me if you can—spoiler: you can't!" },
      { id: "petra_combo_03", text: "Pure velocity! Nobody touches Petra!" },
      { id: "petra_combo_04", text: "Like slicing through warm butter!" },
      { id: "petra_combo_05", text: "Keep 'em coming—my combo meter loves this!" },
      { id: "petra_combo_06", text: "Zero hesitation, maximum impact!" },
      { id: "petra_combo_07", text: "Hope the guys are taking notes!" }
    ],
    hurt: [
      { id: "petra_hurt_01", text: "Oh, you did NOT just scuff my boots!" },
      { id: "petra_hurt_02", text: "Big mistake, pal—now I'm mad!" },
      { id: "petra_hurt_03", text: "Lucky hit! Won't happen twice!" },
      { id: "petra_hurt_04", text: "Ugh! Now it's personal!" },
      { id: "petra_hurt_05", text: "Okay, gloves are officially off!" },
      { id: "petra_hurt_06", text: "Tch—barely a scratch, try harder!" },
      { id: "petra_hurt_07", text: "Oh, you're gonna regret that!" }
    ],
    powerup: [
      { id: "petra_powerup_01", text: "Oh yeah—now we're talking!" },
      { id: "petra_powerup_02", text: "Ooh, this is gonna be fun!" },
      { id: "petra_powerup_03", text: "Just my size—and just my style!" },
      { id: "petra_powerup_04", text: "Upgraded and ready to shred!" },
      { id: "petra_powerup_05", text: "Now that's a serious piece of tech!" },
      { id: "petra_powerup_06", text: "Watch out boys—Petra's supercharged!" }
    ],
    super: [
      { id: "petra_super_01", text: "Blink and you'll miss me—PHANTOM BLADE!" },
      { id: "petra_super_02", text: "Lightning speed—CUTTING THROUGH!" },
      { id: "petra_super_03", text: "Out of my way—BLITZ OVERDRIVE!" },
      { id: "petra_super_04", text: "Flash of neon, shower of sparks—GO!" }
    ],
    miniboss: [
      { id: "petra_miniboss_01", text: "Aww, Ratini brought a giant toy! Let's break it!" },
      { id: "petra_miniboss_02", text: "Big, loud, and wide open—my favorite kind of target!" },
      { id: "petra_miniboss_03", text: "Time to dismantle Caliban's lieutenant!" },
      { id: "petra_miniboss_04", text: "Step aside, brute—you're way out of your league!" }
    ],
    boss: [
      { id: "petra_boss_01", text: "A giant metal cat? Let's see how fast you rust, Caliban!" },
      { id: "petra_boss_02", text: "Showtime! Let's take down the head honcho!" },
      { id: "petra_boss_03", text: "All that armor just makes you slower—watch me!" },
      { id: "petra_boss_04", text: "No escape this time—let's finish this!" }
    ],
    victory: [
      { id: "petra_victory_01", text: "Flawless! Tell the syndicate Petra sends her regards!" },
      { id: "petra_victory_02", text: "Boom! Another win in the books—who's buying dinner?" },
      { id: "petra_victory_03", text: "Smooth as silk! Ellay breathes easier tonight!" },
      { id: "petra_victory_04", text: "And that's a wrap! On to the next sector!" }
    ]
  },

  betto: {
    start: [
      { id: "betto_start_01", text: "Remember: if you run faster than your problems, you're just tired AND have problems!" },
      { id: "betto_start_02", text: "Always shoot where the bad guy IS, not where he WASN'T. Write that down!" },
      { id: "betto_start_03", text: "A wise bird once told me: don't blink with your eyes open. Deep, right?" },
      { id: "betto_start_04", text: "Pro tip: if you forget your helmet, just don't get hit in the head!" },
      { id: "betto_start_05", text: "Today's forecast: 100% chance of me looking awesome and kinda confused!" },
      { id: "betto_start_06", text: "Remember, team: the floor is made of floor! Stay grounded!" },
      { id: "betto_start_07", text: "Betto's Wisdom #42: Never challenge a toaster to a staring contest!" }
    ],
    kill: [
      { id: "betto_kill_01", text: "Never fight on an empty stomach—unless it's somebody else's stomach!" },
      { id: "betto_kill_02", text: "Knowledge is power! Which explains why my nightlight never turns on!" },
      { id: "betto_kill_03", text: "Confucius say: he who ducks too late gets a free haircut!" },
      { id: "betto_kill_04", text: "A bird in the hand is worth... wait, why am I holding a bird?!" },
      { id: "betto_kill_05", text: "If life gives you lemons, throw 'em at a robot and run!" },
      { id: "betto_kill_06", text: "You miss 100% of the naps you don't take—sweet dreams, buddy!" },
      { id: "betto_kill_07", text: "Did you know gravity only works when you look down? Look! See?!" },
      { id: "betto_kill_08", text: "Whoa, my laser actually hit where I pointed it! Science!" },
      { id: "betto_kill_09", text: "Remember: a rolling stone gathers no... uh, free Wi-Fi!" },
      { id: "betto_kill_10", text: "Boom! That's what happens when you don't floss!" },
      { id: "betto_kill_11", text: "Don't count your chickens before they... wait, are we chickens? No, cool!" },
      { id: "betto_kill_12", text: "Always look both ways before crossing a laser beam!" },
      { id: "betto_kill_13", text: "A watched pot never boils, unless you shoot it with plasma!" },
      { id: "betto_kill_14", text: "My cousin told me ducks are waterproof—didn't help YOU though!" },
      { id: "betto_kill_15", text: "He who laughs last probably didn't get the joke!" },
      { id: "betto_kill_16", text: "Whoa! Did I do that, or did he just trip over my greatness?!" },
      { id: "betto_kill_17", text: "Never judge a book by its cover—especially if it's a brick!" },
      { id: "betto_kill_18", text: "Fun fact: two halves make a whole, which is also where you're falling!" },
      { id: "betto_kill_19", text: "Practice makes... well, slightly less embarrassing mistakes! Boom!" },
      { id: "betto_kill_20", text: "Betto strikes again! Honestly I'm as surprised as you are!" }
    ],
    combo: [
      { id: "betto_combo_01", text: "Two wrongs don't make a right, but three blasts make a pile of scrap!" },
      { id: "betto_combo_02", text: "You can't spell 'victory' without 'snack'! Wait... yes you can!" },
      { id: "betto_combo_03", text: "Whoa! I'm basically a feathered tornado with good hair!" },
      { id: "betto_combo_04", text: "Three in a row! Do I win a giant stuffed bear now?!" },
      { id: "betto_combo_05", text: "Look Mom, no hands! Wait, I AM using my hands!" },
      { id: "betto_combo_06", text: "Unstoppable genius in motion! Don't ask me how!" },
      { id: "betto_combo_07", text: "If I keep this up they're gonna put my face on a cereal box!" }
    ],
    hurt: [
      { id: "betto_hurt_01", text: "Ow! What doesn't kill you hurts REALLY bad!" },
      { id: "betto_hurt_02", text: "Hey! Pain is just weakness leaving the... nope, that's definitely just pain!" },
      { id: "betto_hurt_03", text: "Yow! Who put that punch right where my face was?!" },
      { id: "betto_hurt_04", text: "Hey! That's my thinking head—mostly!" },
      { id: "betto_hurt_05", text: "Ouch! Note to self: dodge BEFORE getting hit!" },
      { id: "betto_hurt_06", text: "Rude! Nobody even said 'heads up'!" },
      { id: "betto_hurt_07", text: "Ow! My tail feathers felt that in next Tuesday!" }
    ],
    powerup: [
      { id: "betto_powerup_01", text: "Ooh! Finders keepers, losers... probably also looking for this!" },
      { id: "betto_powerup_02", text: "You know what they say: never look a gift laser in the barrel!" },
      { id: "betto_powerup_03", text: "Shiny! If it glows, it's probably nutritious!" },
      { id: "betto_powerup_04", text: "Ooh, buttons! I'm gonna press ALL of them at once!" },
      { id: "betto_powerup_05", text: "Power up! Now I'm 200% more aerodynamic!" },
      { id: "betto_powerup_06", text: "Score! This goes straight into my mystery pocket!" }
    ],
    super: [
      { id: "betto_super_01", text: "Early bird gets the worm—TURBO BIRD GETS EVERYBODY! STAMPEDE!" },
      { id: "betto_super_02", text: "Coming through! OUTTA MY WAY! SCIENCE HAS NO BRAKES!" },
      { id: "betto_super_03", text: "Engage brain-off, legs-max—SONIC STAMPEDE!" },
      { id: "betto_super_04", text: "Hold my canteen—I'm about to break the speed of silly!" }
    ],
    miniboss: [
      { id: "betto_miniboss_01", text: "Whoa, big boss! Remember: the bigger they are, the... uh, heavier they are!" },
      { id: "betto_miniboss_02", text: "Hey, you're huge! Do you buy your shoes in pairs or shipping containers?" },
      { id: "betto_miniboss_03", text: "Don't panic! Just act taller than him! ...Okay, maybe shoot instead!" },
      { id: "betto_miniboss_04", text: "Whoa—anybody got a really, really big flyswatter?!" }
    ],
    boss: [
      { id: "betto_boss_01", text: "A flying chair?! My grandma had one of those, except it didn't shoot lasers!" },
      { id: "betto_boss_02", text: "Big boss energy! Good thing I ate two breakfasts—both were cereal!" },
      { id: "betto_boss_03", text: "Hey Caliban! If you're so evil, why is your throne so comfy-looking?!" },
      { id: "betto_boss_04", text: "Time to use my secret strategy: shoot a lot and hope for the best!" }
    ],
    victory: [
      { id: "betto_victory_01", text: "When one door closes, another door is probably also locked. We won anyway!" },
      { id: "betto_victory_02", text: "We did it! Wait—which way was the victory snack table again?" },
      { id: "betto_victory_03", text: "Never doubt Betto! Even when Betto doubts Betto!" },
      { id: "betto_victory_04", text: "Victory! As the ancient proverb says: woo-hoo!!" }
    ]
  }
};

// Manifest of real recorded studio voice MP3 files in assets/voices/
// The very first thing somebody says when he shows up. The first one here that has a recording is used.
const ENTRANCE = { socrates: ["socrates_start_03", "socrates_start_05", "socrates_start_01"] };
const LINE_GAP = 5; // nobody says the same line again until at least this many other lines have gone by
// A line recorded twice: the second take is called <id>_alt.mp3. They count as one line and take turns, even from one game to the next.
function nextTake(id) {
  if (!RECORDED_CLIPS.has(`${id}_alt`)) return id;
  let alt = false; try { alt = localStorage.getItem(`cc_take_${id}`) === "1"; localStorage.setItem(`cc_take_${id}`, alt ? "0" : "1"); } catch { alt = Math.random() < 0.5; }
  return alt ? `${id}_alt` : id;
}

// What the heroes shout at one certain boss (js/game.js sets voices.bossKind). Everybody else gets the lines from the bank above that fit anybody.
// Socrates and his dad jokes, four takes of each: '' and b are the soldier, c and d the grandpa. PIN_BAG deals them out so no joke comes back before the other six.
const PIN_JOKES = ["Doctor Pinfeather, huh? What are you a doctor of? Bad ideas?", "I've seen birthday candles scarier than you, Pinfeather!", "You know, Doc, you've got a real short fuse. Short legs, too!", "I was defusing bombs before you were an egg!", "Careful with that dynamite, Doc. You'll blow your whole career!", "That's not science, soldier. That's littering.", "What do you call a bird with dynamite? A fire quacker!"];
const PIN_TAKES = ["", "b", "c", "d"], BOSS_QUIPS = { pinfeather: { socrates: PIN_JOKES.flatMap((text, i) => PIN_TAKES.map((q) => ({ id: `socrates_pin_0${i + 1}${q}`, text }))) } };
const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pinBag = () => { // the soldier starts, the grandpa sneaks in between
  const takes = PIN_JOKES.map((_, i) => { const [a, b] = mix(["", "b"]), [c, d] = mix(["c", "d"]); return i % 2 ? [a, c, b, d] : [a, b, c, d]; }), out = []; let last = -1;
  for (let n = 0; n < 4; n++) { const o = mix([0, 1, 2, 3, 4, 5, 6]); if (o[0] === last) o.push(o.shift()); last = o[6]; for (const j of o) out.push(`socrates_pin_0${j + 1}${takes[j][n]}`); } return out.reverse();
};
const WAITING = /^(s\d_|cal_whisper)/; // the new story lines: a caption and no robot voice until somebody records them
const ABOUT_CALIBAN = /caliban|\bcat\b|chair|throne|warlord|honcho/i; // only for his ears
export const RECORDED_CLIPS = new Set([
  // The mech story and the Feathernator (Fish Audio), December 27. Two takes of most lines.
  "s2_3_4", "s3_4_3", "s3_4_3_alt", "s3_5_3", "s3_5_3_alt", "s3_5_5", "s3_5_5_alt", "s3_6_2", "s3_6_2_alt", "s3_7_4",
  "s3_7_4_alt", "s3_7_5", "s3_7_5_alt", "s3_c_3", "s3_c_3_alt", "s4_0_2", "s4_0_2_alt", "s4_0_4", "s4_0_4_alt", "s4_back_s_1",
  "s4_back_s_1_alt", "s4_dry_s_1", "s4_dry_s_1_alt", "s4_dry_s_2", "s4_dry_s_2_alt", "s4_hide_s_1", "s4_hide_s_1_alt", "s4_hit_s_1", "s4_hit_s_1_alt", "s4_hit_s_2",
  "s4_hit_s_2_alt", "s4_hit_s_3", "s4_hit_s_3_alt", "s4_off_s_1", "s4_off_s_1_alt", "s4_wreck_1", "s4_wreck_1_alt",
  "cal_whisper_2", "cal_whisper_2_alt", "cal_whisper_3", "cal_whisper_3_alt", "cal_whisper_4", "cal_whisper_4_alt", "cal_whisper_5", "cal_whisper_5_alt", "cal_whisper_6", "cal_whisper_6_alt",
  "cal_whisper_7", "cal_whisper_7_alt", "mech_cal_1", "mech_cal_1_alt", "mech_cal_2", "mech_cal_2_alt", "mech_cal_3", "mech_cal_3_alt", "mech_cal_4", "mech_cal_4_alt",
  "mech_cal_5", "mech_cal_5_alt", "mech_cal_6", "mech_cal_6_alt", "s2_2_1", "s2_2_1_alt", "s2_2_2", "s2_2_2_alt", "s2_2_3", "s2_2_3_alt",
  "s2_3_1", "s2_3_1_alt", "s2_3_2", "s2_3_2_alt", "s2_3_3", "s2_3_3_alt", "s2_4_1", "s2_4_1_alt", "s2_4_2", "s2_4_2_alt",
  "s2_6_1", "s2_6_1_alt", "s2_6_2", "s2_6_2_alt", "s2_6_3", "s2_6_3_alt", "s2_7_1", "s2_7_1_alt", "s2_7_2", "s2_7_2_alt",
  "s2_7_3", "s2_7_3_alt", "s2_8_1", "s2_8_1_alt", "s2_9_1", "s2_9_1_alt", "s2_9_4", "s2_9_4_alt", "s2_9_5", "s2_9_5_alt",
  "s2_9_6", "s2_9_6_alt", "s2_c_1", "s2_c_1_alt", "s2_c_2", "s2_c_2_alt", "s2_c_3", "s2_c_3_alt", "s2_c_5", "s2_c_5_alt",
  "s2_e_1", "s2_e_1_alt", "s2_e_2", "s2_e_2_alt", "s2_e_3", "s2_e_3_alt", "s2_r_1", "s2_r_1_alt", "s2_r_2", "s2_r_2_alt",
  "s3_1_1", "s3_1_1_alt", "s3_1_2", "s3_1_2_alt", "s3_1_3", "s3_1_3_alt", "s3_1_4", "s3_1_4_alt", "s3_1_5", "s3_1_5_alt",
  "s3_1_6", "s3_1_6_alt", "s3_1_7", "s3_1_7_alt", "s3_1_8", "s3_1_8_alt", "s3_2_1", "s3_2_1_alt", "s3_2_2", "s3_2_2_alt",
  "s3_2_3", "s3_2_3_alt", "s3_3_1", "s3_3_1_alt", "s3_3_2", "s3_3_2_alt", "s3_3_3", "s3_3_3_alt", "s3_3_4", "s3_3_4_alt",
  "s3_3_5", "s3_3_5_alt", "s3_4_1", "s3_4_1_alt", "s3_4_2", "s3_4_2_alt", "s3_5_1", "s3_5_1_alt", "s3_5_2", "s3_5_2_alt",
  "s3_5_4", "s3_5_4_alt", "s3_6_1", "s3_6_1_alt", "s3_6_3", "s3_6_3_alt", "s3_7_2", "s3_7_2_alt", "s3_7_3", "s3_7_3_alt",
  "s3_8_1", "s3_8_1_alt", "s3_9_1", "s3_9_1_alt", "s3_9_2", "s3_9_2_alt", "s3_c_1", "s3_c_1_alt", "s3_c_2", "s3_c_2_alt",
  "s3_c_4", "s3_c_4_alt", "s4_0_1", "s4_0_1_alt", "s4_0_5", "s4_0_5_alt", "s4_back_p_1", "s4_back_p_1_alt", "s4_behind_1", "s4_behind_1_alt",
  "s4_behind_2", "s4_behind_2_alt", "s4_cat_1", "s4_cat_1_alt", "s4_dry_p_1", "s4_dry_p_1_alt", "s4_dry_p2_1", "s4_dry_p2_1_alt", "s4_fetch_1", "s4_fetch_1_alt",
  "s4_fetch_2", "s4_fetch_2_alt", "s4_fetch_3", "s4_fetch_3_alt", "s4_heavy_1", "s4_heavy_1_alt", "s4_heavy_2", "s4_heavy_2_alt", "s4_hide_p_1", "s4_hide_p_1_alt",
  "s4_hide_q_1", "s4_hide_q_1_alt", "s4_hide_t_1", "s4_hide_t_1_alt", "s4_hit_p_1", "s4_hit_p_1_alt", "s4_hit_p_2", "s4_hit_p_2_alt", "s4_hit_p_3", "s4_hit_p_3_alt",
  "s4_hit_t_1", "s4_hit_t_1_alt", "s4_hit_t_2", "s4_hit_t_2_alt", "s4_hit_t_3", "s4_hit_t_3_alt", "s4_hit_t_4", "s4_hit_t_4_alt", "s4_hit_t_5", "s4_hit_t_5_alt",
  "s4_load_c_1", "s4_load_c_1_alt", "s4_load_c_2", "s4_load_c_2_alt", "s4_load_p_1", "s4_load_p_1_alt", "s4_load_p_2", "s4_load_p_2_alt", "s4_load_s_1", "s4_load_s_1_alt",
  "s4_load_s_2", "s4_load_s_2_alt", "s4_off_p_1", "s4_off_p_1_alt",
  "socrates_pin_01", "socrates_pin_01b", "socrates_pin_01c", "socrates_pin_01d", "socrates_pin_02", "socrates_pin_02b", "socrates_pin_02c", "socrates_pin_02d", "socrates_pin_03", "socrates_pin_03b", "socrates_pin_03c", "socrates_pin_03d", "socrates_pin_04", "socrates_pin_04b", "socrates_pin_04c", "socrates_pin_04d", "socrates_pin_05", "socrates_pin_05b", "socrates_pin_05c", "socrates_pin_05d", "socrates_pin_06", "socrates_pin_06b", "socrates_pin_06c", "socrates_pin_06d", "socrates_pin_07", "socrates_pin_07b", "socrates_pin_07c", "socrates_pin_07d",
  // Grounded (Fish Audio), December 27. The General's 8 lines are Mike's own recordings.
  "grounded_down", "grounded_missing_betto", "grounded_missing_socrates", "grounded_missing_petra", "grounded_slow", "grounded_crack", "grounded_camp", "grounded_bombers", "grounded_flatten", "grounded_thanks_betto", "grounded_helium_betto", "grounded_thanks_socrates", "grounded_helium_socrates", "grounded_thanks_petra", "grounded_helium_petra",
  // Milo (his own voice: Mike Milo, through Fish Audio), December 26. Two takes of every line.
  "npc_milo_hello_1", "npc_milo_hello_1_alt", "npc_milo_hello_new_2", "npc_milo_hello_new_2_alt", "npc_milo_warm_1", "npc_milo_warm_1_alt", "npc_milo_warm_2", "npc_milo_warm_2_alt", "npc_milo_warm_3", "npc_milo_warm_3_alt", "npc_milo_warm_4", "npc_milo_warm_4_alt", "npc_milo_friend", "npc_milo_friend_alt", "npc_milo_gift_1", "npc_milo_gift_1_alt", "npc_milo_gift_2", "npc_milo_gift_2_alt", "npc_milo_gift_3", "npc_milo_gift_3_alt", "npc_milo_chat_1_1", "npc_milo_chat_1_1_alt", "npc_milo_chat_1_2", "npc_milo_chat_1_2_alt", "npc_milo_chat_2_1", "npc_milo_chat_2_1_alt", "npc_milo_chat_2_2", "npc_milo_chat_2_2_alt", "npc_milo_chat_3_1", "npc_milo_chat_3_1_alt", "npc_milo_chat_3_2", "npc_milo_chat_3_2_alt", "npc_milo_chat_4_1", "npc_milo_chat_4_1_alt", "npc_milo_chat_4_2", "npc_milo_chat_4_2_alt", "npc_milo_chat_5_1", "npc_milo_chat_5_1_alt", "npc_milo_chat_5_2", "npc_milo_chat_5_2_alt", "npc_milo_chat_6_1", "npc_milo_chat_6_1_alt", "npc_milo_chat_6_2", "npc_milo_chat_6_2_alt", "npc_milo_chat_7_1", "npc_milo_chat_7_1_alt", "npc_milo_chat_7_2", "npc_milo_chat_7_2_alt", "npc_milo_chat_8_1", "npc_milo_chat_8_1_alt", "npc_milo_chat_8_2", "npc_milo_chat_8_2_alt", "npc_milo_chat_9_1", "npc_milo_chat_9_1_alt", "npc_milo_chat_10_1", "npc_milo_chat_10_1_alt", "npc_milo_chat_11_1", "npc_milo_chat_11_1_alt", "npc_milo_chat_12_1", "npc_milo_chat_12_1_alt",
  // Vespera Vermin (Fish Audio, "Energetic Radio Host"), December 26
  "tower_3_5", "tower_3_5_alt", "tower_6_4", "tower_6_4_alt",
  // Emperor Caliban (Fish Audio, "Deep Voice"), December 26
  "tower_8_3", "tower_8_3_alt", "caliban_intro", "caliban_intro_alt", "caliban_half", "caliban_half_alt", "defeat_caliban", "defeat_caliban_alt",
  // Betto (Fish Audio) and Sergeant Socrates (his own 16 picks + Fish Audio), December 26
  "betto_boss_01", "betto_boss_01_alt", "betto_boss_02", "betto_boss_02_alt", "betto_boss_03", "betto_boss_03_alt", "betto_boss_04", "betto_boss_04_alt", "betto_combo_01", "betto_combo_01_alt", "betto_combo_02", "betto_combo_02_alt", "betto_combo_03", "betto_combo_03_alt", "betto_combo_04", "betto_combo_04_alt", "betto_combo_05", "betto_combo_05_alt", "betto_combo_06", "betto_combo_06_alt", "betto_combo_07", "betto_combo_07_alt", "betto_hurt_01", "betto_hurt_01_alt", "betto_hurt_02", "betto_hurt_02_alt", "betto_hurt_03", "betto_hurt_03_alt", "betto_hurt_04", "betto_hurt_04_alt", "betto_hurt_05", "betto_hurt_05_alt", "betto_hurt_06", "betto_hurt_06_alt", "betto_hurt_07", "betto_hurt_07_alt", "betto_kill_01", "betto_kill_01_alt", "betto_kill_02", "betto_kill_02_alt", "betto_kill_03", "betto_kill_03_alt", "betto_kill_04", "betto_kill_04_alt", "betto_kill_05", "betto_kill_05_alt", "betto_kill_06", "betto_kill_06_alt", "betto_kill_07", "betto_kill_07_alt", "betto_kill_08", "betto_kill_08_alt", "betto_kill_09", "betto_kill_09_alt", "betto_kill_10", "betto_kill_10_alt", "betto_kill_11", "betto_kill_11_alt", "betto_kill_12", "betto_kill_12_alt", "betto_kill_13", "betto_kill_13_alt", "betto_kill_14", "betto_kill_14_alt", "betto_kill_15", "betto_kill_15_alt", "betto_kill_16", "betto_kill_16_alt", "betto_kill_17", "betto_kill_17_alt", "betto_kill_18", "betto_kill_18_alt", "betto_kill_19", "betto_kill_19_alt", "betto_kill_20", "betto_kill_20_alt", "betto_miniboss_01", "betto_miniboss_01_alt", "betto_miniboss_02", "betto_miniboss_02_alt", "betto_miniboss_03", "betto_miniboss_03_alt", "betto_miniboss_04", "betto_miniboss_04_alt", "betto_powerup_01", "betto_powerup_01_alt", "betto_powerup_02", "betto_powerup_02_alt", "betto_powerup_03", "betto_powerup_03_alt", "betto_powerup_04", "betto_powerup_04_alt", "betto_powerup_05", "betto_powerup_05_alt", "betto_powerup_06", "betto_powerup_06_alt", "betto_start_01", "betto_start_01_alt", "betto_start_02", "betto_start_02_alt", "betto_start_03", "betto_start_03_alt", "betto_start_04", "betto_start_04_alt", "betto_start_05", "betto_start_05_alt", "betto_start_06", "betto_start_06_alt", "betto_start_07", "betto_start_07_alt", "betto_super_01", "betto_super_01_alt", "betto_super_02", "betto_super_02_alt", "betto_super_03", "betto_super_03_alt", "betto_super_04", "betto_super_04_alt", "betto_victory_01", "betto_victory_01_alt", "betto_victory_02", "betto_victory_02_alt", "betto_victory_03", "betto_victory_03_alt", "betto_victory_04", "betto_victory_04_alt", "boat_3_1", "brief_1_5", "brief_1_5_alt", "brief_2_5", "brief_2_5_alt", "brief_3_5", "brief_4_2", "brief_4_5", "brief_4_5_alt", "brief_5_5", "brief_5_5_alt", "brief_6_4", "brief_6_5", "brief_6_5_alt", "brief_8_4", "brief_8_4_alt", "brief_climb_4", "brief_climb_5", "brief_climb_5_alt", "flight_2", "flight_4", "flight_4_alt", "flight_7", "rescue_1", "rescue_1_alt", "rescue_3", "rescue_7", "rescue_bazooka_socrates", "rescue_bazooka_socrates_2", "rescue_bazooka_socrates_2_alt", "rescue_bazooka_socrates_alt", "rescue_betto", "rescue_betto_alt", "rescue_socrates", "rescue_socrates_alt", "socrates_boss_02", "socrates_boss_02_alt", "socrates_boss_03", "socrates_boss_03_alt", "socrates_boss_04", "socrates_boss_04_alt", "socrates_combo_03", "socrates_combo_03_alt", "socrates_combo_04", "socrates_combo_04_alt", "socrates_combo_05", "socrates_combo_05_alt", "socrates_combo_06", "socrates_combo_06_alt", "socrates_combo_07", "socrates_combo_07_alt", "socrates_hurt_03", "socrates_hurt_03_alt", "socrates_hurt_04", "socrates_hurt_04_alt", "socrates_hurt_05", "socrates_hurt_05_alt", "socrates_hurt_06", "socrates_hurt_06_alt", "socrates_hurt_07", "socrates_hurt_07_alt", "socrates_kill_06", "socrates_kill_06_alt", "socrates_kill_07", "socrates_kill_07_alt", "socrates_kill_08", "socrates_kill_08_alt", "socrates_kill_09", "socrates_kill_09_alt", "socrates_kill_10", "socrates_kill_10_alt", "socrates_kill_11", "socrates_kill_11_alt", "socrates_kill_12", "socrates_kill_12_alt", "socrates_kill_13", "socrates_kill_13_alt", "socrates_kill_14", "socrates_kill_14_alt", "socrates_kill_15", "socrates_kill_15_alt", "socrates_kill_16", "socrates_kill_16_alt", "socrates_kill_17", "socrates_kill_17_alt", "socrates_kill_18", "socrates_kill_18_alt", "socrates_kill_19", "socrates_kill_19_alt", "socrates_kill_20", "socrates_kill_20_alt", "socrates_miniboss_02", "socrates_miniboss_02_alt", "socrates_miniboss_03", "socrates_miniboss_03_alt", "socrates_miniboss_04", "socrates_miniboss_04_alt", "socrates_powerup_03", "socrates_powerup_03_alt", "socrates_powerup_04", "socrates_powerup_04_alt", "socrates_powerup_05", "socrates_powerup_05_alt", "socrates_powerup_06", "socrates_powerup_06_alt", "socrates_start_03", "socrates_start_04", "socrates_start_04_alt", "socrates_start_05", "socrates_start_05_alt", "socrates_start_06", "socrates_start_06_alt", "socrates_start_07", "socrates_start_07_alt", "socrates_super_02", "socrates_super_02_alt", "socrates_super_03", "socrates_super_03_alt", "socrates_super_04", "socrates_super_04_alt", "socrates_victory_01", "socrates_victory_01_alt", "socrates_victory_02", "socrates_victory_02_alt", "socrates_victory_03", "socrates_victory_03_alt", "socrates_victory_04", "socrates_victory_04_alt", "squad_relief_betto", "squad_relief_betto_alt", "squad_relief_socrates", "squad_relief_socrates_alt", "tower_2_1", "tower_2_3", "tower_2_3_alt", "tower_3_1", "tower_3_1_alt", "tower_3_3", "tower_6_1", "tower_6_3", "tower_6_3_alt", "tower_8_1", "tower_climb_1", "tower_climb_4", "tower_climb_4_alt", "tower_end_1", "tower_end_4", "tower_end_4_alt", "tower_mind_4", "tower_mind_4_alt",
  "tower_4_2_alt", "flight_6_alt",
  // Agent Petra, December 26 (all in one voice, two takes, v3.0.22)
  "petra_kill_07", "petra_kill_08", "petra_kill_09", "petra_kill_10", "petra_kill_11", "petra_kill_12", "petra_kill_13", "petra_kill_14", "petra_kill_15", "petra_kill_16", "petra_kill_17", "petra_kill_18", "petra_kill_19", "petra_kill_20", "petra_combo_03", "petra_combo_04", "petra_combo_05", "petra_combo_06", "petra_combo_07", "petra_powerup_03", "petra_powerup_04", "petra_powerup_05", "petra_powerup_06", "petra_miniboss_02", "petra_miniboss_03", "petra_miniboss_04", "petra_boss_02", "petra_boss_03", "petra_boss_04", "petra_victory_02", "petra_victory_03", "petra_victory_04", "rescue_petra", "petra_hurt_03", "petra_hurt_04", "petra_hurt_05", "petra_hurt_06", "petra_hurt_07", "petra_super_02", "petra_super_03", "petra_super_04", "squad_relief_petra",
  "petra_start_01_alt", "petra_start_02_alt", "petra_start_03_alt", "petra_start_04_alt", "petra_start_05_alt", "petra_start_06_alt", "petra_start_07_alt", "petra_kill_01_alt", "petra_kill_02_alt", "petra_kill_03_alt", "petra_kill_05_alt", "petra_kill_06_alt", "petra_combo_01_alt", "petra_combo_02_alt", "petra_powerup_01_alt", "petra_powerup_02_alt", "petra_miniboss_01_alt", "petra_boss_01_alt", "petra_victory_01_alt", "petra_hurt_01_alt", "petra_hurt_02_alt", "petra_super_01_alt", "tower_2_4_alt", "brief_2_4_alt", "tower_3_6_alt", "tower_climb_3_alt", "brief_5_4_alt", "tower_7_4_alt", "brief_7_4_alt", "boat_3_alt", "rescue_2_alt", "rescue_5_alt", "tower_8_4_alt",
  "tower_2_4", "brief_2_4", "tower_3_6", "tower_4_2", "tower_climb_3", "brief_5_4", "rescue_2", "rescue_5", "tower_7_4", "brief_7_4", "tower_8_4", "boat_3", "flight_6", "petra_start_03", "petra_start_04", "petra_start_05", "petra_start_06", "petra_start_07", "petra_kill_06",
  // Captain Cockatoo (19 recorded takes!)
  "cockatoo_start_01", "cockatoo_start_02",
  "cockatoo_kill_01", "cockatoo_kill_02", "cockatoo_kill_03", "cockatoo_kill_04", "cockatoo_kill_05",
  "cockatoo_combo_01", "cockatoo_combo_02",
  "cockatoo_hurt_01", "cockatoo_hurt_01_alt", "cockatoo_hurt_02",
  "cockatoo_powerup_01", "cockatoo_powerup_02",
  "cockatoo_super_01", "cockatoo_miniboss_01", "cockatoo_boss_01",
  "cockatoo_victory_01", "cockatoo_victory_01_alt",
  // Agent Petra (18 recorded takes!)
  "petra_start_01", "petra_start_02",
  "petra_kill_01", "petra_kill_02", "petra_kill_03", "petra_kill_04", "petra_kill_04_alt", "petra_kill_05",
  "petra_combo_01", "petra_combo_02",
  "petra_hurt_01", "petra_hurt_02",
  "petra_powerup_01", "petra_powerup_02",
  "petra_super_01", "petra_miniboss_01", "petra_boss_01",
  "petra_victory_01",
  // Sergeant Socrates (16 recorded takes!)
  "socrates_start_01", "socrates_start_02",
  "socrates_kill_01", "socrates_kill_02", "socrates_kill_03", "socrates_kill_04", "socrates_kill_05",
  "socrates_combo_01", "socrates_combo_02",
  "socrates_hurt_01", "socrates_hurt_02",
  "socrates_powerup_01", "socrates_powerup_02",
  "socrates_super_01", "socrates_miniboss_01", "socrates_boss_01",
  // Shopkeepers (which line plays when: the "clips" lists in js/interior.js)
  "grizzly_caliban", "grizzly_hello", "grizzly_hello_socrates", "grizzly_news", "grizzly_sharp_betto", "grizzly_sharp_cockatoo", "grizzly_sharp_petra", "grizzly_sharp_socrates", "grizzly_shelves", "grizzly_tonic", "roxie_gift", "roxie_luck", "roxie_luck_cockatoo", "roxie_patrols", "roxie_welcome", "roxie_welcome_cockatoo", "stripes_news", "stripes_railyard", "stripes_reactor", "stripes_salute",
  // General Blackpaw: all 41 briefing lines (Mike, December 2026)
  "brief_1_1", "tower_1_1", "tower_1_2", "tower_mind_1", "tower_mind_3", "brief_1_2", "tower_1_4", "brief_1_3", "brief_2_1", "brief_2_2", "tower_2_5", "brief_2_3", "tower_mind_2", "brief_3_1", "brief_3_2", "tower_3_7", "brief_3_3", "brief_4_1", "tower_4_4", "brief_4_3", "brief_4_4", "brief_climb_1", "brief_climb_2", "brief_climb_3", "brief_5_1", "brief_5_2", "tower_5_1", "brief_5_3", "brief_6_1", "brief_6_2", "brief_6_3", "tower_6_6", "tower_7_3", "brief_7_1", "brief_7_2", "brief_7_3", "tower_7_5", "brief_8_2", "tower_8_6", "brief_end_1", "tower_end_3",
  // Captain Cockatoo: 66 more lines (Mike, December 2026)
  "tower_1_3", "brief_1_4", "tower_3_4", "brief_3_4", "tower_4_3", "tower_climb_5", "rescue_4", "tower_6_5", "tower_7_2", "brief_7_5", "tower_8_5", "brief_8_5", "tower_end_2", "tower_end_6", "tower_end_9", "flight_5", "cockatoo_start_03", "cockatoo_start_04", "cockatoo_start_05", "cockatoo_start_06", "cockatoo_start_07", "cockatoo_kill_06", "cockatoo_kill_07", "cockatoo_kill_08", "cockatoo_kill_09", "cockatoo_kill_10", "cockatoo_kill_11", "cockatoo_kill_12", "cockatoo_kill_13", "cockatoo_kill_14", "cockatoo_kill_15", "cockatoo_kill_16", "cockatoo_kill_17", "cockatoo_kill_18", "cockatoo_kill_19", "cockatoo_kill_20", "cockatoo_combo_03", "cockatoo_combo_04", "cockatoo_combo_05", "cockatoo_combo_06", "cockatoo_combo_07", "cockatoo_hurt_03", "cockatoo_hurt_04", "cockatoo_hurt_05", "cockatoo_hurt_06", "cockatoo_hurt_07", "cockatoo_powerup_03", "cockatoo_powerup_04", "cockatoo_powerup_05", "cockatoo_powerup_06", "cockatoo_super_02", "cockatoo_super_03", "cockatoo_super_04", "cockatoo_miniboss_02", "cockatoo_miniboss_03", "cockatoo_miniboss_04", "cockatoo_boss_02", "cockatoo_boss_03", "cockatoo_boss_04", "cockatoo_victory_02", "cockatoo_victory_03", "cockatoo_victory_04", "rescue_cockatoo", "rescue_bazooka_cockatoo", "rescue_bazooka_cockatoo_2", "squad_relief_cockatoo",
  // The human on the radio, Madam Plume, Dr. Pinfeather and Ratini (December 2026). Still to record: ratini_1, defeat_ratini
  "rescue_6", "tower_2_2", "tower_3_2", "tower_4_1", "tower_6_2", "tower_7_1", "tower_8_2", "tower_climb_2", "tower_end_10", "tower_end_11", "tower_end_5", "tower_end_7", "tower_end_8", "whisper_2", "whisper_3", "whisper_4", "whisper_5", "whisper_6", "whisper_7",
  "npc_bazaar_lion_again_1", "npc_bazaar_lion_hello_1_betto", "npc_bazaar_lion_hello_1_cockatoo", "npc_bazaar_lion_hello_1_petra", "npc_bazaar_lion_hello_1_socrates", "npc_bazaar_lion_hello_2",
  "climb_1", "climb_2", "climb_3", "climb_4", "climb_boom", "defeat_pinfeather",
  "ratini_10", "ratini_2", "ratini_3", "ratini_4", "ratini_5", "ratini_6", "ratini_7", "ratini_8", "ratini_9"
]);

class VoiceManager {
  constructor() {
    this.ttsEnabled = this._loadPref();
    this.muted = false;
    this.cooldown = 0;
    this.lastPicked = new Map();
    this.bags = new Map();
    this.activeQuip = null; // { text, heroId, timer, maxTimer }
    this.currentAudio = null;
    this.voices = [];
    this.onSpeak = null;
    this.speakingSpeaker = null;
    this.speechActiveTimer = 0;
    this._speakToken = 0;
    this._pendingSpeakTimeout = null;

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
        this.currentAudio.volume = Math.max(0, Math.min(1, 0.96 * this.voiceVol * this.masterVol));
      } catch {}
    }
    return this.voiceVol;
  }

  setMasterVolume(v) {
    this.masterVol = Math.max(0, Math.min(1, Number(v) || 0));
    if (this.currentAudio) {
      try {
        this.currentAudio.volume = Math.max(0, Math.min(1, 0.96 * this.voiceVol * this.masterVol));
      } catch {}
    }
  }

  isSpeakerTalking(speakerId) {
    if (!speakerId || this.muted || this.voiceVol <= 0.001 || this.masterVol <= 0.001) return false;
    return Boolean(this.speechActiveTimer > 0 && this.speakingSpeaker === speakerId);
  }

  stopSpeech() {
    this._speakToken = (this._speakToken || 0) + 1;
    if (this._pendingSpeakTimeout) {
      clearTimeout(this._pendingSpeakTimeout);
      this._pendingSpeakTimeout = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
      } catch {}
      this.currentAudio = null;
    }
    this.speechActiveTimer = 0;
    this.speakingSpeaker = null;
    this._ttsLive = false;
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    }
  }

  // Still really talking? The timer is only a guess from the length of the line, and slow voices like Blackpaw's run well past it.
  _stillSpeaking() {
    if (!this.speakingSpeaker || performance.now() > (this._liveUntil || 0)) return false;
    if (this.currentAudio) return !this.currentAudio.ended && !this.currentAudio.error && !this._audioBlocked;
    const s = typeof window !== "undefined" && window.speechSynthesis;
    return Boolean(this._ttsLive && s && (s.speaking || s.pending || this._pendingSpeakTimeout));
  }

  recorded(lineId) { return RECORDED_CLIPS.has(lineId); }

  // Can anybody hear this line, or is it just text on the screen?
  audible(lineId) {
    if (this.muted || this.voiceVol <= 0.001 || this.masterVol <= 0.001) return false;
    return RECORDED_CLIPS.has(lineId) || Boolean(!WAITING.test(lineId) && this.ttsEnabled && typeof window !== "undefined" && window.speechSynthesis && this.voices.length);
  }

  update(dt) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.speechActiveTimer > 0 && this.speechActiveTimer <= dt && this._stillSpeaking()) this.speechActiveTimer = dt + 0.12;
    if (this.speechActiveTimer > 0) {
      this.speechActiveTimer = Math.max(0, this.speechActiveTimer - dt);
      if (this.speechActiveTimer <= 0) {
        this.speakingSpeaker = null;
      }
    }
    if (this.held && !(this.speechActiveTimer > 0)) { const h = this.held; this.held = null; if (performance.now() < h.until) this.sayCombatQuip(h.heroId, h.eventType, true); }
    if (this.activeQuip) {
      this.activeQuip.timer -= dt;
      if (this.activeQuip.timer <= 0) {
        this.activeQuip = null;
      }
    }
  }

  sayCombatQuip(heroId, eventType, force = false) {
    if (performance.now() < (this.hush || 0)) return; // somebody has something to say about the story (js/street1.js): the small remarks wait
    const bank = COMBAT_QUIPS[heroId] || COMBAT_QUIPS.cockatoo;
    let all = bank[eventType];
    if (eventType === "boss" || eventType === "miniboss") { const kind = this.bossKind || ""; if (kind !== "caliban") all = (all || []).filter((l) => !ABOUT_CALIBAN.test(l.text)); all = [...(((BOSS_QUIPS[kind] || {})[heroId] || []).filter((l) => RECORDED_CLIPS.has(l.id))), ...(BOSS_QUIPS[kind] && BOSS_QUIPS[kind][heroId] && BOSS_QUIPS[kind][heroId].some((l) => RECORDED_CLIPS.has(l.id)) ? [] : all)]; }
    if (!all || all.length === 0) return;
    if (!force && this.cooldown > 0) return;
    // Nobody gets cut off, least of all by himself. Small remarks are skipped, big moments wait until the line is finished.
    if (this.speechActiveTimer > 0 && this.speakingSpeaker) { if (force) this.held = { heroId, eventType, until: performance.now() + 9000 }; return; }

    // Prefer real recorded studio voice takes whenever available for this hero & event!
    const rawList = all.filter((ln) => this.ratiniHere || !/ratini/i.test(ln.text)); if (!rawList.length) return; // nobody talks to Ratini unless he is standing there
    const recordedPool = rawList.filter((ln) => RECORDED_CLIPS.has(ln.id));
    let list = recordedPool.length > 0 ? recordedPool : rawList;
    const said = this.said || (this.said = []), entered = this.entered || (this.entered = new Set());
    list = list.filter((ln) => !said.includes(ln.id)); if (!list.length) return; // everything that fits was said a moment ago: keep quiet
    if (eventType === "start" && !entered.has(heroId) && ENTRANCE[heroId]) { const first = ENTRANCE[heroId].find((id) => RECORDED_CLIPS.has(id)), ln = rawList.find((l) => l.id === first); if (ln && !said.includes(ln.id)) list = [ln]; }
    if (eventType === "start") entered.add(heroId);

    // Avoid repeating the exact same line twice in a row
    // and go through every line before any of them comes back.
    const key = `${heroId}:${eventType}`;
    let bag = (this.bags.get(key) || []).filter((id) => list.some((ln) => ln.id === id));
    if (!bag.length) {
      bag = list.map((ln) => ln.id);
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (list[0].id.startsWith("socrates_pin")) bag = pinBag().filter((id) => bag.includes(id));
    }
    const pick = bag.pop(); this.bags.set(key, bag);
    const line = list.find((ln) => ln.id === pick);
    said.push(line.id); if (said.length > LINE_GAP) said.shift();
    const duration = Math.max(2.6, Math.min(5.2, 1.6 + line.text.length * 0.045));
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
    if (this.muted || this.voiceVol <= 0.001 || this.masterVol <= 0.001) {
      this.speechActiveTimer = 0;
      this.speakingSpeaker = null;
      return;
    }
    const estSec = Math.max(1.35, Math.min(12, 0.55 + (text ? text.length : 20) * 0.048));

    // 1. Always prefer real recorded MP3/WAV voice clips if present!
    if (lineId && RECORDED_CLIPS.has(lineId)) {
      this.stopSpeech();
      const audio = new Audio(`assets/voices/${nextTake(lineId)}.mp3?v=580`);
      audio.volume = Math.max(0, Math.min(1, 0.96 * this.voiceVol * this.masterVol));
      this.currentAudio = audio; this._audioBlocked = false;
      this.speakingSpeaker = speaker;
      this.speechActiveTimer = estSec; this._liveUntil = performance.now() + 40000;
      audio.onloadedmetadata = () => {
        if (this.currentAudio === audio && Number.isFinite(audio.duration) && audio.duration > 0.2) {
          this.speechActiveTimer = audio.duration + 0.08;
          if (this.activeQuip && this.activeQuip.id === lineId) {
            const fullDur = Math.max(this.activeQuip.timer, audio.duration + 0.55);
            this.activeQuip.timer = fullDur;
            this.activeQuip.maxTimer = fullDur;
          }
          if (this.onSpeak) this.onSpeak(audio.duration + 0.25);
        }
      };
      audio.onended = () => {
        if (this.currentAudio === audio && this.speakingSpeaker === speaker) {
          this.speechActiveTimer = 0;
          this.speakingSpeaker = null;
        }
      };
      if (this.onSpeak) this.onSpeak(3.6);
      audio.play().catch(() => { if (this.currentAudio === audio) this._audioBlocked = true; });
      return;
    }

    // 2. If robotic browser TTS is toggled OFF, animate the character's spoken sentence for a natural ~2s burst and then close mouth!
    if (WAITING.test(lineId) || !this.ttsEnabled || typeof window === "undefined" || !window.speechSynthesis) {
      this.speakingSpeaker = speaker;
      this.speechActiveTimer = Math.min(2.3, estSec);
      return;
    }

    try {
      const token = ++this._speakToken;
      if (this._pendingSpeakTimeout) {
        clearTimeout(this._pendingSpeakTimeout);
        this._pendingSpeakTimeout = null;
      }
      const wasBusy = Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
      if (wasBusy) {
        window.speechSynthesis.cancel();
      }
      if (this.currentAudio) { try { this.currentAudio.pause(); } catch {} this.currentAudio = null; }
      this.speakingSpeaker = speaker;
      this.speechActiveTimer = estSec; this._ttsLive = true; this._liveUntil = performance.now() + (estSec * 3 + 6) * 1000; // in case the browser never says it's done
      if (this.onSpeak) {
        this.onSpeak(estSec);
      }
      const launchUtterance = (isRetry = false) => {
        if (this._speakToken !== token) return;
        try {
          const utter = new SpeechSynthesisUtterance(text);
          const profile = this._voiceProfile(speaker);
          utter.pitch = profile.pitch;
          utter.rate = profile.rate;
          utter.volume = Math.max(0, Math.min(1, 0.96 * this.voiceVol * this.masterVol));
          const chosen = this._pickVoice(profile.female, profile.deep);
          if (chosen) utter.voice = chosen;
          const startedAt = typeof performance !== "undefined" ? performance.now() : Date.now();
          utter.onend = () => {
            if (this._speakToken === token) this._ttsLive = false;
            if (this._speakToken === token && this.speakingSpeaker === speaker) {
              this.speechActiveTimer = 0;
              this.speakingSpeaker = null;
            }
          };
          utter.onerror = () => {
            if (this._speakToken !== token) return;
            const elapsed = (typeof performance !== "undefined" ? performance.now() : Date.now()) - startedAt;
            // On macOS Chrome/Safari, cancel() can asynchronously abort an immediately-queued utterance (<250ms);
            // retry once cleanly and keep lip-sync timer alive so Betto & teammates ALWAYS speak their line!
            if (!isRetry && elapsed < 280) {
              this._pendingSpeakTimeout = setTimeout(() => launchUtterance(true), 55);
            }
          };
          window.speechSynthesis.speak(utter);
        } catch {}
      };
      // Give macOS NSSpeechSynthesizer 45ms to flush any canceled utterance so Beat 4 (Betto!) is never swallowed!
      if (wasBusy) {
        this._pendingSpeakTimeout = setTimeout(() => launchUtterance(false), 45);
      } else {
        launchUtterance(false);
      }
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
      case "milo": // sleepy owl: low, slow, not impressed
        return { pitch: 0.7, rate: 0.84, female: false };
      case "blackpaw":
        return { pitch: 0.2, rate: 0.8, female: false, deep: true }; // a big bulldog: low and slow
      case "vespera":
        return { pitch: 1.35, rate: 0.95, female: true };
      case "static":
      case "human": // the voice on the radio: tired, warm, a long way off
        return { pitch: 0.95, rate: 0.82, female: true };
      case "ratini":
        return { pitch: 1.55, rate: 1.22, female: false };
      case "villain":
        return { pitch: 0.5, rate: 0.94, female: false };
      case "bolt":
        return { pitch: 0.92, rate: 1.08, female: false };
      case "betto":
        return { pitch: 1.22, rate: 1.16, female: false };
      default:
        return { pitch: 1.04, rate: 1.08, female: false };
    }
  }

  _pickVoice(preferFemale, deep = false) {
    const en = this.voices.filter((v) => /^en/i.test(v.lang));
    if (!en.length) return null;
    const femaleHints = /samantha|victoria|karen|moira|tessa|ava|allison|susan|zoe|aria|jenny/i;
    const maleHints = /daniel|alex|tom|aaron|oliver|fred|arthur|evan|nathan|guy/i;
    const good = en.filter((v) => !/compact|novelty|whisper|trinoids|zarvox|cellos|bells|boing|bubbles|albert|junior|jester|superstar|organ|wobble|good news|bad news|bahh|fred|kathy|grandma|flo\b|sandy|shelley/i.test(v.name));
    const pool = good.length ? good : en;
    if (deep) { // the lowest, most solid voice this computer has
      for (const hint of [/rocko/i, /reed/i, /daniel/i, /ralph/i, /\bguy\b|christopher|davis/i, /google uk english male/i, /\bmale/i]) {
        const v = pool.find((x) => hint.test(x.name) && !/female/i.test(x.name)); if (v) return v;
      }
    }
    const match = pool.find((v) => (preferFemale ? femaleHints.test(v.name) : maleHints.test(v.name)));
    return match || pool[0];
  }
}

export const voices = new VoiceManager();
