# ComposerPredictions.com for Claude

[Website and setup](https://composerpredictions.com/claude/) · [Claude release](https://github.com/tjmills111/composer-predictions/releases/tag/claude-v42.1.0) · [Source](https://github.com/tjmills111/composer-predictions/tree/claude-v42.1.0/claude) · [Shared v42 prompt](https://github.com/tjmills111/composer-predictions/blob/claude-v42.1.0/skills/prompt-predictor/prompt.txt)

## Automatic drafts in Claude Code

After a reply, a second request uses the conversation to draft a possible next message. A labeled suggestion appears in the empty terminal prompt. **Press Tab to edit it, or start typing your own message.** Check the whole draft before sending. It can be longer than the preview, introduce a new idea or ask Claude to act.

Tested with signed-in Claude Code on Windows, versions **2.1.332 and 2.1.358**, using Sonnet. Other builds and platforms are unverified. This plugin targets the interactive terminal. It skips headless sessions, Claude Desktop, VS Code panels and ordinary Claude chats without a terminal. It needs permission to run mods.

### Try one session

Check `claude --version` first. Review the [code](https://github.com/tjmills111/composer-predictions/blob/claude-v42.1.0/claude/hooks/register.mjs). Only load a plugin you trust. Run this in a terminal in a trusted folder, outside Claude Code.

```sh
claude --plugin-url https://github.com/tjmills111/composer-predictions/releases/download/claude-v42.1.0/composer-predictions-claude-v42.1.0.zip
```

This downloads the plugin from GitHub at launch. If the download is blocked, verify the [plugin ZIP](https://github.com/tjmills111/composer-predictions/releases/download/claude-v42.1.0/composer-predictions-claude-v42.1.0.zip) against SHA256SUMS.txt on the release page, then point `claude --plugin-dir` at the local ZIP. Do not load the plugin twice.

1. Ask “What is a good first test for a checkout double click bug?” and wait with the prompt empty.
2. Look for `[ComposerPredictions.com draft]`. Press **Tab**, change a word and clear the text without submitting. A built-in prediction has no label.
3. Exit Claude Code and start plain `claude` to return to normal. The one-session flag does not install anything permanently.

### Keep it enabled

For setup help, paste this into a local Claude Code chat. The personal installation applies across projects. If your organization restricts plugins, respect that setting.

```text
Set up automatic ComposerPredictions.com drafts for my Claude Code terminal. Check the CLI version first. Tested on Windows with 2.1.332 and 2.1.358. From https://github.com/tjmills111/composer-predictions/releases/tag/claude-v42.1.0 get composer-predictions-claude-v42.1.0.zip and SHA256SUMS.txt. Verify the SHA-256 before extraction. Review the plugin and run claude plugin validate on the extracted directory. Stop on errors, a policy restriction, a conflicting plugin or an existing copy. Explain the extra model usage, context sharing with my current provider and changes to built-in suggestions. Ask before installing. Put the plugin root with .claude-plugin and hooks in a new ~/.claude/skills/composer-predictions directory. Preserve my settings and existing files. Show me how to restart, check the labeled draft, edit with Tab and remove it. Do not submit a draft.
```

For a manual install, verify the checksum, extract to a fresh folder and run `claude plugin validate <folder>`. Check that the only module is `hooks/register.mjs`. Place the extracted root at `~/.claude/skills/composer-predictions/`, with `.claude-plugin/plugin.json` directly underneath. Restart plain Claude Code and repeat the test above. See [Anthropic’s plugin instructions](https://code.claude.com/docs/en/plugins/create#make-a-plugin-load-in-every-session).

### What changes

- The plugin uses [Claude Code’s mods API](https://code.claude.com/docs/en/plugins/mods/api). One additional model request can follow each eligible main reply, even if you type before it finishes. Your usual provider sees the session context, including project instructions. Usage limits and charges apply. The plugin keeps no transcript, writes no settings, uses no external service and cannot send your draft. Normal Claude history and processing still apply.
- It asks Claude Code to skip its built-in suggestion where supported. Older builds may still show a native guess. Loading the plugin opts you into custom suggestions independently of the native toggle. A newer turn or session invalidates pending work. There is no replay on return.
- No label? Check `/plugin` for load errors. Try one fresh conversation with a normal text question. Subagent results, errors, interruptions, malformed responses and occupied prompts can leave the box empty. If it persists, start without the plugin. Never disable safeguards to make it work.
- To tune the next suggestion, explain what an earlier draft missed in the conversation. The plugin sees that context. It does not train on your edits. To help Claude interpret drafts, try the [optional receiver note](https://composerpredictions.com/#receiver) in a chat.

### Update or remove

Close active sessions and move the whole installed folder outside all skills directories. Start Claude normally and check the custom label is gone. To update, follow the setup for the new Claude release, keeping the old folder as a backup. Restore that folder instead to roll back. If you used only the command, stop using the flag or switch back to the earlier release URL.

## Regular Claude chats

For a suggestion in the answer after each substantive reply, [copy the short reply instruction](https://composerpredictions.com/claude/#chat). It uses the current answer and leaves your composer alone.

> For this conversation, after each substantive answer, add “Possible next message” and one short, ready-to-send follow-up in my voice. Use the whole exchange. Reconsider your answer and look for a missed consequence, a better question or a useful next step. Preserve my uncertainty. Don’t invent facts, personal judgments or permission. Don’t carry out the suggestion unless I ask. Skip it if we’re done, I request exact output or there’s no useful next move. Stop when I ask.

For the full prompt on demand, download the [skill ZIP](https://github.com/tjmills111/composer-predictions/releases/download/claude-v42.1.0/prompt-predictor-claude-v42.1.0.zip). In Claude, open **Customize → Skills → + → Create skill → Upload a skill** where available. Upload the ZIP intact. After a reply, ask “Use prompt-predictor to draft my next message.” Copy or edit the result yourself. Disable the skill under Skills to stop. [Claude’s skill guide](https://support.claude.com/en/articles/12512180-use-skills-in-claude)

Free, MIT licensed. Independent of Anthropic and OpenAI.
