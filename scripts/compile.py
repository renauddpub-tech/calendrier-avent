"""Compile src/NN/fiche.txt + photos.json + images into a plaintext day bundle (dist/NN/)."""
import json, re, sys, shutil, os, html
from PIL import Image
NB = "\u00a0"; NNB = "\u202f"
ITALICS = ["Die Männer mit dem rosa Winkel", "Les Grecs ont-ils cru à leurs mythes ?", "Sur les récits incroyables", "Silence = Death", "muthos", "Kaos"]
def typo(t):
    t = html.escape(t, quote=False)
    for it in sorted(ITALICS, key=len, reverse=True):
        t = t.replace(html.escape(it), "<em>" + html.escape(it) + "</em>")
    t = re.sub(r" ([?!;:»])", NNB + r"\1", t)
    t = re.sub(r"« ", "«" + NNB, t)
    t = re.sub(r"(\d) (\d{3})", r"\1" + NNB + r"\2", t)
    t = re.sub(r"\b([IVX]+)e (siècle|Reich)", r"\1<sup>e</sup>" + NB + r"\2", t)
    return t
def compile_day(src, out):
    lines = open(os.path.join(src, "fiche.txt"), encoding="utf-8").read().strip().split("\n")
    num = int(re.match(r"FICHE (\d+)", lines[0]).group(1))
    title, discipline = lines[1].strip(), lines[2].strip()
    photos = json.load(open(os.path.join(src, "photos.json"), encoding="utf-8"))
    os.makedirs(out, exist_ok=True)
    blocks = []
    for l in lines[3:]:
        l = l.strip()
        if not l: continue
        if l in ("ACCROCHE", "DÉVELOPPEMENT", "CONCLUSION"):
            blocks.append({"t": "part", "text": l.capitalize()}); continue
        m = re.match(r"^([IVX]+)\. (.+)$", l)
        if m:
            blocks.append({"t": "h", "n": m.group(1), "text": typo(m.group(2))}); continue
        m = re.match(r"^\[\[(\w+)\]\]$", l)
        if m:
            k = m.group(1); f = photos[k].get("src", k + ".jpg")
            shutil.copy(os.path.join(src, f), os.path.join(out, f))
            w, h = Image.open(os.path.join(src, f)).size
            blocks.append({"t": "fig", "src": f, "w": w, "h": h, "caption": html.escape(photos[k]["caption"], quote=False), "alt": photos[k]["alt"]}); continue
        blocks.append({"t": "p", "text": typo(l)})
    data = {"num": num, "title": typo(title), "discipline": discipline, "blocks": blocks}
    json.dump(data, open(os.path.join(out, "fiche.json"), "w", encoding="utf-8"), ensure_ascii=False)
    chars = sum(len(re.sub("<[^>]+>", "", b.get("text", ""))) for b in blocks)
    print(f"day {num:02d}: {title} — {chars} signes, {sum(b['t']=='fig' for b in blocks)} photos")
if __name__ == "__main__":
    for d in sorted(os.listdir("src")):
        compile_day(os.path.join("src", d), os.path.join("dist", d))
