// The short of "announce every feature release with event-driven agents"
// (videos/feature-release-events.js): about a minute and forty seconds, vertical, told over
// the same real screens. The founder tells the supervisor the job once and it wires three
// workspaces, three events and a trigger on each; the founder routes GitHub's push to
// code_changed; a Stripe bump stops at release-scout and gift cards fire feature_released;
// the blog agent publishes the post and hands off to social, whose X thread waits for
// Allow Once.
// Build: node bin/video.js videos/shorts/feature-release-events-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artWeek, artChain } from '../feature-release-events.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'feature-release-events-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/feature-release-events');

// The long video's art, timed to this short's words. The week's days come in as it is
// (unmapped offsets keep their own time); the two "someday" chips land on "post" and
// "thread", and "nobody hears about it" on "nobody". The chain's events land on "Every
// push", "event" and "agents", and Allow Once on "there".
const HOOK = { 'hook:4.5': 4.2, 'hook:5.8': 4.8, 'pain:4.6': 3.2 };
const PROMISE = { 'promise:2.4': 2.4, 'promise:4.4': 3.6, 'promise:6.6': 4.2, 'promise:8.5': 5.2 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('x-ask', 3.8),
    thumbnail: at('x-ask', 3.8),
    description: 'A vertical short of event-driven AgentRQ agents over real screens of the app: a solo founder tells the supervisor the job once and it makes three workspaces, three events and a trigger on each; GitHub\'s push is routed to code_changed; a Stripe bump stops at release-scout and a gift cards push fires feature_released; the blog agent publishes the launch post and hands off to social, whose four-post X thread waits for Allow Once.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'SHIPPED, NOT ANNOUNCED', headline: ['Shipped Tuesday.', 'Told nobody.'], mark: 1, sub: 'The post and the thread wait.',
      art: (sc, y) => moved(artWeek(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['You ship.', 'They announce.'], mark: 1, sub: 'One event hands off to the next.',
      art: (sc, y) => moved(artChain(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['You ship.', 'They announce.'], mark: 1, sub: 'Every feature, told for you.',
      art: (sc, y) => endArt(sc, y, { question: 'What would you hang on your next push?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 400-470 CSS px wide so a phone reads the agents' 15 px text; the boxes
  // were measured on the shots (rows at 1440x810 CSS).
  // 01 Tell the supervisor
  sc.show('sup-ask', start('sup-ask'), { fade: 0 }).cut(start('sup-ask'), [330, 205, 400, 338]);
  sc.callout(at('sup-ask', 0.6), at('sup-ask', 2.8), [340, 262, 385, 60], { label: 'the job, in plain words', side: 'below' });
  sc.look(at('sup-ask', 2.9), [880, 190, 400, 338], { dur: 0.4 });
  sc.callout(at('sup-ask', 3.2), at('sup-ask', 4.3), [885, 270, 390, 18], { label: 'check every push to main', side: 'below' });
  sc.look(at('sup-ask', 4.4), [620, 200, 400, 338], { dur: 0.4 });
  sc.callout(at('sup-ask', 4.8), end('sup-ask') - 0.3, [690, 290, 325, 18], { label: 'then the post and the thread', side: 'below' });
  sc.show('sup-reply', start('sup-card'), { fade: 0.3 }).cut(start('sup-card'), [670, 318, 470, 397]);
  sc.callout(at('sup-card', 0.8), at('sup-card', 3.7), [683, 368, 455, 92], { label: 'a trigger on each', side: 'below' });
  sc.callout(at('sup-card', 3.9), end('sup-card') - 0.3, [683, 340, 310, 26], { label: 'on a card', side: 'right' });

  // 02 Connect GitHub
  sc.show('hook-form', start('gh-route'), { fade: 0 }).cut(start('gh-route'), [96, 260, 520, 440]);
  sc.callout(at('gh-route', 0.6), at('gh-route', 2.2), 'hook', { label: 'the built-in github hook', side: 'below' });
  sc.show('hook-route', at('gh-route', 2.3), { fade: 0.3 }).cut(at('gh-route', 2.3), [1000, 560, 400, 338]);
  sc.callout(at('gh-route', 2.5), at('gh-route', 4.0), [1040, 604, 326, 40], { label: 'push → code_changed', side: 'above' });
  sc.callout(at('gh-route', 4.1), end('gh-route') - 0.5, 'submit', { label: 'create it', side: 'below' });
  sc.click(end('gh-route') - 0.4, 'submit');

  // 03 Is it a feature?
  sc.show('scout-skip', start('scout-skip'), { fade: 0.3 }).away(at('scout-skip', 0.1)).cut(start('scout-skip'), [660, 120, 400, 338]);
  sc.callout(at('scout-skip', 0.7), at('scout-skip', 3.2), [663, 148, 390, 16], { label: 'dependabot: 2 commits', side: 'below' });
  sc.callout(at('scout-skip', 3.4), end('scout-skip') - 0.3, [673, 250, 385, 43], { label: 'not a feature: nothing published', side: 'below' });
  sc.show('scout-yes', start('scout-yes'), { fade: 0.3 }).cut(start('scout-yes'), [660, 120, 400, 338]);
  sc.callout(at('scout-yes', 0.8), at('scout-yes', 2.6), [663, 148, 390, 16], { label: 'Ada pushed 3 commits', side: 'below' });
  sc.callout(at('scout-yes', 2.7), end('scout-yes') - 0.3, [673, 250, 385, 43], { label: 'yes: feature_released', side: 'below' });

  // 04 The launch post
  sc.show('blog-task', start('blog-task'), { fade: 0.3 }).cut(start('blog-task'), [660, 215, 400, 338]);
  sc.callout(at('blog-task', 0.7), at('blog-task', 3.3), [673, 250, 385, 43], { label: 'the post, drafted', side: 'below' });
  sc.callout(at('blog-task', 3.4), end('blog-task') - 0.3, [673, 349, 385, 43], { label: 'live, then blog_published', side: 'below' });

  // 05 You approve it
  sc.show('x-done', start('x-thread'), { fade: 0.3 }).cut(start('x-thread'), [660, 200, 460, 388]);
  sc.callout(at('x-thread', 1.0), end('x-thread') - 0.3, [673, 250, 445, 150], { label: 'four posts, first', side: 'below' });
  sc.show('x-ask', start('x-ask'), { fade: 0.3 }).cut(start('x-ask'), [668, 330, 470, 397]);
  sc.callout(at('x-ask', 0.8), at('x-ask', 2.6), [673, 344, 460, 243], { label: 'it asks before it posts', side: 'below' });
  sc.callout(at('x-ask', 2.7), at('x-ask', 4.8), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('x-ask', 5.0), 'allow');
  sc.show('x-done', start('x-done'), { fade: 0.3 }).away(at('x-done', 0.1)).cut(start('x-done'), [660, 330, 460, 388]);
  sc.callout(at('x-done', 1.0), end('x-done') - 0.3, [673, 442, 445, 43], { label: 'four of four, posted', side: 'above' });

  const on = [[start('sup-ask'), end('x-done')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / TELL THE SUPERVISOR', 'sup-ask', 'sup-card'], ['02 / CONNECT GITHUB', 'gh-route', 'gh-route'], ['03 / IS IT A FEATURE', 'scout-skip', 'scout-yes'],
    ['04 / THE LAUNCH POST', 'blog-task', 'blog-task'], ['05 / YOU APPROVE IT', 'x-thread', 'x-done']].map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
