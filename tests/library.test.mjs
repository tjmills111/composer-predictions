import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker,{Board} from '../tools/board.mjs';
const read=file=>readFileSync(new URL('../docs/'+file,import.meta.url),'utf8');
test('one complete release prompt, separate discussion',()=>{
  const page=read('prompts/index.html');
  assert.equal(page.match(/<article/g).length,1);
  assert.match(read('prompts/library.mjs'),/fetch\('\.\.\/prompt.txt'\)/);
  assert.equal(read('prompt.txt'),readFileSync(new URL('../skills/prompt-predictor/prompt.txt',import.meta.url),'utf8'));
  assert.doesNotMatch(page+read('index.html'),/issues\/new|starter prompt/i);
});
test('public discussion supports long posts, threaded replies and validation',async()=>{
  const db=new DatabaseSync(':memory:');
  const board=new Board({storage:{sql:{exec(query,...args){
    const rows=db.prepare(query).all(...args);
    return {toArray:()=>rows,one:()=>rows[0]};
  }}}});
  const env={BOARD:{idFromName:()=>1,get:()=>board}};
  const origin='https://composerpredictions.com';
  const call=(post,site=origin)=>worker.fetch(new Request('https://board.composerpredictions.com/discussion',{
    method:post?'POST':'GET',headers:{Origin:site,'Content-Type':'application/json','Content-Length':String(JSON.stringify(post||{}).length)},body:JSON.stringify(post)
  }),env);
  assert.equal((await call(undefined,'https://unrelated.invalid')).status,403);
  const post={author:'Reader',body:read('prompt.txt').trim()};
  assert.equal((await call({...post,author:' '})).status,400);
  assert.equal((await call(post)).status,201);
  assert.equal((await call({...post,parent:999})).status,400);
  await call({...post,body:'Second'});
  await call({author:'Other',body:'Reply',parent:1});
  const response=await call();
  assert.equal(response.headers.get('Access-Control-Allow-Origin'),origin);
  const rows=await response.json();
  assert.equal(rows.length,2);
  assert.equal(rows[0].body,post.body);
  assert.equal(rows[0].replies[0].body,'Reply');
  db.close();
});
