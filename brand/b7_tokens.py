"""b.seven tokens for non-web projects (Python, Android, Tkinter, Excel...).

Reads b7-tokens.css (the one source of truth) and prints the values.
No install needed. Python 3.8+.

  python b7_tokens.py                 -> table of every token
  python b7_tokens.py --json          -> JSON (save as b7-tokens.json)
  python b7_tokens.py --android       -> Android res/values/colors.xml
  python b7_tokens.py --time night    -> values for a time of day (dawn, day, dusk, night)
  python b7_tokens.py --url           -> read the live file from GitHub Pages instead of disk

In your own Python app:
  from b7_tokens import load
  T = load()            # dict, e.g. T["b7-accent"] == "#F0508C"
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).with_name("b7-tokens.css")
LIVE = "https://blokenamedblake.github.io/card/brand/b7-tokens.css"


def _read(use_url=False):
    if use_url:
        from urllib.request import urlopen
        return urlopen(LIVE, timeout=10).read().decode("utf-8")
    return HERE.read_text(encoding="utf-8")


def _block(css, selector):
    m = re.search(re.escape(selector) + r"\s*\{(.*?)\n\}", css, re.S)
    return m.group(1) if m else ""


def _vars(block):
    block = re.sub(r"/\*.*?\*/", "", block, flags=re.S)
    return {k: v.strip() for k, v in re.findall(r"--([\w-]+)\s*:\s*([^;]+);", block)}


def load(time="dawn", theme=None, use_url=False):
    """Return {token-name: value} with var() references resolved."""
    css = _read(use_url)
    t = _vars(_block(css, ":root"))
    if time and time != "dawn":
        t.update(_vars(_block(css, '[data-b7-time="%s"]' % time)))
    if theme:
        t.update(_vars(_block(css, '[data-b7-theme="%s"]' % theme)))
    for _ in range(5):  # resolve var(--x) chains
        for k, v in t.items():
            t[k] = re.sub(r"var\(--([\w-]+)\)", lambda m: t.get(m.group(1), m.group(0)), v)
    return t


def android(t):
    out = ['<?xml version="1.0" encoding="utf-8"?>', "<!-- Made by b7_tokens.py from b7-tokens.css. Do not edit by hand. -->", "<resources>"]
    for k, v in t.items():
        if re.fullmatch(r"#[0-9A-Fa-f]{6}", v):
            out.append('    <color name="%s">%s</color>' % (k.replace("-", "_"), v.upper()))
    out.append("</resources>")
    return "\n".join(out)


if __name__ == "__main__":
    a = sys.argv[1:]
    time = a[a.index("--time") + 1] if "--time" in a else "dawn"
    theme = a[a.index("--theme") + 1] if "--theme" in a else None
    tok = load(time, theme, "--url" in a)
    if "--json" in a:
        print(json.dumps(tok, indent=2))
    elif "--android" in a:
        print(android(tok))
    else:
        w = max(map(len, tok))
        for k, v in tok.items():
            print(k.ljust(w), v)
