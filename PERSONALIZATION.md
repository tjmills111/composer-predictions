# How to make the next draft more useful

[Try personalization](https://composerpredictions.com/personalize/) · [Claude](https://composerpredictions.com/personalize/#claude) · [Windows instructions](windows/README.md#preferences)

## What you can do now

Start with the shared v42 prompt. It already asks for judgment, useful alternatives and respect for unresolved decisions. If the default works, leave it alone. Personalization is optional and separate from installation.

Pick up to two follow-ups you would actually use. The picker translates the examples into short instructions. You can add a writing preference, copy the result directly or ask your AI to test it. You can also start the interview with nothing selected. No sign-in is needed on the site. Selections stay on the page. Only paste material you are comfortable sharing with your AI provider.

| If this keeps happening | Try this | Check for overcorrection |
| --- | --- | --- |
| The answer optimizes the wrong thing | Check the goal | Don’t reopen a goal that is already clear. |
| Weak assumptions pass unchallenged | Challenge an assumption | Avoid objections that wouldn’t change anything. |
| The conversation narrows too early | Find another option | Stop exploring once the user has decided. |
| The AI keeps listing options | Make a decision | Preserve decisions the person wants to make. |
| A plan stalls at the next step | Move the work forward | Don’t turn an idea into permission to act. |
| Results are hard to evaluate | Help me understand | Skip the lesson for a routine task. |

A person might want the assumptions challenged in a budget review and a one-line next step while editing a message. A useful preference names the situation where it should apply. A tone choice alone won’t solve a judgment problem.

## Try it in a chat

The [picker](https://composerpredictions.com/personalize/) builds an interview around your choices. This shorter version works without the page.

```text
Help me improve suggested follow-ups. Use this conversation or an example I choose. Ask one short question at a time if needed. Show me two different next messages for the same reply. Wait for me to pick, combine or reject them. What would sending each one change? Propose one short rule with an exception. Compare it on this example and one ordinary case that already worked. Tell me when to keep the default. Preserve my uncertainty and permissions. Don’t act on the examples, inspect files, read other chats or save anything.
```

**Example.** An ad with twice as many signups can still have fewer paying customers. A possible rule is “When comparing options, check whether the winning metric reflects the outcome I want.” If the task was simply to sort a report by signup count, the correction would get in the way. Narrow it to recommendations where the goal is uncertain. Don’t save the ad details.

| Destination | What changes | How to undo |
| --- | --- | --- |
| Windows automatic drafts | After review, save the approved text in the existing [preference file](windows/README.md#preferences). Keep all preferences together within 1,024 UTF-8 bytes. Relaunch with the dedicated shortcut. | Restore the backup or move the file aside and relaunch. |
| On-demand Codex or Claude skill | Include the line in the draft request. | Omit it next time. |
| Suggestions at the end of replies | Add the line to the chat’s reply instruction. | Ask the chat to stop or try a fresh chat. |
| Automatic Claude Code plugin | The current release has a fixed embedded prompt. The interview does not reconfigure it. | No plugin changes are made. |

For a missing draft, use the [first-run checks](GUIDE.md#first-run) before adjusting style. For a correct draft that the receiving AI misreads, try the [receiver note](GUIDE.md#receiver). A sent draft alone doesn’t tell us whether the person read or liked it.

## Development plan

The current experiment tests whether people can identify a useful preference from examples. The following are proposals, not scheduled releases.

### 1. Test whether the preference changes the work

Recruit a small opt-in pilot across writing, analysis and coding. Start with five people unfamiliar with the tool. Have each choose one real miss, one routine success and one new example they hold back until the end. They can use fictional substitutes. Keep conversations on their device and with their chosen AI provider.

- Ask each person what they wanted to accomplish before showing suggestions. Compare the same conversation with the default and with one changed rule. Keep the model and context fixed and vary which draft appears first. Allow “neither” and “no difference.” An interview can illustrate a difference. To measure the predictor, compare outputs from the actual prediction path.
- Ask what action each draft would cause and what it missed. Record only voluntary, non-identifying outcomes such as whether setup needed help, whether the new case improved, whether the routine case regressed and whether they could undo the change. Don’t infer success from Tab presses or sends.
- **Proposed decision point.** If fewer than four of five can complete and undo setup unaided, simplify setup first. If three or more prefer the personalized result on the held-back case without hurting the routine case, try a larger pilot. Any invented permission or false verification needs review before expanding. These are early signals, not evidence for a public performance claim.

### 2. Make one preference portable

Keep one shared prompt with small optional preferences. Avoid maintaining a separate prompt per person or occupation. Keep general defaults separate from project-specific exceptions and temporary directions. The current Windows file is global. Until narrower scopes are supported, keep project preferences in the individual request.

- Give each common rule a stable identifier and revision. Store only the approved conditional wording, its scope and the last accepted version locally. Keep a human-readable preview and one-step restore. Do not silently reinterpret saved choices when labels change.
- First build a Windows review, apply and undo flow around the existing preference reader. Show the difference from the previous preference, validate the combined byte limit and check a fresh draft after restart. A changed revision proves loading only.
- For Claude, first establish whether the plugin can accept a supported, explicit preference without broad file access, extra telemetry or modifying the signed-off prompt. Verify activation, reset, interrupted turns and an occupied prompt in a real terminal. Keep the chat route if that test fails.
- Keep permissions, output format, eligibility checks and receiver interpretation outside style settings. A user wanting decisive drafts has not authorized external actions.

### 3. Improve from corrections people choose

Offer an explicit “This missed” review. Let the person identify a problem with the suggestion, its delivery or the receiving assistant. Test a proposed adjustment against an example that worked. Ask whether it belongs to this task, this project or future drafts. Retain only the approved rule. Keep defaults when evidence is mixed.

If several people independently describe the same problem, reproduce it with a fictional case and review it for the shared prompt or picker. Use [the release process](MAINTAINING.md) and retest existing preferences. Revisit accounts or synchronization only if moving between devices becomes a demonstrated problem. Neither is needed for the current flow.
