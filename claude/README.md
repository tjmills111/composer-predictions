# ComposerPredictions.com for Claude

[Website and setup](https://composerpredictions.com/claude/) · [Claude release](https://github.com/tjmills111/composer-predictions/releases/tag/claude-v42.4.0) · [Source](https://github.com/tjmills111/composer-predictions/tree/claude-v42.4.0/claude) · [Shared v42 prompt](https://github.com/tjmills111/composer-predictions/blob/claude-v42.4.0/skills/prompt-predictor/prompt.txt)

## Automatic drafts in Claude Code

After a reply, a second request uses the conversation to draft a possible next message. A labeled suggestion appears in the empty message box. **Press Tab to edit it, or start typing your own message.** Check the whole draft before sending. It can be longer than the preview, introduce a new idea or ask Claude to act.

Tested on one Windows PC with Claude Desktop **20.3155.1 → Code → Local (2.1.358)** and the interactive Claude Code terminal **2.1.332 and 2.1.358**. Requires permission to run Claude Code mods. Remote sessions, other builds, platforms and editor panels are unverified. For chat and file tasks in the combined Claude tab, see [Chat and Cowork](#chat-and-cowork).

### Install or update in Desktop or the terminal

1. Open **Code → Local** or start plain `claude`. Review the [plugin code](https://github.com/tjmills111/composer-predictions/blob/claude-v42.4.0/claude/hooks/register.mjs). Each eligible reply can use an extra model request.
2. Paste the message below. Review the checks before approving a personal installation across projects on this computer.
3. In Desktop, **turn off Settings → Code → Prompt suggestions** to prevent Claude’s own guess replacing the custom preview. This is a manual change. Start a **new Local session**. Older conversations can retain a previous guess.
4. Send `ComposerPredictions.com version check. Reply only OK.` with the box left empty afterward. Look for **ComposerPredictions.com v42.4.0 is running in this conversation.** in the message box. The plugin supplies that preview directly without an extra prediction request. The OK reply alone proves nothing. Check an older chat the same way. If missing, try a new session or restart after saving work.
5. Ask “What is a good first test for a checkout double click bug?” Leave the box empty. Look for `[ComposerPredictions.com draft]`. Press **Tab**, change a word and clear the text without submitting. Or type immediately to skip the preview.

```text
Install or update ComposerPredictions.com for local Claude Code. Check policy and the running Code version. For Desktop Local, use its bundled executable. For terminal, use this session’s executable. Get composer-predictions-claude-v42.4.0.zip and SHA256SUMS.txt from https://github.com/tjmills111/composer-predictions/releases/tag/claude-v42.4.0. Verify SHA-256 before extracting to fresh staging outside skills. Review it and run claude plugin validate on a disposable copy with that executable. Stop on failed checks, conflicts, duplicate automatic installs or links in the install path. The prompt-predictor skill can coexist.
Inspect ~/.claude/skills/composer-predictions. If absent, plan a first install. If present, read .claude-plugin/plugin.json. For v42.1.0, v42.2.0, v42.3.0 or v42.4.0 compare the complete tree including hidden files against that version’s checksum-verified GitHub release ZIP. Stop on modifications, extras or unknown versions. If already current, change nothing and show the version check.
Otherwise show installed and proposed versions, explain extra model usage with session context, submitted draft guidance and built-in suggestions. Ask me before changing the installation across projects. After approval, recheck the target. Move an old copy intact to a unique folder in ~/.claude/composer-predictions-backups outside skills. Install the clean extracted root directly at the target. Verify the installed files against the extracted package. On failure set the failed copy aside and restore the backup. Preserve settings. Give backup location and undo steps.
For Desktop show how to turn off Settings → Code → Prompt suggestions. Tell me to open a new Local chat or restart plain terminal Claude Code, send “ComposerPredictions.com version check. Reply only OK.” and look for v42.4.0 in the empty message box, then ask a normal question and press Tab to edit the labeled preview. Do not submit a draft.
```

For a manual install, verify the checksum, extract to a fresh folder and run `claude plugin validate <folder>`. Check that the only module is `hooks/register.mjs`. Place the extracted root at `~/.claude/skills/composer-predictions/`, with `.claude-plugin/plugin.json` directly underneath. Restart plain Claude Code and repeat the test above. See [Anthropic’s plugin instructions](https://code.claude.com/docs/en/plugins/create#make-a-plugin-load-in-every-session).

### Try one session in the terminal

Check `claude --version` first. Review the [code](https://github.com/tjmills111/composer-predictions/blob/claude-v42.4.0/claude/hooks/register.mjs). Only load a plugin you trust. Run this in a terminal in a trusted folder, outside Claude Code.

```sh
claude --permission-mode default --plugin-url https://github.com/tjmills111/composer-predictions/releases/download/claude-v42.4.0/composer-predictions-claude-v42.4.0.zip
```

This downloads the plugin from GitHub at launch and requests standard permission prompts for this session. Leave your saved defaults alone. If Claude offers to change your permission mode, press Esc to dismiss that offer. If the download is blocked, verify the [plugin ZIP](https://github.com/tjmills111/composer-predictions/releases/download/claude-v42.4.0/composer-predictions-claude-v42.4.0.zip) against SHA256SUMS.txt on the release page, then point `claude --plugin-dir` at the local ZIP. Do not load the plugin twice.

1. Ask “What is a good first test for a checkout double click bug?” and wait with the prompt empty.
2. Look for `[ComposerPredictions.com draft]`. Press **Tab**, change a word and clear the text without submitting. A built-in prediction has no label.
3. Exit Claude Code and start plain `claude` to return to normal. The one-session flag does not install anything permanently.

### What we verified in Desktop Code

- With native suggestions on, a diagnostic mod received zero native `prompt.suggest` and `ui.offer` suggestion events while a built-in preview appeared and Tab accepted it. The replacement handler using `next()` never ran. In another test a built-in guess displaced a direct suggestion.
- With native suggestions off, `$.prompt.suggest()` still displayed our labeled preview. The released plugin uses that path. It never calls `prompt.fill`, reads keystrokes or submits anything.
- Typing during a delayed offer kept the typed text intact. Typing over a visible preview skipped it. Clearing the box before delivery let the preview appear again. Switching conversations during the delay produced no misplaced draft. A quick change of topic yielded a suggestion for the latest question.
- These are observations on the build above. Check again after app updates. [Claude’s Desktop controls](https://code.claude.com/docs/en/desktop#accept-a-suggested-prompt) · [Plugin support by platform](https://claude.com/docs/plugins/platform-support)

### How Claude reads a submitted draft

Introduced in Claude v42.3.0. You can send a draft as a request, edit it or add your own direction above or below it. Keep the labels around the suggested part. If you have made a decision or confirmed a fact, put it outside the labels so Claude can tell the difference.

Suppose a draft says customers asked for a feature. Claude gets a reminder to check what supports that claim before using it in a brief. If you add “I checked the interviews. Three people asked for it. Pick the smallest test,” Claude can use that evidence and make the call you delegated. Review the result. The reminder cannot verify authorship, consent or accuracy.

The [UserPromptSubmit hook](https://code.claude.com/docs/en/hooks#userpromptsubmit) checks submitted prompts locally. With a single complete, nonempty label pair, it adds a short instruction to Claude’s context. It distinguishes a standalone draft from one with surrounding text. The words you send stay unchanged. Quoted examples can trigger the reminder too. Removing the labels skips it. It uses context tokens and adds no separate model call. The prediction prompt is unchanged. The separate chat skill has no submission hook.

Tested in the Windows Claude Code terminal with synthetic conversations resumed at the same earlier answers. The reminder helped keep an unsupported report out of a handoff and preserved explicit corrections and delegated decisions in those cases. The Desktop preview was tested in v42.2.0. This release’s new submission behavior has only been exercised in the terminal.

### What changes

- The plugin uses [Claude Code’s mods API](https://code.claude.com/docs/en/plugins/mods/api). One additional model request can follow each eligible main reply, even if you type before it finishes. Your usual provider sees the session context, including project instructions. Usage limits and charges apply. The plugin keeps no transcript, writes no settings, uses no external service and cannot send your draft. Normal Claude history and processing still apply.
- It asks the terminal to skip its built-in suggestion where supported. Loading the plugin opts you into custom suggestions independently of the native toggle. A newer turn or session invalidates pending work. There is no replay on return.
- No label? Check `/plugin` for load errors. Try one fresh conversation with a normal text question. Subagent results, errors, interruptions, malformed responses and occupied prompts can leave the box empty. If it persists, start without the plugin. Never disable safeguards to make it work.
- To tune the next suggestion, explain what an earlier draft missed in the conversation. The plugin sees that context. It does not train on your edits. The automatic plugin includes guidance for reading marked drafts.

### Update or remove

Use the same setup message to update. It skips a matching current copy, stops on unknown or modified files and saves a verified earlier installation outside skills. Keep the backup path Claude reports. The setup checks files on disk. Use the version check above to check a running conversation.

To remove, close active sessions and move the whole installed folder outside all skills directories. Restore your previous Desktop Prompt suggestions setting. Start Claude normally and check the custom label is gone. To roll back, put the backup at the original path before restarting. If you used only the command, stop using the flag or switch back to the earlier release URL.

## Chat and Cowork

For a suggestion in the answer after each substantive reply, [copy the short reply instruction](https://composerpredictions.com/claude/#chat). It uses the current answer and leaves your composer alone.

> For this conversation, after each substantive answer, add “Possible next message” and one short, ready-to-send follow-up in my voice. Use the whole exchange. Reconsider your answer and look for a missed consequence, a better question or a useful next step. Preserve my uncertainty. Don’t invent facts, personal judgments or permission. Don’t carry out the suggestion unless I ask. Skip it if we’re done, I request exact output or there’s no useful next move. Stop when I ask.

For the full prompt on demand, download the [skill ZIP](https://github.com/tjmills111/composer-predictions/releases/download/claude-v42.4.0/prompt-predictor-claude-v42.4.0.zip). In the combined Claude tab, open **Plugins → Add → Upload plugin**, choose the intact skill ZIP and confirm Upload. If your interface shows **Customize → Skills**, choose **+ → Create skill → Upload a skill**. After an answer ask “Use prompt-predictor to draft my next message using its prompt.txt.” Review the result and copy what you want into the message box. Disable the skill under Plugins or Skills to stop. [Claude’s skill guide](https://support.claude.com/en/articles/12512180-use-skills-in-claude)

In our Desktop tests, both a regular chat and a task with a CSV returned the draft inside Claude’s answer. The local Code plugin did not produce an automatic preview in either. The skill uses the conversation’s model on request. It cannot put the result in the input box.

Free, MIT licensed. Independent of Anthropic and OpenAI.
