const $=s=>document.querySelector(s),play=$('#play'),words=$('#words'),log=$('.log');
const question=$('#ask').textContent,reply='I’d simplify the form and add guest checkout. I can start on the redesign.',idea='Check for a bug before we redesign checkout.',plan='Break down drop-offs by browser, device and checkout step. If one group stands out, try to reproduce the failure.',extra='We added a banner Thursday. Check that first.',answer='I reproduced it in mobile Safari. The banner covers the Pay button. Move it above the form and retest before redesigning checkout.';
const draft='[ComposerPredictions.com draft] '+idea+'\n\n'+plan+'\n\nShow me the smallest fix and how to test it. Hold off on changes for now.\n[End ComposerPredictions.com draft]';
let t=0,running=false,start,raf;
const clamp=n=>Math.min(1,Math.max(0,n));
function frame(x){
 t=x;
 const poster=x===0, sent=x>=15.4, accepted=x>=10, pre=!poster&&x<1.8;
 const type=(s,a,d)=>s.slice(0,Math.ceil(s.length*clamp((x-a)/d)));
 const ease=(a,d)=>{const n=clamp((x-a)/d);return n*n*(3-2*n)};
 $('#ask').hidden=pre;
 $('#demoReply').textContent=poster?reply:type(reply,2.2,1.75);
 $('#posted').hidden=!sent;
 $('#posted').textContent=idea+' …\n\n'+extra;
 $('#result').textContent=type(answer,17,3.5);
 $('#choices').style.opacity=poster||x>=4&&x<15.4||x>20.5?1:0;
 const editing=pre||accepted&&!sent;
 const suggestion=poster||x>=6.3&&!accepted;
 const content=pre?type(question,0,1.32):poster?idea+'\n\n'+plan:suggestion?draft:editing?draft+'\n\n'+type(extra,11.35,3.1):'Ask for follow-up changes';
 words.textContent=content;
 words.style.color=editing?'#181818':suggestion?'#777':'#999';
 if(suggestion){const hint=document.createElement('small');hint.textContent='Press Tab to accept';words.append(' ',hint);if(x>9.5)hint.style.cssText='background:black;color:white'}
 if(editing)words.append('│');
 if(x>=6.3&&x<10)words.style.maxHeight=(30+206*ease(6.3,.45))+'px';else words.style.maxHeight='';
 if(!poster&&x>=6.3&&!sent)words.scrollTop=(words.scrollHeight-words.clientHeight)*ease(8.65,1.1);
 $('#arrow').style.background=editing?'#151515':'#ddd';
 $('#arrow').style.transform='scale('+((x>1.62&&pre)||(x>15.18&&!sent)?.83:1)+')';
 const scroll=sent?Math.max(0,$('#posted').offsetTop-4)*ease(15.4,.52):0;
 log.style.transform='translateY(-'+(sent?scroll:Math.max(log.offsetHeight+32-$('#box').offsetTop,0))+'px)';
 $('.caption').textContent=poster?'Fictional example · A checkout problem':x<2?'You ask about checkout.':x<4.3?'Codex suggests a redesign.':x<6.3?'Your custom prompt asks what you both might have missed.':x<10?'The draft suggests checking for a bug first.':x<11.4?'Tab accepts the draft.':x<15.4?'You add a detail only you know.':x<17?'You send both together.':'A small fix could avoid a full redesign.';
 $('.track').style.width=x/24*100+'%';
 $('#play b').textContent=x>=24?'Replay':running?'Pause':x?'Resume':'Watch the draft in action';
 $('#play path').setAttribute('d',running?'M4 2H8V18H4ZM12 2H16V18H12Z':'M4 2L18 10 4 18Z')
}
function tick(now){let x=clamp((now-start)/24000)*24;if(x>=24)running=false;frame(x);if(running)raf=requestAnimationFrame(tick)}
play.onclick=()=>{cancelAnimationFrame(raf);running=!running;if(t>=24)t=0;start=performance.now()-t*1000;frame(t);if(running)raf=requestAnimationFrame(tick)}
window.addEventListener('resize',()=>frame(t));frame(0);

$('#start').onclick=()=>$('#setup').showModal()
$('#setup .close').onclick=()=>$('#setup').close();
for(const dialog of document.querySelectorAll('dialog')){
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const rect=dialog.getBoundingClientRect();
  if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom)dialog.close();
 });
}

function openTarget(){
 const target=document.getElementById(location.hash.slice(1));
 const setup=$('#setup');
 if(target && (setup.contains(target) || location.hash==='#auto')){
  if(!setup.open)setup.showModal();
  if(target.tagName==='DETAILS')target.open=true;
  target.scrollIntoView({block:'nearest'});
 }
}
window.addEventListener('hashchange',openTarget);
openTarget();
$('#setup').addEventListener('close',()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search)});
const modes=[
  ['Check for a simpler explanation first.', 'Before we redesign checkout, check whether the problem is a bug. Where do people drop off by browser and device?'],
  ['Suggest the smallest useful experiment.', 'Let’s test guest checkout on its own. How would we measure whether more people complete a purchase?']
];
for(const button of document.querySelectorAll('[data-mode]')){
  button.onclick=()=>{
    for(const item of document.querySelectorAll('[data-mode]')) item.setAttribute('aria-pressed',String(item===button));
    const [instruction,example]=modes[Number(button.dataset.mode)];
    $('#instruction').textContent=instruction;
    $('#sample').textContent=example;
  };
}
