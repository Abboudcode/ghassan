#!/usr/bin/env python3
"""Print Ghassan's App Store version state (appStoreState) via the ASC API.

Self-bootstrapping: ensures a durable venv at ~/workspace/ghassan/.venv-asc
with pyjwt/requests/cryptography (ES256 JWT signing), because the system
python3 in cron runs does not reliably have them. Safe to run repeatedly.
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VENV = os.path.join(ROOT, ".venv-asc")
VENV_PY = os.path.join(VENV, "bin", "python3")
VERSION_ID = "3b5e23ea-ae0c-469e-b465-751e2f373271"


def ensure_venv():
    if os.path.exists(VENV_PY):
        return VENV_PY
    subprocess.run([sys.executable, "-m", "venv", VENV], check=True)
    subprocess.run([VENV_PY, "-m", "pip", "install", "-q", "pyjwt", "requests", "cryptography"], check=True)
    return VENV_PY


def main():
    py = ensure_venv()
    code = (
        "import sys; sys.path.insert(0, %r); "
        "from asc_lib import get; "
        "v = get('/appStoreVersions/%s').json()['data']; "
        "print(v['attributes']['appStoreState'])" % (HERE, VERSION_ID)
    )
    r = subprocess.run([py, "-c", code])
    sys.exit(r.returncode)


if __name__ == "__main__":
    main()
