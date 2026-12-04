#!/usr/bin/env python3
"""Post-process Ghassan voice clips in place (v7).

Silence padding ONLY — natural volume, no volume change:
- 0.25s silence padded at the start, 0.35s at the end, so the first
  and last sounds can never clip: total duration grows by ~0.6s.
(v6 also applied volume=0.55 for the rejected quieter voice; removed.)

Usage:
  postprocess_voice.py                 # all manifest clips
  postprocess_voice.py learn-lion ...  # only the named clip ids
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE = os.path.expanduser("~/workspace/ghassan")
MANIFEST = os.path.join(BASE, "scripts", "voice_manifest.json")
OUTDIR = os.path.join(BASE, "assets", "audio")
PAD_TOTAL = 0.60


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", path],
        capture_output=True, text=True).stdout.strip()
    return float(out)


def process(cid):
    path = os.path.join(OUTDIR, cid + ".mp3")
    if not os.path.exists(path):
        return (cid, "missing", 0.0, 0.0)
    before = duration(path)
    tmp = path + ".tmp.mp3"
    target = before + PAD_TOTAL + 0.02  # tiny encoder slack
    r = subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", path,
         "-af", "adelay=250,apad",
         "-t", f"{target:.3f}", "-codec:a", "libmp3lame", "-q:a", "4", tmp],
        capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(tmp):
        if os.path.exists(tmp):
            os.remove(tmp)
        return (cid, "failed: " + r.stderr[-200:], before, before)
    os.replace(tmp, path)
    return (cid, "ok", before, duration(path))


def main():
    clips = [c["id"] for c in json.load(open(MANIFEST))]
    wanted = sys.argv[1:]
    if wanted:
        clips = [c for c in clips if c in wanted]
    failures = []
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(process, cid): cid for cid in clips}
        for fut in as_completed(futs):
            cid, status, before, after = fut.result()
            if status != "ok":
                failures.append((cid, status))
            elif wanted:
                print(f"{cid}: {before:.2f}s -> {after:.2f}s "
                      f"(+{after - before:.2f}s) size={os.path.getsize(os.path.join(OUTDIR, cid + '.mp3'))}")
    print(f"postprocessed {len(clips) - len(failures)}/{len(clips)}")
    if failures:
        print("FAILURES:", failures)
        sys.exit(1)


if __name__ == "__main__":
    main()
