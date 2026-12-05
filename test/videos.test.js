import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { check } from '../src/check.js';

// A voice timeline in the shape build-voice.mjs writes: nine beats of 7 s,
// each with two captioned sentences.
const starts = Array.from({ length: 9 }, (_, i) => i * 7);
const timeline = {
  starts,
  end: 63,
  nominal: Array(9).fill(5),
  sentences: starts.map((s, i) => [
    { text: `Beat ${i} first sentence.`, from: s + 1, to: s + 3.5 },
    { text: `Beat ${i} second sentence.`, from: s + 3.5, to: s + 6 },
  ]),
};
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'animfw-video-')), 'timeline.json');
fs.writeFileSync(file, JSON.stringify(timeline));
process.env.VIDEO_TIMELINE = file;

for (const name of ['overview', 'status-dots']) {
  test(`${name} video builds on the voice timeline and passes check`, async () => {
    const { default: make } = await import(pathToFileURL(path.resolve(`videos/${name}.js`)).href);
    const scene = make();
    assert.deepEqual([scene.width, scene.height], [1200, 675]);
    assert.equal(scene.loop % 12, 0, 'the loop holds every star blink period');
    assert.ok(scene.videoEnd <= scene.loop);
    const svg = scene.toSVG();
    assert.match(svg, />Beat 4 second sentence\.</, 'the narration is on screen as captions');
    assert.deepEqual(check(svg, { maxBytes: 600_000 }), []);
  });
}

test('without a timeline a video scene says what to set', async () => {
  const saved = process.env.VIDEO_TIMELINE;
  delete process.env.VIDEO_TIMELINE;
  const { loadTimeline } = await import('../videos/lib.js');
  assert.throws(() => loadTimeline(), /VIDEO_TIMELINE/);
  process.env.VIDEO_TIMELINE = saved;
});

// The videos told over real screens of the app, with a caption to find and a chapter chip.
for (const [name, line, chip] of [['pano-collaboration', 'kanban', '05 / STATUS'], ['teams-collaboration', 'merge', '07 / YOU STAY IN CONTROL'], ['workspaces-memory-skills', 'mem-save', '05 / YOU STAY IN CONTROL'], ['see-every-agent', 'wait-allow', '06 / YOU STAY IN CONTROL'], ['automate-work', 'ev-trigger', '05 / YOU STAY IN CONTROL'], ['run-anywhere', 'start-term', '05 / YOU STAY IN CONTROL'], ['into-your-tools', 'slack-t', '05 / YOU STAY IN CONTROL'], ['hand-off-fast', 'delay-cancel', '06 / A CLEAN SLATE'], ['end-to-end', 'see-ask', '04 / SEE EVERY AGENT'], ['agent-cards', 'ask-click', '07 / SAFE BY DESIGN'], ['task-manager', 'ask-card', '04 / ASK AND ANSWER'], ['feature-release-events', 'x-allow', '05 / YOU APPROVE IT'], ['sentry-triage', 'fix-allow', '03 / ISSUE TO FIX PR'], ['agent-team', 'merge-fork', '06 / YOU MERGE'], ['long-refactor-phone', 'phone-allow', '06 / SIX TICKS'], ['ai-code-review', 'run-post', '04 / LABEL TO REVIEW'], ['red-main-build', 'fix-allow', '03 / RED TO PULL REQUEST'], ['weekly-deps', 'pr-allow', '04 / ONE PULL REQUEST'], ['jira-ticket-pr', 'pr-allow', '04 / PULL REQUEST'], ['dependabot-alerts-guide', 'reg-route', '02 / THE HOOK']]) {
  test(`${name} builds on real screens, with its own ground and caption band`, async () => {
    // One beat per narration line, 11 s each, so every stage event lands inside its beat.
    const ids = JSON.parse(fs.readFileSync(`videos/${name}.narration.json`, 'utf8')).lines.map((l) => l.id);
    const beats = ids.map((_, i) => i * 11);
    const long = {
      starts: beats,
      end: ids.length * 11,
      nominal: ids.map(() => 10),
      sentences: beats.map((s, i) => [{ text: `Line ${ids[i]}.`, from: s + 0.5, to: s + 10 }]),
    };
    const saved = process.env.VIDEO_TIMELINE;
    const own = path.join(path.dirname(file), `${name}-timeline.json`);
    fs.writeFileSync(own, JSON.stringify(long));
    process.env.VIDEO_TIMELINE = own;
    try {
      const { default: make, SHOTS } = await import(pathToFileURL(path.resolve(`videos/${name}.js`)).href);
      const scene = make();
      assert.equal(scene.loop % 12, 0);
      const svg = scene.toSVG();
      const shots = JSON.parse(fs.readFileSync(path.join(SHOTS, 'manifest.json'), 'utf8')).shots;
      for (const shot of Object.keys(shots)) assert.match(svg, new RegExp(`<image id="shot-${shot}" `), `shot ${shot} is used`);
      assert.match(svg, new RegExp(`>Line ${line}\\.<`), 'captions');
      assert.match(svg, /<rect x="0" y="595" width="1200" height="80"/, 'the caption band sits under the screens');
      assert.ok(svg.includes(`>${chip}<`), 'the chapter chip');
      assert.deepEqual(check(svg, { maxBytes: 12_000_000 }), []);
    } finally {
      process.env.VIDEO_TIMELINE = saved;
    }
  });
}

// The vertical shorts of those videos: 720x1280 (1080x1920 at full size), the screen
// clipped to its box, big captions under it and a chapter chip in the header.
for (const [name, line, chip, shots = name] of [['teams-collaboration', 'memory-read', '03 / SHARED MEMORY'], ['workspaces-memory-skills', 'mem-save', '02 / SHARED LEARNING'], ['see-every-agent', 'allow', '02 / WAITING ON YOU'], ['automate-work', 'ev-trigger', '02 / EVENTS'], ['run-anywhere', 'start-term', '02 / FROM THE BROWSER'], ['into-your-tools', 'slack-t', '03 / YOUR TEAM, IN SLACK'], ['task-title-model', 'auto', '02 / NO TITLE'],
  ['agent-cards-charts', 'heat-top', '03 / HEATMAP, TABS', 'agent-cards'], ['agent-cards-ask', 'guess', '02 / A FORM', 'agent-cards'], ['agent-cards-live', 'tests', '02 / LIVE', 'agent-cards'],
  ['task-manager-push', 'clear', '03 / ONE BOARD', 'task-manager'], ['task-manager-memory', 'merge', '01 / MEMORY', 'task-manager'], ['task-manager-ask', 'yolo', '04 / ON THE RECORD', 'task-manager'], ['task-manager-team', 'ada', '02 / ONE LESSON', 'task-manager'], ['feature-release-events', 'scout-yes', '05 / YOU APPROVE IT'],
  ['ai-code-review-label', 'run-card', '03 / A RANKED REVIEW', 'ai-code-review'], ['ai-code-review-learns', 'mem-saved', '02 / PUSH BACK ONCE', 'ai-code-review'],
  ['sentry-triage-fix', 'root', '03 / ROOT CAUSE', 'sentry-triage'], ['sentry-triage-paged', 'paged', '03 / PAGED, TO YOU', 'sentry-triage'],
  ['agent-team-parallel', 'fan-spin', '03 / SPIN UP EACH ONE', 'agent-team'], ['agent-team-review', 'rev-bug', '02 / CHANGES REQUESTED', 'agent-team'],
  ['long-refactor-phone-tap', 'phone-card', '03 / FROM YOUR PHONE', 'long-refactor-phone'], ['long-refactor-phone-plan', 'steer-ack', '03 / IT TICKS ITSELF', 'long-refactor-phone'],
  ['red-main-build-fix', 'diag', '02 / THE DIAGNOSIS', 'red-main-build'], ['red-main-build-flaky', 'why', '03 / FLAKY: A RE-RUN', 'red-main-build'],
  ['weekly-deps-monday', 'run-tests', '02 / EVERY MONDAY', 'weekly-deps'], ['weekly-deps-majors', 'maj-card', '01 / MAJORS ON A CARD', 'weekly-deps'],
  ['jira-ticket-pr-assign', 'pr-ask', '03 / AFTER YOUR YES', 'jira-ticket-pr'], ['jira-ticket-pr-followup', 'fu-pick', '02 / SAME FORK', 'jira-ticket-pr'],
  ['dependabot-alerts-guide', 'task', '02 / IT LANDS', 'dependabot-alerts-guide']]) {
  test(`${name} short builds vertical, on the long video's screens`, async () => {
    // A short's beats are tight, and its looks are timed into the pause after each line:
    // the voice runs a beat 1.1-1.3 times its line. So 11 s beats over 8 s lines (the
    // latest stage event sits 7 s into its beat).
    const ids = JSON.parse(fs.readFileSync(`videos/shorts/${name}-short.narration.json`, 'utf8')).lines.map((l) => l.id);
    const beats = ids.map((_, i) => i * 11);
    const long = {
      starts: beats,
      end: ids.length * 11,
      nominal: ids.map(() => 8),
      sentences: beats.map((s, i) => [{ text: `Line ${ids[i]}.`, from: s + 0.5, to: s + 10 }]),
    };
    const saved = process.env.VIDEO_TIMELINE;
    const own = path.join(path.dirname(file), `${name}-short-timeline.json`);
    fs.writeFileSync(own, JSON.stringify(long));
    process.env.VIDEO_TIMELINE = own;
    try {
      const { default: make, SHOTS } = await import(pathToFileURL(path.resolve(`videos/shorts/${name}-short.js`)).href);
      assert.equal(path.basename(SHOTS), shots, 'the long video\'s screens');
      const scene = make();
      assert.deepEqual([scene.width, scene.height], [720, 1280]);
      assert.equal(scene.loop % 12, 0);
      assert.equal(scene.videoEnd, ids.length * 11);
      const svg = scene.toSVG();
      assert.match(svg, /clip-path="url\(#screen-clip-\d+\)"/, 'the screen stays in its box');
      assert.match(svg, new RegExp(`>Line ${line}\\.<`), 'captions');
      assert.ok(svg.includes(`>${chip}<`), 'the chapter chip');
      assert.match(svg, />agentrq\.com</, 'the end card');
      assert.deepEqual(check(svg, { maxBytes: 12_000_000 }), []);
    } finally {
      process.env.VIDEO_TIMELINE = saved;
    }
  });
}

test('a short caption that needs more than three lines says to split it', async () => {
  const { Scene } = await import('../src/index.js');
  const { shortCaptions } = await import('../videos/short.js');
  const s = new Scene({ width: 720, height: 1280, loop: 12, description: 'a caption too long' });
  const long = 'This one sentence keeps going and going well past what three lines of big captions can hold on a phone.';
  assert.throws(() => shortCaptions(s, { sentences: [[{ text: long, from: 0, to: 4 }]] }), /needs \d lines: split the sentence/);
});

test('the short kit retimes art, and holds a card without art or a crowd from frame one', async () => {
  const { shortScene, shortCards, crowd, retime } = await import('../videos/short.js');
  const at = (beat, o) => `${beat}+${o}`;
  const hook = retime(at, 'hook', { 'pain:2': 0.5 });
  assert.equal(hook('pain', 2), 'hook+0.5', 'a mapped time');
  assert.equal(hook('pain', 3), 'hook+3', 'an unmapped one keeps its offset');
  assert.equal(retime(at, 'hook', {}, () => 7)('pain', 1), 'hook+7', 'or lands where `rest` says');
  const s = shortScene({ description: 'the short kit', tl: { loop: 12, end: 10 } });
  shortCards(s, [{ span: [0, 4], kicker: 'HOOK', headline: ['No art here.'], mark: 1, sub: 'Just words.' }]);
  crowd(s, ['claude', 'agy'], { y: 740, spans: [[0, 4]], hops: [1, 1.2] });
  const svg = s.toSVG();
  assert.match(svg, />No art here\.</);
  assert.match(svg, />antigravity</, 'agy goes by its full name');
  assert.deepEqual(check(svg, { maxBytes: 600_000 }), []);
});

test('beatsById names beats by their narration ids', async () => {
  const { loadTimeline, beatsById } = await import('../videos/lib.js');
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, ['intro', 'middle']);
  assert.equal(start('middle'), 7);
  assert.equal(end('intro'), 7);
  assert.equal(at('middle'), 7);
  assert.equal(at('middle', 2), tl.T(1, 2));
  assert.throws(() => at('outro'), /no beat "outro" in the narration/);
});
