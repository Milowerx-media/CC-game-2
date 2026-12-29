# Cuts the boxing poses out of Gemini's blue-screen sheets and packs them into assets/ring/*.webp + js/ringart.js.
# python3 tools/ring/cut.py <folder with ko.jpg side.jpg ...>   Numbers below are pixels in sheets 2576 wide.
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
src = sys.argv[1]
def key(f):
    im = Image.open(f"{src}/{f}.jpg").convert("RGB"); s = 2576 / im.width
    if s != 1: im = im.resize((2576, round(im.height * s)), Image.LANCZOS)
    a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; ex = b - np.maximum(r, g)
    al = 1 - np.clip((ex - 34) / (np.maximum(b, 70) * 0.93 - 34), 0, 1); al = np.clip((al - 0.06) / 0.9, 0, 1)
    bg = np.zeros_like(a); bg[..., 2] = np.maximum(b, 60); q = np.maximum(al, 0.08)[..., None]
    c = np.clip((a - (1 - al[..., None]) * bg) / q, 0, 255); c[..., 2] = np.minimum(c[..., 2], np.maximum(c[..., 0], c[..., 1]) + 22)
    edge = nd.distance_transform_edt(al > 0.05) < 7; c[..., 2] = np.where(edge, np.minimum(c[..., 2], c[..., 1] + 14), c[..., 2]) # no purple rim
    return np.dstack([c, al * 255]).round().astype(np.uint8)
# name: anchor x between the feet, y of the floor, eyes, the glove that hits, where the radio part hangs
P = {
 "side": [("guard",345,697,[(235,188),(300,185)],(197,318),(303,455)),("jab",970,697,[(855,190),(915,187)],(660,288),(932,440)),("wind",1572,697,[(1405,195),(1470,193)],(1748,240),(1523,440)),("swing",2225,692,[(2072,205),(2133,200)],(1905,353),(2165,435)),
          ("block",357,1398,[(238,917),(305,915)],(195,985),(318,1130)),("hit",960,1398,[],(755,1045),(930,1085)),("gut",1615,1394,[],(1545,1160),None),("dizzy",2220,1398,[(2052,890),(2115,883)],(2075,1235),(2165,1110))],
 "front": [("Fguard",369,1200,[(290,466),(402,464)],(228,640),(342,815)),("Fpunch",987,1200,[(1005,465),(1107,478)],(815,580),(1048,830)),("Fblock",1582,1190,[(1536,517),(1632,515)],(1500,610),(1583,850)),("Fhit",2225,1200,[],(1920,880),(2222,770))],
 "back": [("Bguard",371,1192,[],(570,610),None),("Bpunch",995,1192,[],(1280,570),None),("Bblock",1589,1188,[],(1780,610),None),("Bhit",2223,1190,[],(2455,640),None)],
 "ko2": [("ko2",1200,1130,[],None,None)],
 "capfront": [("Fguard",361,1280,[],None,None),("Fpunch",976,1280,[],None,None),("Fblock",1560,1280,[],None,None),("Fhit",2152,1280,[],None,None)],
 "capside": [("guard",330,697,[],None,None),("jab",906,695,[],None,None),("hook",1567,692,[],None,None),("body",2188,692,[],None,None),("upper",333,1404,[],None,None),("duck",950,1403,[],None,None),("block",1598,1404,[],None,None),("hit",2240,1404,[],None,None)],
 "capko": [("ko",1287,1150,[],None,None)],
 "capback": [("Bguard",372,1282,[],None,None),("Bpunch",968,1282,[],None,None),("Bblock",1546,1282,[],None,None),("Bhit",2158,1278,[],None,None)] }
SIZE = {"side": 330/612, "front": 330/870, "back": 330/860, "ko": .215, "ko2": .2, "capfront": 366/1080, "capback": 366/1025, "capside": 352/656, "capko": .18} # sheet pixels to game units
RES = 2.0 # stored pixels per game unit
def pack(sheets, out):
    items = []
    for sh in sheets:
        a = key(sh); lab, n = nd.label(a[..., 3] > 60); sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); big = [i + 1 for i in np.argsort(sizes)[::-1][:len(P[sh])]]
        grown = nd.grey_dilation(np.where(np.isin(lab, big), lab, 0), size=(9, 9)); box = nd.find_objects(np.where(np.isin(lab, big), lab, 0)); used = set()
        for (nm, ax, ay, eyes, gl, part) in P[sh]:
            i = min((x for x in big if x not in used), key=lambda x: abs((box[x-1][1].start + box[x-1][1].stop) / 2 - ax) + 3 * abs(box[x-1][0].stop - ay)); used.add(i); y0, y1, x0, x1 = max(0, box[i-1][0].start - 6), box[i-1][0].stop + 6, max(0, box[i-1][1].start - 6), box[i-1][1].stop + 6
            c = a[y0:y1, x0:x1].copy(); near = nd.distance_transform_edt(lab[y0:y1, x0:x1] != i) < 12; other = np.isin(lab[y0:y1, x0:x1], big) & (lab[y0:y1, x0:x1] != i); c[..., 3] = np.where(near & ~other, c[..., 3], 0)
            k = SIZE[sh] * RES; w, h = round(c.shape[1] * k), round(c.shape[0] * k); pm = c.astype(float); pm[..., :3] *= pm[..., 3:] / 255
            ch = [np.asarray(Image.fromarray(pm[..., j].astype(np.float32)).resize((w, h), Image.LANCZOS)) for j in range(4)]; al = np.clip(ch[3], 0, 255); o = np.dstack([np.clip(v / np.maximum(al, 1) * 255, 0, 255) for v in ch[:3]] + [al]).astype(np.uint8)
            u = lambda p: [round((p[0] - ax) * SIZE[sh], 1), round((p[1] - ay) * SIZE[sh], 1)]
            items.append((nm, Image.fromarray(o), dict(ox=round((x0 - ax) * SIZE[sh], 1), oy=round((y0 - ay) * SIZE[sh], 1), e=[u(e) for e in eyes], g=gl and u(gl), n=part and u(part))))
    W, x, y, rowh, meta, place = 3000, 0, 0, 0, {}, []
    for nm, im, m in items:
        if x + im.width > W: x, y, rowh = 0, y + rowh + 4, 0
        place.append((im, x, y)); m.update(x=x, y=y, w=im.width, h=im.height); meta[nm] = m; x += im.width + 4; rowh = max(rowh, im.height)
    at = Image.new("RGBA", (W, y + rowh))
    for im, x, y in place: at.paste(im, (x, y))
    at.save(out, quality=90, method=6); print(out, at.size); return meta
r = pack(["side", "front", "back", "ko2"], "assets/ring/ratini_box.webp"); c = pack(["capside", "capfront", "capback", "capko"], "assets/ring/captain_views.webp")
open("js/ringart.js", "w").write("// Made by tools/ring/cut.py. Where each pose sits in its sheet; ox, oy, e (eyes), g (glove), n (radio part) are game units from the spot between his feet.\nexport const RES = %s;\nexport const RATBOX = %s;\nexport const CAPVIEW = %s;\n" % (RES, json.dumps(r).replace("}, ", "},\n  "), json.dumps(c).replace("}, ", "},\n  ")))
