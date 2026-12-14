"""b.seven privacy check. Run before you publish.

Usage:  python tools/privacy_check.py          (files in the repo now)
        python tools/privacy_check.py --history (also every old version in git)

FAIL = must fix before push (keys, tokens, GPS in media).
WARN = personal details that are public. Fine only if you meant it.
Exit code 1 if any FAIL. Standard library only.
"""
import re, subprocess, sys

FAIL = {
    "GitHub token": rb"(github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}",
    "Google API key": rb"AIza[0-9A-Za-z_\-]{35}",
    "OpenAI/Anthropic key": rb"sk-(ant-)?[A-Za-z0-9_\-]{20,}",
    "AWS key": rb"AKIA[0-9A-Z]{16}",
    "Slack token": rb"xox[abposr]-[A-Za-z0-9\-]{10,}",
    "Private key": rb"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    "GPS in media (ISO 6709)": rb"[+\-]\d{1,2}\.\d{3,}[+\-]\d{1,3}\.\d{3,}",
    "GPS in media (loci/xyz box)": rb"loci\x00|\xa9xyz",
}
WARN = {
    "AU mobile number": rb"(\+61[ \-]?4|\b04)\d{2}[ \-]?\d{3}[ \-]?\d{3}",
    "Email address": rb"[A-Za-z0-9._%+\-]+@(gmail|outlook|hotmail|yahoo|icloud|proton|live)\.[a-z.]+",
    "Street address": rb"\b\d{1,4}\s+[A-Z][a-z]+\s+(Street|St|Road|Rd|Avenue|Ave|Crescent|Cres|Place|Pl|Close|Court|Ct|Drive|Dr)\b",
}
MEDIA = (".jpg", ".jpeg", ".png", ".heic", ".webp", ".mp4", ".m4a", ".mov", ".mp3", ".wav")
SKIP = ("vendor/", "tools/privacy_check.py")


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, check=True).stdout


def exif_gps(data):
    if not data[:2] == b"\xff\xd8" and not data[:8] == b"\x89PNG\r\n\x1a\n":
        return False
    try:
        import io
        from PIL import Image
        return bool(Image.open(io.BytesIO(data)).getexif().get_ifd(0x8825))
    except Exception:
        return b"GPS" in data[:65536]  # no Pillow: rough check


def blobs(history):
    if not history:
        for p in git("ls-files", "-z").split(b"\0"):
            if p:
                yield p.decode(), open(p, "rb").read()
        return
    seen = set()
    for line in git("rev-list", "--all", "--objects").decode().splitlines():
        sha, _, path = line.partition(" ")
        if path and sha not in seen and git("cat-file", "-t", sha).strip() == b"blob":
            seen.add(sha)
            yield f"{path} @{sha[:7]}", git("cat-file", "-p", sha)


def main():
    history = "--history" in sys.argv
    fails = warns = 0
    for name, data in blobs(history):
        if name.startswith(SKIP):
            continue
        is_media = name.split(" @")[0].lower().endswith(MEDIA)
        for label, pat in FAIL.items():
            if ("GPS" in label) == is_media and re.search(pat, data):
                fails += 1
                print(f"FAIL  {name}: {label}")
        if is_media and exif_gps(data):
            fails += 1
            print(f"FAIL  {name}: GPS in photo EXIF")
        if not is_media:
            for label, pat in WARN.items():
                for h in sorted({m.group(0).decode(errors="replace") for m in re.finditer(pat, data)}):
                    warns += 1
                    print(f"WARN  {name}: {label}: {h}")
    print(f"\n{fails} FAIL, {warns} WARN" + (" (whole history)" if history else ""))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
