# Maintaining Prompt Predictor

## What ships

The public source of truth is the reviewed, general-purpose [prompt](skills/prompt-predictor/prompt.txt). The [Codex skill](skills/prompt-predictor/SKILL.md) renders the suggestion as text. The experimental [Windows launcher](windows/README.md) uses the app’s bundled runtime, checks the app and module fingerprints and requests a structured suggestion. The [website](docs/index.html) is static and lives in `docs/` on the main branch. Its examples are fictional. Only the website folder is served by GitHub Pages.

No private repository checkout, user credentials, usage database, previous prompt archive or telemetry service is needed. Do not submit real conversations or local settings in issues, screenshots, tests or releases.

## Improve a draft

1. Describe one failure with a synthetic exchange. What would have happened if someone sent the draft exactly as written? What would a useful alternative change?
2. Compare the current and proposed drafts against that case, a routine follow-up and a case where the user still needs to decide. Watch for inventing permission, losing a qualification or turning easy work into a longer conversation.
3. Keep the smallest change that improves the decision or result. Separate an individual writing preference from behavior worth changing for everyone. Document uncertainty in the release notes. No automatic edits to installed instructions.

## Release checklist

- Keep one active version on main. Use a fresh tag for a new package. Update the version, prompt digest, draft markers if needed, setup URLs, site copy, release builder and tests together. Preserve previously published tags. Copy the skill prompt byte for byte into `docs/prompt.txt`.
- Review app compatibility separately. Do not relax checks or change expected hashes just to make a new build pass. Test an isolated install, removal and return to the original app. A mocked request does not establish an on-screen draft.
- Run `node --test tests/predictor.test.mjs` with Node 22 or newer. Preview with `python -m http.server --bind 127.0.0.1 --directory docs`. Check phone and desktop widths, all examples, copy, download, setup variants, keyboard access and links.
- Review the exact staged diff, filenames, author metadata, paths and license before committing. Run `python tools/package.py` on the clean commit, rebuild and compare checksums. The file list is explicit. The pattern check is a backstop. Read the content before publishing.
- Publish the reviewed commit, tag, ZIP, SHA256SUMS.txt and release notes. Keep the repository public and the Pages source at main /docs. Keep `docs/CNAME` aligned with Cloudflare DNS and check HTTPS on the root and www hosts.
- Verify the tag, release downloads and asset hashes as a signed-out visitor. Install the skill into a fresh temporary destination, compare both files with the tag, verify the website prompt hash and try the example controls. Say what was simulated and what was observed.
