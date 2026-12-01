// A short of "a long refactor on your dev box, approved from your phone" (videos/long-refactor-phone.js):
// about a minute and a half, vertical, told over the same real screens. A six hour migration in one
// prompt drifts; so the plan is a Pano doc of six batches, each assigned to the shop workspace as a
// task that names the doc, the agent keeps one progress card per batch, a reply mid-batch adds a rule
// it follows at once, and the plan ticks itself from three of six to six of six.
// Build: node bin/video.js videos/shorts/long-refactor-phone-plan-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artBatches, artTicks } from '../long-refactor-phone.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'long-refactor-phone-plan-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/long-refactor-phone');

// The long video's art, timed to this short's words. The one-prompt bubble lands on "migration",
// "drifts" on "drifted" and the four batches after it. In the promise, the six boxes tick on "Each
// batch is a task", and "ticked by the tasks" on "ticks itself".
const HOOK = { 'plan-pain:0.9': 1.7, 'plan-pain:2.2': 4.8, ...Object.fromEntries([0, 1, 2, 3].map((i) => [`plan-pain:${2.8 + i * 0.5}`, 5.4 + i * 0.5])) };
const PROMISE = { ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`done-pain:${1.2 + i * 0.4}`, 3.0 + i * 0.3])), 'done-pain:3.6': 4.9 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('done-mid', 2.5),
    thumbnail: at('done-mid', 2.5),
    description: 'A vertical short of a long AgentRQ migration planned as a Pano doc, over real screens of the app: six batches written as a checklist, each assigned to the shop workspace as a task that names the doc, one progress card per batch updated in place, a reply mid-batch that adds a rule the agent follows at once, and the plan ticking itself from three of six to six of six.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'ONE PROMPT, SIX HOURS', headline: ['One prompt,', 'six hours.'], mark: 1, sub: 'By hour three, it drifts.',
      art: (sc, y) => moved(artBatches(sc, retime(at, 'hook', HOOK)), y, { scale: 1.1 }) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Six batches.', 'It ticks itself.'], mark: 1, sub: 'A Pano doc, one task per batch.',
      art: (sc, y) => moved(artTicks(sc, retime(at, 'promise', PROMISE)), y, { scale: 1.1 }) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['One plan.', 'Six tasks.'], mark: 1, sub: 'The plan tracks itself.',
      art: (sc, y) => endArt(sc, y, { question: 'What job would you split into batches?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 420 CSS px wide, so a phone reads the 13-15 px text; the boxes were measured
  // on the shots (1440x810 CSS).
  // 01 The plan is a doc
  sc.show('pano-plan', start('plan-doc'), { fade: 0 }).cut(start('plan-doc'), [320, 140, 420, 354]);
  sc.callout(at('plan-doc', 0.8), at('plan-doc', 2.4), [330, 150, 400, 115], { label: 'the plan, as a doc', side: 'below' });
  sc.callout(at('plan-doc', 2.7), at('plan-doc', 4.5), [330, 364, 400, 110], { label: 'the rules for every batch', side: 'above' });
  sc.look(at('plan-doc', 4.6), [320, 400, 420, 354], { dur: 0.4 });
  sc.callout(at('plan-doc', 5.1), end('plan-doc') - 0.3, [330, 511, 400, 184], { label: 'six batches, a checklist', side: 'above' });
  sc.show('pano-menu', start('plan-assign'), { fade: 0.3 }).cut(start('plan-assign'), [300, 440, 420, 354]);
  sc.callout(at('plan-assign', 0.8), at('plan-assign', 2.2), 'dots', { label: 'hover, then ⋮', side: 'above' });
  sc.click(at('plan-assign', 2.0), 'dots');
  sc.callout(at('plan-assign', 2.6), at('plan-assign', 4.0), 'shop', { label: 'Assign to: shop', side: 'right' });
  sc.click(at('plan-assign', 3.8), 'shop');
  sc.show('pano-assigned', at('plan-assign', 4.2), { fade: 0.3 }).away(at('plan-assign', 4.3)).cut(at('plan-assign', 4.2), [520, 420, 420, 354]);
  sc.callout(at('plan-assign', 4.6), end('plan-assign') - 0.3, 'chip', { label: 'a task in shop', side: 'below' });
  sc.show('task-desc', start('plan-read'), { fade: 0.3 }).cut(start('plan-read'), [670, 150, 420, 354]);
  sc.callout(at('plan-read', 0.8), end('plan-read') - 0.3, [676, 228, 412, 43], { label: 'read the doc with the pano tool', side: 'below' });

  // 02 See and steer
  sc.show('b2-card', start('steer-card'), { fade: 0.3 }).cut(start('steer-card'), [680, 232, 420, 354]);
  sc.callout(at('steer-card', 1.8), at('steer-card', 3.7), [690, 270, 410, 92], { label: 'one card, updated in place', side: 'above' });
  sc.callout(at('steer-card', 3.9), at('steer-card', 5.7), [690, 380, 410, 85], { label: 'done, running, queued', side: 'above' });
  sc.callout(at('steer-card', 5.9), end('steer-card') - 0.3, [690, 487, 410, 21], { label: 'the tests so far', side: 'below' });
  sc.show('b2-steer', start('steer-reply'), { fade: 0.3 }).cut(start('steer-reply'), [680, 380, 420, 354]);
  sc.callout(at('steer-reply', 1.0), at('steer-reply', 2.9), [757, 417, 81, 14], { label: 'your reply', side: 'above' });
  sc.callout(at('steer-reply', 3.1), end('steer-reply') - 0.3, [757, 432, 400, 40], { label: 'old invoices keep v1 rounding', side: 'below' });
  sc.show('b2-ack', start('steer-ack'), { fade: 0.3 }).cut(start('steer-ack'), [670, 390, 420, 354]);
  sc.callout(at('steer-ack', 0.4), at('steer-ack', 1.7), [756, 411, 334, 43], { label: 'your reply', side: 'above' });
  sc.callout(at('steer-ack', 1.9), at('steer-ack', 3.6), [673, 520, 417, 40], { label: 'old rounding, and a test', side: 'below' });
  sc.callout(at('steer-ack', 3.8), end('steer-ack') - 0.3, [673, 563, 300, 20], { label: 'redoes those two files', side: 'below' });

  // 03 It ticks itself
  sc.show('pano-mid', start('done-mid'), { fade: 0.3 }).cut(start('done-mid'), [320, 128, 420, 354]);
  sc.callout(at('done-mid', 1.9), at('done-mid', 3.6), [330, 214, 384, 33], { label: '3 of 6, counted for you', side: 'below' });
  sc.look(at('done-mid', 3.7), [320, 480, 420, 354], { dur: 0.4 });
  sc.callout(at('done-mid', 4.3), end('done-mid') - 0.3, [330, 522, 400, 26], { label: 'ticked by itself', side: 'above' });
  sc.show('pano-done', start('done-all'), { fade: 0.3 }).cut(start('done-all'), [320, 128, 420, 354]);
  sc.callout(at('done-all', 0.8), at('done-all', 2.4), [330, 214, 384, 33], { label: '6 of 6', side: 'below' });
  sc.look(at('done-all', 2.5), [320, 480, 420, 354], { dur: 0.3 });
  sc.callout(at('done-all', 2.9), end('done-all') - 0.3, [330, 525, 400, 179], { label: 'every task done', side: 'above' });

  const on = [[start('plan-doc'), end('done-all')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / THE PLAN IS A DOC', 'plan-doc', 'plan-read'], ['02 / SEE AND STEER', 'steer-card', 'steer-ack'], ['03 / IT TICKS ITSELF', 'done-mid', 'done-all']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
