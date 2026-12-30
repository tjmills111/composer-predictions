import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {choices,voices,build} from '../docs/personalize/personalize.mjs';
import {makeProfile} from '../windows/profile.mjs';

const read = path => readFileSync(new URL('../docs/'+path,import.meta.url),'utf8');

test('both landing pages show the consequence and route to the matching setup',()=>{
  for(const [file,link] of [['index.html','personalize/'],['claude/index.html','../personalize/#claude']]){
    const html=read(file);
    assert.ok(html.includes('href="'+link+'"'));
    if (file === 'index.html') {
      assert.match(html,/Default<\/th>.*Custom<\/th>/s);
      const demo=read('home.js');
      assert.match(demo,/simplify the form.*Check for a bug.*I reproduced it in mobile Safari\./s);
      assert.match(demo,/Fictional example/);
      assert.doesNotMatch(html+demo,/\bour (?:custom )?prompt\b/i);
      const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
      assert.equal(new Set(ids).size,ids.length);
      assert.match(html,/src="home\.js\?v=/);
      assert.match(html,/Your custom prompt to spot gaps and suggest next steps/);
      assert.match(html,/id="instruction".*?Check for a simpler explanation/);
      assert.match(html,/data-mode="1">Plan a test/);
      assert.match(html,/href="prompts\/#discussion"/);
    } else {
      assert.match(html,/Keep A\.[\s\S]*200 signups[\s\S]*paying customers\?[\s\S]*switch to B[\s\S]*18 paying customers[\s\S]*Fictional/);
    }
  }
});

test('all selectable combinations produce a valid Windows preference and scoped interview',()=>{
  const groups=[[]];
  for(let i=0;i<choices.length;i++){
    groups.push([i]);
    for(let j=i+1;j<choices.length;j++)groups.push([i,j]);
  }
  const baseline=makeProfile();
  for(const group of groups)for(const index of voices.keys()){
    const {preference,interview}=build(group,index,'codex');
    const p=makeProfile(preference);
    assert.ok(Buffer.byteLength(preference)<=1024);
    assert.equal(!!preference,group.length>0||index>0);
    if(preference){
      assert.equal(p.prompts['04'].prompt.split(preference).length,2);
      assert.notEqual(p.revision,baseline.revision);
      assert.ok(interview.includes(preference));
    }else assert.equal(p.revision,baseline.revision);
    assert.match(interview,/separate approval/);
    for(const [i,option] of choices.entries()){
      assert.equal(preference.includes(option[2]),group.includes(i));
      assert.ok(!interview.includes(option[1]));
    }
    for(const mode of ['chat','claude']){
      const other=build(group,index,mode);
      assert.equal(other.preference,preference);
      assert.doesNotMatch(other.interview,/LOCALAPPDATA|preferences\.txt/);
      if(mode==='claude')assert.match(other.interview,/cannot configure the automatic Claude Code plugin/);
    }
  }
  assert.deepEqual(makeProfile(),baseline);
});

test('picker uses local examples without sending or saving answers',()=>{
  const html=read('personalize/index.html');
  assert.ok(html.includes("connect-src 'none'"));
  assert.doesNotMatch(read('personalize/personalize.mjs'),/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|\.innerHTML|document\.cookie/);
});
