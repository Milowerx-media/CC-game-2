# Smooth walks from Gemini video (planned for after Wednesday, Dec 30)
Why: Captain, Petra and Betto walk on 3 different drawings used twice, so the game fades between them and it ghosts. A video gives real in-betweens.
A test video of a different cockatoo looped almost perfectly over 32 frames at 24 fps (1.33 s for two steps), so the idea works.
How: Mike's Gemini, Create video, one start picture from this folder at a time (never a sprite sheet), then this prompt:

> Animate this exact picture as a video. The first frame must be this picture. The character walks in place, as if on a treadmill, in side view facing right, at a steady, even pace the whole time. Both hands keep holding the blaster level, pointing right. The character never turns toward the camera. The camera is locked: no zoom, pan or cuts. The whole body stays in frame at the same size. The background stays flat and solid with no floor and no shadow. Keep the outfit, face and colors exactly the same. Do not add or remove anything.

Then: find the best loop (compare frame i with i+p, p = 16 to 50, two frames in a row), keep 12 to 16 frames, cut out the flat color, line up the feet, replace the walk frames in the hero's side sheet and re-measure `TIP` in js/heroart.js.
Do the Captain first and show Mike before the others. If the videos change the design, stop: he doesn't want to spend credits on retries. Gemini's allowance runs out after a few videos (gemini.google.com/usage).
