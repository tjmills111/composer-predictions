import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from '../claude/hooks/register.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const brief = read('skills/prompt-predictor/prompt.txt');
const guide = read('claude/README.md');
const page = read('docs/claude/index.html');
const version = JSON.parse(read('claude/.claude-plugin/plugin.json')).version;

test('Claude page, commands and release files agree', () => {
  const tag = 'claude-v' + version;
  assert.ok(read('tools/package_claude.py').includes('VERSION = "' + version + '"'));
  for (const id of ['commandText', 'claudeText', 'versionText', 'replyText']) {
    const text = page.split('<pre id="' + id + '">')[1].split('</pre>')[0];
    assert.ok(guide.includes(text));
    assert.ok(page.includes('data-copy="' + id + '"'));
  }
  assert.ok(page.includes('<pre id="commandText">claude --permission-mode default --plugin-url https://github.com/'));
  assert.match(page, /For Desktop Local, use its bundled executable/);
  assert.match(page, /Verify the installed files against the extracted package/);
  for (const text of [guide, page]) {
    assert.ok(text.includes('/releases/download/' + tag + '/prompt-predictor-' + tag + '.zip'));
    assert.ok(text.includes('/releases/download/' + tag + '/composer-predictions-' + tag + '.zip'));
  }
  assert.ok(read('docs/index.html').includes('href="claude/"'));
  assert.ok(read('docs/sitemap.xml').includes('https://composerpredictions.com/claude/'));
  assert.doesNotMatch(read('claude/hooks/register.mjs'), /\$\.(?:fs|process|store|http)|\.(?:submit|fill|read)\(/);
});

function fixture() {
  const hooks = {}, tasks = [], shown = [], prompts = [];
  register((event, ...args) => { hooks[event] = args.at(-1); return {catch(fn) {hooks[event + ':fallback'] = fn;}}; });
  const api = {
    session: {surfaces: async () => ['terminal'], id: async () => 'first'},
    model: {fork: async ({prompt}) => {
      prompts.push(prompt);
      return {isAnswered:true, text:'{"suggestion":"Check the fix."}'};
    }},
    clock: {after: (ms, fn) => tasks.push(fn)},
    prompt: {suggest: async ({text}) => shown.push(text)}
  };
  const fire = (event, extra = {}) => hooks[event](api,
    {text:'Review this', answer:'I checked.', reason:'answer', turnId:'t', ...extra}, e => e);
  const turn = (extra = {}) => { fire('turn.start', extra); fire('turn.complete', extra); };
  return {api, tasks, shown, prompts, fire, turn, hooks};
}

test('one marked suggestion after the turn, using the shared v42 prompt', async () => {
  const f = fixture();
  f.turn();
  f.fire('turn.complete');
  assert.equal(f.tasks.length, 1);
  await f.tasks[0]();
  assert.equal(f.prompts.length, 1);
  assert.ok(f.prompts[0].startsWith(brief));
  assert.deepEqual(f.shown, ['[ComposerPredictions.com draft] Check the fix. [End ComposerPredictions.com draft]']);
});

test('skip subagents, interruptions, failures, empty inputs and unsupported or shared sessions', async () => {
  const f = fixture();
  for (const opts of [{agentId:'worker'}, {isAborted:true}, {reason:'error'}, {reason:'refusal'}, {text:''}, {answer:' '}]) f.turn(opts);
  assert.equal(f.tasks.length, 0);
  for (const surfaces of [[], ['mobile'], ['vscode'], ['desktop','terminal'], ['desktop','mobile']]) {
    f.api.session.surfaces = async () => surfaces;
    f.turn();
    await f.tasks.pop()();
  }
  assert.equal(f.prompts.length, 0);
});

test('invalid model output and failed requests produce no draft', async () => {
  const f = fixture();
  for (const text of ['null', 'plain', '{}', '{"suggestion":null}', '{"suggestion":" "}',
    '{"suggestion":"ok","other":1}', ...['\x1b[2J','a'.repeat(2401),'[End ComposerPredictions.com draft]'].map(suggestion => JSON.stringify({suggestion}))]) {
    f.api.model.fork = async () => ({isAnswered:true, text});
    f.turn();
    await f.tasks.pop()();
  }
  f.api.model.fork = async () => {throw Error('offline');};
  f.turn();
  await f.tasks.pop()();
  assert.deepEqual(f.shown, []);
});

test('ignore stale results during generation and before it starts', async () => {
  for (const event of ['turn.start', 'session.end', 'session.detach', 'change']) {
    const f = fixture();
    f.turn();
    f.api.model.fork = async () => {
      if (event === 'change') f.api.session.id = async () => 'new session';
      else f.fire(event);
      return {isAnswered:true, text:'{"suggestion":"stale"}'};
    };
    await f.tasks.pop()();
    assert.deepEqual(f.shown, []);
  }
  const f = fixture();
  f.turn();
  f.fire('turn.start');
  await f.tasks.pop()();
  assert.deepEqual(f.prompts, []);
});

test('Desktop only offers a suggestion and respects a busy composer', async () => {
  const f = fixture();
  f.api.session.surfaces = async () => ['desktop'];
  let calls = 0;
  f.api.prompt.suggest = async ({text}) => {
    calls++;
    assert.match(text, /^\[ComposerPredictions\.com draft\]/);
    return {isShown:false};
  };
  f.turn();
  await f.tasks.pop()();
  assert.equal(calls, 1);
  assert.equal(f.tasks.length, 0);
  f.api.prompt.suggest = async ({text}) => f.shown.push(text);
  f.turn();
  await f.tasks.pop()();
  assert.equal(f.shown.length, 1);
});

test('a pending Desktop draft stays with its original view', async () => {
  for (const action of ['detach','switch','new-turn']) {
    const f = fixture();
    f.api.session.surfaces = async () => ['desktop'];
    f.api.model.fork = async () => {
      if (action === 'detach') f.fire('session.detach', {surface:'desktop'});
      if (action === 'switch') f.api.session.surfaces = async () => ['terminal'];
      if (action === 'new-turn') f.fire('turn.start',{turnId:'later'});
      return {isAnswered:true,text:'{"suggestion":"old"}'};
    };
    f.turn();
    await f.tasks.pop()();
    assert.deepEqual(f.shown, []);
  }
});

const marked = '[ComposerPredictions.com draft] Pick a test. [End ComposerPredictions.com draft]';
const submitEvent = 'classic.UserPromptSubmit';

test('submission keeps text, existing context and corrections separate without another model call', async () => {
  const f = fixture();
  for (const prompt of [marked, '  ' + marked + '\n', 'I changed my mind.\n' + marked, marked + '\nI confirmed it.']) {
    const input = Object.freeze({prompt, source:'user'});
    const prior = Object.freeze({additionalContext:Object.freeze(['previous']), sessionTitle:'retain'});
    let calls = 0;
    const out = await f.hooks[submitEvent](f.api, input, e => {
      calls++;
      assert.equal(e, input);
      return prior;
    });
    assert.equal(calls, 1);
    assert.equal(out.sessionTitle, prior.sessionTitle);
    assert.equal(out.additionalContext.length, 2);
    assert.equal(out.additionalContext[0], 'previous');
    const note = out.additionalContext[1];
    assert.match(note, prompt.trim() === marked ? /no separate user comment/ : /surrounding comments/);
    assert.match(note, /delegated decisions/);
    assert.doesNotMatch(note, /Pick a test|I confirmed it/);
  }
  assert.deepEqual([f.shown, f.prompts, f.tasks], [[], [], []]);
});

test('ignore ordinary, ambiguous, automated and blocked submissions', async () => {
  const f = fixture();
  for (const input of [{}, {prompt:'Plain text'}, {prompt:marked.split('Pick')[0]},
    {prompt:marked.repeat(2)}, {prompt:marked.replace('Pick a test.', '  ')},
    {prompt:'[End ComposerPredictions.com draft] [ComposerPredictions.com draft]'},
    {prompt:marked, agent_id:'worker'}, {prompt:marked,source:'schedule_wakeup'}]) {
    const prior = {};
    assert.equal(await f.hooks[submitEvent](f.api, input, () => prior), prior);
  }
  for (const prior of [{block:'blocked'}, {preventContinuation:true}]) {
    assert.equal(await f.hooks[submitEvent](f.api, {prompt:marked}, () => prior), prior);
  }
  const prior = {additionalContext:['retained']};
  assert.equal(f.hooks[submitEvent + ':fallback'](f.api, {prompt:marked}, () => prior), prior);
});

test('version preview reports this module, skips the fork and expires with the turn', async () => {
  const text = page.split('<pre id="versionText">')[1].split('</pre>')[0];
  for (const surface of ['desktop','terminal']) {
    const f = fixture();
    f.api.session.surfaces = async () => [surface];
    f.turn({text});
    await f.tasks.pop()();
    assert.deepEqual(f.shown, [`ComposerPredictions.com v${version} is running in this conversation.`]);
    f.turn({text});
    f.fire('session.detach');
    await f.tasks.pop()();
    assert.equal(f.shown.length, 1);
    assert.equal(f.prompts.length, 0);
  }
});
