// The short of "resolve Dependabot alerts with an AI coding agent"
// (videos/dependabot-alerts-guide.js): under a minute, vertical, told over the same real
// screens. dependabot.alert is routed to an event whose trigger files the task, GitHub's
// webhook has Dependabot alerts ticked, alert #7 lands as a task with the package, range and
// fix, and the agent bumps lodash, runs the tests and replies with the pull request.
// Build: node bin/video.js videos/shorts/dependabot-alerts-guide-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artAlert, artFlow } from '../dependabot-alerts-guide.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'dependabot-alerts-guide-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/dependabot-alerts-guide');

// The long video's art, timed to this short's words: the alert on "Dependabot", its age on
// "alert", "just" and "sits", the question on "there"; the flow on "Each", "alert",
// "becomes" and "fix", and "4 steps" right after.
export const HOOK = { 'hook:0.7': 0.6, 'hook:2.8': 3.0, 'hook:3.7': 3.5, 'hook:4.5': 3.9, 'hook:5.1': 4.2 };
export const PROMISE = { 'promise:1.3': 1.2, 'promise:3.8': 3.1, 'promise:4.9': 3.8, 'promise:6.9': 4.3, 'promise:7.7': 4.6 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('pr', 2.0),
    thumbnail: at('pr', 2.0),
    description: 'A vertical short of AgentRQ resolving a Dependabot alert over real screens of the app: dependabot.alert routed to an event whose trigger files the task, GitHub\'s webhook with Dependabot alerts ticked, alert #7 landing as a task with the package, range and fix, and the agent bumping lodash, running 214 tests and replying with the pull request.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'DEPENDABOT', headline: ['The alert', 'just sits there.'], mark: 1, sub: 'Someone has to find an hour.',
      art: (sc, y) => moved(artAlert(sc, retime(at, 'hook', HOOK)), y, { scale: 1.1 }) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Alert in.', 'Pull request out.'], mark: 1, sub: 'The github hook hears Dependabot.',
      art: (sc, y) => moved(artFlow(sc, retime(at, 'promise', PROMISE)), y, { scale: 1.1 }) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Review one PR,', 'not every alert.'], mark: 1, sub: 'Dependabot alerts, fixed for you.',
      art: (sc, y) => endArt(sc, y, { question: 'Which alert would you hand off first?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 440-470 CSS px wide, so a phone reads the 15 px text; the boxes were
  // measured on the shots (rows at 1440x810 CSS).
  // 01 Set it up
  sc.show('reg-2', start('setup'), { fade: 0 }).cut(start('setup'), [850, 440, 545, 460]);
  sc.callout(at('setup', 0.8), at('setup', 3.4), [856, 578, 530, 75], { label: 'dependabot.alert, routed', side: 'above' });
  sc.show('trigger', at('setup', 3.5), { fade: 0.3 }).cut(at('setup', 3.5), [835, 190, 560, 472]);
  sc.callout(at('setup', 3.9), end('setup') - 0.3, 'title', { label: 'a task per alert', side: 'below' });
  sc.show('gh-events', start('github'), { fade: 0.3 }).cut(start('github'), [630, 250, 470, 397]);
  sc.callout(at('github', 3.0), end('github') - 0.3, [625, 358, 230, 34], { label: 'Dependabot alerts', side: 'above' });

  // 02 It lands
  sc.show('board', start('task'), { fade: 0.3 }).cut(start('task'), [270, 200, 470, 397]);
  sc.callout(at('task', 0.9), at('task', 3.0), [282, 408, 336, 60], { label: 'GH D#7, a task', side: 'below' });
  sc.show('task-new', at('task', 3.1), { fade: 0.3 }).cut(at('task', 3.1), [655, 120, 470, 397]);
  sc.callout(at('task', 3.3), end('task') - 0.3, [664, 224, 460, 134], { label: 'package, range, fix', side: 'below' });

  // 03 The fix
  sc.show('task-reply', start('agent'), { fade: 0.3 }).cut(start('agent'), [645, 360, 470, 397]);
  sc.callout(at('agent', 0.9), at('agent', 3.4), [650, 520, 465, 48], { label: 'it bumps lodash', side: 'above' });
  sc.show('task-done', at('agent', 3.5), { fade: 0.3 }).cut(at('agent', 3.5), [645, 360, 470, 397]);
  sc.callout(at('agent', 3.7), end('agent') - 0.3, [650, 506, 465, 44], { label: '214 tests pass', side: 'above' });
  sc.callout(at('pr', 0.9), at('pr', 3.6), 'pr', { label: 'the pull request', side: 'below' });
  sc.look(at('pr', 3.7), [960, 400, 470, 397], { dur: 0.3 });
  sc.callout(at('pr', 4.0), end('pr') - 0.3, 'links', { label: 'next to the alert', side: 'below' });

  const on = [[start('setup'), end('pr')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / SET IT UP', 'setup', 'github'], ['02 / IT LANDS', 'task', 'task'], ['03 / THE FIX', 'agent', 'pr']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
