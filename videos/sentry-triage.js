// AgentRQ tutorial video: triage Sentry production errors with an AI agent, about six and a half
// minutes. An error-triage workspace works in the storefront-api checkout. A trigger on
// sentry_issue_created gives its agent every new Sentry issue; a trigger on
// sentry_metric_alert_critical gives critical alerts to a human. The sentry hook checks the Client
// Secret and routes issue.created, issue.unresolved and metric_alert.critical. Then a gift card
// panic becomes a failing test and a pull request after Allow Once, an inventory regression gets a
// diagnosis and no pull request, and the critical alert lands as a task marked Human. Everything on
// screen ran for real on a local AgentRQ: Sentry-signed webhooks through the hook, the triggers'
// tasks, the agent's replies and permission requests over MCP, and Allow Once clicked in the
// browser. The captures and their regions are in videos/screens/sentry-triage.
// Build: node bin/video.js videos/sentry-triage.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, groundStrip, pane, bubbleLine, tagChip, from, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'sentry-triage.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/sentry-triage');

// error-triage's agent, and two more on the ground.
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

// A new issue nobody opens, while its count climbs.
export function artIssue(s, at) {
  const COUNT = [['02:00', '1 event', 0.7], ['09:00', '12 events', 4.0], ['12:00', '37 events', 6.0]];
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 96, title: 'SENTRY · NEW ISSUE', color: C.blocked, lines: [['STOREFRONT-API-4F2', C.text], ['runtime error: nil pointer dereference', C.dim]] }), at('hook', 0.7)),
    ...COUNT.map(([time, n, o], i) => from(s, tagChip(s, `${time} · ${n}`, { x: ARTX + i * 190, y: 180, fill: i === 2 ? C.ask : C.card, color: i === 2 ? C.ink : C.text }), at('hook', o))),
    from(s, tagChip(s, 'opened by: nobody', { x: ARTX + 120, y: 236, fill: C.blocked, color: C.text }), at('hook', 7.2)),
    from(s, tagChip(s, '1 hour per issue', { x: ARTX, y: 300, fill: C.card, color: C.text }), at('pain', 1.8)),
    from(s, tagChip(s, 'pager at 3 am', { x: ARTX + 240, y: 300, fill: C.ask }), at('pain', 7.5)));
}

// The promise: issues to the agent, critical alerts to you.
export function artLanes(s, at) {
  const lane = (y, label, steps, o) => g({},
    from(s, s.text(label, { x: ARTX, y, font: 'pixel', size: 13, fill: C.dim }), at('promise', o)),
    ...steps.map(([text, fill, color, dx, d]) => from(s, tagChip(s, text, { x: ARTX + dx, y: y + 16, fill, color }), at('promise', o + d))));
  return g({},
    lane(90, 'NEW ISSUE', [['agent: the frame', C.card, C.text, 0, 1.6], ['a failing test', C.card, C.text, 190, 2.6], ['fix PR, after your yes', GREEN, C.ink, 360, 3.8]], 3.4),
    lane(230, 'CRITICAL ALERT', [['a task for you', C.ask, C.ink, 0, 0.6]], 8.9));
}

// Stack traces pasted into a chat, by hand.
function artChat(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 470, h: 140, title: 'CHAT', color: C.dim, lines: [['panic: runtime error ...', C.dim], ['goroutine 41 [running]:', C.dim], ['checkout.(*Service).Apply...', C.dim]] }), at('trig-pain', 0.8)),
    from(s, tagChip(s, 'not a process', { x: ARTX + 300, y: 230, fill: C.blocked, color: C.text }), at('trig-pain', 3.4)),
    from(s, tagChip(s, 'a workspace: error-triage', { x: ARTX + 40, y: 300, fill: GREEN }), at('trig-pain', 5.0)));
}

// One address, and a signature only Sentry can make.
function artCaller(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 120, title: 'POST /hooks/in/…', color: C.text, lines: [['Sentry-Hook-Resource: issue', C.text], ['Sentry-Hook-Signature: 9f2c41…', GREEN]] }), at('conn-pain', 0.9)),
    from(s, tagChip(s, 'one address', { x: ARTX + 40, y: 220, fill: C.card, color: C.text }), at('conn-pain', 2.0)),
    from(s, tagChip(s, 'signed with your Client Secret', { x: ARTX + 120, y: 290, fill: C.ask }), at('conn-pain', 4.0)));
}

// An inbox of alerts nobody reads.
function artInbox(s, at) {
  const R = ['[Sentry] New issue: STOREFRONT-API-4F2', '[Sentry] New issue: STOREFRONT-API-4E7', '[Sentry] Regression: STOREFRONT-API-3K9'];
  return g({},
    ...R.map((r, i) => from(s, g({},
      el('rect', { x: ARTX, y: 70 + i * 62, width: 520, height: 48, fill: C.panel, stroke: C.line, 'stroke-width': 2, class: 'px' }),
      el('rect', { x: ARTX + 14, y: 88 + i * 62, width: 10, height: 10, fill: C.ask, class: 'px' }),
      s.text(r, { x: ARTX + 36, y: 99 + i * 62, font: 'mono', size: 13, fill: C.text })), at('fix-pain', 0.9 + i * 0.6))),
    from(s, tagChip(s, 'unread', { x: ARTX + 180, y: 290, fill: C.blocked, color: C.text }), at('fix-pain', 3.7)));
}

// The bug is in someone else's service.
export function artOutage(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 500, h: 120, title: 'WHERE IT BROKE', color: C.text, lines: [['storefront-api   fix from #471 holds', GREEN], ['inventory-svc    v3.18.0, slow', C.blocked]] }), at('reg-pain', 0.8)),
    from(s, tagChip(s, 'a longer timeout? worse', { x: ARTX + 60, y: 220, fill: C.blocked, color: C.text }), at('reg-pain', 3.4)),
    from(s, tagChip(s, 'a diagnosis, no pull request', { x: ARTX + 150, y: 290, fill: GREEN }), at('reg-pain', 5.8)));
}

// A task that never came: where to look.
function artMissing(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 80, w: 470, text: 'Sentry fired. Where is my task?', you: true }), at('log-pain', 1.0)),
    from(s, tagChip(s, 'Deliveries: every request', { x: ARTX + 60, y: 200, fill: GREEN }), at('log-pain', 3.1)),
    from(s, tagChip(s, 'and what became of it', { x: ARTX + 180, y: 270, fill: C.card, color: C.text }), at('log-pain', 4.0)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Hooks, events and triggers', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 560, y: 290, width: 600, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('Which Sentry issue would you hand an agent first?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('fix-allow', 2.9),
    thumbnail: at('fix-allow', 2.9),
    description: 'AgentRQ tutorial, narrated over real screens of the app: an error-triage workspace in the storefront-api checkout; a trigger on sentry_issue_created for its agent and one on sentry_metric_alert_critical for a human; the sentry hook with the Client Secret, one project and three routes; a gift card panic becomes a failing test and a pull request after Allow Once, an inventory regression gets a diagnosis and no pull request, a critical alert lands as a task marked Human, and Deliveries show the duplicate and the bad signature.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('pain')], kicker: 'SENTRY AT 2 AM', headline: ['37 events.', 'Nobody looked.'], sub: 'Every issue needs the same hour.', art: artIssue },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['The agent fixes.', 'You decide.'], sub: 'Issues to the agent, alerts to you.', art: artLanes },
    { span: [start('trig-pain'), end('trig-pain')], kicker: '01 / TWO TRIGGERS', headline: ['Pasting traces', 'into a chat.'], sub: 'Give errors a workspace.', art: artChat },
    { span: [start('conn-pain'), end('conn-pain')], kicker: '02 / CONNECT SENTRY', headline: ['One address.', 'One secret.'], sub: 'Proof that it is really Sentry.', art: artCaller },
    { span: [start('fix-pain'), end('fix-pain')], kicker: '03 / ISSUE TO FIX PR', headline: ['A trace in', 'an inbox.'], sub: 'Fixes nothing until someone reads it.', art: artInbox },
    { span: [start('reg-pain'), end('reg-pain')], kicker: '04 / NOT YOUR BUG', headline: ['Not every error', 'is in your code.'], sub: 'Some need a diagnosis, not a PR.', art: artOutage },
    { span: [start('log-pain'), end('log-pain')], kicker: '05 / EVERY DELIVERY', headline: ['No task?', 'Know why.'], sub: 'Every request Sentry sent, on record.', art: artMissing },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['The agent fixes.', 'You decide.'], sub: 'Sentry issues, triaged for you.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  // The three agents stand under every card and react to its story.
  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { work: [sp('fix-pain', 3.7)], done: [sp('promise', 6.5), sp('cta', 1)], say: [['zZ', [sp('hook', 2)]]] },
    codex: { ask: [sp('conn-pain', 4.0)], done: [sp('cta', 1.3)], work: [sp('trig-pain', 3.4)], say: [['?', [sp('log-pain', 1.5)]]] },
    hermes: { ask: [sp('pain', 7.5), sp('reg-pain', 3.4)], done: [sp('promise', 9.5), sp('cta', 1.6)], say: [['zZ', [sp('pain', 1)]]] },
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
  const TASK = [650, 80, 760, 330]; // a task: title and description
  const TOASTS = [880, 620, 545, 190]; // the corner where a toast comes in
  const BOARD = [280, 107, 600, 250]; // the task list
  // Measured on the shots (CSS px).
  const HOOKS_TAB = [355, 120, 75, 30]; // events: the Hooks tab
  const STEPS = [300, 385, 720, 184]; // trig-issue-2: steps 1 to 7, left part
  const FETCH = [311, 312, 690, 40]; // step 1: the latest event from Sentry's API
  const FRAME = [311, 356, 690, 22]; // step 2: the frame
  const TEST = [311, 402, 690, 22]; // step 4: a failing test
  const FIXES = [311, 448, 690, 22]; // step 6: "Fixes <short id>"
  const ALERT_BODY = [311, 318, 700, 252]; // trig-alert: the instructions, left part
  const FAQ = [673, 315, 500, 80]; // fix-task: the FAQ under the payload
  const ROOT = [673, 410, 718, 78]; // fix-root: the commit and why it panics
  const ASK_CARD = [676, 286, 714, 256]; // fix-ask: the Authorization Required card
  const RAN = [686, 615, 620, 22]; // fix-allowed: "Ran gh pr create ..."
  const DESC = [673, 572, 718, 40]; // fix-pr: "Its description starts with Fixes ..."
  const HOLDS = [673, 386, 718, 70]; // reg-reply: the earlier fix holds, the deploy
  const ALERT = [673, 212, 640, 108]; // alert-task: what crossed the threshold
  const HUMAN_CARD = [292, 266, 334, 66]; // alert-board: the Paged task, HUMAN
  const ROW = (y) => [306, y, 420, 36]; // log-list: a delivery's status and event
  const ROUTES = [848, 298, 526, 82]; // log-list: the three routes

  // 01 Two triggers
  sc.show('ws-general', start('trig-ws'), { fade: 0 }).cut(start('trig-ws'), 'window');
  sc.look(at('trig-ws', 0.5), [530, 175, 850, 260], { dur: 0.7 });
  sc.callout(at('trig-ws', 1.4), at('trig-ws', 3.1), 'name', { label: 'error-triage', side: 'below' });
  sc.callout(at('trig-ws', 3.2), at('trig-ws', 6.4), 'workdir', { label: 'the service\'s checkout', side: 'below' });
  sc.show('ws-yolo', at('trig-ws', 6.6), { fade: 0.3 }).cut(at('trig-ws', 6.6), [530, 470, 850, 160]);
  sc.callout(at('trig-ws', 7.0), end('trig-ws') - 0.3, 'yolo', { label: 'YOLO mode: off', side: 'above' });
  sc.show('events', start('trig-event'), { fade: 0.3 }).cut(start('trig-event'), 'window');
  sc.look(at('trig-event', 0.5), [270, 20, 1150, 300], { dur: 0.7 });
  sc.callout(at('trig-event', 1.6), at('trig-event', 3.9), 'issue', { label: 'sentry_issue_created', side: 'below' });
  sc.show('trig-issue', at('trig-event', 4.0), { fade: 0.3 }).cut(at('trig-event', 4.0), [290, 436, 1100, 130]);
  sc.callout(at('trig-event', 4.3), at('trig-event', 6.1), 'ws', { label: 'error-triage gets the task', side: 'below' });
  sc.callout(at('trig-event', 6.2), end('trig-event') - 0.3, 'title', { label: 'Triage {{EVENT_SUBJECT}}', side: 'below' });
  sc.show('trig-issue-2', start('trig-steps'), { fade: 0.3 }).cut(start('trig-steps'), [290, 150, 1100, 420]);
  sc.callout(at('trig-steps', 0.6), at('trig-steps', 2.5), 'body', { label: 'the agent\'s playbook', side: 'below' });
  sc.look(at('trig-steps', 2.5), STEPS, { dur: 0.3 });
  sc.callout(at('trig-steps', 2.8), at('trig-steps', 4.6), FETCH, { label: 'the trace, from Sentry\'s API', side: 'above' });
  sc.callout(at('trig-steps', 4.7), at('trig-steps', 5.6), FRAME, { label: 'the frame', side: 'below' });
  sc.callout(at('trig-steps', 5.7), at('trig-steps', 6.6), TEST, { label: 'a failing test', side: 'below' });
  sc.callout(at('trig-steps', 6.7), end('trig-steps') - 0.3, FIXES, { label: 'a pull request that says Fixes', side: 'below' });
  sc.look(start('trig-agent'), [290, 615, 424, 170], { dur: 0.6 });
  sc.callout(at('trig-agent', 0.9), at('trig-agent', 2.7), 'who', { label: 'the agent', side: 'above' });
  sc.look(at('trig-agent', 2.7), [590, 615, 424, 170], { dur: 0.3 });
  sc.callout(at('trig-agent', 3.0), end('trig-agent') - 0.3, 'yolo', { label: 'YOLO off: it asks you', side: 'above' });
  sc.show('events', start('trig-alert'), { fade: 0.3 }).cut(start('trig-alert'), [270, 20, 1150, 300]);
  sc.callout(at('trig-alert', 1.5), at('trig-alert', 4.0), 'alert', { label: 'sentry_metric_alert_critical', side: 'below' });
  sc.show('trig-alert', at('trig-alert', 4.1), { fade: 0.3 }).cut(at('trig-alert', 4.1), [290, 110, 1100, 120]);
  sc.callout(at('trig-alert', 4.3), at('trig-alert', 5.9), 'title', { label: 'Paged: {{EVENT_SUBJECT}}', side: 'below' });
  sc.look(at('trig-alert', 5.9), [300, 300, 760, 290], { dur: 0.4 });
  sc.callout(at('trig-alert', 6.4), end('trig-alert') - 0.3, ALERT_BODY, { label: 'where to look first', side: 'above' });
  sc.look(start('trig-human'), [290, 630, 407, 150], { dur: 0.6 });
  sc.callout(at('trig-human', 1.2), at('trig-human', 3.4), 'who', { label: 'Human', side: 'above' });
  sc.callout(at('trig-human', 3.5), at('trig-human', 6.4), 'who', { label: 'no agent works on it', side: 'above' });
  sc.show('ws-notify', at('trig-human', 6.5), { fade: 0.3 }).cut(at('trig-human', 6.5), [540, 480, 800, 200]);
  sc.callout(at('trig-human', 6.8), end('trig-human') - 0.3, 'push', { label: 'Enable Push', side: 'right' });

  // 02 Connect Sentry
  sc.show('events', start('conn-new'), { fade: 0 }).cut(start('conn-new'), [270, 20, 1150, 300]);
  sc.callout(at('conn-new', 1.8), at('conn-new', 3.0), HOOKS_TAB, { label: 'Hooks', side: 'below' });
  sc.click(at('conn-new', 3.1), HOOKS_TAB);
  sc.show('hook-form', at('conn-new', 3.5), { fade: 0.25 }).away(at('conn-new', 3.6));
  sc.look(at('conn-new', 3.5), [300, 150, 740, 320], { dur: 0.5 });
  sc.callout(at('conn-new', 4.4), end('conn-new') - 0.3, 'hook', { label: 'the built-in sentry hook', side: 'below' });
  sc.look(start('conn-secret'), [300, 470, 740, 240], { dur: 0.6 });
  sc.callout(at('conn-secret', 0.8), at('conn-secret', 3.8), 'secret', { label: 'pasted from Sentry', side: 'above' });
  sc.callout(at('conn-secret', 3.9), at('conn-secret', 6.8), 'secret', { label: 'no Generate button', side: 'above' });
  sc.callout(at('conn-secret', 6.9), end('conn-secret') - 0.3, 'projects', { label: 'storefront-api only', side: 'below' });
  sc.look(start('conn-routes'), [840, 460, 560, 160], { dur: 0.6 });
  sc.callout(at('conn-routes', 1.0), at('conn-routes', 2.5), 'created', { label: 'a new issue', side: 'above' });
  sc.callout(at('conn-routes', 2.6), end('conn-routes') - 0.3, 'unresolved', { label: 'a comeback, too', side: 'below' });
  sc.show('hook-routes', start('conn-skip'), { fade: 0.3 }).cut(start('conn-skip'), [840, 190, 560, 360]);
  sc.callout(at('conn-skip', 1.0), at('conn-skip', 3.6), [1110, 190, 256, 110], { label: 'not routed', side: 'left' });
  sc.callout(at('conn-skip', 3.7), at('conn-skip', 6.8), 'critical', { label: 'your own event', side: 'above' });
  sc.look(at('conn-skip', 6.9), [700, 460, 700, 330], { dur: 0.4 });
  sc.callout(at('conn-skip', 7.4), at('conn-skip', 8.1), 'submit', { label: 'create it', side: 'above' });
  sc.click(at('conn-skip', 8.2), 'submit');
  sc.show('hook-url', start('conn-url'), { fade: 0.3 }).away(at('conn-url', 0.1)).cut(start('conn-url'), [290, 150, 1100, 250]);
  sc.callout(at('conn-url', 0.8), at('conn-url', 4.0), 'url', { label: 'into your Sentry integration', side: 'below' });
  sc.callout(at('conn-url', 4.1), at('conn-url', 5.8), 'once', { label: 'shown only once', side: 'below' });
  sc.callout(at('conn-url', 5.9), end('conn-url') - 0.3, 'routes', { label: 'issues and the critical alert', side: 'below' });

  // 03 A new issue becomes a fix PR
  sc.show('fix-board', start('fix-task'), { fade: 0 }).cut(start('fix-task'), 'window');
  sc.look(at('fix-task', 4.4), TOASTS, { dur: 0.7 });
  sc.callout(at('fix-task', 5.3), at('fix-task', 7.2), 'toast', { label: 'Sentry called the hook', side: 'left' });
  sc.look(at('fix-task', 7.2), BOARD, { dur: 0.4 });
  sc.callout(at('fix-task', 7.7), end('fix-task') - 0.3, 'card', { label: 'a task, named after the issue', side: 'right' });
  sc.show('fix-task', start('fix-payload'), { fade: 0.3 }).cut(start('fix-payload'), TASK);
  sc.callout(at('fix-payload', 0.8), at('fix-payload', 6.4), 'payload', { label: 'what Sentry sent', side: 'below' });
  sc.callout(at('fix-payload', 6.5), end('fix-payload') - 0.3, FAQ, { label: 'and a FAQ', side: 'below' });
  sc.show('fix-root', start('fix-root'), { fade: 0.3 }).cut(start('fix-root'), [650, 230, 760, 280]);
  sc.callout(at('fix-root', 0.8), at('fix-root', 4.7), 'cause', { label: 'the latest event, from Sentry\'s API', side: 'above' });
  sc.callout(at('fix-root', 4.8), at('fix-root', 7.4), 'frames', { label: 'the frame: giftcard.go:88', side: 'below' });
  sc.callout(at('fix-root', 7.5), end('fix-root') - 0.3, ROOT, { label: 'since one commit: no card, no error', side: 'below' });
  sc.show('fix-test', start('fix-test'), { fade: 0.3 }).cut(start('fix-test'), [650, 235, 760, 250]);
  sc.callout(at('fix-test', 1.4), at('fix-test', 4.4), 'test', { label: 'fails like production', side: 'below' });
  sc.callout(at('fix-test', 4.5), end('fix-test') - 0.3, 'intro', { label: 'on a fix branch', side: 'above' });
  sc.show('fix-ask', start('fix-ask'), { fade: 0.3 }).cut(start('fix-ask'), [650, 287, 760, 300]);
  sc.callout(at('fix-ask', 2.7), at('fix-ask', 5.4), ASK_CARD, { label: 'it asks first', side: 'above' });
  sc.callout(at('fix-ask', 5.5), end('fix-ask') - 0.3, 'cmd', { label: 'Fixes STOREFRONT-API-4F2, word for word', side: 'above' });
  sc.look(start('fix-allow'), [665, 485, 420, 160], { dur: 0.6 });
  sc.callout(at('fix-allow', 1.0), at('fix-allow', 2.8), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('fix-allow', 2.9), 'allow');
  sc.show('fix-allowed', at('fix-allow', 3.4), { fade: 0.3 }).away(at('fix-allow', 3.5)).cut(at('fix-allow', 3.4), [650, 520, 760, 160]);
  sc.callout(at('fix-allow', 3.8), end('fix-allow') - 0.3, RAN, { label: 'gh pr create ran', side: 'above' });
  sc.show('fix-pr', start('fix-pr'), { fade: 0.3 }).cut(start('fix-pr'), [650, 420, 760, 220]);
  sc.callout(at('fix-pr', 0.9), at('fix-pr', 2.8), 'pr', { label: 'the pull request', side: 'above' });
  sc.callout(at('fix-pr', 2.9), at('fix-pr', 6.1), DESC, { label: 'Fixes links it in Sentry', side: 'below' });
  sc.look(at('fix-pr', 6.2), [280, 395, 460, 150], { dur: 0.4 });
  sc.callout(at('fix-pr', 6.8), end('fix-pr') - 0.3, 'done', { label: 'done, by the agent', side: 'right' });

  // 04 Not every error is yours
  sc.show('reg-task', start('reg-task'), { fade: 0 }).cut(start('reg-task'), TASK);
  sc.callout(at('reg-task', 0.7), at('reg-task', 4.5), 'payload', { label: '3K9, back again', side: 'below' });
  sc.callout(at('reg-task', 4.6), end('reg-task') - 0.3, 'payload', { label: 'unresolved again: a regression', side: 'below' });
  sc.show('reg-reply', start('reg-reply'), { fade: 0.3 }).cut(start('reg-reply'), [650, 190, 760, 340]);
  sc.callout(at('reg-reply', 0.6), at('reg-reply', 2.5), 'frames', { label: 'the inventory client', side: 'below' });
  sc.callout(at('reg-reply', 2.6), at('reg-reply', 6.6), HOLDS, { label: 'the fix holds; their deploy is slow', side: 'below' });
  sc.callout(at('reg-reply', 6.7), end('reg-reply') - 0.3, 'nopr', { label: 'no pull request, the rollback', side: 'below' });
  sc.show('alert-task', start('reg-alert'), { fade: 0.3 }).cut(start('reg-alert'), [650, 158, 760, 230]);
  sc.callout(at('reg-alert', 0.9), at('reg-alert', 7.2), ALERT, { label: '4.8%, over the 2% threshold', side: 'below' });
  sc.show('alert-board', at('reg-alert', 7.3), { fade: 0.3 }).cut(at('reg-alert', 7.3), [280, 270, 600, 180]);
  sc.callout(at('reg-alert', 7.7), end('reg-alert') - 0.3, HUMAN_CARD, { label: 'Paged, marked Human', side: 'right' });
  sc.show('alert-task-2', start('reg-human'), { fade: 0.3 }).cut(start('reg-human'), [650, 280, 760, 220]);
  sc.callout(at('reg-human', 2.1), at('reg-human', 4.6), 'list', { label: 'read the agent\'s reply first', side: 'below' });
  sc.show('reg-reply', at('reg-human', 4.7), { fade: 0.3 }).cut(at('reg-human', 4.7), [650, 380, 760, 180]);
  sc.callout(at('reg-human', 5.0), end('reg-human') - 0.3, 'nopr', { label: 'a decision, ready', side: 'below' });

  // 05 Every delivery on record
  sc.show('log-list', start('log-list'), { fade: 0 }).cut(start('log-list'), [290, 420, 1100, 280]);
  sc.callout(at('log-list', 0.9), at('log-list', 5.0), [306, 456, 1068, 228], { label: 'every request, newest first', side: 'above' });
  sc.callout(at('log-list', 5.1), at('log-list', 6.1), ROW(648), { label: 'the new issue', side: 'right' });
  sc.callout(at('log-list', 6.2), at('log-list', 7.4), ROW(552), { label: 'the critical alert', side: 'right' });
  sc.callout(at('log-list', 7.5), end('log-list') - 0.3, ROW(600), { label: 'the regression', side: 'right' });
  sc.callout(at('log-dup', 2.3), at('log-dup', 5.4), ROW(504), { label: 'Duplicate: the same request ID', side: 'right' });
  sc.callout(at('log-dup', 5.5), end('log-dup') - 0.3, ROW(456), { label: 'Rejected: a wrong signature', side: 'right' });
  sc.callout(at('log-quiet', 0.8), at('log-quiet', 5.8), [306, 456, 1068, 228], { label: 'resolved, archived, other projects: no row', side: 'above' });
  sc.look(at('log-quiet', 5.9), [840, 315, 550, 130], { dur: 0.4 });
  sc.callout(at('log-quiet', 6.4), end('log-quiet') - 0.3, ROUTES, { label: 'only routed events fire', side: 'below' });

  // Recap
  sc.show('fix-pr', start('recap'), { fade: 0.4 }).cut(start('recap'), [650, 420, 760, 220]);
  sc.callout(at('recap', 0.7), at('recap', 2.9), 'pr', { label: 'fix pull requests', side: 'above' });
  sc.show('reg-reply', at('recap', 3.0), { fade: 0.3 }).cut(at('recap', 3.0), [650, 380, 760, 180]);
  sc.callout(at('recap', 3.2), at('recap', 5.8), 'nopr', { label: 'a diagnosis', side: 'below' });
  sc.show('alert-board', at('recap', 5.9), { fade: 0.3 }).cut(at('recap', 5.9), [280, 270, 600, 180]);
  sc.callout(at('recap', 6.1), at('recap', 8.0), HUMAN_CARD, { label: 'your task', side: 'right' });
  sc.show('fix-ask', at('recap', 8.1), { fade: 0.3 }).cut(at('recap', 8.1), [665, 485, 420, 160]);
  sc.callout(at('recap', 9.2), end('recap') - 0.3, 'allow', { label: 'you only say yes', side: 'below' });

  sc.visible([
    [start('trig-ws'), end('trig-human')],
    [start('conn-new'), end('conn-url')],
    [start('fix-task'), end('fix-pr')],
    [start('reg-task'), end('reg-human')],
    [start('log-list'), end('recap')],
  ]).build();

  chapterChips(s, [['01 / TWO TRIGGERS', 'trig-ws', 'trig-human'], ['02 / CONNECT SENTRY', 'conn-new', 'conn-url'], ['03 / ISSUE TO FIX PR', 'fix-task', 'fix-pr'],
    ['04 / NOT YOUR BUG', 'reg-task', 'reg-human'], ['05 / EVERY DELIVERY', 'log-list', 'log-quiet']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
