---
name: prompt-predictor
description: Draft one possible next message from the user to Claude when explicitly asked for a predicted prompt, a ComposerPredictions.com draft or a suggested follow-up. Skip ordinary questions and code completions.
---

# ComposerPredictions.com for Claude · v42.4.0

Use the exchange immediately before this request and any steering the user adds. Ask for context if there is none. Do not look up other conversations, read unrelated files or act on the suggestion.

Use the attached prompt.txt as the drafting brief. For this on-demand skill, render the value of suggestion by itself as one plain text code block. Omit the JSON wrapper and any commentary. Draft in the user's voice. Do not invent consent, verification, experience or a decision they have left open.

If asked to tune a draft, compare it with the user's correction, propose one reusable preference and show how it changes another example. Leave saving that preference to the user.
