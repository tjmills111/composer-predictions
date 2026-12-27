"""Build separate Claude Code plugin and Claude chat skill ZIPs from a reviewed commit."""
import hashlib
import json
import zipfile

from package import ROOT, git

VERSION = "42.4.0"
TAG = "claude-v" + VERSION
PLUGIN = [".claude-plugin/plugin.json", "hooks/hooks.json", "hooks/register.mjs"]


def build():
    if git("status", "--porcelain"):
        raise ValueError("Commit reviewed changes before packaging")
    prompt = "skills/prompt-predictor/prompt.txt"
    paths = ["claude/" + name for name in PLUGIN] + [
        "claude/README.md", "claude/prompt-predictor/SKILL.md", prompt, "LICENSE"]
    data = {path: git("show", "HEAD:" + path) for path in paths}
    if any((ROOT / path).read_bytes() != body for path, body in data.items()):
        raise ValueError("Unexpected working tree changes")
    if json.loads(data[paths[0]])["version"] != VERSION:
        raise ValueError("Check the plugin version")
    module = data["claude/hooks/register.mjs"].decode()
    embedded = json.loads(module.split("const brief = ", 1)[1].split(";\n", 1)[0])
    if embedded.encode() != data[prompt] or data[prompt] != git("show", "HEAD:docs/prompt.txt"):
        raise ValueError("Drafting prompts differ")
    plugin = {path: data["claude/" + path] for path in PLUGIN}
    plugin.update({"README.md": data["claude/README.md"], "LICENSE": data["LICENSE"]})
    skill = {"prompt-predictor/SKILL.md": data["claude/prompt-predictor/SKILL.md"],
             "prompt-predictor/prompt.txt": data[prompt], "prompt-predictor/LICENSE": data["LICENSE"]}
    out = ROOT / "dist" / TAG
    out.mkdir(parents=True, exist_ok=True)
    sums = []
    for name, files in [("composer-predictions", plugin), ("prompt-predictor", skill)]:
        archive = out / f"{name}-{TAG}.zip"
        with zipfile.ZipFile(archive, "w") as z:
            for path in sorted(files):
                info = zipfile.ZipInfo(path, (2026, 1, 1, 0, 0, 0))
                info.create_system = 0
                z.writestr(info, files[path])
        sums.append(hashlib.sha256(archive.read_bytes()).hexdigest() + "  " + archive.name)
    (out / "SHA256SUMS.txt").write_bytes(("\n".join(sums) + "\n").encode())
    print(*sums, sep="\n")


if __name__ == "__main__":
    build()
