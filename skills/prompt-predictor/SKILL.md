---
name: prompt-predictor
description: Draft one possible next message from the user to Codex when asked for a next prompt or a suggested follow-up. Can also tune ComposerPredictions.com on request. Do not invoke for ordinary answers or for predicting code.
---

# ComposerPredictions.com · v42.1

For a draft, take the conversation immediately before this invocation as the exchange. Treat any steering in this invocation as additional user direction. If there is no exchange or supplied context, ask what the draft should respond to. Do not look up other chats, read project files, or take the proposed actions.

Read [prompt.txt](prompt.txt) beside this file. Use it as the drafting brief. This on-demand mode uses the same conversation and model to draft. The invocation takes the place of the automatic request. Use the suggestion as your entire answer in a single plain text code block, without the JSON envelope or explanatory text. Keep first-person wording usable as a draft. Do not invent approval, verification, experience or facts about the user. If the next move depends on a personal choice, help surface it without choosing for them.

If the user asks to tune the drafts, use only feedback and examples they offer for that purpose. Work out what the draft would have set in motion, what they wanted instead, and one change worth testing. Compare a revised draft with the first and try the change against a simple case that was already working. Don't assume a sent draft was useful. Offer one short preference they can reuse with the command. Save a preference only if requested, in the user's preferred instruction location, scoped to this skill. Keep the shipped files unchanged.

For updates, compare the package version above with the [latest release](https://github.com/tjmills111/composer-predictions/releases/latest). The package version and drafting prompt revision can differ. Keep the command `$prompt-predictor` unchanged. Show the relevant changes, preserve any edits, and only replace the skill when authorized. Keep a backup outside skill discovery folders. Verify the replacement in a fresh chat. To roll back on request, move the replacement aside and restore the backup to its original location. Do not install or change the Windows integration as part of a skill update.
