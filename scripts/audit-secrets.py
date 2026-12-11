"""Scan reachable Git history and proposed files with fully redacted output."""
import argparse
import hashlib
import pathlib
import re
import subprocess
import sys

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--redact", required=True, action="store_true")
parser.parse_args()

def git(*args):
    return subprocess.check_output(["git", *args])

root = pathlib.Path(git("rev-parse", "--show-toplevel").decode().strip())
rules = {
    "supabase-secret": r"\bsb_secret_[A-Za-z0-9_-]{12,}",
    "legacy-jwt": r"\beyJ[\w-]{8,}\.eyJ[\w-]{8,}\.[\w-]{12,}",
    "database-password": r"\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?)://[^/\s:@]+:[^/\s@<>$]{3,}@",
    "model-key": r"\b(?:sk-(?:proj-|svcacct-|ant-)?[A-Za-z0-9_-]{18,}|AIza[\w-]{35})",
    "provider-key": r"\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|(?:AKIA|ASIA)[A-Z0-9]{16}|xox[bp]-[\w-]{15,}|glpat-[\w-]{16,}|sk_live_[\w]{16,})",
    "private-key": r"-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----",
    "credential-literal": r"""(?ix)\b[\w.-]*(?:password|passwd|secret|service_role(?:_key)?|api[_-]?key|access[_-]?token|private[_-]?key)\b["']?\s*[:=]\s*["']([a-z0-9+/_.=-]{8,})["']""",
}
patterns = {name: re.compile(value) for name, value in rules.items()}
seen = set()
findings = []
history_files = set()
ignored_path = root / ".gitleaksignore"
ignored = {line.strip() for line in ignored_path.read_text(encoding="utf-8").splitlines()
           if line.strip() and not line.startswith("#")} if ignored_path.exists() else set()

def inspect(data, path, source):
    # Git stores LF; a Windows working copy of the same text can use CRLF.
    identity = (path, hashlib.sha256(data.replace(b"\r\n", b"\n")).digest())
    if identity in seen:
        return
    seen.add(identity)
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):
        content = data.decode("utf-16", errors="replace")
    else:
        content = data.decode("utf-8", errors="replace")
    for number, line in enumerate(content.splitlines(), 1):
        for name, pattern in patterns.items():
            if pattern.search(line):
                findings.append(f"{source}:{path}:{name}:{number}")

def is_real_env(path):
    name = pathlib.PurePosixPath(path).name
    return (name == ".env" or name.startswith(".env.")) and name != ".env.example"

commits = git("rev-list", "--all", "--reverse", "--topo-order").decode().splitlines()
for commit in commits:
    inspect(git("show", "-s", "--format=%B", commit), "(commit-message)", commit)
    for entry in git("ls-tree", "-r", "-z", commit).split(b"\0"):
        if not entry:
            continue
        header, encoded = entry.split(b"\t", 1)
        _, kind, oid = header.split()
        path = encoded.decode("utf-8")
        if kind != b"blob" or (oid, path) in history_files:
            continue
        history_files.add((oid, path))
        if is_real_env(path):
            findings.append(f"{commit}:{path}:tracked-env:0")
        else:
            inspect(git("cat-file", "blob", oid.decode()), path, commit)

working_count = 0
for item in git("ls-files", "-co", "--exclude-standard", "-z").split(b"\0"):
    if not item:
        continue
    path = item.decode("utf-8")
    file = root / path
    if not file.is_file() or file.is_symlink():
        continue
    working_count += 1
    if is_real_env(path):
        findings.append(f"WORKTREE:{path}:tracked-env:0")
    else:
        inspect(file.read_bytes(), path, "WORKTREE")

print("Scanner: scripts/audit-secrets.py --redact")
print("Reachable commits:", len(commits))
print("Distinct historical file versions (blob, path):", len(history_files))
print("Tracked and proposed files checked:", working_count)
print("Rule matches:", len(findings))
for fingerprint in findings:
    print("reviewed" if fingerprint in ignored else "review", fingerprint, "[REDACTED]")
unreviewed = set(findings) - ignored
print("Unreviewed:", len(unreviewed))
sys.exit(bool(unreviewed))
