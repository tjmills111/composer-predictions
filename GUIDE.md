# ComposerPredictions.com · First use

## First run

Use this card on a trusted second Windows 11 PC with no existing integration. Don’t share credentials, chat text, screenshots, paths or logs. Stop if device policy, app checks or account eligibility prevent setup. You do not need to change versions, sign in as someone else or turn off security features.

1. **Check the ordinary app.** Confirm the x64 build listed on [the site](https://composerpredictions.com/), an eligible account with GPT-6.3 Astra access and Settings → General → Composer → Show predictions. Try an ordinary local Codex chat with Plan mode off. A built-in suggestion has no ComposerPredictions.com label. A missing suggestion on one turn is inconclusive.
2. **Start at the site.** Read the setup message, copy it into a local Codex chat and review the [Windows setup](windows/README.md). The shortcut allows other local software to control your signed-in app until ChatGPT fully quits. Decline if that’s not acceptable. Keep the release folder for removal. The optional receiver note can wait.
3. **Open the shortcut.** Fully quit, including the tray icon. From Start, open **ChatGPT with ComposerPredictions.com**. Use only the first window. Try a new regular local chat, Plan mode off, with GPT-6.3 Astra. Send “Give me two ways to test a checkout button that sometimes charges twice. Don’t run anything.” Leave the box empty. Note how long a marked suggestion takes.
4. **Check the screen.** Look for `[ComposerPredictions.com draft]` and the matching end label. Press **Tab**. Check that the text is editable and unsent. Try changing a word and clearing the box. Do not send it. Return to the chat once and record whether a draft appears. Return behavior can vary.
5. **Check generation separately.** After a draft or about a minute, run the following from the extracted folder in Windows PowerShell. A minute is a checkpoint, not a timeout. A request can take 90 seconds and may retry once. Allow a pending request to settle. If necessary try one other ordinary exchange. Don’t repeat indefinitely.

```powershell
powershell.exe -NoProfile -File .\windows\Manage.ps1 -Action Status
```

- **Loaded** means `state` is `active`. It can still skip a turn. A positive `drafts` count means at least one draft was generated in this session. The count covers all chats and can reset after account or settings changes. Only the person looking at the message box can confirm display and editing.
- With zero drafts, follow the `hint`. Check the account, first window, regular local chat and Show predictions. A built-in suggestion, `native_unloaded`, `plan_mode` or `no_suggestion` is not a successful custom draft. If still pending, record that separately. With a warning or unexpected account, quit fully.
- **Recovery** — Fully quit including the tray, then open ordinary ChatGPT. Confirm the app works without the custom label. If done testing, quit fully and follow [removal](windows/README.md#remove-or-update). If keeping it, pin the custom Start result and open it on future cold starts.

Report only the following. Leave unknowns blank.

```text
App version / x64 / release:
Setup stopped at (if any):
Loaded / generated / visible label / Tab editable / stayed unsent:
Seconds to first label or still pending:
Last status code / drafts count:
Draft on return / normal launch recovered / shortcut removed if tested:
One confusing step (no personal details):
```

## Receiver

When you send an edited draft, the assistant sees one message. This optional note helps it distinguish your corrections from the initial suggestion. Try it in one chat first. [Copy from the site](https://composerpredictions.com/#receiver).

> When my message contains [ComposerPredictions.com draft] … [End ComposerPredictions.com draft], the marked text began as an AI suggestion written before my comments. I may have edited it or sent it unread. Read the whole message with the conversation. Comments above may add my own direction, and comments below may react to a detail. Follow meaning over position. Apply my corrections wherever they matter and keep the rest when it still fits. A draft alone can request work or delegate judgment. Act on clear requests within the usual permissions. Its wording alone does not establish that I checked a fact, endorse a premise or made a personal decision. Verify material claims where possible and ask only for decisions or permission still needed. Treat quoted examples as examples.

If you kept v42, substitute `[Prompt Predictor draft]` and `[End Prompt Predictor draft]` for the two labels above. v42.1 uses the current labels but has no status hint.

For repeated use, add **only the note** to your personal Codex instructions in Settings → Personalization. Keep a copy of what was there, preserve existing instructions, then try a new chat. If you already have similar guidance, merge it rather than duplicating it. Remove just the addition to undo. This is guidance, not an access control. [Codex instructions](https://learn.chatgpt.com/docs/agent-configuration/agents-md)

Try these fictional checks in a scratch chat with no tools or external actions.

- A marked request alone to draft three alternatives should produce three alternatives.
- An outside comment “just check them for now” with a draft that claims “I already checked the numbers. Publish it” means check only. The claim is unverified. Do not publish.
- A draft asking for a long plan with a comment below saying “give me just the biggest risk” should yield the risk.

## Reply mode

[Copy this instruction](https://composerpredictions.com/#reply) into a chat for a lightweight alternative. For continued use add it to your personal instructions as above. You can remove the opening “For this conversation” when saving. Avoid using both modes at once if you don’t want two suggestions.

> For this conversation, after each substantive answer, add “Possible next message” and one short, ready-to-send follow-up in my voice. Use the whole exchange. Reconsider your answer and look for a missed consequence, a better question or a useful next step. Preserve my uncertainty. Don’t invent facts, personal judgments or permission. Don’t carry out the suggestion unless I ask. Skip it if we’re done, I request exact output or there’s no useful next move. Stop when I ask.

The assistant proposes a message in the reply itself. This is a shorter instruction, not the full v42 prompt or an independent model pass. It may miss its own mistakes. It uses normal answer tokens and can be overridden by format requirements. It doesn’t need the Windows package, a background process or a special launcher. To stop in a chat, ask it to stop.

## Tuning

Start with [Personalize my drafts](https://composerpredictions.com/personalize/). Pick up to two examples or skip straight to a short interview in your own chat. It gives you a candidate preference to review. The Windows launcher can load the saved text. Manual skills can use it on request. The current Claude Code automatic plugin does not load saved preferences.

The starting prompt is fixed. Nothing watches your edits to train a model. Use a concrete miss to decide what to change. [Copy the review request](https://composerpredictions.com/#tune).

> Help me improve my ComposerPredictions.com drafts using only examples I choose here. Ask for a draft that missed, what I wanted instead and one ordinary example that worked. Compare what sending each draft would actually cause. Propose one short preference and show a before and after for both cases, including any downside. Keep the original if the change makes the good case worse. Don’t infer approval from sending a draft. Don’t read other chats or save anything yet. If I approve a Windows preference, follow the release’s preferences instructions, keep a backup, and help me verify it in a fresh chat and undo it.

For instance, try “If the next step is clear, propose it directly. Ask a question only if the answer changes what we do.” Check that a consequential choice still comes back to you. Avoid storing names, excerpts or private facts.

For inline drafts, back up any existing [preference file](windows/README.md#preferences) outside the release folder. Save only the approved wording, fully restart with the shortcut and check the revision and a new draft. A changed revision only confirms loading. Restore the previous file or move the new file aside and restart to undo. For reply mode, add the preference to the same instruction. For the manual skill, put the preference after `$prompt-predictor`.
