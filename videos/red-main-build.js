// AgentRQ tutorial video: fix a red main build with an AI agent, about six minutes. A ci-fixer
// workspace works in the acme/shop checkout. A trigger on ci_failed gives its agent every failed or
// timed-out GitHub Actions run on main; the github hook checks the webhook secret, keeps only main
// in acme/shop and routes ci.failed and ci.succeeded. Then a coupon change turns CI red: the agent
// reads the log, fixes it on a branch, asks before git push and gh pr create (Allow Once), and opens
// the pull request. A timed-out E2E run is flaky, so it gets a re-run, not a branch. A green run on
// main closes the fix task, and Deliveries show the Duplicate redelivery and the Rejected form body.
// Everything on screen ran for real on a local AgentRQ: GitHub-signed workflow_run deliveries
// through the hook, the trigger's tasks, the agent's replies and permission requests over MCP, and
// Allow Once clicked in the browser. The captures and their regions are in videos/screens/red-main-build.
// Build: node bin/video.js videos/red-main-build.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, groundStrip, pane, bubbleLine, tagChip, from, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'red-main-build.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/red-main-build');

// ci-fixer's agent, and two more on the ground.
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

// Main goes red at six, and the pull requests pile up behind it.
export function artRed(s, at) {
  const PRS = ['#243 gift cards', '#244 search filters', '#245 order emails'];
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 96, title: 'GITHUB ACTIONS · MAIN', color: C.blocked, lines: [['CI  failed  18:02  9f2c4e1', C.text], ['cart: apply coupons per line item (#241)', C.dim]] }), at('hook', 0.8)),
    from(s, tagChip(s, 'opened by: nobody', { x: ARTX + 260, y: 180, fill: C.blocked, color: C.text }), at('hook', 5.3)),
    ...PRS.map((p, i) => from(s, tagChip(s, `${p} · waiting`, { x: ARTX + (i % 2) * 260, y: 240 + Math.floor(i / 2) * 50, fill: C.card, color: C.text }), at('pain', 1.6 + i * 0.5))),
    from(s, tagChip(s, 'dig, find, fix: 1 hour', { x: ARTX + 260, y: 290, fill: C.ask }), at('pain', 5.4)));
}

// The promise: red runs to the agent, the push to you.
export function artLanes(s, at) {
  const lane = (y, label, steps, o) => g({},
    from(s, s.text(label, { x: ARTX, y, font: 'pixel', size: 13, fill: C.dim }), at('promise', o)),
    ...steps.map(([text, fill, color, dx, d]) => from(s, tagChip(s, text, { x: ARTX + dx, y: y + 16, fill, color }), at('promise', o + d))));
  return g({},
    lane(90, 'RED RUN ON MAIN', [['agent reads the log', C.card, C.text, 0, 1.0], ['a fix branch', C.card, C.text, 220, 2.6]], 5.0),
    lane(230, 'PULL REQUEST', [['after your yes', GREEN, C.ink, 0, 0.6]], 9.6));
}

// A red build in a chat channel.
function artChat(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 70, w: 470, text: 'main is red again, anyone?' }), at('trig-pain', 0.8)),
    from(s, bubbleLine(s, { x: ARTX + 60, y: 140, w: 410, text: 'not mine, I only touched docs' }), at('trig-pain', 2.0)),
    from(s, tagChip(s, 'everybody\'s = nobody\'s', { x: ARTX + 200, y: 230, fill: C.blocked, color: C.text }), at('trig-pain', 3.4)),
    from(s, tagChip(s, 'a workspace: ci-fixer', { x: ARTX + 40, y: 300, fill: GREEN }), at('trig-pain', 5.1)));
}

// One address, and a signature only GitHub can make.
function artCaller(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 120, title: 'POST /hooks/in/…', color: C.text, lines: [['X-GitHub-Event: workflow_run', C.text], ['X-Hub-Signature-256: sha256=7c1e…', GREEN]] }), at('conn-pain', 0.9)),
    from(s, tagChip(s, 'one address', { x: ARTX + 40, y: 220, fill: C.card, color: C.text }), at('conn-pain', 2.0)),
    from(s, tagChip(s, 'signed with your webhook secret', { x: ARTX + 120, y: 290, fill: C.ask }), at('conn-pain', 4.0)));
}

// A red badge nobody reads.
function artBadge(s, at) {
  return g({},
    from(s, g({},
      el('rect', { x: ARTX, y: 80, width: 300, height: 56, fill: C.panel, stroke: C.line, 'stroke-width': 2, class: 'px' }),
      el('rect', { x: ARTX + 16, y: 98, width: 20, height: 20, fill: C.blocked, class: 'px' }),
      s.text('build  failing', { x: ARTX + 50, y: 115, font: 'mono', size: 16, fill: C.text })), at('fix-pain', 0.9)),
    from(s, tagChip(s, 'fixes nothing', { x: ARTX + 200, y: 180, fill: C.blocked, color: C.text }), at('fix-pain', 2.7)),
    from(s, tagChip(s, 'someone reads the log', { x: ARTX + 60, y: 260, fill: GREEN }), at('fix-pain', 4.4)));
}

// Flaky or real.
export function artFlaky(s, at) {
  const RUNS = [['attempt 1', 'timed out', C.blocked, C.text], ['attempt 2', 'passed', GREEN, C.ink]];
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 96, title: 'E2E · CHECKOUT.SPEC.TS', color: C.text, lines: [['Timed out 30000ms waiting for', C.dim], ['"Order confirmed"', C.text]] }), at('flaky-pain', 0.8)),
    ...RUNS.map(([a, r, fill, color], i) => from(s, tagChip(s, `${a}: ${r}`, { x: ARTX + i * 230, y: 190, fill, color }), at('flaky-pain', 1.6 + i * 1.2))),
    from(s, tagChip(s, 'a re-run, not a fix branch', { x: ARTX + 90, y: 270, fill: C.ask }), at('flaky-pain', 4.4)));
}

// What became of every run.
export function artMissing(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 80, w: 470, text: 'Is main green again? Did it run?', you: true }), at('log-pain', 1.0)),
    from(s, tagChip(s, 'the fix task closes itself', { x: ARTX + 60, y: 200, fill: GREEN }), at('log-pain', 2.6)),
    from(s, tagChip(s, 'Deliveries: every request', { x: ARTX + 180, y: 270, fill: C.card, color: C.text }), at('log-pain', 4.6)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Hooks, events and triggers', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 560, y: 290, width: 600, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('Which red build would you hand an agent first?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('fix-allow', 2.8),
    thumbnail: at('fix-allow', 2.8),
    description: 'AgentRQ tutorial, narrated over real screens of the app: a ci-fixer workspace in the acme/shop checkout with YOLO mode off; a ci_failed event whose trigger gives the agent "Fix main: {{EVENT_SUBJECT}}" and a playbook; the github hook with a generated webhook secret, main only and two routes; a red CI run becomes a diagnosis, a fix branch and a pull request after Allow Once, a timed-out E2E run gets a re-run instead of a branch, a green run closes the fix task, and Deliveries show the Duplicate redelivery and the Rejected form body.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('pain')], kicker: 'MAIN AT 6 PM', headline: ['Main is red.', 'Everyone waits.'], sub: 'The first hour is always the same.', art: artRed },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['The agent fixes.', 'You approve.'], sub: 'Red runs to the agent, the push to you.', art: artLanes },
    { span: [start('trig-pain'), end('trig-pain')], kicker: '01 / ONE TRIGGER', headline: ['Red builds', 'in a chat.'], sub: 'Give them a workspace.', art: artChat },
    { span: [start('conn-pain'), end('conn-pain')], kicker: '02 / CONNECT GITHUB', headline: ['One address.', 'One secret.'], sub: 'Proof that it is really GitHub.', art: artCaller },
    { span: [start('fix-pain'), end('fix-pain')], kicker: '03 / RED TO PULL REQUEST', headline: ['A red badge', 'fixes nothing.'], sub: 'Somebody has to read the log.', art: artBadge },
    { span: [start('flaky-pain'), end('flaky-pain')], kicker: '04 / FLAKY OR REAL', headline: ['Not every red', 'run is a bug.'], sub: 'A flaky test needs a re-run.', art: artFlaky },
    { span: [start('log-pain'), end('log-pain')], kicker: '05 / GREEN AGAIN', headline: ['Done means', 'main is green.'], sub: 'And every run on record.', art: artMissing },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['The agent fixes.', 'You approve.'], sub: 'Red builds, handled in minutes.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  // The three agents stand under every card and react to its story.
  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { work: [sp('fix-pain', 4.4)], done: [sp('promise', 7.0), sp('cta', 1)], say: [['zZ', [sp('hook', 4.5)]]] },
    codex: { ask: [sp('conn-pain', 4.0)], done: [sp('cta', 1.3), sp('log-pain', 2.6)], work: [sp('trig-pain', 5.1)], say: [['?', [sp('trig-pain', 1.0)]]] },
    hermes: { ask: [sp('pain', 3.2), sp('flaky-pain', 2.8)], done: [sp('promise', 9.6), sp('cta', 1.6)], say: [['zZ', [sp('hook', 1)]]] },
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
  const STEPS = [300, 327, 760, 250]; // trig-failed-2: steps 1 to 7
  const READ = [316, 312, 720, 24]; // step 1: gh run view --log-failed
  const DECIDE = [316, 357, 250, 22]; // step 3: flaky or real
  const BRANCH = [316, 448, 415, 24]; // step 4: a new branch, never main
  const RUN = [316, 471, 720, 24]; // step 5: the job's command
  const OPEN_PR = [316, 495, 535, 24]; // step 6: push and gh pr create
  const CARD = [296, 240, 334, 56]; // a board card: its badge and title
  const FAQ = [673, 284, 420, 140]; // red-task: the FAQ under the payload
  const ASK_CARD = [676, 298, 714, 238]; // red-ask: the Authorization Required card
  const PUSH_CARD = [676, 338, 714, 220]; // red-push: the card for git push
  const RAN = [686, 617, 620, 22]; // red-allowed: "Ran gh pr create ..."
  const GREEN_REPLY = [673, 522, 718, 68]; // green-fix: "Main is green again" and the run
  const SECRET_SET = [300, 334, 400, 20]; // hook-url: Webhook secret, set
  const ROW = (y) => [306, y, 420, 36]; // log-list: a delivery's status and event
  const DONE = [1130, 150, 255, 480]; // kanban: the Done column

  // 01 One workspace, one trigger
  sc.show('ws-general', start('trig-ws'), { fade: 0 }).cut(start('trig-ws'), 'window');
  sc.look(at('trig-ws', 0.5), [530, 140, 850, 400], { dur: 0.7 });
  sc.callout(at('trig-ws', 1.4), at('trig-ws', 3.2), 'name', { label: 'ci-fixer', side: 'below' });
  sc.callout(at('trig-ws', 3.3), at('trig-ws', 5.4), 'workdir', { label: 'your repository\'s checkout', side: 'below' });
  sc.callout(at('trig-ws', 5.5), end('trig-ws') - 0.3, [546, 339, 812, 60], { label: 'keep main green, never push to it', side: 'below' });
  sc.show('ws-yolo', start('trig-yolo'), { fade: 0.3 }).cut(start('trig-yolo'), [540, 500, 830, 190]);
  sc.callout(at('trig-yolo', 1.9), end('trig-yolo') - 0.3, 'yolo', { label: 'YOLO mode: off', side: 'above' });
  sc.show('events', start('trig-event'), { fade: 0.3 }).cut(start('trig-event'), 'window');
  sc.look(at('trig-event', 0.5), [270, 20, 1150, 300], { dur: 0.7 });
  sc.callout(at('trig-event', 1.9), at('trig-event', 3.4), 'newev', { label: 'New Event', side: 'below' });
  sc.callout(at('trig-event', 3.5), at('trig-event', 4.8), 'failed', { label: 'ci_failed', side: 'below' });
  sc.show('trig-failed', at('trig-event', 4.9), { fade: 0.3 }).cut(at('trig-event', 4.9), [290, 435, 1100, 130]);
  sc.callout(at('trig-event', 5.3), end('trig-event') - 0.3, 'ws', { label: 'ci-fixer gets the task', side: 'below' });
  sc.callout(at('trig-title', 0.8), at('trig-title', 3.9), 'title', { label: 'Fix main: {{EVENT_SUBJECT}}', side: 'below' });
  sc.callout(at('trig-title', 4.0), end('trig-title') - 0.3, 'title', { label: 'one task per red run', side: 'below' });
  sc.show('trig-failed-2', start('trig-steps'), { fade: 0.3 }).cut(start('trig-steps'), [290, 150, 1100, 420]);
  sc.callout(at('trig-steps', 0.6), at('trig-steps', 2.8), 'body', { label: 'the agent\'s playbook', side: 'below' });
  sc.look(at('trig-steps', 2.8), STEPS, { dur: 0.3 });
  sc.callout(at('trig-steps', 3.1), at('trig-steps', 5.1), READ, { label: 'read the failing log', side: 'above' });
  sc.callout(at('trig-steps', 5.2), at('trig-steps', 7.3), DECIDE, { label: 'flaky or real?', side: 'right' });
  sc.callout(at('trig-steps', 7.4), at('trig-steps', 9.0), BRANCH, { label: 'a new branch, never main', side: 'right' });
  sc.callout(at('trig-steps', 9.1), end('trig-steps') - 0.3, OPEN_PR, { label: 'the job\'s command, then a PR', side: 'right' });
  sc.look(start('trig-agent'), [290, 580, 1100, 210], { dur: 0.6 });
  sc.callout(at('trig-agent', 0.9), at('trig-agent', 2.3), 'who', { label: 'the agent', side: 'below' });
  sc.callout(at('trig-agent', 2.4), at('trig-agent', 3.9), 'yolo', { label: 'YOLO off', side: 'below' });
  sc.callout(at('trig-agent', 4.0), at('trig-agent', 6.0), 'emit', { label: 'no event to chain', side: 'below' });
  sc.callout(at('trig-agent', 6.1), end('trig-agent') - 0.3, 'submit', { label: 'Save Trigger', side: 'above' });

  // 02 Connect GitHub
  sc.show('events', start('conn-new'), { fade: 0 }).cut(start('conn-new'), [270, 20, 1150, 300]);
  sc.callout(at('conn-new', 1.8), at('conn-new', 2.6), 'hooks', { label: 'Hooks', side: 'right' });
  sc.click(at('conn-new', 2.7), 'hooks');
  sc.show('hook-new', at('conn-new', 3.1), { fade: 0.25 }).away(at('conn-new', 3.2));
  sc.cut(at('conn-new', 3.1), [300, 140, 1080, 250]);
  sc.callout(at('conn-new', 3.3), at('conn-new', 4.6), 'name', { label: 'a name: acme/shop CI on main', side: 'below' });
  sc.callout(at('conn-new', 4.7), end('conn-new') - 0.3, 'hook', { label: 'the built-in github hook', side: 'right' });
  sc.look(start('conn-secret'), [300, 498, 740, 140], { dur: 0.6 });
  sc.callout(at('conn-secret', 1.0), at('conn-secret', 4.6), [314, 548, 191, 39], { label: 'Generate, then Copy', side: 'right' });
  sc.callout(at('conn-secret', 4.7), end('conn-secret') - 0.3, 'secret', { label: 'GitHub signs with it', side: 'above' });
  sc.show('hook-form', start('conn-filter'), { fade: 0.3 }).cut(start('conn-filter'), [300, 470, 740, 200]);
  sc.callout(at('conn-filter', 0.9), at('conn-filter', 2.8), [314, 383, 120, 42], { label: 'main only', side: 'right' });
  sc.callout(at('conn-filter', 2.9), at('conn-filter', 5.4), [314, 490, 140, 42], { label: 'acme/shop only', side: 'right' });
  sc.callout(at('conn-filter', 5.5), end('conn-filter') - 0.3, [314, 383, 120, 42], { label: 'other branches: no task', side: 'right' });
  sc.show('hook-routes', start('conn-routes'), { fade: 0.3 }).cut(start('conn-routes'), [840, 135, 560, 260]);
  sc.callout(at('conn-routes', 1.8), at('conn-routes', 3.8), 'failed', { label: 'ci.failed to ci_failed', side: 'below' });
  sc.callout(at('conn-routes', 3.9), at('conn-routes', 6.6), 'succeeded', { label: 'ci_succeeded, for later', side: 'below' });
  sc.look(at('conn-routes', 6.6), [840, 260, 560, 530], { dur: 0.4 });
  sc.callout(at('conn-routes', 7.1), at('conn-routes', 8.5), [1110, 300, 256, 392], { label: 'not routed', side: 'above' });
  sc.callout(at('conn-routes', 8.6), at('conn-routes', 9.2), 'submit', { label: 'Create Registration', side: 'above' });
  sc.click(at('conn-routes', 9.3), 'submit');
  sc.show('hook-url', start('conn-url'), { fade: 0.3 }).away(at('conn-url', 0.1)).cut(start('conn-url'), [290, 150, 1100, 250]);
  sc.callout(at('conn-url', 0.8), at('conn-url', 2.5), 'copy', { label: 'Copy URL', side: 'above' });
  sc.callout(at('conn-url', 2.6), at('conn-url', 4.7), 'once', { label: 'shown only once', side: 'below' });
  sc.callout(at('conn-url', 4.8), at('conn-url', 8.9), 'url', { label: 'GitHub: Payload URL, application/json', side: 'above' });
  sc.look(at('conn-url', 8.9), [290, 356, 760, 200], { dur: 0.3 });
  sc.callout(at('conn-url', 9.2), end('conn-url') - 0.3, SECRET_SET, { label: 'the same secret; tick Workflow runs', side: 'above' });

  // 03 Red to pull request
  sc.show('red-board', start('fix-task'), { fade: 0 }).cut(start('fix-task'), 'window');
  sc.look(at('fix-task', 4.3), TOASTS, { dur: 0.6 });
  sc.callout(at('fix-task', 4.9), at('fix-task', 6.3), 'toast', { label: 'GitHub called the hook', side: 'left' });
  sc.look(at('fix-task', 6.3), BOARD, { dur: 0.4 });
  sc.callout(at('fix-task', 6.8), end('fix-task') - 0.3, CARD, { label: 'Fix main: CI failed on main: CI', side: 'right' });
  sc.show('red-task', start('fix-payload'), { fade: 0.3 }).cut(start('fix-payload'), TASK);
  sc.callout(at('fix-payload', 0.9), at('fix-payload', 6.1), [673, 210, 480, 68], { label: 'what GitHub sent', side: 'right' });
  sc.callout(at('fix-payload', 6.2), end('fix-payload') - 0.3, FAQ, { label: 'and a FAQ', side: 'right' });
  sc.show('red-diag', start('fix-diag'), { fade: 0.3 }).cut(start('fix-diag'), [650, 240, 760, 300]);
  sc.callout(at('fix-diag', 0.8), at('fix-diag', 5.1), 'intro', { label: 'from gh run view --log-failed', side: 'above' });
  sc.callout(at('fix-diag', 5.2), at('fix-diag', 7.4), [680, 295, 370, 106], { label: 'a cent off', side: 'right' });
  sc.callout(at('fix-diag', 7.5), end('fix-diag') - 0.3, 'broke', { label: '9f2c4e1, and it fails locally too', side: 'below' });
  sc.show('red-fix', start('fix-branch'), { fade: 0.3 }).cut(start('fix-branch'), [650, 330, 760, 290]);
  sc.callout(at('fix-branch', 1.0), at('fix-branch', 2.9), 'intro', { label: 'on fix/ci-13124881071', side: 'above' });
  sc.callout(at('fix-branch', 3.0), at('fix-branch', 6.1), 'files', { label: 'the fix, and a new test', side: 'above' });
  sc.callout(at('fix-branch', 6.2), end('fix-branch') - 0.3, [673, 440, 400, 112], { label: 'go test ./... passes', side: 'right' });
  sc.show('red-push', start('fix-ask'), { fade: 0.3 }).cut(start('fix-ask'), [650, 320, 760, 260]);
  sc.callout(at('fix-ask', 1.4), at('fix-ask', 3.2), PUSH_CARD, { label: 'git push: it asks first', side: 'above' });
  sc.show('red-ask', at('fix-ask', 3.3), { fade: 0.3 }).cut(at('fix-ask', 3.3), [650, 282, 760, 290]);
  sc.callout(at('fix-ask', 3.6), at('fix-ask', 6.0), ASK_CARD, { label: 'then gh pr create', side: 'above' });
  sc.callout(at('fix-ask', 6.1), end('fix-ask') - 0.3, 'cmd', { label: 'the exact command', side: 'above' });
  sc.look(start('fix-allow'), [665, 440, 420, 160], { dur: 0.6 });
  sc.callout(at('fix-allow', 1.0), at('fix-allow', 2.7), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('fix-allow', 2.8), 'allow');
  sc.away(at('fix-allow', 3.3));
  sc.callout(at('fix-allow', 3.6), at('fix-allow', 5.2), 'always', { label: 'not Always Allow', side: 'below' });
  sc.show('red-allowed', at('fix-allow', 5.3), { fade: 0.3 }).away(at('fix-allow', 5.4)).cut(at('fix-allow', 5.3), [650, 520, 760, 160]);
  sc.callout(at('fix-allow', 5.6), end('fix-allow') - 0.3, RAN, { label: 'gh pr create ran', side: 'below' });
  sc.show('red-pr', start('fix-pr'), { fade: 0.3 }).cut(start('fix-pr'), [650, 415, 760, 220]);
  sc.callout(at('fix-pr', 0.9), at('fix-pr', 2.8), 'pr', { label: 'the pull request', side: 'above' });
  sc.callout(at('fix-pr', 2.9), at('fix-pr', 4.8), [692, 533, 330, 22], { label: 'Lee reviews', side: 'right' });
  sc.callout(at('fix-pr', 4.9), end('fix-pr') - 0.3, 'open', { label: 'open until main is green', side: 'below' });

  // 04 Flaky or real
  sc.show('flaky-board', start('flaky-task'), { fade: 0 }).cut(start('flaky-task'), 'window');
  sc.look(at('flaky-task', 2.6), TOASTS, { dur: 0.6 });
  sc.callout(at('flaky-task', 3.2), at('flaky-task', 6.3), 'toast', { label: 'CI timed out on main: E2E', side: 'left' });
  sc.look(at('flaky-task', 6.3), BOARD, { dur: 0.4 });
  sc.callout(at('flaky-task', 6.8), end('flaky-task') - 0.3, [296, 274, 334, 56], { label: 'a second task', side: 'right' });
  sc.show('flaky-why', start('flaky-why'), { fade: 0.3 }).cut(start('flaky-why'), [650, 90, 760, 360]);
  sc.callout(at('flaky-why', 0.6), at('flaky-why', 3.3), 'log', { label: 'the Playwright timeout', side: 'below' });
  sc.look(at('flaky-why', 3.4), [650, 520, 760, 200], { dur: 0.3 });
  sc.callout(at('flaky-why', 3.7), at('flaky-why', 6.0), 'why', { label: 'passed on this commit before', side: 'above' });
  sc.callout(at('flaky-why', 6.1), at('flaky-why', 8.9), 'why', { label: '5 of 5 locally', side: 'above' });
  sc.callout(at('flaky-why', 9.0), end('flaky-why') - 0.3, 'why', { label: 'a slow payment sandbox', side: 'above' });
  sc.callout(at('flaky-rerun', 0.9), at('flaky-rerun', 2.5), 'rerun', { label: 'no fix branch', side: 'below' });
  sc.callout(at('flaky-rerun', 2.6), end('flaky-rerun') - 0.3, 'rerun', { label: 'gh run rerun --failed', side: 'below' });

  // 05 Green again
  sc.show('green-close', start('log-green'), { fade: 0 }).cut(start('log-green'), [650, 80, 760, 230]);
  sc.callout(at('log-green', 4.5), at('log-green', 6.0), [688, 112, 330, 26], { label: 'Close the loop: CI succeeded', side: 'below' });
  sc.callout(at('log-green', 6.1), at('log-green', 7.6), [673, 252, 718, 22], { label: 'it closes the fix task', side: 'below' });
  sc.show('green-fix', at('log-green', 7.7), { fade: 0.3 }).cut(at('log-green', 7.7), [650, 480, 760, 200]);
  sc.callout(at('log-green', 8.0), end('log-green') - 0.3, GREEN_REPLY, { label: 'main is green again', side: 'above' });
  sc.show('log-list', start('log-list'), { fade: 0.3 }).cut(start('log-list'), [290, 460, 1100, 330]);
  sc.callout(at('log-list', 0.9), at('log-list', 5.6), [306, 505, 1068, 284], { label: 'every request, newest first', side: 'above' });
  sc.callout(at('log-list', 5.7), at('log-list', 7.0), ROW(749.5), { label: 'red CI: one task', side: 'right' });
  sc.callout(at('log-list', 7.1), end('log-list') - 0.3, ROW(701.5), { label: 'timed-out E2E: one task', side: 'right' });
  sc.callout(at('log-dup', 1.3), at('log-dup', 5.8), ROW(557.5), { label: 'Duplicate: the same delivery', side: 'right' });
  sc.callout(at('log-dup', 5.9), end('log-dup') - 0.3, ROW(509.5), { label: 'Rejected: the body is not JSON', side: 'right' });
  sc.show('kanban', start('log-board'), { fade: 0.3 }).cut(start('log-board'), 'window');
  sc.look(at('log-board', 0.8), [700, 120, 730, 560], { dur: 0.6 });
  sc.callout(at('log-board', 1.9), end('log-board') - 0.3, DONE, { label: 'all done', side: 'left' });

  // Recap
  sc.show('red-pr', start('recap'), { fade: 0.4 }).cut(start('recap'), [650, 415, 760, 220]);
  sc.callout(at('recap', 0.7), at('recap', 4.2), 'pr', { label: 'a diagnosis and a pull request', side: 'above' });
  sc.show('flaky-why', at('recap', 4.3), { fade: 0.3 }).cut(at('recap', 4.3), [650, 520, 760, 200]);
  sc.callout(at('recap', 4.5), at('recap', 6.1), 'rerun', { label: 'a re-run', side: 'below' });
  sc.show('green-fix', at('recap', 6.2), { fade: 0.3 }).cut(at('recap', 6.2), [650, 480, 760, 200]);
  sc.callout(at('recap', 6.4), at('recap', 8.1), GREEN_REPLY, { label: 'the loop closed', side: 'above' });
  sc.show('red-ask', at('recap', 8.2), { fade: 0.3 }).cut(at('recap', 8.2), [665, 440, 420, 160]);
  sc.callout(at('recap', 9.0), end('recap') - 0.3, 'allow', { label: 'you only approve', side: 'below' });

  sc.visible([
    [start('trig-ws'), end('trig-agent')],
    [start('conn-new'), end('conn-url')],
    [start('fix-task'), end('fix-pr')],
    [start('flaky-task'), end('flaky-rerun')],
    [start('log-green'), end('recap')],
  ]).build();

  chapterChips(s, [['01 / ONE TRIGGER', 'trig-ws', 'trig-agent'], ['02 / CONNECT GITHUB', 'conn-new', 'conn-url'], ['03 / RED TO PULL REQUEST', 'fix-task', 'fix-pr'],
    ['04 / FLAKY OR REAL', 'flaky-task', 'flaky-rerun'], ['05 / GREEN AGAIN', 'log-green', 'log-board']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
