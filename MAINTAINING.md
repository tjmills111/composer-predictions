# Maintaining ComposerPredictions.com

## What ships

The public source of truth is the reviewed, general-purpose [prompt](skills/prompt-predictor/prompt.txt). The [Codex skill](skills/prompt-predictor/SKILL.md) renders the suggestion as text. The experimental [Windows launcher](windows/README.md) uses the app’s bundled runtime, checks the app and module fingerprints and requests a structured suggestion. The [website](docs/index.html) is static and lives in `docs/` on the main branch. Its examples are fictional. Only the website folder is served by GitHub Pages.

No private repository checkout, user credentials, usage database, previous prompt archive or telemetry service is needed. Do not submit real conversations or local settings in issues, screenshots, tests or releases.

## From an experiment to a public release

Personal development and public distribution are separate. Trying a change in a personal setup leaves the public package and installed copies untouched. A maintainer chooses what to publish after review.

1. Identify the specific improvement and the version actually in use. Recreate the problem with a fictional example. Check whether the proposed change helps someone who has none of the author’s background or settings.
2. Adapt only the general-purpose change in this checkout. Remove personal assumptions and references. Keep conversation logs, identities, private evaluations, credentials, machine state and repository history out of this project. There is no automatic sync.
3. Review prompt text, skill behavior and Windows delivery independently. A better draft does not establish compatibility with a new app build. Check the ordinary case, a correction to a draft and a decision the user still needs to make.
4. Distinguish the **package** from the **prompt**. For example, v42.1 changes the name and Windows labels while retaining the v42 prompt. Keep the skill command `$prompt-predictor` stable. Explain visible changes, account usage, any migration and known limits in the release notes.

The tool is currently free to download and use. Codex usage depends on the user’s account. Keep this distinction visible in setup instructions.

## Improve a draft

1. Describe one failure with a synthetic exchange. What would have happened if someone sent the draft exactly as written? What would a useful alternative change?
2. Compare the current and proposed drafts against that case, a routine follow-up and a case where the user still needs to decide. Watch for inventing permission, losing a qualification or turning easy work into a longer conversation.
3. Keep the smallest change that improves the decision or result. Separate an individual writing preference from behavior worth changing for everyone. Document uncertainty in the release notes. No automatic edits to installed instructions.

## Claude releases

Use a separate immutable `claude-vX.Y.Z` tag. Match the version in the plugin manifest, Claude page, guides, skill and `tools/package_claude.py`. Keep the shared prompt embedded verbatim in the mod. Run `node --test tests/*.test.mjs`, validate the plugin with the targeted Claude Code builds and check an interactive session. Verify Tab editing, an occupied prompt and a decision left open. On Desktop, check for a native suggestion replacing the custom preview at Tab time. Test a fresh Local session with Prompt suggestions off, delayed delivery during typing, clearing the box, switching conversations and a new turn. Restore the original setting after testing. Check skill ZIP upload and invocation separately in a regular chat and a file task. Visit both pages and exercise the clipboard and prompt reader on each.

For changes to how Claude reads a submitted draft, replay the same synthetic history from the same completed turn. Compare a draft that repeats an unsupported first-person claim with a separate confirmation, a change of mind, a correction below the draft and a delegated choice. Check the actual reusable text and the next prediction. A caveat outside a misleading handoff is insufficient. Test what Claude can do on its own before crediting an improvement to Predictor. Keep test histories out of packages and the website.

From the clean reviewed commit run `python -B tools/package_claude.py` twice. Inspect the exact ZIP entries and checksums. Publish both Claude ZIPs and SHA256SUMS.txt under that tag with `--latest=false` so the Codex updater still resolves its own release. Check public bytes and the terminal command before advancing main. Keep the full repository allowlist current. Build issued artifacts only from the appropriate tag.

## Release checklist

- Keep one active version on main. Use a fresh tag for a new package. Update the version, prompt digest, draft markers if needed, setup URLs, site copy, release builder and tests together. Preserve previously published tags. Copy the skill prompt byte for byte into `docs/prompt.txt`.
- Review app compatibility separately. Do not relax checks or change expected hashes just to make a new build pass. Test an isolated install, removal and return to the original app. A mocked request does not establish an on-screen draft.
- Run `node --test tests/predictor.test.mjs` with Node 22 or newer. Check the versioned URLs, both setup requests, launcher name and markers against the app and docs. Preview with `python -m http.server --bind 127.0.0.1 --directory docs`. Check phone and desktop widths, the diagram and recreated screen, keyboard access and links. Verify automatic setup appears first. Compare the text copied by both setup buttons and the prompt reader against the reviewed instructions and prompt.
- Review the exact staged diff, filenames, author metadata, paths and license before committing. Run `python tools/package.py` on the clean commit, rebuild and compare checksums. The file list is explicit. The pattern check is a backstop. Read the content before publishing.
- After authorization, push a fresh tag pointing at the reviewed commit. Publish the matching ZIP and SHA256SUMS.txt from `dist/<tag>/` and release notes. Check the downloads before advancing main. Never move a published tag or replace issued files. Serve `docs/` from main on GitHub Pages. Keep `docs/CNAME` aligned with Cloudflare DNS and check HTTPS on the root and www hosts.
- Verify the tag, release downloads and asset hashes as a signed-out visitor. Install the skill into a fresh temporary destination, compare both files with the tag, verify the website prompt hash and confirm the live page still distinguishes copying the prompt from installing automatic drafts. Say what was simulated and what was observed.

Site and guide corrections can ship from main without changing a release. Never rebuild an issued ZIP from a later commit. Verify the deployed page, setup text, prompt and links against the active tagged package.

## Updating and recovering

Public releases are opt-in. Link users to the [skill update steps](README.md#update-or-remove) or the [Windows update steps](windows/README.md#remove-or-update). Test that a previous installation is preserved and can be restored. Avoid promising compatibility after an app update.

If an issue affects a release, document it, direct people to the last compatible release and restore the working site links on main. Use a new commit for corrections. Publish any replacement package under a new tag and recheck the entire download path. Changing the site cannot change copies already installed.

## Reviewing an app update

The version number is a review boundary, not proof that a different version cannot work. The desktop integration uses a specific Windows package and activation route, a bundled runtime, the webview, five internal service modules and a particular request and response format. Any of those can change. An unchanged file still does not prove server eligibility or on-screen display.

1. Run `python tools/check_build.py` to query the public US Store x64 catalog, or add `--market GB` for another market. This maintainer check sends no app data. It is never run by the launcher. A catalog entry is not a promise about rollout to a particular device.
2. Compare with `winget show --id OpenAI.ChatGPT -e --source winget`. Download the official x64 package and run `python -B tools/check_build.py --msix path/to/ChatGPT.msix --sha256 DIGEST_FROM_WINGET` on Windows. It checks the digest, Marketplace signature, publisher, architecture, activation target, three file hashes, loader and five delivery functions without installing the app. Static matches cannot establish which functions are loaded. The Codex CLI and its runtime have independent versions.
3. If a number alone changed, review the package identity, activation, runtime and all delivery components before expanding the reviewed versions. If files changed, validate the affected interfaces independently. Preserve the settings, eligibility, account, local listener and module checks. Stop when uncertain. Never automatically trust a new hash.
4. Test the new package in isolation, including a changed build, mismatched account and removal. Use the [second-PC test](GUIDE.md#first-run) for visible delivery, editing and recovery. Publish a reviewed release, keeping older tags intact. Keep normal app updates enabled.

The read-only Windows Store workflow runs daily on the default branch and can be started manually. A failed check needs triage. Distinguish catalog outages from new versions. It never writes to the repository or updates installations. For reviewed candidates add a separate version and its exact file hashes to `windows/builds.json`. Keep previous rows together. Test `CheckBuild` before removing a working shortcut. Check the installed runtime, active module bindings, account eligibility and an actual visible prediction separately. If the app is unsupported, normal startup and reply mode remain available. A new review cannot update a previously downloaded ZIP.
5. [Built-in predictions](https://learn.chatgpt.com/docs/features/composer-predictions) provide a native alternative. The documented [Stop hook](https://learn.chatgpt.com/docs/hooks) can continue work but does not document an editable, unsent composer insertion. Do not substitute automated sending, global keyboard input, a background debugger or a rewritten app shortcut. Reply mode uses ordinary personal instructions and never replaces the native predictor.
