// A short of "fix a red main build" (videos/red-main-build.js): about a minute and forty
// seconds, vertical, told over the same real screens. A red CI run on main becomes a task in
// ci-fixer; the agent reads the log, names the commit that broke it, fixes it on a branch
// with a new test, asks before it opens the pull request (Allow Once), and closes the task
// itself once CI passes on main.
// Build: node bin/video.js videos/shorts/red-main-build-fix-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artRed, artLanes } from '../red-main-build.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'red-main-build-fix-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/red-main-build');

// The long video's art, timed to this short's words: the red run on "Main", "opened by:
// nobody" on "who merged", the waiting pull requests on "Every pull request waits" and the
// lost hour on "morning". The promise's lanes land on "agent", "reads the log", "the fix",
// "Nothing ships" and "yes". Keys use the art's own expressions, so the floats match.
const HOOK = {
  'hook:0.8': 0.8, 'hook:5.3': 3.0,
  ...Object.fromEntries([0, 1, 2].map((i) => [`pain:${1.6 + i * 0.5}`, 4.4 + i * 0.4])),
  'pain:5.4': 6.0,
};
const PROMISE = { [`promise:${5.0}`]: 2.4, [`promise:${5.0 + 1.0}`]: 3.0, [`promise:${5.0 + 2.6}`]: 4.2, [`promise:${9.6}`]: 4.8, [`promise:${9.6 + 0.6}`]: 6.2 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('ask', 5.0),
    thumbnail: at('ask', 5.0),
    description: 'A vertical short of an AgentRQ agent fixing a red main build, over real screens of the app: GitHub\'s failed run becomes a ci-fixer task; the agent reads the failing log, finds the commit that broke two coupon tests, fixes it on a branch with a new test, asks before gh pr create (Allow Once), opens the pull request with Lee as reviewer and closes the task itself once CI passes on main.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'MAIN AT 6 PM', headline: ['Main is red.', 'Everyone waits.'], mark: 1, sub: 'The first hour is always the same.',
      art: (sc, y) => moved(artRed(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['The agent fixes.', 'You approve.'], mark: 1, sub: 'Red runs to the agent, the push to you.',
      art: (sc, y) => moved(artLanes(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['The agent fixes.', 'You approve.'], mark: 1, sub: 'Red builds, handled in minutes.',
      art: (sc, y) => endArt(sc, y, { question: 'Which red build would you hand off first?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 470 CSS px wide so a phone reads the agent's 15 px text; the boxes
  // were measured on the shots (1440x810 CSS).
  // 01 A red run, a task
  sc.show('red-board', start('task'), { fade: 0 }).cut(start('task'), [985, 600, 450, 380]);
  sc.callout(at('task', 1.8), at('task', 3.3), 'toast', { label: 'GitHub called the hook', side: 'above' });
  sc.look(at('task', 3.4), [270, 150, 430, 363], { dur: 0.4 });
  sc.callout(at('task', 3.9), end('task') - 0.3, [296, 240, 334, 56], { label: 'a task, named after the run', side: 'below' });

  // 02 The diagnosis
  sc.show('red-diag', start('diag'), { fade: 0.3 }).cut(start('diag'), [660, 232, 470, 397]);
  sc.callout(at('diag', 1.2), at('diag', 4.3), [673, 250, 455, 22], { label: 'it reads the log first', side: 'above' });
  sc.callout(at('diag', 4.5), end('diag') - 0.3, [680, 295, 370, 106], { label: 'a cent off', side: 'below' });
  sc.look(at('broke', 0.2), [660, 330, 470, 397], { dur: 0.4 });
  sc.callout(at('broke', 0.7), at('broke', 3.0), [673, 424, 455, 20], { label: 'broken by 9f2c4e1', side: 'above' });
  sc.callout(at('broke', 3.1), end('broke') - 0.3, [673, 445, 455, 20], { label: 'fails locally too: real', side: 'below' });

  // 03 The fix
  sc.show('red-fix', start('fix'), { fade: 0.3 }).cut(start('fix'), [660, 300, 470, 397]);
  sc.callout(at('fix', 0.7), at('fix', 2.3), [673, 329, 400, 22], { label: 'a fix branch', side: 'above' });
  sc.callout(at('fix', 2.5), end('fix') - 0.3, [673, 357, 455, 47], { label: 'the fix, and a new test', side: 'below' });
  sc.look(at('pass', 0.2), [660, 411, 450, 380], { dur: 0.4 });
  sc.callout(at('pass', 0.8), at('pass', 2.4), [673, 440, 400, 112], { label: 'go test ./... passes', side: 'above' });
  sc.callout(at('pass', 2.6), end('pass') - 0.3, [673, 561, 455, 22], { label: 'both wait for your OK', side: 'below' });

  // 04 You approve
  sc.show('red-ask', start('ask'), { fade: 0.3 }).cut(start('ask'), [668, 300, 470, 397]);
  sc.callout(at('ask', 0.9), at('ask', 3.8), [686, 421, 455, 56], { label: 'the exact command', side: 'above' });
  sc.callout(at('ask', 4.0), at('ask', 5.5), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('ask', 5.7), 'allow');
  sc.show('red-pr', start('pr'), { fade: 0.3 }).away(at('pr', 0.1)).cut(start('pr'), [660, 405, 470, 397]);
  sc.callout(at('pr', 0.8), at('pr', 2.2), [673, 426, 420, 22], { label: 'the pull request', side: 'above' });
  sc.callout(at('pr', 2.3), at('pr', 3.8), [692, 533, 330, 22], { label: 'Lee reviews', side: 'above' });
  sc.callout(at('pr', 4.0), end('pr') - 0.3, [673, 561, 420, 22], { label: 'open until main is green', side: 'below' });

  // 05 Green again
  sc.show('green-fix', start('green'), { fade: 0.3 }).cut(start('green'), [660, 440, 470, 397]);
  sc.callout(at('green', 1.0), at('green', 3.6), [673, 522, 455, 46], { label: 'CI passed on main', side: 'above' });
  sc.show('green-close', at('green', 3.8), { fade: 0.3 }).cut(at('green', 3.8), [660, 60, 470, 397]);
  sc.callout(at('green', 4.2), end('green') - 0.3, [673, 248, 455, 26], { label: 'it closes the fix task', side: 'below' });

  const on = [[start('task'), end('green')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / A RED RUN, A TASK', 'task', 'task'], ['02 / THE DIAGNOSIS', 'diag', 'broke'], ['03 / THE FIX', 'fix', 'pass'],
    ['04 / YOU APPROVE', 'ask', 'pr'], ['05 / GREEN AGAIN', 'green', 'green']].map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
