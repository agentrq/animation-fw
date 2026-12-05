// AgentRQ guide video: resolve Dependabot alerts with an AI coding agent, under three minutes.
// It follows the /guidelines/hooks Dependabot guide step by step: the dependabot_alert event and
// its trigger for storefront-api, the github hook registration with dependabot.alert routed, the
// payload URL, GitHub's Add webhook form with Dependabot alerts ticked, then alert #7 (command
// injection in lodash) arriving as a task, the agent's replies with its pull request, and the
// registration's Runs tab. Every AgentRQ screen ran for real on a local AgentRQ v0.22.1: a
// signed dependabot_alert request through the github hook 1.4.0, the trigger's task and the
// agent's replies over MCP. The two GitHub screens are screenshots of GitHub's own pages.
// The captures and their regions are in videos/screens/dependabot-alerts-guide.
// Build: node bin/video.js videos/dependabot-alerts-guide.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, groundStrip, pane, tagChip, from, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'dependabot-alerts-guide.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/dependabot-alerts-guide');

const NAMES = ['claude', 'codex', 'hermes'];
const MX = (i) => 700 + i * 170;
const GREEN = '#86efac';

// ---------------------------------------------------------------- the cards' art

// A row of mono lines in a pane.
function term(s, { x, y, w, h, title, color, lines }) {
  return g({},
    pane(s, { x, y, w, h, title, color }),
    ...lines.map(([text, fill], i) => s.text(text, { x: x + 14, y: y + 50 + i * 22, font: 'mono', size: 13, fill })));
}

// An open alert nobody has time for, getting older.
export function artAlert(s, at) {
  const AGE = [['open 1 day', 2.8], ['open 9 days', 3.7], ['open 23 days', 4.5]];
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 96, title: 'SECURITY · DEPENDABOT #7', color: C.blocked, lines: [['Command Injection in lodash', C.text], ['high · admin-ui/package-lock.json', C.dim]] }), at('hook', 0.7)),
    ...AGE.map(([text, o], i) => from(s, tagChip(s, text, { x: ARTX + i * 175, y: 180, fill: i === 2 ? C.ask : C.card, color: i === 2 ? C.ink : C.text }), at('hook', o))),
    from(s, tagChip(s, 'who has an hour?', { x: ARTX + 150, y: 250, fill: C.blocked, color: C.text }), at('hook', 5.1)));
}

// The promise: an alert becomes a task, the task becomes a pull request.
export function artFlow(s, at) {
  const STEPS = [['dependabot alert', C.card, C.text, 3.8], ['a task for the agent', C.card, C.text, 4.9], ['the fix pull request', GREEN, C.ink, 6.9]];
  return g({},
    from(s, s.text('GITHUB HOOK', { x: ARTX, y: 90, font: 'pixel', size: 13, fill: C.dim }), at('promise', 1.3)),
    ...STEPS.map(([text, fill, color, o], i) => from(s, tagChip(s, text, { x: ARTX + i * 60, y: 110 + i * 58, fill, color }), at('promise', o))),
    from(s, tagChip(s, '4 steps', { x: ARTX + 300, y: 300, fill: C.ask }), at('promise', 7.7)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Hooks, events and triggers', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 560, y: 290, width: 600, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('Which alert would you hand your agent first?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('try-pr', 3.0),
    thumbnail: at('try-pr', 3.0),
    description: 'AgentRQ guide, narrated over real screens of the app: a dependabot_alert event with a trigger for storefront-api, the github hook registered with dependabot.alert routed and its payload URL, GitHub\'s Add webhook form with Dependabot alerts ticked, then alert #7 arriving as a task, the agent\'s pull request and the Runs tab.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('hook')], kicker: 'DEPENDABOT', headline: ['The alert', 'just sits there.'], sub: 'Someone has to find an hour.', art: artAlert },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Alert in.', 'Pull request out.'], sub: 'The github hook hears Dependabot.', art: artFlow },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Review one PR,', 'not every alert.'], sub: 'Dependabot alerts, fixed for you.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { work: [sp('promise', 4.9)], done: [sp('cta', 1)], say: [['zZ', [sp('hook', 2)]]] },
    codex: { ask: [sp('hook', 5.1)], done: [sp('cta', 1.3)] },
    hermes: { done: [sp('promise', 7.2), sp('cta', 1.6)], say: [['zZ', [sp('hook', 1)]]] },
  };
  const hopsAt = (spans) => spans.map(([t0]) => [t0, 16]);
  const crowd = collect(s, () => NAMES.forEach((n, i) => {
    const m = BEHAVE[n];
    mascot(s, { ...mascotByName(n) }, i, { x: MX(i), hops: hopsAt(m.done), ...m });
  }));
  s.add(showDuring(s, g({ transform: `translate(0 ${LIFT})` }, crowd), cardSpans));

  // ------------------------------------------------ screens
  const shots = loadShots(SHOTS);
  const sc = new Screen(s, shots, { safe: { x: 0, y: 0, w: VW, h: BAND } });
  // Measured on the shots (CSS px).
  const INSTR = [664, 174, 720, 48]; // task-new: your instructions
  const ALERT = [664, 224, 720, 134]; // task-new: the alert, six lines
  const CARD = [282, 408, 336, 60]; // board: the new task
  const REPLY1 = [650, 520, 540, 48]; // task-reply: "On it. lodash 4.17.20 ..."
  const REPLY2 = [650, 506, 540, 44]; // task-done: "lodash is now 4.17.21 ..."
  const WHO = [288, 597, 330, 100]; // trigger-2: Who works on it, Agent
  const YOLO = [631, 597, 330, 100]; // trigger-2: YOLO mode off
  const ONCE = [284, 213, 600, 30]; // reg-url: Copy it now, shown only once
  const ROW = [288, 178, 560, 34]; // runs: the newest delivery, Published
  const GH_URL = [86, 254, 884, 36]; // gh-form: Payload URL
  const GH_TYPE = [86, 326, 884, 36]; // gh-form: Content type
  const GH_SECRET = [86, 397, 884, 36]; // gh-form: Secret
  const GH_PICK = [80, 676, 240, 32]; // gh-form: Let me select individual events
  const GH_TICK = [625, 358, 230, 34]; // gh-events: Dependabot alerts, ticked
  const GH_DESC = [664, 390, 580, 74]; // gh-events: the alert actions

  // 01 The event and its trigger
  sc.show('event-new', start('ev-new'), { fade: 0 }).cut(start('ev-new'), 'window');
  sc.look(at('ev-new', 1.2), [270, 10, 1160, 470], { dur: 0.6 });
  sc.callout(at('ev-new', 2.2), at('ev-new', 3.4), 'newbtn', { label: 'New event', side: 'below' });
  sc.callout(at('ev-new', 3.5), at('ev-new', 4.8), 'name', { label: 'dependabot_alert', side: 'below' });
  sc.callout(at('ev-new', 4.9), end('ev-new') - 0.3, 'create', { label: 'Create event', side: 'below' });
  sc.show('trigger', start('ev-trigger'), { fade: 0.3 }).cut(start('ev-trigger'), [270, 10, 1150, 300]);
  sc.callout(at('ev-trigger', 1.5), at('ev-trigger', 2.9), 'tab', { label: 'Triggers', side: 'below' });
  sc.look(at('ev-trigger', 2.9), [270, 200, 1140, 140], { dur: 0.4 });
  sc.callout(at('ev-trigger', 3.4), at('ev-trigger', 4.8), 'ws', { label: 'storefront-api', side: 'below' });
  sc.callout(at('ev-trigger', 4.9), at('ev-trigger', 6.1), 'subject', { label: 'Event subject', side: 'above' });
  sc.callout(at('ev-trigger', 6.2), end('ev-trigger') - 0.3, 'title', { label: 'named after its alert', side: 'below' });
  sc.look(start('ev-body'), [280, 380, 1120, 230], { dur: 0.6 });
  sc.callout(at('ev-body', 1.0), at('ev-body', 4.6), 'body', { label: 'what the agent does', side: 'below' });
  sc.callout(at('ev-body', 4.8), end('ev-body') - 0.3, 'payload', { label: 'Event payload: the alert', side: 'above' });
  sc.show('trigger-2', start('ev-yolo'), { fade: 0.3 }).cut(start('ev-yolo'), [270, 560, 1140, 240]);
  sc.callout(at('ev-yolo', 0.8), at('ev-yolo', 1.8), WHO, { label: 'the agent', side: 'below' });
  sc.callout(at('ev-yolo', 1.9), at('ev-yolo', 4.2), YOLO, { label: 'YOLO off: it asks you', side: 'below' });
    sc.callout(at('ev-yolo', 4.6), at('ev-yolo', 5.4), 'create', { label: 'Create trigger', side: 'above' });
  sc.click(at('ev-yolo', 5.5), 'create');

  // 02 The github hook
  sc.show('reg', start('reg-new'), { fade: 0.3 }).away(at('reg-new', 0.1)).cut(start('reg-new'), 'window');
  sc.look(at('reg-new', 3.2), [280, 10, 1120, 270], { dur: 0.5 });
  sc.callout(at('reg-new', 3.7), at('reg-new', 4.0), 'name', { label: 'a name', side: 'below' });
  sc.callout(at('reg-new', 4.1), at('reg-new', 4.9), 'hook', { label: 'the github hook, 1.4.0', side: 'below' });
  sc.look(at('reg-new', 4.9), [280, 470, 700, 160], { dur: 0.3 });
  sc.callout(at('reg-new', 5.3), end('reg-new') - 0.3, 'secret', { label: 'Generate, then Copy', side: 'right' });
  sc.show('reg-2', start('reg-route'), { fade: 0.3 }).cut(start('reg-route'), [280, 280, 700, 120]);
  sc.callout(at('reg-route', 0.9), at('reg-route', 2.9), 'repo', { label: 'your repository', side: 'below' });
  sc.look(at('reg-route', 2.9), [560, 520, 840, 240], { dur: 0.4 });
  sc.callout(at('reg-route', 3.3), at('reg-route', 5.2), 'route', { label: 'dependabot.alert, routed', side: 'left' });
  sc.callout(at('reg-route', 5.3), at('reg-route', 6.6), 'create', { label: 'Create registration', side: 'above' });
  sc.click(at('reg-route', 6.7), 'create');
  sc.show('reg-url', start('reg-url'), { fade: 0.3 }).away(at('reg-url', 0.1)).cut(start('reg-url'), [270, 120, 1150, 260]);
  sc.callout(at('reg-url', 0.8), at('reg-url', 3.1), 'copy', { label: 'Copy URL, token included', side: 'below' });
  sc.callout(at('reg-url', 3.2), end('reg-url') - 0.3, ONCE, { label: 'shown only once', side: 'below' });

  // 03 The GitHub webhook
  sc.show('gh-form', start('gh-form'), { fade: 0.3 }).cut(start('gh-form'), 'window');
  sc.look(at('gh-form', 3.4), [70, 230, 900, 210], { dur: 0.5 });
  sc.callout(at('gh-form', 3.9), at('gh-form', 4.7), GH_URL, { label: 'the payload URL', side: 'above' });
  sc.callout(at('gh-form', 4.8), at('gh-form', 6.7), GH_TYPE, { label: 'application/json', side: 'above' });
  sc.callout(at('gh-form', 6.8), end('gh-form') - 0.3, GH_SECRET, { label: 'the webhook secret', side: 'below' });
  sc.look(start('gh-events'), [60, 600, 700, 160], { dur: 0.5 });
  sc.callout(at('gh-events', 1.0), at('gh-events', 2.9), GH_PICK, { label: 'individual events', side: 'below' });
  sc.show('gh-events', at('gh-events', 3.0), { fade: 0.3 }).cut(at('gh-events', 3.0), [625, 320, 710, 170]);
  sc.callout(at('gh-events', 3.3), at('gh-events', 4.4), GH_TICK, { label: 'Dependabot alerts', side: 'above' });
  sc.callout(at('gh-events', 4.5), end('gh-events') - 0.3, GH_DESC, { label: 'every alert action', side: 'below' });

  // 04 Try it
  sc.show('board', start('try-board'), { fade: 0.3 }).cut(start('try-board'), 'window');
  sc.look(at('try-board', 3.9), [270, 180, 700, 320], { dur: 0.5 });
  sc.callout(at('try-board', 4.4), end('try-board') - 0.3, CARD, { label: 'GH D#7, in Not started', side: 'right' });
  sc.show('task-new', start('try-task'), { fade: 0.3 }).cut(start('try-task'), [640, 80, 780, 300]);
  sc.callout(at('try-task', 0.8), at('try-task', 2.4), INSTR, { label: 'your instructions', side: 'above' });
  sc.callout(at('try-task', 2.5), end('try-task') - 0.3, ALERT, { label: 'the alert', side: 'below' });
  sc.show('task-reply', start('try-reply'), { fade: 0.3 }).cut(start('try-reply'), [640, 420, 780, 250]);
  sc.callout(at('try-reply', 0.8), end('try-reply') - 0.3, REPLY1, { label: 'the agent, on it', side: 'above' });
  sc.show('task-done', start('try-pr'), { fade: 0.3 }).cut(start('try-pr'), [640, 400, 780, 280]);
  sc.callout(at('try-pr', 0.7), at('try-pr', 2.3), REPLY2, { label: '214 tests pass', side: 'above' });
  sc.callout(at('try-pr', 2.4), at('try-pr', 4.3), 'pr', { label: 'the pull request', side: 'below' });
  sc.callout(at('try-pr', 4.4), end('try-pr') - 0.3, 'links', { label: 'next to the alert', side: 'left' });

  // The Runs tab
  sc.show('runs', start('runs'), { fade: 0.3 }).cut(start('runs'), [270, 20, 1150, 340]);
  sc.callout(at('runs', 1.6), at('runs', 3.4), 'tab', { label: 'Runs', side: 'below' });
  sc.look(at('runs', 3.4), [280, 100, 1130, 240], { dur: 0.4 });
  sc.callout(at('runs', 3.9), at('runs', 5.0), ROW, { label: 'Published: a task', side: 'right' });
  sc.callout(at('runs', 5.1), end('runs') - 0.3, 'list', { label: 'fixed or dismissed: no row', side: 'below' });

  sc.visible([[start('ev-new'), end('runs')]]).build();

  chapterChips(s, [['01 / THE EVENT', 'ev-new', 'ev-yolo'], ['02 / THE HOOK', 'reg-new', 'reg-url'], ['03 / GITHUB', 'gh-form', 'gh-events'],
    ['04 / TRY IT', 'try-board', 'runs']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
