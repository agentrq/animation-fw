// A short of "a long refactor on your dev box, approved from your phone" (videos/long-refactor-phone.js):
// about a minute and a half, vertical, told over the same real screens. The agent waits an hour for one
// push because you are in a meeting; so the shop workspace's agent runs on an enrolled dev box, Always
// Allow lets every go command run on its own, push notifications are on for shop on the phone, and the
// git push that batch one asks for is approved with Allow Once from a 390 by 844 browser.
// Build: node bin/video.js videos/shorts/long-refactor-phone-tap-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artWait, artLanes } from '../long-refactor-phone.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'long-refactor-phone-tap-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/long-refactor-phone');

// The long video's art, timed to this short's words. The agent's ask lands on "asks", "you: in a
// meeting" on "meeting", "still waiting" on "waits" and the lost hour on "an hour". In the promise,
// the dev box comes in on "dev box", the phone on "questions", and the rest by "phone".
const HOOK = { 'hook:5.2': 2.0, 'hook:6.6': 3.5, 'hook:7.4': 5.1, 'pain:1.5': 6.3, 'pain:4.4': 7.0 };
const PROMISE = {
  'promise:1.6': 1.9, [`promise:${1.6 + 0.4}`]: 2.2, 'promise:4.4': 3.1, [`promise:${4.4 + 0.4}`]: 3.4,
  'promise:5.4': 3.8, [`promise:${5.4 + 0.4}`]: 4.0, 'promise:7.8': 4.2, 'promise:9.5': 4.4,
};

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('phone-card', 5.0),
    thumbnail: at('phone-card', 5.0),
    description: 'A vertical short of a long AgentRQ migration approved from a phone, over real screens of the app: the shop workspace\'s agent runs on an enrolled dev box, Always Allow lets every go command run on its own, push is enabled for shop in a phone\'s browser, and the git push that batch one asks for is approved with Allow Once on the phone.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'MINUTE 40', headline: ['The agent asks.', 'Nobody answers.'], mark: 1, sub: 'An hour lost to one Enter key.',
      art: (sc, y) => moved(artWait(sc, retime(at, 'hook', HOOK)), y, { scale: 1.1 }) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['The box works.', 'You tap.'], mark: 1, sub: 'A dev box, safe rules, your phone.',
      art: (sc, y) => moved(artLanes(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Long jobs.', 'A few taps.'], mark: 1, sub: 'The questions come to your pocket.',
      art: (sc, y) => endArt(sc, y, { question: 'What would you run while you are away?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 350-420 CSS px wide, so a phone reads the 13-15 px text; the boxes were
  // measured on the shots (1440x810 CSS; the phone screens sit at x 553-904).
  // 01 On a dev box
  sc.show('machines-online', start('box-online'), { fade: 0 }).cut(start('box-online'), [280, 30, 440, 371]);
  sc.callout(at('box-online', 0.7), at('box-online', 2.5), [285, 36, 200, 40], { label: 'Machines', side: 'right' });
  sc.callout(at('box-online', 2.8), at('box-online', 4.0), [289, 121, 420, 200], { label: 'devbox, online', side: 'below' });
  sc.callout(at('box-online', 4.2), at('box-online', 5.3), [300, 215, 400, 70], { label: 'CPU and memory', side: 'below' });
  sc.callout(at('box-online', 5.5), end('box-online') - 0.3, [289, 121, 420, 200], { label: 'it stays on', side: 'below' });
  sc.show('start-form', start('box-start'), { fade: 0.3 }).cut(start('box-start'), [715, 170, 420, 354]);
  sc.callout(at('box-start', 2.1), at('box-start', 3.2), 'what', { label: 'Claude Code', side: 'below' });
  sc.callout(at('box-start', 3.3), at('box-start', 4.1), 'devbox', { label: 'on devbox', side: 'below' });
  sc.click(at('box-start', 3.7), 'devbox');
  sc.look(at('box-start', 4.2), [930, 330, 420, 354], { dur: 0.4 });
  sc.callout(at('box-start', 4.7), at('box-start', 5.5), [936, 400, 410, 100], { label: 'Opus, high effort', side: 'above' });
  sc.callout(at('box-start', 5.6), end('box-start') - 0.3, 'start', { label: 'Start an agent', side: 'above' });
  sc.click(at('box-start', 6.3), 'start');

  // 02 Only risky asks
  sc.show('b1-ask', start('rule-ask'), { fade: 0.3 }).away(at('rule-ask', 0.1)).cut(start('rule-ask'), [676, 320, 420, 354]);
  sc.callout(at('rule-ask', 1.2), at('rule-ask', 3.6), [686, 459, 410, 41], { label: 'go build asks', side: 'above' });
  sc.callout(at('rule-ask', 3.8), end('rule-ask') - 0.3, 'always', { label: 'Always Allow', side: 'below' });
  sc.click(at('rule-ask', 4.6), 'always');
  sc.show('automations', start('rule-list'), { fade: 0.3 }).away(at('rule-list', 0.1)).cut(start('rule-list'), [540, 190, 420, 354]);
  sc.callout(at('rule-list', 0.8), at('rule-list', 2.2), 'go', { label: 'every go command', side: 'right' });
  sc.callout(at('rule-list', 2.3), at('rule-list', 3.2), 'gofmt', { label: 'and gofmt', side: 'right' });
  sc.callout(at('rule-list', 3.4), end('rule-list') - 0.3, [556, 416, 394, 92], { label: 'YOLO off: the rest ask', side: 'above' });

  // 03 From your phone
  sc.show('phone-notif', start('phone-push'), { fade: 0.3 }).cut(start('phone-push'), [553, 25, 351, 296]);
  sc.callout(at('phone-push', 0.9), at('phone-push', 2.9), [575, 42, 300, 30], { label: 'AgentRQ, on your phone', side: 'below' });
  sc.callout(at('phone-push', 3.2), at('phone-push', 4.9), [575, 205, 320, 110], { label: 'shop\'s notifications', side: 'above' });
  sc.look(at('phone-push', 5.0), [553, 300, 351, 296], { dur: 0.3 });
  sc.callout(at('phone-push', 5.4), end('phone-push') - 0.3, 'push', { label: 'Enable Push', side: 'below' });
  sc.click(at('phone-push', 5.8), 'push');
  sc.show('phone-list', start('phone-ask'), { fade: 0.3 }).away(at('phone-ask', 0.1)).cut(start('phone-ask'), [553, 140, 351, 296]);
  sc.callout(at('phone-ask', 0.7), at('phone-ask', 3.8), 'task', { label: 'batch 1 asks to push', side: 'below' });
  sc.callout(at('phone-ask', 4.0), at('phone-ask', 5.2), [572, 176, 14, 14], { label: 'yellow: Needs input', side: 'right' });
  sc.callout(at('phone-ask', 5.4), end('phone-ask') - 0.3, 'task', { label: 'your phone buzzes', side: 'below' });
  sc.click(at('phone-card', 0.9), 'task');
  sc.show('phone-ask', at('phone-card', 1.3), { fade: 0.3 }).away(at('phone-card', 1.4)).cut(at('phone-card', 1.3), [553, 240, 351, 296]);
  sc.callout(at('phone-card', 1.9), at('phone-card', 3.7), 'why', { label: 'why it asks', side: 'above' });
  sc.callout(at('phone-card', 3.9), end('phone-card') - 0.3, 'cmd', { label: 'the exact command', side: 'above' });
  sc.look(start('phone-allow'), [553, 290, 351, 296], { dur: 0.4 });
  sc.callout(at('phone-allow', 0.6), at('phone-allow', 1.7), 'once', { label: 'Allow Once', side: 'below' });
  sc.click(at('phone-allow', 1.2), 'once');
  sc.show('phone-allowed', at('phone-allow', 1.9), { fade: 0.3 }).away(at('phone-allow', 2.0)).cut(at('phone-allow', 1.9), [553, 330, 351, 296]);
  sc.callout(at('phone-allow', 2.2), at('phone-allow', 4.5), [575, 526, 300, 18], { label: 'git push ran, it goes on', side: 'above' });
  sc.show('phone-ask', at('phone-allow', 4.6), { fade: 0.3 }).cut(at('phone-allow', 4.6), [553, 290, 351, 296]);
  sc.callout(at('phone-allow', 4.9), end('phone-allow') - 0.3, 'deny', { label: 'Deny: it doesn\'t run', side: 'below' });

  const on = [[start('box-online'), end('phone-allow')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / ON A DEV BOX', 'box-online', 'box-start'], ['02 / ONLY RISKY ASKS', 'rule-ask', 'rule-list'], ['03 / FROM YOUR PHONE', 'phone-push', 'phone-allow']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
