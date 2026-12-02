"""Collect exported JSON from roster repositories without executing student code."""

import argparse
import copy
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sys
from urllib.parse import quote
from urllib.request import Request, urlopen

MAX_BYTES = 5 * 1024 * 1024


def read_json(text):
    def reject_constant(value):
        raise ValueError(f"Invalid JSON number: {value}")
    return json.loads(text, parse_constant=reject_constant)


def source_settings(item):
    participant = item["participant"]
    if not isinstance(participant, str) or not participant.strip():
        raise ValueError("Each roster entry needs a participant name")
    repository = item["repository"].removesuffix("/").removesuffix(".git")
    match = re.fullmatch(r"https://github\.com/([\w.-]+)/([\w.-]+)", repository)
    if not match:
        raise ValueError("Repository must be an HTTPS GitHub repository URL")
    path = item.get("path", "leaderboard.json")
    if not isinstance(path, str) or not path or any(part in ("", ".", "..") for part in path.split("/")):
        raise ValueError("Invalid JSON file path")
    branch = item.get("branch")
    if branch is not None and (not isinstance(branch, str) or not branch):
        raise ValueError("Invalid branch")
    source_participant = item.get("source_participant", participant)
    if not isinstance(source_participant, str) or not source_participant:
        raise ValueError("Invalid source participant")
    settings = dict(participant=participant, repository=repository, path=path,
                    branch=branch, source_participant=source_participant)
    source_key = hashlib.sha256(json.dumps(settings, sort_keys=True).encode()).hexdigest()
    url = f"https://api.github.com/repos/{match[1]}/{match[2]}/contents/{quote(path, safe='/')}"
    if branch:
        url += "?ref=" + quote(branch, safe="")
    return settings, source_key, url


def download(url):
    headers = {"Accept": "application/vnd.github.raw+json", "User-Agent": "CSC258-leaderboard"}
    token = os.environ.get("GH_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    with urlopen(Request(url, headers=headers), timeout=30) as response:
        body = response.read(MAX_BYTES + 1)
    if len(body) > MAX_BYTES:
        raise ValueError("Leaderboard exceeds 5 MiB")
    return read_json(body)


def validate_entry(entry):
    if not isinstance(entry, dict) or not isinstance(entry.get("participant"), str):
        raise ValueError("Invalid participant")
    rank = entry.get("rank")
    if "rank" not in entry or (rank is not None and (type(rank) is not int or rank < 1)):
        raise ValueError("Invalid rank")
    for field in ("passed", "required"):
        if type(entry.get(field)) is not int or entry[field] < 0:
            raise ValueError("Invalid correctness count")
    if entry["passed"] > entry["required"] or type(entry.get("eligible")) is not bool:
        raise ValueError("Invalid correctness status")
    if rank is not None and (not entry["eligible"] or entry["passed"] != entry["required"]):
        raise ValueError("Ranked entry must pass all checks")
    for field in ("wall_score_seconds", "cpu_score_seconds", "peak_rss_bytes"):
        value = entry.get(field)
        if value is not None and (type(value) not in (int, float) or not math.isfinite(value) or value < 0):
            raise ValueError("Invalid measurement")
    if entry.get("git_commit") is not None and not isinstance(entry["git_commit"], str):
        raise ValueError("Invalid commit")


def collect_source(payload, settings, source_key):
    if not isinstance(payload, dict) or payload.get("schema_version") != 1 or not isinstance(payload.get("groups"), list):
        raise ValueError("Expected an exported schema-version-1 leaderboard")
    if payload.get("sample_data"):
        raise ValueError("Source contains sample data")
    groups = []
    seen = set()
    for group in payload["groups"]:
        if not isinstance(group, dict):
            raise ValueError("Invalid group")
        comparison_id = group.get("comparison_id")
        if not isinstance(comparison_id, str) or not comparison_id or comparison_id in seen:
            raise ValueError("Invalid or duplicate comparison ID")
        seen.add(comparison_id)
        if not isinstance(group.get("host"), dict) or not isinstance(group.get("config"), dict) or not isinstance(group.get("entries"), list):
            raise ValueError("Invalid machine, configuration, or entries")
        selected = []
        for entry in group["entries"]:
            validate_entry(entry)
            if entry["participant"] == settings["source_participant"]:
                entry = copy.deepcopy(entry)
                entry["participant"] = settings["participant"]
                entry["repository_url"] = settings["repository"]
                selected.append(entry)
        if len(selected) > 1:
            raise ValueError("Duplicate participant within comparison group")
        if selected:
            # A source's rank is meaningful only within its original comparison.
            # Never pool entries or recalculate rankings across student exports.
            result = copy.deepcopy(group)
            result.update(entries=selected, source_key=source_key, source=settings, stale=False)
            groups.append(result)
    if not groups:
        raise ValueError("No results match the roster's source_participant")
    return groups


def collect(roster, previous, fetch=download):
    if not isinstance(roster, list):
        raise ValueError("Roster must be a JSON array")
    if not roster:
        return None
    groups, failures, seen = [], [], set()
    for item in roster:
        settings, key, url = source_settings(item)
        if key in seen:
            raise ValueError("Duplicate roster source")
        seen.add(key)
        try:
            groups.extend(collect_source(fetch(url), settings, key))
        except Exception as error:
            print(f"Could not refresh {settings['participant']}: {type(error).__name__}", file=sys.stderr)
            failures.append(settings["participant"])
            for group in previous.get("groups", []):
                if group.get("source_key") == key:
                    cached = copy.deepcopy(group)
                    cached["stale"] = True
                    groups.append(cached)
    if not groups and previous.get("sample_data") is True:
        payload = copy.deepcopy(previous)
        payload["collection_errors"] = failures
        return payload
    return dict(schema_version=1, student_reported=True,
                ranking="exported ranks within each source and comparison group; lower runtime is better",
                submission_policy="roster participant's exported results from each source",
                collection_errors=failures, groups=groups)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--roster", type=Path, default=Path("_data/leaderboard-roster.json"))
    parser.add_argument("--output", type=Path, default=Path("assets/data/leaderboard.json"))
    args = parser.parse_args()
    previous = read_json(args.output.read_text()) if args.output.exists() else {}
    payload = collect(read_json(args.roster.read_text()), previous)
    if payload is None:
        print("Roster is empty; existing leaderboard preserved.")
        return
    text = json.dumps(payload, indent=2, allow_nan=False) + "\n"
    args.output.parent.mkdir(parents=True, exist_ok=True)
    temporary = args.output.with_suffix(".json.tmp")
    temporary.write_text(text)
    temporary.replace(args.output)
    if payload.get("sample_data"):
        print("No student exports available yet; labeled sample results preserved.")
    else:
        print(f"Collected {len(payload['groups'])} source comparison groups.")


if __name__ == "__main__":
    main()
