const repo='tjmills111/composer-predictions';
const starters=[
  {id:'assumptions',title:'Check the assumption before we build',text:'If a recommendation depends on an untested assumption, name it and suggest the quickest way to check it before we commit to the work.'},
  {id:'test',title:'Design a small experiment',text:'When there are two plausible approaches, suggest the smallest test that would distinguish them. Tell me what result would change the recommendation.'},
  {id:'handoff',title:'Prepare a handoff',text:'When a task is ready to hand off, ask for a short note covering what changed, what was verified and the next open decision. Keep tentative ideas separate from commitments.'}
];

export function submission(issue){
  if(issue.pull_request || issue.state!=='open' || !Number.isSafeInteger(issue.number) || !issue.body)return;
  if(!/^\[prompt\]/i.test(issue.title) && !issue.body.startsWith('<!-- composer-prediction:1 -->'))return;
  const title=issue.title.replace(/^\[prompt\]/i,'').trim();
  const text=issue.body.replace(/^<!-- composer-prediction:1 -->\s*(?:<!-- Add a short name[^]*?-->)?/,'').trim();
  if(!title||!text)return;
  return {id:'post-'+issue.number,title,text,author:issue.user?.login||'unknown',number:issue.number};
}

export async function readLibrary(fetchPage,update){
  for(let page=1;page<=5;page++){
    const response=await fetchPage('https://api.github.com/repos/'+repo+'/issues?state=open&per_page=100&page='+page,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw new Error('Feed unavailable');
    const issues=await response.json();
    update(issues.map(submission).filter(Boolean));
    if(issues.length<100)return;
  }
  throw new Error('Additional issues on GitHub');
}

function element(tag,text){
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  return node;
}

function copyButton(label,value){
  const button=element('button',label);
  let timer;
  button.onclick=async()=>{
    clearTimeout(timer);
    try{
      await navigator.clipboard.writeText(value);
      button.textContent='Copied ✓';
    }catch{
      window.prompt('Copy this text',value);
    }
    timer=setTimeout(()=>button.textContent=label,1800);
  };
  return button;
}

function card(item){
  const article=element('article');
  article.id=item.id;
  const by=element('div',item.author?'Community · @'+item.author:'Starter prompt');
  by.className='by';
  if(item.number){
    const link=element('a','View on GitHub ↗');
    link.href='https://github.com/'+repo+'/issues/'+item.number;
    by.append(link);
  }
  const actions=element('div');
  actions.className='actions';
  actions.append(copyButton('Copy prompt',item.text),copyButton('Copy link',location.origin+location.pathname+'#'+item.id));
  article.append(by,element('h2',item.title),element('pre',item.text),actions);
  return article;
}

async function start(){
  const input=document.querySelector('input'),cards=document.querySelector('#cards'),feed=document.querySelector('#feed');
  const posts=new Map();
  let loading=true,incomplete=false;
  function render(){
    const query=input.value.trim().toLowerCase();
    const items=[...posts.values(),...starters].filter(item=>
      [item.title,item.text,item.author?'@'+item.author:'starter'].join(' ').toLowerCase().includes(query));
    const selected=location.hash.slice(1);
    const selectedIndex=items.findIndex(item=>item.id===selected);
    if(selectedIndex>0)items.unshift(...items.splice(selectedIndex,1));
    cards.replaceChildren(...items.map(card));
    const info=loading?'Loading community prompts…':incomplete?'Some submissions may be missing. Check GitHub below.':
      posts.size?'Community prompts are unreviewed. Read before copying.':'No community posts yet. Try a starter or share the first prompt.';
    feed.textContent=(query&&!items.length?'No matches. ':'')+info;
    if(!loading&&!query&&selected.startsWith('post-')&&selectedIndex<0)feed.textContent='That submission is unavailable here. '+info;
  }
  input.oninput=render;
  function followLink(){
    input.value='';
    render();
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
  window.addEventListener('hashchange',followLink);
  render();
  try{
    await readLibrary(fetch,items=>items.forEach(item=>posts.set(item.id,item)));
  }catch{incomplete=true}
  loading=false;
  if(location.hash&&!input.value)followLink();else render();
}
if(typeof document!=='undefined')start();
