const byId = id => document.getElementById(id);
const reader = document.querySelector('dialog');
let toast;
function announce(message) {
  clearTimeout(toast);
  for (const region of document.querySelectorAll('[role=status]')) region.textContent = '';
  const region = document.querySelector(reader.open ? 'dialog [role=status]' : 'body > [role=status]');
  region.textContent = message;
  toast = setTimeout(() => {region.textContent = '';}, 4500);
}
function showPrompt() {
  if (!reader.open) reader.showModal();
  reader.scrollTop = 0;
  document.querySelector('body > [role=status]').textContent = '';
}
function openSection() {
  const section = byId(location.hash.slice(1));
  if (section?.tagName === 'DETAILS') {
    section.open = true;
    section.scrollIntoView();
  }
  if (section === byId('prompt') && byId('raw').textContent) showPrompt();
}
window.addEventListener('hashchange', openSection);
openSection();
byId('close').onclick = () => reader.close();
reader.onclose = () => {
  reader.querySelector('[role=status]').textContent = '';
  if (location.hash === '#prompt') history.replaceState(null, '', location.pathname + location.search);
};

// The headline works like a draft. Accepting it only changes how it looks here.
const accept = byId('accept');
accept.hidden = false;
accept.onclick = () => {
  const on = accept.closest('.box').classList.toggle('accepted');
  accept.setAttribute('aria-pressed', on);
  if (on) announce('That’s all Tab does. You still edit it and send it yourself.');
};

const feedback = {
  commandText: 'Command copied. Run it in a terminal outside Claude.',
  claudeText: 'Setup message copied. Paste it into Claude Code.',
  autoText: 'Setup message copied. Paste it into a local Codex chat.',
  receiverText: 'Receiver note copied. Paste it into your chat or personal instructions.',
  replyText: 'Reply instruction copied. Paste it into a chat to try it there.',
  tuneText: 'Tuning request copied. Paste it into a chat to compare examples.',
  skillText: 'Manual skill setup copied. Paste it into Codex.',
  raw: 'Prompt copied. This alone won’t enable automatic drafts.'
};
for (const button of document.querySelectorAll('[data-copy]')) {
  const id = button.dataset.copy;
  if (id !== 'raw') button.hidden = false;
  button.onclick = async () => {
    const target = byId(id);
    try {
      await navigator.clipboard.writeText(target.textContent);
      announce(feedback[id]);
    } catch {
      if (id === 'raw') showPrompt();
      const parent = target.closest('details');
      if (parent) parent.open = true;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(target);
      selection.removeAllRanges();
      selection.addRange(range);
      target.scrollIntoView({block:'nearest'});
      announce('Text selected. Use your device’s Copy command.');
    }
  };
}

async function loadPrompt() {
  const response = await fetch(byId('prompt').href + '?v=42');
  if (!response.ok) return;
  const prompt = await response.text();
  if (!prompt.startsWith('Your role')) return;
  byId('raw').textContent = prompt;
  byId('prompt').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showPrompt();
  };
  document.querySelector('nav [data-copy="raw"]').hidden = false;
  if (location.hash === '#prompt') showPrompt();
}
// The plain text link remains usable if the inline reader cannot load.
loadPrompt().catch(() => {});
