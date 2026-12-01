// The second short of "triage Sentry production errors with an AI agent"
// (videos/sentry-triage.js): about a minute and forty seconds, vertical, told over the same
// real screens. An inventory timeout comes back as a regression; the agent reads the frames,
// finds the earlier fix still holds and the inventory service slow after its own deploy, and
// opens no pull request. Then the critical metric alert's trigger gives a Paged task to a
// human, with push on, and it points to the agent's diagnosis first.
// Build: node bin/video.js videos/shorts/sentry-triage-paged-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artOutage, artLanes } from '../sentry-triage.js';
import { PROMISE } from './sentry-triage-fix-short.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'sentry-triage-paged-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/sentry-triage');

// "Where it broke" comes in on "pages", the timeout chip on "bug" and the diagnosis chip on
// "code". The lanes land on "agent", "issue", "Real", "yes", "Critical" and "you".
const HOOK = { 'reg-pain:0.8': 1.1, 'reg-pain:3.4': 5.3, 'reg-pain:5.8': 6.2 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('paged', 6.0),
    thumbnail: at('paged', 6.0),
    description: 'A vertical short of AgentRQ over real screens of the app: Sentry issue 3K9, an inventory timeout, comes back unresolved and the agent gets a regression; it reads the frames, finds the earlier fix still holds and the inventory service slow after its own deploy, and opens no pull request but names the rollback. A second trigger gives the critical metric alert to a human: push is on, a Paged task lands marked Human at 4.8% checkout errors, and it points to the agent\'s diagnosis first.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'PAGED AT 3 AM', headline: ['Paged at night.', 'Starting at zero.'], mark: 1, sub: 'And the bug is not even yours.',
      art: (sc, y) => moved(artOutage(sc, retime(at, 'hook', HOOK)), y, { scale: 1.1 }) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['The agent reads.', 'You decide.'], mark: 1, sub: 'Issues to the agent, alerts to you.',
      art: (sc, y) => moved(artLanes(sc, retime(at, 'promise', PROMISE(1.3, 2.6, 3.4, 4.5, 5.5, 6.4))), y, { scale: 1.1 }) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['The agent reads.', 'You decide.'], mark: 1, sub: 'Start every page at a decision.',
      art: (sc, y) => endArt(sc, y, { question: 'Which alerts should page you?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 440-470 CSS px wide; boxes measured on the shots (rows at 1440x810 CSS).
  // 01 It comes back
  sc.show('reg-task', start('back'), { fade: 0 }).cut(start('back'), [660, 150, 470, 397]);
  sc.callout(at('back', 0.6), at('back', 3.8), [673, 214, 460, 40], { label: '3K9, back again', side: 'above' });
  sc.callout(at('back', 4.0), end('back') - 0.3, [673, 214, 460, 40], { label: 'unresolved: a regression', side: 'above' });

  // 02 Not your code
  sc.show('reg-reply', start('frames'), { fade: 0.3 }).cut(start('frames'), [660, 230, 470, 397]);
  sc.callout(at('frames', 1.0), at('frames', 3.6), [673, 284, 460, 86], { label: 'the inventory client', side: 'below' });
  sc.callout(at('frames', 3.8), end('frames') - 0.3, [673, 381, 460, 22], { label: 'the fix from #471 holds', side: 'below' });
  sc.look(start('cause'), [660, 370, 470, 397], { dur: 0.4 });
  sc.callout(at('cause', 0.5), at('cause', 2.8), [673, 402, 460, 60], { label: 'their deploy: v3.18.0', side: 'above' });
  sc.callout(at('cause', 2.9), end('cause') - 0.3, [673, 475, 460, 40], { label: 'no PR: roll back, you decide', side: 'below' });

  // 03 Paged, to you
  sc.show('trig-alert', start('human'), { fade: 0.3 }).cut(start('human'), [300, 160, 470, 397]);
  sc.callout(at('human', 0.8), at('human', 3.4), [311, 328, 460, 24], { label: 'a critical metric alert', side: 'below' });
  sc.look(at('human', 3.5), [300, 440, 470, 397], { dur: 0.3 });
  sc.callout(at('human', 3.8), at('human', 5.0), 'who', { label: 'Human', side: 'above' });
  sc.callout(at('human', 5.1), end('human') - 0.3, 'who', { label: 'no agent works on it', side: 'above' });
  sc.show('ws-notify', start('push'), { fade: 0.3 }).cut(start('push'), [540, 330, 470, 397]);
  sc.callout(at('push', 0.9), end('push') - 0.3, 'push', { label: 'Enable Push', side: 'above' });
  sc.show('alert-task', start('paged'), { fade: 0.3 }).cut(start('paged'), [660, 150, 470, 397]);
  sc.callout(at('paged', 0.9), at('paged', 3.8), [673, 234, 460, 22], { label: '4.8%, over the 2% line', side: 'below' });
  sc.show('alert-board', at('paged', 4.0), { fade: 0.3 }).cut(at('paged', 4.0), [276, 150, 370, 312]);
  sc.callout(at('paged', 4.3), end('paged') - 0.3, [292, 278, 334, 50], { label: 'Paged, marked Human', side: 'below' });

  // 04 A head start
  sc.show('alert-task-2', start('head'), { fade: 0.3 }).cut(start('head'), [660, 238, 470, 397]);
  sc.callout(at('head', 0.8), at('head', 3.5), [681, 333, 460, 42], { label: 'read the agent\'s reply first', side: 'below' });
  sc.show('reg-reply', at('head', 3.7), { fade: 0.3 }).cut(at('head', 3.7), [660, 370, 470, 397]);
  sc.callout(at('head', 4.0), end('head') - 0.3, [673, 475, 460, 40], { label: 'a decision, ready', side: 'below' });

  const on = [[start('back'), end('head')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / IT COMES BACK', 'back', 'back'], ['02 / NOT YOUR CODE', 'frames', 'cause'], ['03 / PAGED, TO YOU', 'human', 'paged'], ['04 / A HEAD START', 'head', 'head']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
