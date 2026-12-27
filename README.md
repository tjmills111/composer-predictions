# ComposerPredictions.com

[See the example and copy setup](https://composerpredictions.com/) · [Read the v42 prompt](skills/prompt-predictor/prompt.txt) · [Release v42.1](https://github.com/tjmills111/composer-predictions/releases/tag/v42.1)

**Using Claude?** [Try automatic drafts in the Claude Code terminal](https://composerpredictions.com/claude/) · [Download the Claude plugin or chat skill](https://github.com/tjmills111/composer-predictions/releases/tag/claude-v42.1.0) · [Installation and removal](claude/README.md)

## Codex

On a supported Windows PC, an editable follow-up appears in the message box automatically after eligible Codex replies. Sometimes it’s the next step. Sometimes it’s a question that changes what you do next.

> **Codex** — I fixed the checkout bug. All 38 tests pass.
>
> **Suggested follow-up** — Did any of those tests fail before the fix? If not, add one that reproduces the bug and run it both ways.

This is an illustrative example. You can change the draft, use one idea from it or skip it entirely. Read it before sending, especially when it would authorize work.

**Free to download and use.** Generating a draft uses your Codex account. Your plan’s limits and any usage charges still apply. No separate account or API key is required for this tool.

Already on v42? The v42.1 package uses the same drafting prompt and the same `$prompt-predictor` command. It changes the public name, Windows shortcut and draft labels, and adds update instructions. You can keep your current installation.

## Automatic drafts on Windows

This experimental integration requires Windows 11, ChatGPT desktop build **26.1218.6710.0**, local Codex chats, Show predictions enabled and GPT-6.3 Astra access. It makes extra model requests. Use a trusted PC only. The shortcut opens a local debugging port that other software on the PC could use to control the signed-in app.

1. **Paste the setup message below into a local Codex chat.** You can also [copy it on the site](https://composerpredictions.com/#setup).
2. **Review the compatibility check.** Read the [Windows guide](windows/README.md) and approve the shortcut if you’re comfortable with the access it needs.
3. **Fully quit ChatGPT, including its tray icon.** Open **ChatGPT with ComposerPredictions.com** from Start. Use this shortcut each time you want automatic drafts.

```text
Set up automatic ComposerPredictions.com drafts in my local Codex chats. First check for Windows 11 and OpenAI.Codex 26.1218.6710.0. Stop if unsupported or if I already have a custom setup. Help me confirm Show predictions and GPT-6.3 Astra access. From https://github.com/tjmills111/composer-predictions/releases/tag/v42.1 get composer-predictions-v42.1.zip and SHA256SUMS.txt. Verify the checksum before extracting to a new permanent local folder. Review windows/README.md and the code, run the Check action and stop on any error. Explain local debugging and model usage, then ask before installing the shortcut. Preserve existing files and security settings. Before I quit, explain how to restart with the new shortcut and test in the first window with a fresh local chat, Plan mode off and the message box empty. Show me the expected draft label. Do not substitute the manual skill.
```

In the first window, try a fresh local chat with Plan mode off. Ask “How would you test a checkout button?” Leave the message box empty after the reply. Look for `[ComposerPredictions.com draft]` and press **Tab** to edit. Temporary chats and Plan mode skip custom drafts. An unloaded chat may show a native prediction. [Verification steps and test limits](windows/README.md#verify)

## Install the skill

**Optional, on demand only.** On other setups, paste this into a local Codex chat.

```text
$skill-installer Install the prompt-predictor skill from https://github.com/tjmills111/composer-predictions/tree/v42.1/skills/prompt-predictor for my user account. Preserve any existing copy. Tell me how to use it.
```

In a conversation with something to follow up on, send **`$prompt-predictor`**. Copy or edit the proposed message. The skill uses the same chat for the draft, adds a turn and uses your existing model access. It doesn’t fill the input field automatically.

If the installer is unavailable, [download the ZIP](https://github.com/tjmills111/composer-predictions/releases/download/v42.1/composer-predictions-v42.1.zip) and extract it. Copy **only** the `skills/prompt-predictor` folder into your user skills folder (`~/.agents/skills/` by default). Keep both files together. Preserve existing copies. If Codex doesn’t pick it up, restart it. [Codex skills guide](https://developers.openai.com/codex/skills/)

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

If you only copied the prompt, save the new file alongside your last copy. Switch back by using the older file again.

## Privacy and scope

Both modes use your current Codex account. The skill is text only. Windows keeps a local account hash and optional preferences, with a recent-draft cache and health information in memory. Neither sends conversations to the website or maintains a separate transcript database. Normal provider processing, account limits and history still apply. Don’t post real chat text, account details or logs in public issues.

The [source and release guide](MAINTAINING.md) explains how the prompt, package and site fit together. The [plain text prompt](https://composerpredictions.com/#prompt) requests a JSON suggestion. Copying the text alone does not enable automatic drafts. The skill presents just the message. The Windows option adds draft markers and checks the reply before returning it to the app.

Independent project. Unaffiliated with OpenAI or Anthropic. [MIT](LICENSE).
