#!/usr/bin/env python3
"""Generate recorded teacher-voice clips for Ghassan from voice_manifest.json.

Resumable: any output file that already exists and is > 10 KB is skipped.
Uses the approved teacher voice at a slow teaching speed.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE = os.path.expanduser("~/workspace/ghassan")
MANIFEST = os.path.join(BASE, "scripts", "voice_manifest.json")
OUTDIR = os.path.join(BASE, "assets", "audio")
TTS = "/opt/hatch/bin/tts"
# Old settings: v4/v5 VOICE = "avocado_v2:Vanessa", SPEED = "72";
# v6 VOICE = "avocado_v2:vdc_16748", SPEED = "66" (rejected: stretched clips).
# New approved voice (v7, Mohamad's pick "Match 1", matched to a kids-app
# video): bright, clear, curious named female, natural volume.
VOICE = "avocado_v2:Caitlin"
SPEED = "74"
MIN_BYTES = 10 * 1024
WORKERS = 4


def ok_file(path):
    return os.path.exists(path) and os.path.getsize(path) > MIN_BYTES


def generate(clip):
    cid, text = clip["id"], clip["text"]
    # v7: use the manifest text EXACTLY as written — no transforms
    # (the v6 ellipsis transform contributed to stretched clips).
    out = os.path.join(OUTDIR, cid + ".mp3")
    if ok_file(out):
        return (cid, "skipped", os.path.getsize(out))
    last_err = ""
    for _attempt in range(3):
        try:
            r = subprocess.run(
                [TTS, "speak", "--voice", VOICE, "--speed", SPEED,
                 "--output", out, "--text-stdin"],
                input=text.encode(), capture_output=True, timeout=180)
            if r.returncode == 0 and ok_file(out):
                return (cid, "generated", os.path.getsize(out))
            last_err = (r.stdout + r.stderr).decode(errors="replace")[-300:]
            if os.path.exists(out) and os.path.getsize(out) <= MIN_BYTES:
                os.remove(out)
        except Exception as e:  # timeouts etc.
            last_err = str(e)[-300:]
    return (cid, "failed", last_err)


def main():
    os.makedirs(OUTDIR, exist_ok=True)
    clips = json.load(open(MANIFEST))
    counts = {"generated": 0, "skipped": 0, "failed": 0}
    failures = []
    total_bytes = 0
    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futs = {ex.submit(generate, c): c["id"] for c in clips}
        done = 0
        for fut in as_completed(futs):
            cid, status, info = fut.result()
            counts[status] += 1
            if status == "failed":
                failures.append((cid, info))
            else:
                total_bytes += info
            done += 1
            if done % 25 == 0 or done == len(clips):
                print(f"progress {done}/{len(clips)} "
                      f"gen={counts['generated']} skip={counts['skipped']} fail={counts['failed']}",
                      flush=True)
    # total size on disk for all manifest clips
    disk_total = 0
    missing_or_small = []
    for c in clips:
        p = os.path.join(OUTDIR, c["id"] + ".mp3")
        if ok_file(p):
            disk_total += os.path.getsize(p)
        else:
            missing_or_small.append(c["id"])
    print(f"RESULT generated={counts['generated']} skipped={counts['skipped']} failed={counts['failed']}")
    print(f"TOTAL clips={len(clips)} disk_total={disk_total/1048576:.2f} MB")
    if failures:
        print("FAILED:", ", ".join(cid for cid, _ in failures))
        for cid, err in failures:
            print(f"  {cid}: {err}")
    if missing_or_small:
        print("MISSING_OR_SMALL:", ", ".join(missing_or_small))
    sys.exit(1 if (failures or missing_or_small) else 0)


if __name__ == "__main__":
    main()
