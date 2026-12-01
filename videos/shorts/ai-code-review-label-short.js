// A short of "AI code review on every pull request" (videos/ai-code-review.js): about a
// minute and forty seconds, vertical, told over the same real screens. GitHub is connected
// once and only the agent-review label fires; Priya labels #245, a task lands in reviewer,
// the agent replies with three ranked findings (a gift card balance spent twice is the
// critical one), and nothing reaches GitHub until Post review and Allow Once.
// Build: node bin/video.js videos/shorts/ai-code-review-label-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artWait, artFlow } from '../ai-code-review.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'ai-code-review-label-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/ai-code-review');

// The long video's art, timed to this short's words: the waiting pull request on "pull
// request", the next-day review on "day", the three easy findings on "half", "things" and
// "a", and "a machine could catch these" on "machine". The promise's steps land on
// "label", "checks", "ranks" and "finds".
const HOOK = { 'hook:1.9': 0.9, 'hook:4.4': 2.3, 'pain:0.8': 3.9, 'pain:1.7': 4.4, 'pain:3.5': 4.8, 'pain:5.5': 5.2 };
const PROMISE = { 'promise:0.5': 1.3, 'promise:2.5': 3.0, 'promise:4.2': 4.6, 'promise:5': 5.4 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('run-card', 3.4),
    thumbnail: at('run-card', 3.4),
    description: 'A vertical short of AI code review with AgentRQ over real screens of the app: GitHub is connected once and only the agent-review label fires; Priya labels pull request #245 and a task lands in the reviewer workspace; the agent replies with three ranked findings, a gift card balance that two checkouts can spend twice being the critical one; nothing reaches GitHub until Post review and Allow Once, and the review is posted with a comment per finding.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'CODE REVIEW', headline: ['A day to wait.', 'Half was easy.'], mark: 1, sub: 'A machine could catch most of it.',
      art: (sc, y) => moved(artWait(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Label it.', 'Click post.'], mark: 1, sub: 'A ranked first review, in minutes.',
      art: (sc, y) => moved(artFlow(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Label it.', 'Click post.'], mark: 1, sub: 'Posted only when you say so.',
      art: (sc, y) => endArt(sc, y, { question: 'What should your review agent check first?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 420-560 CSS px wide so a phone reads the 15 px text; boxes were
  // measured on the shots (1440x810 CSS).
  // 01 Only one label
  sc.show('hook-form', start('gh-label'), { fade: 0 }).cut(start('gh-label'), [300, 40, 460, 388]);
  sc.callout(at('gh-label', 0.6), at('gh-label', 1.9), 'hook', { label: 'the built-in github hook', side: 'below' });
  sc.look(at('gh-label', 2.0), [300, 440, 460, 388], { dur: 0.4 });
  sc.callout(at('gh-label', 2.5), end('gh-label') - 0.3, [314, 720, 440, 42], { label: 'only agent-review fires', side: 'above' });
  sc.show('hook-routes', start('gh-route'), { fade: 0.3 }).cut(start('gh-route'), [866, 350, 500, 422]);
  sc.callout(at('gh-route', 1.0), at('gh-route', 3.2), [860, 392, 512, 54], { label: 'pr.labeled → review_requested', side: 'above' });
  sc.callout(at('gh-route', 3.4), end('gh-route') - 0.5, 'submit', { label: 'create it', side: 'above' });
  sc.click(end('gh-route') - 0.4, 'submit');

  // 02 Label to task
  sc.show('run-board', start('run-label'), { fade: 0.3 }).away(at('run-label', 0.1)).cut(start('run-label'), [280, 190, 440, 371]);
  sc.callout(at('run-label', 1.0), at('run-label', 3.4), 'row', { label: 'Priya labels #245', side: 'below' });
  sc.look(at('run-label', 3.5), [1010, 620, 420, 230], { dur: 0.4 });
  sc.callout(at('run-label', 3.9), end('run-label') - 0.3, [1040, 688, 330, 50], { label: 'a task, at once', side: 'above' });
  sc.show('run-task', start('run-payload'), { fade: 0.3 }).cut(start('run-payload'), [660, 180, 460, 388]);
  sc.callout(at('run-payload', 1.4), end('run-payload') - 0.3, [676, 205, 440, 76], { label: 'what GitHub sent', side: 'below' });

  // 03 A ranked review
  sc.show('run-card', start('run-card'), { fade: 0.3 }).cut(start('run-card'), [670, 230, 460, 388]);
  sc.callout(at('run-card', 2.4), at('run-card', 4.3), [690, 240, 300, 70], { label: 'three findings, ranked', side: 'below' });
  sc.callout(at('run-card', 4.5), end('run-card') - 0.3, [690, 310, 300, 26], { label: 'the tests pass', side: 'below' });
  sc.look(start('run-critical'), [680, 335, 460, 388], { dur: 0.4 });
  sc.callout(at('run-critical', 0.6), at('run-critical', 4.0), [688, 362, 450, 26], { label: 'critical: no transaction', side: 'above' });
  sc.callout(at('run-critical', 4.2), end('run-critical') - 0.3, [688, 362, 450, 48], { label: '$50, spent twice', side: 'above' });

  // 04 You post it
  sc.look(start('run-post'), [960, 330, 420, 354], { dur: 0.4 });
  sc.callout(at('run-post', 0.9), at('run-post', 2.8), [1185, 535, 172, 37], { label: 'nothing posted yet', side: 'above' });
  sc.click(at('run-post', 3.6), 'post');
  sc.show('run-perm', start('run-perm'), { fade: 0.3 }).away(at('run-perm', 0.1)).cut(start('run-perm'), [670, 400, 460, 388]);
  sc.callout(at('run-perm', 1.4), at('run-perm', 4.0), [686, 444, 440, 56], { label: 'the exact command', side: 'above' });
  sc.callout(at('run-perm', 4.2), at('run-perm', 5.0), 'once', { label: 'Allow Once', side: 'below' });
  sc.click(at('run-perm', 5.1), 'once');
  sc.show('run-done', start('run-done'), { fade: 0.3 }).away(at('run-done', 0.1)).cut(start('run-done'), [660, 420, 460, 388]);
  sc.callout(at('run-done', 1.0), at('run-done', 2.6), [673, 436, 442, 24], { label: 'posted on GitHub', side: 'below' });
  sc.callout(at('run-done', 2.8), end('run-done') - 0.3, [690, 495, 425, 92], { label: 'a comment per finding', side: 'below' });

  const on = [[start('gh-label'), end('run-done')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / ONLY ONE LABEL', 'gh-label', 'gh-route'], ['02 / LABEL TO TASK', 'run-label', 'run-payload'], ['03 / A RANKED REVIEW', 'run-card', 'run-critical'],
    ['04 / YOU POST IT', 'run-post', 'run-done']].map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
