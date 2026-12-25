"""Makes small WebP copies of the big PNG art for the live site. Never touches the originals.
Run it after replacing any .png in assets/ :   python3 tools/make_web_art.py
"""
import hashlib, json, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
OUT, LIST, STAMP = "assets/web", "js/webart.js", "assets/web/sources.json"
code = "".join(open(f"js/{f}", encoding="utf8").read() for f in sorted(os.listdir("js")) if f.endswith(".js") and f != "webart.js")
old = json.load(open(STAMP)) if os.path.exists(STAMP) else {}
os.makedirs(OUT, exist_ok=True)
new, kept = {}, []
for folder, _, files in os.walk("assets"):
    if folder.replace("\\", "/").startswith(OUT): continue
    for f in files:
        p = os.path.join(folder, f).replace("\\", "/")
        if not f.endswith(".png") or os.path.getsize(p) < 60000: continue
        if p not in code and not re.search(r"assets/(items/|npc_)", p): continue  # not used by the game
        md5 = hashlib.md5(open(p, "rb").read()).hexdigest()
        out = f"{OUT}/{p[7:-4].replace('/', '__')}.webp"
        if old.get(p) != md5 or not os.path.exists(out):
            im = Image.open(p)
            im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
            im.save(out, "WEBP", quality=92, alpha_quality=100, method=5)
        new[p] = md5
        if os.path.getsize(out) < os.path.getsize(p) * 0.75: kept.append(p)
        else: os.remove(out); new.pop(p)
for f in os.listdir(OUT):
    if f.endswith(".webp") and f"assets/{f[:-5].replace('__', '/')}.png" not in kept: os.remove(f"{OUT}/{f}")
json.dump(dict(sorted(new.items())), open(STAMP, "w"), indent=0)
open(LIST, "w", encoding="utf8").write(
    "// Written by tools/make_web_art.py. Don't edit by hand.\n"
    "// These pictures have a small WebP copy in assets/web/ that the live site downloads instead of the PNG.\n"
    "export const WEB_ART = new Set(" + json.dumps(sorted(kept), indent=0) + ");\n")
a, b = sum(map(os.path.getsize, kept)), sum(os.path.getsize(f"{OUT}/{p[7:-4].replace('/', '__')}.webp") for p in kept)
print(f"{len(kept)} pictures, {a / 1e6:.1f} MB as PNG, {b / 1e6:.1f} MB as WebP")
