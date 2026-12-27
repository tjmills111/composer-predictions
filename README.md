# ComposerPredictions.com

[Try an example](https://composerpredictions.com/) · [Read the v42 prompt](skills/prompt-predictor/prompt.txt) · [Download v42.1](https://github.com/tjmills111/composer-predictions/releases/tag/v42.1)

Draft a follow-up to a Codex reply. Sometimes it’s the next step. Sometimes it’s a question that changes what you do next.

> **Codex** — I fixed the checkout bug. All 38 tests pass.
>
> **Suggested follow-up** — Did any of those tests fail before the fix? If not, add one that reproduces the bug and run it both ways.

This is an illustrative example. You can change the draft, use one idea from it or skip it entirely. Read it before sending, especially when it would authorize work.

**Free to download and use.** Generating a draft uses your Codex account. Your plan’s limits and any usage charges still apply. No separate account or API key is required for this tool.

Already on v42? The v42.1 package uses the same drafting prompt and the same `$prompt-predictor` command. It changes the public name, Windows shortcut and draft labels, and adds update instructions. You can keep your current installation.

## Install the skill

Paste this into a local Codex chat.

```text
$skill-installer Install the prompt-predictor skill from https://github.com/tjmills111/composer-predictions/tree/v42.1/skills/prompt-predictor for my user account. Preserve any existing copy. Tell me how to use it.
```

In a conversation with something to follow up on, send **`$prompt-predictor`**. Copy or edit the proposed message. The skill uses the same chat for the draft, adds a turn and uses your existing model access. It doesn’t fill the input field automatically.

If the installer is unavailable, [download the ZIP](https://github.com/tjmills111/composer-predictions/releases/download/v42.1/composer-predictions-v42.1.zip) and extract it. Copy **only** the `skills/prompt-predictor` folder into your user skills folder (`~/.agents/skills/` by default). Keep both files together. Preserve existing copies. If Codex doesn’t pick it up, restart it. [Codex skills guide](https://developers.openai.com/codex/skills/)

## Automatic drafts on Windows

To get inline suggestions after eligible replies, use the separate [Windows instructions](windows/README.md). This experimental option is restricted to the reviewed Windows 11 app build. It opens a local debugging port that other software on your PC could use to control the signed-in app. Review the tradeoffs first. You can use the skill without installing any of that code.

## Tune the drafts

Start with one real miss. Try this in the chat where it happened.

> $prompt-predictor I wanted a decision, but the last draft asked for more research. Show me a better follow-up and one preference worth testing. Try it on a simple case too. Don’t save anything yet.

Compare what each draft would actually get done. Keep a change if it helps with the miss without making the ordinary case harder. You can add a preference after the skill name, save a scoped instruction with Codex or [use Windows preferences](windows/README.md#preferences). There’s no automatic scoring, training or chat recorder.

## Update or remove

Updates are manual. These steps apply to the skill. See [Windows update, rollback and removal](windows/README.md#remove-or-update) for automatic drafts.

1. **Check.** Ask Codex to locate the installed `prompt-predictor/SKILL.md`, compare its heading with the [latest public release](https://github.com/tjmills111/composer-predictions/releases/latest), and show the changes. If the release cannot be checked, keep the current copy.
2. **Update.** Keep a backup of the whole installed skill outside any skills directory. Keep a note of its location and any custom instructions. Move the old folder aside before using the new release’s setup request. Keep only one active copy.
3. **Verify.** In a fresh chat, ask a question, then run `$prompt-predictor`. Check that you get one editable follow-up and that your chosen preferences still work.
4. **Roll back or remove.** Move the new folder out of the skills directory. Restore the backup to its original path to roll back, or leave the skill out to remove it. Restart Codex if needed.

If you only downloaded the prompt, save the new file alongside your last copy. Switch back by using the older file again.

## Privacy and scope

Both modes use your current Codex account. The skill is text only. Windows keeps a local account hash and optional preferences, with a recent-draft cache and health information in memory. Neither sends conversations to the website or maintains a separate transcript database. Normal provider processing, account limits and history still apply. Don’t post real chat text, account details or logs in public issues.

The [source and release guide](MAINTAINING.md) explains how the prompt, package and site fit together. The downloadable prompt requests a JSON suggestion. The skill presents just the message. The Windows option adds draft markers and checks the reply before returning it to the app.

Independent project. Unaffiliated with OpenAI. [MIT](LICENSE).
