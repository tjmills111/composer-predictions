import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {install} from '../windows/sampler.mjs';
import {makeProfile,choose,digest} from '../windows/profile.mjs';
import {policyDecision} from '../windows/policy.mjs';

const body=readFileSync(new URL('../skills/prompt-predictor/prompt.txt',import.meta.url),'utf8');
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('site, installer, release URLs and both instruction sets agree',()=>{
  const html=source('docs/index.html'), guide=source('windows/README.md');
  const readme=source('README.md'), skill=source('skills/prompt-predictor/SKILL.md');
  const version=source('tools/package.py').match(/^VERSION = "(v[\d.]+)"$/m)[1];
  const launcher=source('windows/Manage.ps1').match(/^\$link=Join-Path \$programs '([^']+)\.lnk'/m)[1];
  const [marker]=makeProfile().prompts['04'].markers;
  for(const page of [html,guide]){
    assert.ok(page.includes(launcher));
    assert.ok(page.includes(marker.open));
    assert.ok(page.includes('/releases/tag/'+version));
  }
  assert.ok(guide.includes(marker.close));
  assert.ok(html.includes('<title>ComposerPredictions.com'));
  assert.ok(readme.startsWith('# ComposerPredictions.com'));
  assert.ok(skill.includes('# ComposerPredictions.com · '+version));
  assert.match(skill,/^name: prompt-predictor$/m);
  for(const doc of [html,readme]){
    assert.ok(doc.includes('/tree/'+version+'/skills/prompt-predictor'));
    assert.ok(doc.includes('$prompt-predictor'));
  }
  assert.ok(readme.includes('/download/'+version+'/composer-predictions-'+version+'.zip'));
  assert.ok(guide.includes('composer-predictions-'+version+'.zip'));
  assert.ok(readme.includes(html.match(/<pre id="skillText">(.+?)<\/pre>/)[1]));
  assert.ok(guide.includes(html.match(/<pre id="autoText">(.+?)<\/pre>/)[1]));
});
test('automatic setup comes first and the raw prompt is readable without a download',()=>{
  const html=source('docs/index.html'), readme=source('README.md');
  const setup=html.match(/<pre id="autoText">(.+?)<\/pre>/)[1];
  const version=source('windows/Manage.ps1').match(/app\.Version -ne '([\d.]+)'/)[1];
  assert.ok(readme.includes(setup));
  assert.ok(setup.includes(version));
  assert.match(setup,/Plan mode off/);
  assert.match(html,/data-copy="autoText"[\s\S]*data-copy="skillText"/);
  assert.match(readme,/## Automatic drafts on Windows[\s\S]*## Install the skill/);
  assert.match(html,/<nav[^>]*>[\s\S]*href="prompt.txt"[\s\S]*data-copy="raw"[\s\S]*<\/nav>/);
  assert.doesNotMatch(html,/\sdownload[=>\s]|<textarea|data-example=/i);
  assert.ok(html.includes(makeProfile().prompts['04'].markers[0].close));
});
test('one v42 source for the site, skill and Windows app',()=>{
  assert.equal(readFileSync(new URL('../docs/prompt.txt',import.meta.url),'utf8'),body);
  const p=makeProfile().prompts['04'];
  assert.ok(p.prompt.startsWith(body.trim()));
  assert.equal(p.prompt.split('Return only JSON matching').length,2);
  assert.equal(p.formattedHash,digest(p.prompt));
  assert.equal(p.promptVersion,'v42-655f8de40b85');
});
test('preferences apply once and reset without modifying the prompt',()=>{
  const before=makeProfile();
  const custom=makeProfile('Shorter questions. $&');
  assert.ok(custom.prompts['04'].prompt.includes('Shorter questions. $&'));
  assert.notEqual(before.revision,custom.revision);
  assert.deepEqual(before,makeProfile(''));
  assert.throws(()=>makeProfile('é'.repeat(513)));
  assert.throws(()=>makeProfile('[Prompt Predictor draft]'));
  assert.throws(()=>makeProfile('[ComposerPredictions.com draft]'));
  assert.throws(()=>makeProfile('','invalid'));
});

function fixture(){
  const calls=[],events=new Set(),scope={},listeners=new Set();
  const app={account:'a',on:true,remote:true,allow:true,answer:'Try again.',calls};
  const native={isEnabledByRemoteConfig:async()=>app.remote,requestUserMessagePrediction:()=> 'native'};
  const services={appServer:{},cumberbatch:native,settings:{subscribe:async(_,cb)=>{app.toggle=cb;cb({effective:app.on})}},
    statsigEvaluations:{subscribe:async cb=>{app.identify=()=>cb({hasEvaluations:true,userId:'u',accountId:app.account,sdkKey:'k'});app.identify()}},
    httpFetch:{fetch:async()=>({response:{ok:true,json:async()=>({is_enabled:app.allow})}})}};
  const client={loadingStatus:'Ready',getContext:()=>({user:{userID:'u',customIDs:{account_id:app.account}}}),
    getDynamicConfig:()=>({details:{reason:'test:Recognized'},value:{abl:['blocked']}})};
  scope.__STATSIG__={instances:{k:client}};
  const window={addEventListener:(_,f)=>listeners.add(f),removeEventListener:(_,f)=>listeners.delete(f)};
  const send=async(_, {request:{id,method,params}})=>{
    let result,error;
    if(method==='thread/read')result={thread:{id:params.threadId,modelProvider:'openai',...app.thread}};
    else{
      assert.equal(method,'thread/sample');calls.push(params);
      if(app.timeout)error={code:-32603,message:'sample timed out'};
      result={sourceTurnId:params.expectedTurnId,responseId:'fixture',text:JSON.stringify({suggestion:app.answer}),...app.response};
    }
    for(const receive of events)receive({message:{id,result,error}});
  };
  const w=k=>({J3me:{appServices:services},iQ1J:{O:{subscribe:(_,f)=>{events.add(f);return ()=>events.delete(f)}}},
    nQsk:{P:x=>x},ZG9f:{A:class {constructor(cb){return cb}}},YT6X:{Y:send}}[k]);
  const document={scripts:[{src:'app://-/assets/348410.abcdef.js'}]};
  const run=Function('globalThis','window','crypto','document','loaderStub',
    'return ('+String(install).replace('(await import(loader)).__webpack_require__','loaderStub')+')')(scope,window,webcrypto,document,w);
  app.apply=(overrides={})=>run({...makeProfile('',digest('a')),bindings:{},...overrides},choose,policyDecision);
  app.request=(turn='t',trigger='live')=>services.cumberbatch.requestUserMessagePrediction(
    {hostId:'local',threadId:'conversation',latestTurnId:turn,generationTrigger:trigger});
  app.status=()=>scope.__promptPredictorV42.status();
  app.notify=(method,params)=>listeners.forEach(f=>f({data:{hostId:'local',type:'mcp-notification',method,params}}));
  return app;
}
test('enrollment hashes the account and restores native predictions',async()=>{
  const f=fixture();
  assert.deepEqual(await f.apply({bindOnly:true}),{state:'bound',account:digest('a')});
  assert.equal(await f.request(),'native');
  assert.equal((await f.apply({bindings:{missing:'no'}})).state,'changed_binding');
});
test('duplicates, revisits, formatting, health and shutdown',async()=>{
  const f=fixture();
  assert.equal((await f.apply()).state,'active');
  f.answer='[Prompt Predictor draft] [AI draft] Try again. [End AI draft] [End Prompt Predictor draft]';
  const [a,b]=await Promise.all([f.request(),f.request('t','catch_up')]);
  assert.equal(a,b);
  assert.equal(a.text,'\n[ComposerPredictions.com draft] Try again.\n\n[End ComposerPredictions.com draft]\n\n');
  assert.equal(f.calls.length,1);
  assert.equal(f.calls[0].disableMcp,true);
  assert.equal(f.status().drafts,1);
  assert.doesNotMatch(JSON.stringify(f.status()),/Try again|conversation|fixture/);
  f.answer='   ';
  assert.equal(await f.request('blank'),null);
  await f.apply({enabled:false});
  assert.equal(await f.request(),'native');
});
test('disabled predictions, wrong accounts and unsupported threads do not sample',async()=>{
  for(const attrs of [{on:false},{remote:false},{allow:false},{account:'other'},{thread:{ephemeral:true}},
    {thread:{collaborationMode:{mode:'plan'}}},{thread:{status:{type:'notLoaded'}}}]){
    const f=Object.assign(fixture(),attrs);
    await f.apply();await f.request();
    assert.equal(f.calls.length,0);
  }
});
test('switching accounts clears cached results, disabling clears session counts',async()=>{
  const f=fixture();await f.apply();await f.request();
  f.account='other';f.identify();
  assert.equal(await f.request(),'native');
  f.toggle({effective:false});
  assert.equal(f.status().drafts,0);
  assert.equal(f.status().state,'preference_off');
});
test('skip restricted and stale turns',async()=>{
  const f=fixture();await f.apply();
  f.notify('turn/moderationMetadata',{threadId:'conversation',turnId:'t',metadata:{generation:{group:{outputs:[{results:[{labels:['blocked']}]}]}}}});
  assert.equal(await f.request(),null);
  f.notify('turn/started',{threadId:'conversation',turn:{id:'new'}});
  assert.equal(await f.request('old'),null);
  assert.equal(f.calls.length,0);
});
test('one retry on timeout, drop mismatched replies',async()=>{
  const f=fixture();await f.apply();f.timeout=true;
  assert.equal(await f.request(),null);assert.equal(f.calls.length,2);
  f.timeout=false;f.response={sourceTurnId:'wrong'};
  assert.equal(await f.request('another'),null);
  f.response={model:'other'};assert.equal(await f.request('later'),null);
});
