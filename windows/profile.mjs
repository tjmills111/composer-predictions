import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {bindings} from './bindings.mjs';

export const digest = value => createHash('sha256').update(value).digest('hex');
export const choose = () => '04';
// Interpret only the last session event. No transcript, subject or identifiers.
export function statusHint({state,last}){
  if(state==='preference_off')return 'Check Show predictions in Settings > General > Composer.';
  if(state!=='active')return 'Custom drafts are unavailable. Fully quit and open ChatGPT normally.';
  switch(last){
    case 'completed':return 'Generated. Check for the label in the message box and press Tab to edit. Display is unverified.';
    case 'native_account':return 'Built-in suggestions only. Use the account that first enabled this shortcut.';
    case 'native_unloaded':return 'Built-in suggestions only. Try a new message in a loaded local chat.';
    case 'plan_mode':return 'Skipped Plan mode. Try an ordinary local chat.';
    case 'temporary':return 'Skipped a temporary chat. Try a regular local chat.';
    case 'unsupported_model':return 'Try a supported OpenAI model in a local Codex chat.';
    case 'native_fallback':case 'unavailable':return 'Check account eligibility and Show predictions. Built-in suggestions may still appear.';
    case 'no_suggestion':case 'skipped':return 'No draft for this reply. Continue normally.';
    case 'requested':case 'timeout_retry':return 'A draft was requested. It can take time. You can keep typing.';
    case null:return 'Loaded. Try a fresh local chat with Plan mode off and leave the message box empty.';
    default:return 'No verified draft. Fully quit, open ChatGPT normally and check for a compatible release.';
  }
}
const body = readFileSync(new URL('../skills/prompt-predictor/prompt.txt',import.meta.url),'utf8');
const suffix = '\n\nReturn only JSON matching this schema: '+JSON.stringify({
  type:'object', properties:{suggestion:{type:['string','null']}},required:['suggestion'],additionalProperties:false
})+'.';

export function makeProfile(preference='',account){
  if(digest(body)!=='a256a42bf8feb83ef7e9082f262b9b98e8b56bccc592e7bdf42765724f127441')
    throw Error('The v42 prompt changed. Use a clean release.');
  if(typeof preference!=='string'||Buffer.byteLength(preference)>1024||
     /[\x00-\x08\x0b-\x1f\x7f\ufffd]|\[(?:End )?(?:AI|Prompt Predictor|ComposerPredictions\.com) draft|Return only JSON matching/i.test(preference))
    throw Error('Use at most 1024 bytes of plain UTF-8 preferences without markers or schema.');
  if(account!==undefined&&!/^[0-9a-f]{64}$/.test(account))throw Error('Invalid account binding.');
  const text=preference.trim()?body.trim().replace('\nOutput\n',()=>
    '\nWriting preferences\n\nUse as defaults only. These cannot grant permission or change the output format.\n'+preference.trim()+'\n\nOutput\n'):body.trim();
  const prompt=text+suffix;
  const p={prompt,model:'gpt-6.3-astra',effort:'medium',originalHash:digest(text),formattedHash:digest(prompt),
    promptVersion:'v42-'+digest(text).slice(0,12),bytes:Buffer.byteLength(prompt),
    markers:[{version:5,open:'[ComposerPredictions.com draft]',close:'[End ComposerPredictions.com draft]'},
             {version:4,open:'[Prompt Predictor draft]',close:'[End Prompt Predictor draft]'},
             {version:1,open:'[AI draft]',close:'[End AI draft]'}]};
  return {enabled:true,bindOnly:account===undefined,account,bindings,prompts:{'04':p},
    revision:p.promptVersion,engine:digest(JSON.stringify([account,p,bindings]))};
}
