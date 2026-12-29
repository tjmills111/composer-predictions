import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {submission,readLibrary} from '../docs/prompts/library.mjs';
const item={number:7,state:'open',title:'[Prompt] Review',body:'Ask why.',user:{login:'example'}};

test('share links open matching GitHub forms and import only the prompt',()=>{
  for(const path of ['index.html','prompts/index.html']){
    const page=readFileSync(new URL('../docs/'+path,import.meta.url),'utf8');
    const url=new URL(page.match(/href="([^"]+issues\/new\?[^"]+)"/)[1].replaceAll('&amp;','&'));
    assert.equal(url.origin+url.pathname,'https://github.com/tjmills111/composer-predictions/issues/new');
    const body=url.searchParams.get('body');
    assert.equal(submission({...item,body}),undefined);
    const post=submission({...item,title:url.searchParams.get('title')+'Review',body:body+'Ask why.'});
    assert.deepEqual(post,submission(item));
    assert.equal(post.text,'Ask why.');
    assert.equal(submission({...item,body:body+'New text',title:'Updated'}).text,'New text');
  }
});
test('skip closed, empty or unrelated issues and pull requests',()=>{
  for(const patch of [{state:'closed'},{body:null},{title:'A bug'},{pull_request:{}},{title:'[Prompt]'}]){
    assert.equal(submission({...item,...patch}),undefined);
  }
});
test('additional pages load and errors preserve earlier results',async()=>{
  const out=[];
  await assert.rejects(readLibrary(async url=>url.endsWith('page=1')?
    {ok:true,json:async()=>[item,...Array(99).fill({...item,title:'Bug'})]}:{ok:false},
    rows=>out.push(...rows)));
  assert.deepEqual(out,[submission(item)]);
});
