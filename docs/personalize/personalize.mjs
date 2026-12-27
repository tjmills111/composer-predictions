// Fictional examples help people choose. Only the rules enter the interview.
export const choices = [
  ['Check the goal', 'How many signups became paying customers?', 'Check whether the result measures what I actually want. Ask about a missing outcome if it could change the recommendation.'],
  ['Challenge an assumption', 'Did both groups have the same amount of time to sign up?', 'Test the assumption most likely to change the answer. Skip objections that would make no practical difference.'],
  ['Find another option', 'Could we try A’s headline with B’s audience?', 'Look for an overlooked alternative or combination when the obvious choices leave something important unresolved.'],
  ['Make a decision', 'What would make you recommend B instead?', 'When a decision is due, ask for a recommendation and what would change it. Leave choices I reserved to me.'],
  ['Move the work forward', 'Build a weekly report that tracks cost per paying customer.', 'If the next step is clear, favor a concrete deliverable within the agreed scope. Don’t turn routine work into another planning round.'],
  ['Help me understand', 'Show me how I’d tell whether an ad is profitable.', 'When understanding matters, ask for one worked example that helps me make the next judgment myself.']
];
export const voices = [
  ['No preference', ''],
  ['Brief', 'Lead with the point. Prefer one sentence when that preserves the meaning.'],
  ['Conversational', 'Use ordinary spoken language and preserve how certain or uncertain I am.'],
  ['With context', 'Include the reason behind a request when it would change how the work gets done.']
];
const modes = {
  codex: {
    name:'Codex on Windows',
    support:'The Windows launcher can use this preference after you save it locally and restart. This page changes nothing on your PC.',
    apply:'If I want it saved for an existing ComposerPredictions.com Windows installation, show me how to back up %LOCALAPPDATA%\\ComposerPredictions\\preferences.txt, preserve existing preferences and save the approved text there as UTF-8 within 1,024 bytes total. Explain how to restart with the dedicated shortcut, check a new draft and undo the change. Wait for separate approval before any file action.',
    url:'https://github.com/tjmills111/composer-predictions/blob/v42.2/windows/README.md#preferences',
    usage:'Copy just the agreed wording into the Windows preference file, or ask Codex to help after review. Keep a backup. Fully quit ChatGPT and reopen it with the custom shortcut. To undo, restore your backup or move the new file aside, then relaunch.'
  },
  claude: {
    name:'Claude chat or the on-demand skill',
    support:'Use this in a chat or with the manual skill. The Claude Code automatic plugin has a fixed prompt and won’t load this preference.',
    apply:'Give me a paste-ready line for my next prompt-predictor skill request or for follow-ups in this chat. Do not edit settings or plugin files. This cannot configure the automatic Claude Code plugin.',
    url:'../claude/#chat',
    usage:'Include the preference when you ask the Claude skill for a draft, or add it to the reply instruction in a chat. Omit it next time or ask the chat to stop using it. This won’t update the automatic Claude Code plugin.'
  },
  chat: {
    name:'a chat or on-demand drafting skill',
    support:'Try the preference with a draft request or reply instruction. This doesn’t install automatic drafts.',
    apply:'Give me a paste-ready line to include when asking for a follow-up in this chat or with a drafting skill. Change no files or settings.',
    url:'../#reply',
    usage:'Paste the line after your request for a follow-up, or add it to the reply instruction for one conversation. Ask the assistant to stop using it to undo.'
  }
};

export function build(selected, voice, mode) {
  const target = modes[mode];
  const preference = [...selected.map(i => choices[i][2]), voices[voice][1]].filter(Boolean).join(' ');
  const start = preference
    ? 'Treat these choices as a starting guess, not a settled preference.\n' + preference
    : 'I have no preset preference. Help me find one from an example, or keep the defaults if they already work.';
  const interview = `Help me personalize ComposerPredictions.com for ${target.name}. I want better suggestions for my next message to the AI. Don’t do the work in any example.

${start}

1. Use only the conversation before this request and examples or current preferences I choose to share. Don’t search other chats, inspect files or change anything. If needed, ask at most two short questions, one at a time. Find out what I was trying to accomplish and where a draft could have helped. If I have no example, offer a fictional one. Don’t ask me to share private material. Check whether an existing preference already covers the issue or conflicts with a new one. If drafts don’t appear at all, separate that setup problem from draft quality.

2. Show two contrasting, ready-to-send follow-ups to the same reply. Keep the facts fixed. Let me choose, combine, correct or reject them before explaining the tradeoff. Ask what I would want the AI to do differently as a result. A choice here is evidence about this situation, not my personality. Don’t treat a sent draft as approval of every premise.

3. Suggest one short conditional preference in plain text, including when to leave it out. Separate a one-off or project instruction from a reusable default. Test it on the original example and an ordinary case where it might get in the way. Preserve my uncertainty and existing permissions. If the original works better, say so. Don’t store examples, private details, commands, draft labels or output formatting in the preference.

4. Show the exact proposed wording for review and wait for my decision. ${target.apply}`;
  return {preference, interview, target};
}

function init(){
  const el = id => document.getElementById(id);
  const selected = () => [...el('options').querySelectorAll(':checked')].map(input => Number(input.value));
  let timer;
  function announce(text) {
    const box = document.querySelector('[role=status]');
    clearTimeout(timer);
    box.textContent = text;
    timer = setTimeout(() => { box.textContent = ''; }, 4800);
  }
  function render(){
    const mode = el('mode').value;
    const voice = Number(el('styles').querySelector(':checked').value);
    const {preference, interview, target} = build(selected(), voice, mode);
    el('support').textContent = target.support;
    el('apply').textContent = target.usage;
    el('instructions').href = target.url;
    el('preference').textContent = preference || 'No choices yet. Start with the interview or pick an example to see your preference here.';
    el('copyPref').disabled = !preference;
    el('interview').textContent = interview;
    el('back').href = mode === 'claude' ? '../claude/' : '../';
    el('limit').textContent = selected().length === 2 ? 'Two selected. Uncheck one to try a different example.' : 'Choose up to two. These are examples, not fixed replies.';
  }
  function fill(group, items, type){
    items.forEach(([name, example], index) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = type;
      input.name = group;
      input.value = index;
      const text = document.createElement('span');
      if (type === 'checkbox'){
        const title = document.createElement('strong');
        title.textContent = name;
        const draft = document.createElement('span');
        draft.className = 'example';
        draft.textContent = example;
        text.append(title, draft);
      } else {
        text.textContent = name;
        input.checked = index === 0;
      }
      input.onchange = () => {
        if (selected().length > 2){
          input.checked = false;
          announce('Pick up to two. Uncheck one to switch.');
        } else announce('');
        render();
      };
      label.append(input, text);
      el(group).append(label);
    });
  }
  async function copy(id, message){
    const target = el(id);
    try{
      await navigator.clipboard.writeText(target.textContent);
      announce(message);
    } catch {
      if (id === 'interview') el('review').open = true;
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      target.scrollIntoView({block:'nearest'});
      announce('Text selected. Use your device’s Copy command.');
    }
  }
  fill('options', choices, 'checkbox');
  fill('styles', voices, 'radio');
  el('mode').value = location.hash === '#claude' ? 'claude' : 'codex';
  el('mode').onchange = () => {announce('');render();};
  el('copyPref').onclick = () => copy('preference', 'Preference copied. Nothing has been applied.');
  el('copyInterview').onclick = () => copy('interview', 'Interview copied. Paste it into your AI chat.');
  el('reset').onclick = () => {
    document.querySelectorAll('fieldset input').forEach(i => { i.checked = i.type === 'radio' && i.value === '0'; });
    render();
    announce('Choices cleared. Your app settings haven’t changed.');
  };
  render();
  document.querySelector('.workspace').hidden = false;
}
if (typeof document !== 'undefined') init();
