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
  for (const id of ['commandText', 'claudeText', 'replyText']) {
    const text = page.split('<pre id="' + id + '">')[1].split('</pre>')[0];
    assert.ok(guide.includes(text));
    assert.ok(page.includes('data-copy="' + id + '"'));
  }
  for (const text of [guide, page]) {
    assert.ok(text.includes('/releases/download/' + tag + '/prompt-predictor-' + tag + '.zip'));
    assert.ok(text.includes('/releases/download/' + tag + '/composer-predictions-' + tag + '.zip'));
  }
  assert.ok(read('docs/index.html').includes('href="claude/"'));
  assert.ok(read('docs/sitemap.xml').includes('https://composerpredictions.com/claude/'));
  assert.doesNotMatch(read('claude/hooks/register.mjs'), /\$\.(?:fs|process|store|http)|\.submit\(/);
});

function fixture() {
  const hooks = {}, tasks = [], shown = [], prompts = [];
  register((event, ...args) => { hooks[event] = args.at(-1); });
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
  return {api, tasks, shown, prompts, fire, turn};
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

test('skip subagents, interruptions, failures, empty inputs and non-terminal sessions', async () => {
  const f = fixture();
  for (const opts of [{agentId:'worker'}, {isAborted:true}, {reason:'error'}, {reason:'refusal'}, {text:''}, {answer:' '}]) f.turn(opts);
  assert.equal(f.tasks.length, 0);
  for (const surfaces of [[], ['desktop'], ['vscode']]) {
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
  for (const event of ['turn.start', 'session.end', 'change']) {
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
