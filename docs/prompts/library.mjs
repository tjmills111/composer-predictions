const $=selector=>document.querySelector(selector);
const endpoint=location.hostname==='localhost'||location.hostname==='127.0.0.1'
  ? '/discussion' : 'https://board.composerpredictions.com/discussion';

async function loadPrompt(){
  const button=$('#copy'),prompt=$('#prompt');
  try{
    const response=await fetch('../prompt.txt');
    if(!response.ok)throw Error();
    const text=await response.text();
    if(!text.startsWith('Your role')||!text.includes('JSON object'))throw Error();
    prompt.textContent=text;
    button.disabled=false;
    button.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(text);
        button.textContent='Copied ✓';
      }catch{
        prompt.parentElement.open=true;
        const range=document.createRange();
        range.selectNodeContents(prompt);
        const selection=getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent='Text selected · Copy manually';
      }
      setTimeout(()=>button.textContent='Copy full prompt',2400);
    };
  }catch{prompt.textContent='Couldn’t load the prompt. Use Open as text above.'}
}

const form=$('form'),context=$('#context'),feed=$('#feed'),threads=$('#threads'),more=$('#more');
let parent=null,cursor='',request=0;
function replyTo(post){
  parent=post?.id??null;
  context.hidden=!post;
  $('#context span').textContent=post?'Replying to '+post.author:'';
  $('.cta').textContent=post?'Post reply':'Post';
  if(post)form.elements.body.focus();
}
$('#context button').onclick=()=>replyTo(null);
function add(container,tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  container.append(node);
  return node;
}
function render(post,container){
  const root=add(container,post.parent?'div':'article','');
  if(post.parent)root.className='reply';
  const by=add(root,'div','');
  by.className='by';
  add(by,'strong',post.author);
  add(by,'time',new Date(post.created).toLocaleString());
  if(post.body.length>480||post.body.split('\n').length>7){
    const details=add(root,'details','');
    add(details,'summary',post.body.slice(0,90)+'… Read more');
    add(details,'p',post.body);
  }else add(root,'p',post.body);
  if(!post.parent){
    add(root,'button','Reply').onclick=()=>replyTo(post);
    for(const child of post.replies)render(child,root);
  }
}
async function refresh(append=false,notice=''){
  const id=++request;
  more.disabled=true;
  try{
    const res=await fetch(endpoint+(append?'?before='+cursor:''),{cache:'no-store'});
    if(!res.ok)throw Error();
    const rows=await res.json();
    if(id!==request)return;
    if(!append)threads.replaceChildren();
    for(const post of rows)render(post,threads);
    cursor=rows.at(-1)?.activity;
    more.hidden=rows.length<10;
    feed.textContent=notice||(!threads.childElementCount?'Be the first to comment.':'');
  }catch{
    if(id!==request)return;
    feed.textContent=notice+' Discussion unavailable. ';
    add(feed,'button','Retry').onclick=()=>refresh();
  }finally{if(id===request)more.disabled=false}
}
more.onclick=()=>refresh(true);
form.onsubmit=async event=>{
  event.preventDefault();
  const author=form.elements.author.value.trim(),body=form.elements.body.value.trim();
  if(!author||!body){feed.textContent='Enter your name and a message.';return}
  ++request;
  feed.textContent='Posting…';
  for(const el of form.elements)el.disabled=true;
  try{
    const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({author,body,parent})});
    if(!res.ok)throw Error();
    form.elements.body.value='';
    replyTo(null);
    await refresh(false,'Posted.');
  }catch{feed.textContent='Couldn’t confirm your post. Your text is still here.'}
  finally{for(const el of form.elements)el.disabled=false;more.disabled=false}
};
loadPrompt();
refresh();
