// Written by the sheet builder: cell size, where the feet are, size in the game, the order of the walking drawings, pixels walked per drawing.
// Four knockout drawings per boss, side by side: hit, staggering, falling, flat on the ground. Same scale as the big sheet.
export const KO = {"gator": {"w": 385, "h": 361, "ax": 187.0, "foot": 357},
  "grizz": {"w": 375, "h": 394, "ax": 188.0, "foot": 390},
  "fang": {"w": 377, "h": 351, "ax": 182.5, "foot": 347},
  "ratchet": {"w": 370, "h": 349, "ax": 188.5, "foot": 345},
  "bruiser": {"w": 391, "h": 372, "ax": 200.5, "foot": 368},
  "tarantula": {"w": 403, "h": 364, "ax": 209.0, "foot": 360},
  "toad": {"w": 437, "h": 409, "ax": 219.5, "foot": 405},
  "tortoise": {"w": 378, "h": 372, "ax": 191.5, "foot": 368},
  "lynx": {"w": 404, "h": 390, "ax": 209.5, "foot": 386},
  "pinfeather": {"w": 399, "h": 376, "ax": 203.5, "foot": 372},
  "hobart": {"w": 366, "h": 357, "ax": 183.0, "foot": 353}};
export const SHEETS = {
  gator: {"w": 381, "h": 347, "ax": 186.9, "foot": 343, "scale": 0.8667, "stand": 1, "walk": [0, 1, 2, 3, 7, 6, 5, 4], "step": 27.2, "muzzle": [150, -190]},
  tarantula: {"w": 411, "h": 367, "ax": 192.7, "foot": 363, "scale": 0.9044, "stand": 15, "walk": [0, 1, 2, 3, 4, 5], "step": 28.7, "muzzle": [150, -190]},
  fang: {"w": 326, "h": 358, "ax": 158.5, "foot": 354, "scale": 0.8603, "stand": 8, "walk": [0, 1, 2, 3, 4, 5], "step": 26.4, "muzzle": [140, -240], "slam": 12, "dash": 13},
  bruiser: {"w": 368, "h": 359, "ax": 159.5, "foot": 355, "scale": 0.9046, "stand": 8, "walk": [0, 1, 2, 7, 5, 6], "step": 28.7, "muzzle": [140, -190]},
  ratchet: {"w": 353, "h": 367, "ax": 170.7, "foot": 363, "scale": 0.9446, "stand": 8, "walk": [0, 1, 2, 3, 4, 5], "step": 29.6, "muzzle": [157, -176]},
  grizz: {"w": 327, "h": 382, "ax": 161.5, "foot": 378, "scale": 0.9949, "stand": 8, "walk": [0, 1, 2, 7, 5, 6], "step": 34.4, "muzzle": [140, -200]},
  pinfeather: {"w": 337, "h": 372, "ax": 166.6, "foot": 368, "scale": 0.393, "stand": 11, "walk": [0, 1, 2, 3, 4, 5], "step": 13, "muzzle": [0, -140]},
  toad: {"w": 361, "h": 417, "ax": 179.3, "foot": 413, "scale": 0.8326, "stand": 15, "walk": [0, 1, 2, 3, 4, 5], "step": 28.7, "muzzle": [120, -200], "use": {"acidSpit": [8, 8, 11, 8]}},
  tortoise: {"w": 321, "h": 368, "ax": 140.1, "foot": 364, "scale": 0.9234, "stand": 11, "walk": [0, 1, 7, 6], "step": 42, "muzzle": [60, -300]},
  lynx: {"w": 367, "h": 390, "ax": 200.9, "foot": 386, "scale": 0.8705, "stand": 15, "walk": [0, 1, 7, 2], "step": 40, "muzzle": [120, -210], "left": {"13": 3, "14": 4}},
  hobart: {"w": 393, "h": 354, "ax": 202.7, "foot": 350, "scale": 0.8646, "stand": 8, "walk": [0, 1, 2, 3, 4, 5], "step": 24.9, "muzzle": [130, -220]}
};
