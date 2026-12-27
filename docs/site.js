const $ = id => document.getElementById(id);
const examples = [
  [$('reply').textContent,$('draft').value],
  ['I cut the proposal from three pages to one. It’s much easier to skim.',
   'Read it as the person approving the budget. Can you still tell what the money buys and what happens if we wait?'],
  ['The migration plan is ready. We can switch everyone over on Monday.',
   'What’s the first sign we’d need to roll back? Add a way to spot it and tell me who can make that call.']
];
let index=0;
function edit(){
  $('composer').classList.add('edit');
  $('hint').textContent='Edit freely. This stays here.';
  $('accept').hidden=true;
  $('reset').hidden=false;
}
function showExample(i){
  index=i;
  for(const el of document.querySelectorAll('[data-example]'))el.setAttribute('aria-pressed',el.dataset.example===String(i));
  $('reply').textContent=examples[i][0];
  $('draft').value=examples[i][1];
  $('composer').classList.remove('edit');
  $('accept').hidden=false;
  $('reset').hidden=true;
  $('hint').textContent='Click the draft to edit';
}
for(const el of document.querySelectorAll('[data-example]')){
  el.onclick=()=>showExample(Number(el.dataset.example));
}
$('accept').onclick=()=>{
  edit();
  const field=$('draft');
  field.focus();
  field.setSelectionRange(field.value.length,field.value.length);
};
$('draft').oninput=edit;
$('draft').onclick=edit;
$('reset').onclick=()=>{showExample(index);$('draft').focus()};
function setup(mode){
  for(const el of document.querySelectorAll('[data-mode]')){
    const selected=el.dataset.mode===mode;
    el.setAttribute('aria-pressed',selected);
    $(el.dataset.mode).hidden=!selected;
  }
}
for(const el of document.querySelectorAll('[data-mode]'))el.onclick=()=>setup(el.dataset.mode);
setup(location.hash==='#auto'?'auto':'skill');
window.addEventListener('hashchange',()=>{
  if(['#auto','#skill'].includes(location.hash)){
    setup(location.hash.slice(1));$('setup').scrollIntoView();
  }
});
let timer;
function announce(text){
  $('feedback').textContent=text;
  clearTimeout(timer);
  timer=setTimeout(()=>$('feedback').textContent='',4200);
}
for(const button of document.querySelectorAll('[data-copy]')){
  button.onclick=async()=>{
    const target=$(button.dataset.copy);
    try{
      await navigator.clipboard.writeText(target.textContent);
      announce(target.id==='raw'?'Prompt copied.':'Copied. Paste this into a local Codex chat.');
    }catch{
      const range=document.createRange();
      range.selectNodeContents(target);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      announce('Text selected. Use your device’s Copy command.');
    }
  };
}
$('read').ontoggle=async()=>{
  if(!$('read').open||$('raw').textContent)return;
  try{
    const response=await fetch('prompt.txt');
    if(!response.ok)throw Error();
    $('raw').textContent=await response.text();
    document.querySelector('[data-copy="raw"]').hidden=false;
  }catch{announce('Open the plain text link to read the prompt.')}
};
