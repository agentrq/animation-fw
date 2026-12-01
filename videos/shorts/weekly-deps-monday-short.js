// A short of "Let an AI agent upgrade your dependencies every Monday" (videos/weekly-deps.js):
// thirty dependency pull requests nobody merges become one a week. The playbook written once
// as a task, a weekly schedule at 09:00, runs that never pile up, eleven upgrades on one
// branch with the tests passing, and the pull request opened only after Allow Once.
// Build: node bin/video.js videos/shorts/weekly-deps-monday-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artPile, artWeek } from '../weekly-deps.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'weekly-deps-monday-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/weekly-deps');

// The long video's art on this short's words: the three pull requests on "Thirty", "+27
// more" on "one per package", the conflict on "conflicts", "stale" on "Nobody merges";
// "a two week major" is not said here, so it lands after the card has gone.
const HOOK = { 'hook:1.7': 1.8, 'hook:2.2': 2.3, 'hook:2.7': 2.8, 'hook:3.2': 3.5, 'hook:5.9': 4.9, 'pain:1.1': 6.4, 'pain:6.2': 10 };
// Monday on "a week", the branch on "upgrades", the tests on "tests", the yes on "asks you
// first"; the majors belong to the other short.
const PROMISE = { 'promise:2.4': 2.4, 'promise:3.7': 3.6, 'promise:6.0': 5.8, 'promise:6.9': 6.8, 'promise:8.5': 10, 'promise:9.7': 10 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('run-tests', 5.5),
    thumbnail: at('run-tests', 5.5),
    description: 'A vertical short of weekly dependency upgrades with a scheduled AI agent, on real screens of AgentRQ: the playbook written once as a task, a weekly schedule at 09:00 that never piles up runs, eleven patch and minor upgrades on one branch with 214 tests passing, and one pull request opened only after Allow Once.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'MONDAY MORNING', headline: ['Thirty PRs.', 'None merged.'], mark: 1, sub: 'One per package, each in conflict.',
      art: (sc, y) => moved(artPile(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['One PR', 'a week.'], mark: 1, sub: 'Tested, and opened after your yes.',
      art: (sc, y) => moved(artWeek(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['One PR', 'a week.'], mark: 1, sub: 'Dependencies, kept current for you.',
      art: (sc, y) => endArt(sc, y, { question: 'Which package would you never let it touch?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames about 300-400 CSS px wide, so a phone reads the 13-15 px text; boxes measured
  // on the shots (1440x810 CSS).
  // 01 Write it once
  sc.show('new-task', start('task-body'), { fade: 0 }).cut(start('task-body'), [335, 237, 400, 280]);
  sc.callout(at('task-body', 0.7), at('task-body', 2.4), [345, 232, 225, 20], { label: 'one task', side: 'below' });
  sc.callout(at('task-body', 2.5), at('task-body', 3.6), [340, 285, 410, 19], { label: 'a branch from main', side: 'below' });
  sc.callout(at('task-body', 3.7), at('task-body', 4.6), [340, 306, 410, 36], { label: 'npm outdated', side: 'below' });
  sc.callout(at('task-body', 4.7), end('task-body') - 0.3, [340, 343, 410, 19], { label: 'every patch and minor', side: 'below' });
  sc.callout(at('task-body2', 0.8), at('task-body2', 2.6), [340, 363, 410, 37], { label: 'tests and build', side: 'below' });
  sc.look(at('task-body2', 2.7), [335, 330, 400, 280], { dur: 0.4 });
  sc.callout(at('task-body2', 3.3), at('task-body2', 4.9), [340, 401, 410, 37], { label: 'one pull request', side: 'below' });
  sc.callout(at('task-body2', 5.0), end('task-body2') - 0.3, [340, 457, 410, 56], { label: 'majors on a card', side: 'below' });
  sc.look(start('task-sched'), [560, 520, 360, 140], { dur: 0.4 });
  sc.callout(at('task-sched', 0.8), at('task-sched', 2.0), 'sched', { label: 'the calendar button', side: 'above' });
  sc.click(at('task-sched', 2.1), 'sched');
  sc.show('sched-pop', at('task-sched', 2.5), { fade: 0.25 }).away(at('task-sched', 2.6)).cut(at('task-sched', 2.5), [655, 327, 335, 250]);
  sc.callout(at('task-sched', 3.0), at('task-sched', 3.9), [850, 358, 95, 28], { label: 'Repeated', side: 'above' });
  sc.callout(at('task-sched', 4.0), at('task-sched', 4.6), 'preset', { label: 'Weekly', side: 'below' });
  sc.callout(at('task-sched', 4.7), end('task-sched') - 0.3, 'time', { label: '09:00, your time', side: 'below' });

  // 02 Every Monday
  sc.show('run-runs', start('run-skip'), { fade: 0.3 }).cut(start('run-skip'), [665, 145, 400, 240]);
  sc.callout(at('run-skip', 0.7), at('run-skip', 2.9), [673, 278, 355, 40], { label: 'a task per run', side: 'below' });
  sc.callout(at('run-skip', 3.0), at('run-skip', 5.8), 'next', { label: 'still open at 09:00? skipped', side: 'below' });
  sc.look(at('run-skip', 5.9), [990, 145, 400, 240], { dur: 0.4 });
  sc.callout(at('run-skip', 6.4), end('run-skip') - 0.3, [1036, 278, 354, 40], { label: 'never piled up', side: 'below' });
  sc.show('run-tests', start('run-tests'), { fade: 0.3 }).cut(start('run-tests'), [665, 197, 400, 300]);
  sc.callout(at('run-tests', 0.7), at('run-tests', 2.9), [673, 225, 410, 343], { label: '11 packages, from and to', side: 'below' });
  sc.callout(at('run-tests', 3.0), at('run-tests', 4.4), [673, 196, 410, 21], { label: 'one branch', side: 'above' });
  sc.look(at('run-tests', 4.5), [665, 470, 400, 200], { dur: 0.4 });
  sc.callout(at('run-tests', 5.0), at('run-tests', 5.9), [692, 574, 330, 21], { label: '214 passed', side: 'above' });
  sc.callout(at('run-tests', 6.0), end('run-tests') - 0.3, [692, 599, 340, 21], { label: 'build ok', side: 'below' });

  // 03 After your yes
  sc.show('pr-ask', start('pr-ask'), { fade: 0.3 }).cut(start('pr-ask'), [676, 270, 400, 290]);
  sc.callout(at('pr-ask', 1.0), at('pr-ask', 3.3), [676, 298, 410, 243], { label: 'it asks first', side: 'above' });
  sc.callout(at('pr-ask', 3.5), end('pr-ask') - 0.3, [686, 422, 400, 56], { label: 'the exact command', side: 'below' });
  sc.look(start('pr-allow'), [686, 400, 300, 120], { dur: 0.4 });
  sc.callout(at('pr-allow', 1.0), at('pr-allow', 2.6), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('pr-allow', 2.7), 'allow');
  sc.show('pr-open', start('pr-open'), { fade: 0.3 }).away(at('pr-open', 0.1)).cut(start('pr-open'), [665, 400, 400, 250]);
  sc.callout(at('pr-open', 0.8), at('pr-open', 3.3), [673, 512, 400, 21], { label: 'shop-web#318', side: 'above' });
  sc.callout(at('pr-open', 3.4), end('pr-open') - 0.3, [673, 540, 410, 43], { label: 'patch and minor only', side: 'below' });

  const on = [[start('task-body'), end('pr-open')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / WRITE IT ONCE', 'task-body', 'task-sched'], ['02 / EVERY MONDAY', 'run-skip', 'run-tests'], ['03 / AFTER YOUR YES', 'pr-ask', 'pr-open']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
