# -*- coding: utf-8 -*-
import re
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent
en = root / "en"
if en.exists():
    shutil.rmtree(en)
    print("removed en/")

for name in ("index.html", "myfinishline.html", "designer.html"):
    p = root / name
    if not p.exists():
        continue
    t = p.read_text(encoding="utf-8")
    u = re.sub(r'\s*<link rel="alternate" hreflang="en-US"[^>]*>\s*', "\n", t)
    u = u.replace('href="/en/"', 'href="/"')
    u = u.replace('href="https://lidee4ka.github.io/en/"', 'href="https://lidee4ka.github.io/"')
    if u != t:
        p.write_text(u, encoding="utf-8")
        print("updated", name)
    else:
        print("no change", name)
