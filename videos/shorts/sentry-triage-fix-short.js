// The first short of "triage Sentry production errors with an AI agent"
// (videos/sentry-triage.js): about a minute and forty seconds, vertical, told over the same
// real screens. A trigger turns each new Sentry issue into a task with the agent's
// playbook; a gift card panic lands as a task carrying what Sentry sent; the agent finds
// the frame, writes a failing test, asks before it opens the pull request, and after Allow
// Once the pull request says Fixes 4F2 and the task is done.
// Build: node bin/video.js videos/shorts/sentry-triage-fix-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artIssue, artLanes } from '../sentry-triage.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'sentry-triage-fix-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/sentry-triage');

// The long video's art, timed to this short's words. The issue comes in on "At two", its
// count climbs on "counts" and "events", "opened by: nobody" lands on "Nobody", and the two
// pain chips close the card. The lanes' steps land on "New", "finds", "frame", "yes",
// "Critical" and "you". Keys are built with the art's own sums, so the floats match.
export const HOOK = { 'hook:0.7': 0.6, 'hook:4': 3.6, 'hook:6': 4.6, 'hook:7.2': 5.2, 'pain:1.8': 5.8, 'pain:7.5': 6.4 };
export const PROMISE = (a, b, c, d, e, f) => ({ 'promise:3.4': a, [`promise:${3.4 + 1.6}`]: b, [`promise:${3.4 + 2.6}`]: c, [`promise:${3.4 + 3.8}`]: d, 'promise:8.9': e, [`promise:${8.9 + 0.6}`]: f });

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('allow', 2.4),
    thumbnail: at('allow', 2.4),
    description: 'A vertical short of AgentRQ triaging a Sentry issue over real screens of the app: one trigger turns each new Sentry issue into a task with the agent\'s playbook; a gift card panic lands as a task carrying the culprit, 37 events and the link; the agent pulls the latest event, finds giftcard.go line 88, writes a test that fails like production, asks before it opens the pull request, and after Allow Once the pull request says Fixes STOREFRONT-API-4F2 and the task is done.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'SENTRY AT 2 AM', headline: ['37 events.', 'Nobody looked.'], mark: 1, sub: 'Every issue needs the same hour.',
      art: (sc, y) => moved(artIssue(sc, retime(at, 'hook', HOOK)), y, { scale: 1.1 }) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['The agent fixes.', 'You decide.'], mark: 1, sub: 'Issues to the agent, alerts to you.',
      art: (sc, y) => moved(artLanes(sc, retime(at, 'promise', PROMISE(2.1, 3.9, 4.3, 5.5, 6.3, 7.1))), y, { scale: 1.1 }) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['The agent fixes.', 'You decide.'], mark: 1, sub: 'Sentry issues, triaged for you.',
      art: (sc, y) => endArt(sc, y, { question: 'Which issue would you hand an agent first?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 440-470 CSS px wide, so a phone reads the 15 px text; the boxes were
  // measured on the shots (rows at 1440x810 CSS).
  // 01 The playbook
  sc.show('trig-issue-2', start('play'), { fade: 0 }).cut(start('play'), [300, 160, 470, 397]);
  sc.callout(at('play', 0.8), at('play', 3.7), [311, 170, 460, 120], { label: 'the agent\'s playbook', side: 'below' });
  sc.look(at('play', 3.8), [300, 290, 470, 397], { dur: 0.3 });
  sc.callout(at('play', 4.1), at('play', 5.1), [311, 312, 460, 42], { label: 'the trace, from Sentry', side: 'below' });
  sc.callout(at('play', 5.2), at('play', 5.8), [311, 356, 460, 24], { label: 'the frame', side: 'below' });
  sc.callout(at('play', 5.9), end('play') - 0.3, [311, 402, 460, 24], { label: 'a failing test', side: 'below' });

  // 02 It lands
  sc.show('fix-board', start('task'), { fade: 0.3 }).cut(start('task'), [900, 354, 540, 456]);
  sc.callout(at('task', 3.3), at('task', 4.5), 'toast', { label: 'Sentry called the hook', side: 'above' });
  sc.look(at('task', 4.6), [290, 180, 440, 371], { dur: 0.4 });
  sc.callout(at('task', 5.0), end('task') - 0.3, [300, 243, 330, 52], { label: 'a task, at once', side: 'below' });
  sc.show('fix-task', start('payload'), { fade: 0.3 }).cut(start('payload'), [660, 150, 470, 397]);
  sc.callout(at('payload', 1.6), end('payload') - 0.3, [673, 255, 460, 64], { label: 'culprit, 37 events, the link', side: 'below' });

  // 03 Root cause
  sc.show('fix-root', start('root'), { fade: 0.3 }).cut(start('root'), [660, 230, 470, 397]);
  sc.callout(at('root', 0.8), at('root', 3.0), [673, 252, 460, 42], { label: 'the latest event, from Sentry', side: 'above' });
  sc.callout(at('root', 3.1), end('root') - 0.3, [681, 339, 420, 20], { label: 'giftcard.go, line 88', side: 'below' });
  sc.show('fix-test', start('test'), { fade: 0.3 }).cut(start('test'), [660, 240, 470, 397]);
  sc.callout(at('test', 1.3), at('test', 3.6), [673, 300, 460, 114], { label: 'fails like production', side: 'below' });
  sc.callout(at('test', 3.8), end('test') - 0.3, [681, 500, 420, 64], { label: 'then the fix: ok', side: 'below' });

  // 04 You say yes
  sc.show('fix-ask', start('ask'), { fade: 0.3 }).cut(start('ask'), [660, 250, 470, 397]);
  sc.callout(at('ask', 2.0), at('ask', 4.0), [680, 288, 450, 250], { label: 'it asks first', side: 'below' });
  sc.callout(at('ask', 4.1), end('ask') - 0.3, [686, 406, 450, 71], { label: 'the whole command', side: 'above' });
  sc.callout(at('allow', 1.9), at('allow', 3.0), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('allow', 3.1), 'allow');
  sc.show('fix-pr', start('pr'), { fade: 0.3 }).away(at('pr', 0.1)).cut(start('pr'), [660, 420, 470, 397]);
  sc.callout(at('pr', 0.8), at('pr', 2.0), [673, 439, 460, 22], { label: 'the pull request', side: 'above' });
  sc.callout(at('pr', 2.1), at('pr', 4.1), [673, 574, 460, 42], { label: 'Fixes 4F2: Sentry links it', side: 'above' });
  sc.look(at('pr', 4.2), [276, 330, 370, 312], { dur: 0.4 });
  sc.callout(at('pr', 4.7), end('pr') - 0.3, [289, 425, 345, 60], { label: 'done', side: 'below' });

  const on = [[start('play'), end('pr')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / THE PLAYBOOK', 'play', 'play'], ['02 / IT LANDS', 'task', 'payload'], ['03 / ROOT CAUSE', 'root', 'test'], ['04 / YOU SAY YES', 'ask', 'pr']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
