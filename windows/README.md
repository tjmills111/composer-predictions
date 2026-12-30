# ComposerPredictions.com · Windows v42.3

This experimental option suggests a message in your composer after eligible replies. The [on-demand skill](../README.md#install-the-skill) is simpler, works on more builds and needs no debugging port. Both are free to install and use. Your Codex usage limits and any model charges still apply.

## Before you start

- Use one trusted Windows 11 profile and one ChatGPT account, with a local Codex chat, Show predictions enabled, GPT-6.3 Astra access and the x64 Store package `OpenAI.Codex` version **26.1218.14179.0 or 26.1218.6710.0**. This independent integration depends on internal app behavior. Updates can break it. Never downgrade, turn off updates or bypass a device policy to run it.
- The Start shortcut launches ChatGPT with local debugging on **127.0.0.1:19227** until the app fully quits. Other local software could control the app and read sensitive information through that port. Use only on a trusted and permitted PC. Avoid shared devices. If setup fails after launch, fully quit ChatGPT including its tray icon to close the port.
- It requests drafts for eligible local chats through the signed-in app, including when returning to a chat. It uses the conversation, v42 instructions and optional preferences. Extra model requests at medium effort can count against usage. No separate API key. Drafts are never automatically submitted as messages.
- The shortcut points to your extracted folder. The first eligible account is bound by a local SHA-256 hash in `%LOCALAPPDATA%\ComposerPredictions\account.sha256`. An account change can return you to native predictions. Recent results for up to 32 turns, eligibility information and simple status live in app memory. This package maintains no transcript, keystroke log, analytics or background updater. The desktop app’s own history and data settings still apply.
- The build check, shortcut lifecycle and simulated draft flow have been tested. First automatic use on a separate Windows PC remains unverified.

## Ask Codex to help

Use this message once. The [first-run guide](../GUIDE.md#first-run) includes a test and an optional note for interpreting sent drafts. Show the note before any edit and get separate permission. Keep all existing instructions. Do not install hooks, change user settings or register startup tasks.


```text
Help me set up ComposerPredictions.com inline drafts. Check Windows 11 and the x64 OpenAI.Codex package 26.1218.14179.0 or 26.1218.6710.0 first. Stop for unsupported builds or an existing installation. Help me confirm Show predictions and GPT-6.3 Astra access. Get composer-predictions-v42.3.zip and SHA256SUMS.txt from https://github.com/tjmills111/composer-predictions/releases/tag/v42.3 and verify the checksum before extracting to a new permanent local folder. Review the code and windows/README.md. Run Check and stop on errors. Explain local debugging and possible model usage. Ask before installing the shortcut. Offer the optional receiver text from GUIDE.md for review. Never change instructions without separate approval. Preserve files and security settings. Before I quit, show me how to pin and reopen the shortcut, then test for the label in the first window with a fresh local chat, Plan mode off and the message box empty. No automatic fallback installs.
```

## Setup for you or a local Codex assistant

Use the [release ZIP and SHA256SUMS.txt](https://github.com/tjmills111/composer-predictions/releases/tag/v42.3). Check the ZIP using `Get-FileHash .\composer-predictions-v42.3.zip -Algorithm SHA256` and compare it with the checksum before extracting. Keep the full extracted folder in a stable local location. Review the code. If local script policy blocks it, stop and use the skill. Don’t change policy.

Open Windows PowerShell in the extracted folder containing this README’s parent directory, so `windows\Manage.ps1` is below you. Run the read-only check.

```powershell
powershell.exe -NoProfile -File .\windows\Manage.ps1 -Action Check
```

Stop on an error. Preserve any earlier pilot or custom setup. The check uses the bundled Node runtime and checks the package version, app contents, prompt and possible conflicts. It cannot prove account eligibility or visible delivery. **Explain the changes above and obtain approval before installing.** Then run

```powershell
powershell.exe -NoProfile -File .\windows\Manage.ps1 -Action Install
```

Give the user the extracted folder path. Save work, fully quit ChatGPT including the tray, then launch **ChatGPT with ComposerPredictions.com** from Start. Right-click that Start result and choose **Pin to Start** if available. Use this pinned shortcut each time. Pinning a running window can instead point to the ordinary app. Keep a single window open during launch. Wait for sign-in. Check **Settings → General → Composer → Show predictions**. In the first window, start a fresh local chat with Plan mode off. Ask “How would you test a checkout button?” and leave the message box empty after the reply. Temporary chats and Plan mode skip custom drafts. An unloaded chat can show a built-in prediction instead.

## Verify

See the [second-PC test card](../GUIDE.md#first-run).

Look for `[ComposerPredictions.com draft]` and `[End ComposerPredictions.com draft]`. Press **Tab** to edit and review the text. Nothing sends until you send it. You can add a comment before or after the draft. For continuing use you can tell Codex in your own project instructions that the marked text is a proposed message generated before seeing your comments, and that your corrections take priority. No instructions are edited automatically.

```powershell
powershell.exe -NoProfile -File .\windows\Manage.ps1 -Action Status
```

`active` means the integration loaded. A positive `drafts` count means a suggestion was generated in this session. Only the user can verify it actually appeared. The hint describes the most recent event across the session, which may be for a different chat. A reload or another window can lose the integration. If the build or account is unsupported, the app is inactive or a warning appears, fully quit and reopen normally. Do not send private logs to troubleshoot.

## Preferences

To try a change, ask Codex to compare a specific miss against another ordinary case. Agree on one short writing preference. Save only the chosen preference in `%LOCALAPPDATA%\ComposerPredictions\preferences.txt` as UTF-8 (maximum 1,024 bytes). No secrets or conversation excerpts. The text is included in each custom draft request. Fully quit and relaunch with the shortcut, then check Status and a fresh draft. Move the preference file aside and restart to reset it. A change of revision confirms a different prompt was loaded, not that it worked better.

## Remove or update

Fully quit and open ChatGPT normally to stop using automatic drafts. To remove the shortcut, quit fully and run this in a separate Windows PowerShell window from the original extracted release.

```powershell
powershell.exe -NoProfile -File .\windows\Manage.ps1 -Action Remove
```

Removal leaves your release folder, preferences and account hash in place. You can remove those separately after checking the contents.

**Check before switching.** From the new extracted folder, run `.\windows\Manage.ps1 -Action CheckBuild` while ChatGPT is open. This checks the app only. It leaves shortcuts, preferences, sign-in and the running session alone. If it fails, keep your installation. Open ChatGPT normally and use [reply mode](../GUIDE.md#reply-mode) until a compatible release is available. After a successful check, follow the switch steps below. Reuse your existing release if it already works.

**Moving from v42.2 or v42.1?** The shortcut name is the same. Use the old folder’s Remove action before installing from the new folder. Recheck any pinned shortcut afterward. You can use the optional instructions without updating.

**Moving from v42?** The prompt is unchanged. The shortcut and draft labels now use ComposerPredictions.com. If your own instructions refer to the earlier labels, review them against the [new labels](#verify). The installer stops if it finds the v42 shortcut and leaves it intact. You can keep using that release.

1. **Prepare.** Check the [latest package](https://github.com/tjmills111/composer-predictions/releases/latest) for app compatibility. Verify and extract it into a new folder. Keep your existing release and a copy of any preferences.
2. **Switch.** Quit ChatGPT fully. Run `Remove` from the old folder. Run `Check` and then `Install` from the new one. Both packages use the same local preferences folder. Restart with the new shortcut and [verify a draft](#verify).
3. **Roll back.** If the new copy fails, quit fully. If installed, run its `Remove` action. From the old folder, run `Check` and `Install` and use its original shortcut. Restore any preferences you changed. If neither build is compatible, open ChatGPT normally and use the skill.
