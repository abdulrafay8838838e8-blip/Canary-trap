"""Cuts Noto Nastaliq Urdu down to the letters the site uses. Run again after adding Urdu names.

Usage: python tools/subset_urdu.py <noto-nastaliq-urdu-arabic-600-normal.woff2>
"""
import re
import sys
from pathlib import Path

from fontTools import subset

SRC = Path(__file__).resolve().parent.parent / "frontend/src"
text = "".join(p.read_text() for p in SRC.rglob("*") if p.suffix in {".js", ".vue"})
letters = "".join(sorted(set(re.findall(r"[\u0600-\u06ff]", text))))
out = SRC / "assets/fonts/noto-nastaliq-urdu-subset.woff2"
subset.main([sys.argv[1], f"--text={letters}", "--layout-features=*", "--flavor=woff2", f"--output-file={out}"])
print(len(letters), "letters,", out.stat().st_size // 1024, "KB")
