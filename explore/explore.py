#!/usr/bin/env python3
"""Probe the Garmin Connect Personal API and report which endpoints return data.

Reads GARMIN_API_KEY from ../.env, caches the bearer token in ../secrets/ (gitignored),
and dumps raw responses to ../data/ (gitignored). Standard library only.

Usage: python3 explore/explore.py [YYYY-MM-DD]
"""

import base64
import datetime as dt
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://personal.connectapi.garmin.com"
TOKEN_PATH = "/personalapitoken-service/personal-api/personal-api-key/token"
TOKEN_CACHE = ROOT / "secrets" / "token.json"
OUT = ROOT / "data"


def load_key() -> str:
    for line in (ROOT / ".env").read_text().splitlines():
        if line.startswith("GARMIN_API_KEY="):
            return line.split("=", 1)[1].strip().strip("'\"")
    sys.exit("GARMIN_API_KEY not found in .env")


def jwt_exp(token: str) -> float:
    payload = token.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))["exp"]


def get_token() -> str:
    if TOKEN_CACHE.exists():
        cached = json.loads(TOKEN_CACHE.read_text())
        if cached["expires_at"] - time.time() > 3600:
            return cached["access_token"]
    req = urllib.request.Request(
        BASE + TOKEN_PATH,
        method="POST",
        headers={"Accept": "*/*", "Authorization": f"ApiKey {load_key()}"},
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        token = r.read().decode().strip()
    TOKEN_CACHE.parent.mkdir(exist_ok=True)
    TOKEN_CACHE.write_text(json.dumps({"access_token": token, "expires_at": jwt_exp(token)}))
    TOKEN_CACHE.chmod(0o600)
    return token


def call(token: str, path: str):
    req = urllib.request.Request(
        BASE + path, headers={"Authorization": f"Bearer {token}", "Accept": "application/json"}
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read().decode()
            return r.status, (json.loads(body) if body else None)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:200]


def shape(data) -> str:
    if data is None:
        return "empty"
    if isinstance(data, list):
        if not data:
            return "[] (empty list)"
        first = data[0]
        keys = ", ".join(list(first)[:12]) if isinstance(first, dict) else type(first).__name__
        return f"list[{len(data)}] keys: {keys}"
    if isinstance(data, dict):
        return "keys: " + ", ".join(list(data)[:15])
    return str(data)[:120]


def main() -> None:
    day = sys.argv[1] if len(sys.argv) > 1 else dt.date.today().isoformat()
    week = (dt.date.fromisoformat(day) - dt.timedelta(days=6)).isoformat()

    endpoints = {
        # Wrapped by the official client
        "daily_summaries": f"/usersummary-service/v2/dailysummaries?startDate={week}&endDate={day}",
        "body_battery": f"/wellness-service/wellness/bodyBattery/reports/daily?startDate={day}&endDate={day}",
        "stress": f"/usersummary-service/stats/stress/daily/{week}/{day}",
        "steps": f"/usersummary-service/stats/steps/daily/{week}/{day}",
        "sleep": f"/sleep-service/sleep/dailySleep?date={day}",
        "sleep_summaries": f"/sleep-service/sleep/dailySleepSummariesByDate?startDate={week}&endDate={day}",
        "heart_rate": f"/wellness-service/wellness/dailyHeartRate?date={day}",
        "hrv": f"/hrv-service/hrv/{day}",
        "hrv_summaries": f"/hrv-service/hrv/daily/{week}/{day}",
        "vo2_max": f"/metrics-service/metrics/maxmet/daily/{week}/{day}",
        "spo2": f"/wellness-service/wellness/daily/spo2acclimation/{day}",
        "fitness_age": f"/fitnessage-service/fitnessage/v2/{day}",
        "hydration": f"/usersummary-service/stats/hydration/daily/{week}/{day}",
        "weight": f"/weight-service/weight/range/{week}/{day}?includeAll=true",
        # Not wrapped: guesses based on Garmin Connect web paths
        "training_readiness?": f"/metrics-service/metrics/trainingreadiness/{day}",
        "training_status?": f"/metrics-service/metrics/trainingstatus/aggregated/{day}",
        "endurance_score?": f"/metrics-service/metrics/endurancescore?calendarDate={day}",
    }

    token = get_token()
    OUT.mkdir(exist_ok=True)
    print(f"Date: {day}  (range from {week})\n")
    for name, path in endpoints.items():
        status, data = call(token, path)
        ok = status == 200 and data not in (None, [], {})
        if status == 200:
            (OUT / f"{name.rstrip('?')}.json").write_text(json.dumps(data, indent=2))
        print(f"{'✅' if ok else '❌'} {name:22} {status}  {shape(data) if status == 200 else data}")


if __name__ == "__main__":
    main()
