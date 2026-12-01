// A short of "fix a red main build" (videos/red-main-build.js) about the other kind of red
// run: about a minute and forty-five seconds, vertical, told over the same real screens. The
// trigger's playbook says to decide flaky or real; a timed-out E2E run on main becomes a
// task, the agent explains why it is flaky and re-runs the job instead of opening a branch,
// a green run closes the real fix's task, and the hook's Deliveries keep every request.
// Build: node bin/video.js videos/shorts/red-main-build-flaky-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artFlaky, artMissing } from '../red-main-build.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'red-main-build-flaky-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/red-main-build');

// The long video's art, timed to this short's words: the timeout on "checkout test", the
// two attempts on "times out" and "not there", the re-run chip after "there". The promise's
// question lands on "red run", the closed task on "closes the loop" and Deliveries on
// "every run". Keys use the art's own expressions, so the floats match.
const HOOK = {
  'flaky-pain:0.8': 0.8,
  ...Object.fromEntries([0, 1].map((i) => [`flaky-pain:${1.6 + i * 1.2}`, [2.0, 5.3][i]])),
  'flaky-pain:4.4': 6.4,
};
const PROMISE = { 'log-pain:1': 2.4, 'log-pain:2.6': 4.4, 'log-pain:4.6': 6.4 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('why', 6.4),
    thumbnail: at('why', 6.4),
    description: 'A vertical short of an AgentRQ agent telling a flaky CI failure from a real one, over real screens of the app: the trigger\'s playbook says read the failing log, then decide flaky or real, and only a real failure gets a branch; a timed-out E2E run on main becomes a ci-fixer task; the agent explains why it is flaky and re-runs the failed job instead; a green run closes the real fix\'s task, and the hook\'s Deliveries list every request GitHub sent.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'E2E ON MAIN', headline: ['Not every red', 'run is a bug.'], mark: 1, sub: 'A flaky test needs a re-run.',
      art: (sc, y) => moved(artFlaky(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Flaky or real?', 'The agent sorts it.'], mark: 1, sub: 'A re-run, or a fix after your yes.',
      art: (sc, y) => moved(artMissing(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Flaky: a re-run.', 'Real: a fix.'], mark: 1, sub: 'Red runs, triaged for you.',
      art: (sc, y) => endArt(sc, y, { question: 'Which flaky test haunts your main?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 470 CSS px wide so a phone reads 15 px text; the boxes were measured
  // on the shots (1440x810 CSS).
  // 01 The playbook
  sc.show('trig-failed-2', start('steps'), { fade: 0 }).cut(start('steps'), [300, 250, 470, 397]);
  sc.callout(at('steps', 0.9), at('steps', 3.8), [316, 312, 455, 225], { label: 'the agent\'s playbook', side: 'above' });
  sc.callout(at('steps', 4.0), at('steps', 5.8), [316, 312, 455, 24], { label: 'read the failing log', side: 'above' });
  sc.callout(at('steps', 6.0), end('steps') - 0.3, [316, 357, 250, 22], { label: 'flaky or real?', side: 'right' });
  sc.callout(at('branch', 0.8), end('branch') - 0.3, [316, 448, 415, 24], { label: 'a new branch, never main', side: 'below' });

  // 02 A red run, a task
  sc.show('flaky-board', start('task'), { fade: 0.3 }).cut(start('task'), [985, 600, 450, 380]);
  sc.callout(at('task', 1.4), at('task', 3.6), 'toast', { label: 'CI timed out on main: E2E', side: 'above' });
  sc.look(at('task', 3.7), [270, 180, 430, 363], { dur: 0.4 });
  sc.callout(at('task', 4.2), end('task') - 0.3, [296, 274, 334, 56], { label: 'a task for ci-fixer', side: 'below' });

  // 03 Flaky, so a re-run
  sc.show('flaky-why', start('log'), { fade: 0.3 }).cut(start('log'), [660, 225, 470, 397]);
  sc.callout(at('log', 0.8), at('log', 2.8), [673, 245, 455, 22], { label: 'it reads the log first', side: 'above' });
  sc.callout(at('log', 3.0), end('log') - 0.3, [673, 290, 455, 40], { label: 'Order confirmed never showed', side: 'below' });
  sc.look(at('why', 0.2), [660, 420, 470, 397], { dur: 0.4 });
  sc.callout(at('why', 0.6), at('why', 2.2), [673, 440, 200, 20], { label: 'why it is flaky', side: 'above' });
  sc.callout(at('why', 2.4), at('why', 4.5), [690, 468, 440, 20], { label: 'passed on this commit before', side: 'above' });
  sc.callout(at('why', 4.6), at('why', 6.4), [690, 492, 440, 20], { label: '5 of 5 locally', side: 'below' });
  sc.callout(at('why', 6.5), end('why') - 0.3, [690, 517, 440, 20], { label: 'a slow payment sandbox', side: 'below' });
  sc.look(at('rerun', 0.2), [660, 470, 470, 397], { dur: 0.4 });
  sc.callout(at('rerun', 0.8), at('rerun', 2.2), [673, 545, 455, 20], { label: 'no fix branch', side: 'above' });
  sc.callout(at('rerun', 2.3), end('rerun') - 0.3, [673, 545, 455, 43], { label: 'gh run rerun --failed', side: 'below' });

  // 04 Green, and on record
  sc.show('green-close', start('green'), { fade: 0.3 }).cut(start('green'), [660, 60, 470, 397]);
  sc.callout(at('green', 0.8), at('green', 3.6), [688, 112, 330, 26], { label: 'Close the loop: CI succeeded', side: 'below' });
  sc.callout(at('green', 3.8), end('green') - 0.3, [673, 248, 455, 26], { label: 'it closes the fix task', side: 'below' });
  sc.show('log-list', start('record'), { fade: 0.3 }).cut(start('record'), [295, 440, 470, 397]);
  sc.callout(at('record', 0.8), at('record', 3.7), [306, 505, 400, 284], { label: 'every request GitHub sent', side: 'above' });
  sc.callout(at('record', 3.9), end('record') - 0.3, [306, 701, 400, 84], { label: 'each red run: one task', side: 'above' });

  const on = [[start('steps'), end('record')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / THE PLAYBOOK', 'steps', 'branch'], ['02 / A RED RUN, A TASK', 'task', 'task'], ['03 / FLAKY: A RE-RUN', 'log', 'rerun'],
    ['04 / ON THE RECORD', 'green', 'record']].map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
