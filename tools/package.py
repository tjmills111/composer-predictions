"""Build a deterministic public ZIP from the reviewed Git tree only (Python 3)."""
import hashlib
import re
import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VERSION = "v42.3"
FILES = """
.gitattributes .gitignore LICENSE README.md MAINTAINING.md GUIDE.md
docs/home.css docs/home.js
docs/prompts/index.html docs/prompts/library.css docs/prompts/library.mjs tests/library.test.mjs
docs/.nojekyll docs/CNAME docs/index.html docs/mark.svg docs/prompt.txt
docs/site.css docs/site.js docs/robots.txt docs/sitemap.xml
skills/prompt-predictor/SKILL.md skills/prompt-predictor/prompt.txt
tests/predictor.test.mjs tools/package.py tools/check_build.py tools/board.mjs tools/wrangler.jsonc windows/Activate.ps1 windows/Manage.ps1
windows/README.md windows/builds.json windows/bindings.mjs windows/policy.mjs windows/profile.mjs
windows/sampler.mjs windows/session.mjs
claude/.claude-plugin/plugin.json claude/hooks/register.mjs claude/hooks/hooks.json
claude/prompt-predictor/SKILL.md claude/README.md docs/claude/index.html
tests/claude.test.mjs tools/package_claude.py
PERSONALIZATION.md tests/personalize.test.mjs
docs/personalize/index.html docs/personalize/personalize.css docs/personalize/personalize.mjs
""".split()


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def build():
    paths = git("ls-tree", "-r", "--name-only", "HEAD").decode().splitlines()
    paths.remove(".github/workflows/windows-build.yml")  # repository only
    if sorted(paths) != sorted(FILES):
        raise ValueError("Review unexpected paths: " + repr(set(paths) ^ set(FILES)))
    if git("status", "--porcelain"):
        raise ValueError("Commit reviewed changes before packaging")
    files = {p: git("show", "HEAD:" + p) for p in paths}
    for name, data in files.items():
        if (ROOT / name).read_bytes() != data:
            raise ValueError("Local content differs from Git: " + name)
        text = data.decode("utf-8")
        if re.search(r"(?i)[a-z]:[\\/]+users[\\/]|@(?:gmail|outlook)\.com|codex://threads/[0-9a-f-]{36}|gh[pousr]_[a-z0-9]{30,}|sk-[a-z0-9_-]{32,}|BEGIN [A-Z ]*PRIVATE KEY", text):
            raise ValueError("Review possible private data in " + name)
    if files["docs/prompt.txt"] != files["skills/prompt-predictor/prompt.txt"]:
        raise ValueError("Prompt copies differ")
    out = ROOT / "dist" / VERSION
    out.mkdir(parents=True, exist_ok=True)
    archive = out / f"composer-predictions-{VERSION}.zip"
    with zipfile.ZipFile(archive, "w") as z:
        for name in sorted(paths):
            info = zipfile.ZipInfo("composer-predictions-" + VERSION + "/" + name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 0
            z.writestr(info, files[name])
    checksum = hashlib.sha256(archive.read_bytes()).hexdigest() + "  " + archive.name
    (out / "SHA256SUMS.txt").write_bytes((checksum + "\n").encode())
    print(checksum)


if __name__ == "__main__":
    build()
