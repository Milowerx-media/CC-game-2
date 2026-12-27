// The four heroes, all in their cutscene look. Action poses live in assets/<hero>_act_sheet.png, 8 cells of 480 x 420, feet at (240, 410).
// TIP: where the end of the gun is in every drawing, measured by /home/claude/herosheet.py. Walk cells are 400 wide, feet at (200, 410). v3.0.25
export const ACT = { idle: 0, jump: 1, fall: 2, kneel: 3, wind: 4, punch: 5, dash: 6, hurt: 7 };
export const ACT_FRAMES = Object.fromEntries(Object.entries(ACT).map(([k, i]) => [k, { x: i * 480, y: 0, w: 480, h: 420, anchorX: 240, anchorY: 410 }]));
export const ART_SCALE = { cockatoo: 0.555, petra: 0.19, socrates: 0.43, betto: 0.595 };
export const TIP = {cockatoo: {walk: [[130, 212], [130, 190], [130, 208], [130, 212], [130, 190], [130, 208]], idle: [118, 218], jump: [114, 226], fall: [112, 207], kneel: [118, 175], dash: [102, 172]}, petra: {walk: [[145, 234], [145, 215], [145, 236], [145, 232], [145, 211], [145, 235]], idle: [122, 236], jump: [118, 264], fall: [125, 253], kneel: [128, 170], dash: [114, 167]}, socrates: {walk: [[186, 206], [188, 206], [194, 215], [206, 202], [188, 210], [190, 212]], idle: [140, 170], jump: [180, 240], fall: [178, 226], kneel: [171, 187], dash: [196, 166]}, betto: {walk: [[100, 220], [100, 193], [100, 218], [100, 221], [100, 194], [100, 217]], idle: [120, 220], jump: [131, 258], fall: [120, 225], kneel: [98, 160], dash: [118, 176]}};
// Which drawing he is in right now, or null for the ordinary walk.
export function heroPose(p) {
  if (p.onLadder) return null;
  if (p.punchTimer > 0) return p.punchTimer > (p.characterId === "socrates" ? 0.37 : 0.4) ? "wind" : "punch";
  if (p.crouching) return "kneel";
  if (p.dashTimer > 0 || p.superBlitzTimer > 0) return "dash";
  if (p.hurtTimer > 0.12) return "hurt";
  if (!p.onGround) return p.vy < 90 || p.isJetFlying ? "jump" : "fall";
  return Math.abs(p.vx) > 26 ? null : "idle";
}
// End of the gun from his feet, in game units, facing right. walkFrame: 0 to 5
export function gunTip(id, pose, walkFrame = 0) {
  const t = TIP[id] && (pose ? TIP[id][pose] : TIP[id].walk[walkFrame % 6]); if (!t) return null;
  const k = ART_SCALE[id] * 1.18; return { dx: t[0] * k, dy: t[1] * k };
}
