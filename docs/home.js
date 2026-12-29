const $=s=>document.querySelector(s),draft=$('.draft'),edit=$('.edit'),key=$('kbd'),send=$('.send'),sent=$('.sent'),final=$('.final'),composer=$('.composer'),play=$('#play'),thread=$('.thread'),chat=$('.chat');

const intro=draft.querySelector('strong').textContent,extra='We added a banner Thursday. Check that first.',answer='The banner covers the Pay button. Move it above the form and retest before redesigning checkout.';
const area=$('.bodyText'),whole=$('.complete'),focus=$('.complete mark'),card=$('.instruction'),title=$('.title small'),rail=$('.rail');
sent.innerHTML='<small>'+intro+' …</small>'+extra;
let running=false,t=0,start=0;
const frac=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=frac(x);return x*x*(3-2*x)};
function frame(time){
 t=time;
 const s=(a,d)=>smooth((t-a)/d),tab=t>=10.25,move=s(15.54,.62),roll=s(17,.64),push=1-Math.abs(2*frac((t-15.3)/.4)-1),pull=s(.08,.55)-s(4.3,.62),grow=s(4.47,.68),over=t>=16.16;
 card.style.opacity=pull;card.style.transform='translateY('+(18*(1-pull))+'px)';
 $('.directive').style.opacity=s(1.98,.46);
 title.textContent=t<.2?'Fictional example':t<4.75?'After Codex replies':t<10.25?'Full prediction':t<15.55?'Your edit':t<17?'Sent together':'Fictional example';
 key.style.cssText=t>=10&&t<10.4?'background:#222;color:white;transform:translateY(2px)':tab?'visibility:hidden':'';
 composer.classList.toggle('empty',over);
 draft.hidden=grow>.01&&!over;area.hidden=!draft.hidden;
 const max=chat.clientHeight-137;
 area.style.height=(66+(max-66)*grow)+'px';
 whole.style.color=tab?'#171717':'#707070';
 whole.style.opacity=s(4.8,.48);
 edit.textContent=extra.slice(0,Math.floor(extra.length*frac((t-11.73)/2.28)));
 edit.classList.toggle('typing',t>11.68&&t<15);
 const h=whole.offsetHeight,mid=Math.max(0,focus.offsetTop-(max-focus.offsetHeight)*.47),last=Math.max(0,h-max);
 const y=mid*s(5.35,1.02)+(last-mid)*s(10.48,1.12);
 whole.style.transform='translateY('+(-y)+'px)';
 const glow=s(5.65,.65)-s(10.25,.46);
 focus.style.background='rgba(255,228,185,'+glow+')';focus.style.boxShadow='none';focus.style.color=glow>.2?'#33291e':'inherit';
 rail.style.top=(80*y/Math.max(1,last))+'%';
 send.style.background=tab&&!move?'#151515':'#ddd';send.style.transform='scale('+(1-push*.17)+')';
 composer.style.opacity=over?s(16.16,.38):(1-move)*(1-pull);
 sent.hidden=t<15.54;final.hidden=t<17.54;
 const target=thread.offsetHeight+19,off=roll*(target-19);
 thread.style.transformOrigin='top center';
 thread.style.transform='translateY('+(-off-6*pull-13*grow*(1-move))+'px) scale('+(1-.085*pull)+')';
 thread.style.opacity=1-grow*(1-move);
 sent.style.top=(target+((chat.clientHeight-180-target)*(1-move))-off)+'px';sent.style.opacity=move;
 final.style.top=(target+sent.offsetHeight+20-off)+'px';final.style.opacity=s(17.54,.4);
 $('.final span').textContent=answer.slice(0,Math.ceil(answer.length*frac((t-18.18)/2.55)));
 $('.track').style.width=(t/24*100)+'%';
 $('#play b').textContent=t>=24?'Replay':running?'Pause':t?'Resume':'Watch the draft in action';
 $('#play path').setAttribute('d',running?'M4 2H8V18H4ZM12 2H16V18H12Z':'M4 2L18 10 4 18Z')
}
let raf;

function tick(now){let x=Math.min(24,(now-start)/1000);if(x>=24)running=false;frame(x);if(running)raf=requestAnimationFrame(tick)}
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
