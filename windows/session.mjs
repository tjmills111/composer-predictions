import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {install} from './sampler.mjs';
import {policyDecision} from './policy.mjs';
import {makeProfile,choose,statusHint} from './profile.mjs';

const home=join(process.env.LOCALAPPDATA,'ComposerPredictions');
const accountFile=join(home,'account.sha256');
const note=join(home,'preferences.txt');
const preferences=existsSync(note)?readFileSync(note,'utf8'):'';
const action=process.argv[2];
const evaluate=profile=>'('+install+')('+JSON.stringify(profile)+','+choose+','+policyDecision+')';

// A short-lived connection to the launched Windows app. Subscribe to no traffic.
async function query(url,expression){
  if(!/^ws:\/\/127\.0\.0\.1:19227\/devtools\/page\/[a-z0-9-]+$/i.test(url))throw Error('Unexpected target');
  const socket=new WebSocket(url);
  try{
    return await new Promise((resolve,reject)=>{
      const fail=()=>reject(Error('The desktop app did not answer.'));
      const timer=setTimeout(fail,8000);
      timer.unref();
      socket.onclose=socket.onerror=fail;
      socket.onopen=()=>socket.send(JSON.stringify({id:1,method:'Runtime.evaluate',
        params:{expression,awaitPromise:true,returnByValue:true}}));
      socket.onmessage=({data})=>{
        const m=JSON.parse(data);
        if(m.id!==1)return;
        clearTimeout(timer);
        if(m.result?.exceptionDetails||!m.result?.result?.value)return fail();
        resolve(m.result.result.value);
      };
    });
  }finally{socket.close();}
}

async function run(){
  const account=existsSync(accountFile)?readFileSync(accountFile,'utf8').trim():undefined;
  const profile=makeProfile(preferences,account);
  if(action==='Check')return {version:profile.revision,personalized:!!preferences.trim()};
  if(!['Status','Launch'].includes(action))throw Error('Use Manage.ps1.');
  const response=await fetch('http://127.0.0.1:19227/json/list',{redirect:'error',signal:AbortSignal.timeout(2500)});
  const pages=(await response.json()).filter(p=>p.type==='page'&&p.url==='app://-/index.html');
  if(pages.length!==1)throw Error('Open one ChatGPT window.');
  const url=pages[0].webSocketDebuggerUrl;
  if(action==='Status')return query(url,'globalThis.__promptPredictorV42?.status()??{state:"inactive"}');
  if(!account){
    const result=await query(url,evaluate(profile));
    if(result.state!=='bound'||!/^[0-9a-f]{64}$/.test(result.account))throw Error('Check sign-in and Show predictions.');
    mkdirSync(home,{recursive:true});
    writeFileSync(accountFile,result.account,{flag:'wx'});
    return query(url,evaluate(makeProfile(preferences,result.account)));
  }
  return query(url,evaluate(profile));
}

const deadline=Date.now()+(action==='Launch'?45000:0);
for(;;){
  try{
    const info=await run();
    if(action==='Launch'&&info.state!=='active')throw Error('Inactive');
    console.log(JSON.stringify(action==='Status'?{...info,hint:statusHint(info)}:info));
    break;
  }catch{
    if(Date.now()>=deadline){
      console.error('ComposerPredictions.com unavailable. Check the version, sign-in, Show predictions and preferences. Quit fully to close local debugging.');
      process.exitCode=1;
      break;
    }
    await delay(1200);
  }
}
