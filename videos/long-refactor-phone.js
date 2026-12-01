// AgentRQ tutorial video: a long refactor on your dev box, approved from your phone, about seven and
// a half minutes. A dev box is enrolled with agentrqd and the shop workspace's agent starts there. The
// pay/v1 to pay/v2 migration is a Pano doc with six batches, each assigned to shop as a task. Always
// Allow saves rules for go and gofmt, so only the risky commands ask; git push waits as Authorization
// Required and is approved with Allow Once on a phone. The agent keeps a progress card, a reply held by
// the send delay steers it mid-batch, the trajectory lists what it ran, and the plan ticks itself to six
// of six. Everything on screen ran for real on a local AgentRQ: two enrolled agentrqd daemons, the
// agent's replies, cards and permission requests over MCP, and the clicks and taps in the browser, the
// phone ones at 390 by 844. The captures and their regions are in videos/screens/long-refactor-phone.
// Build: node bin/video.js videos/long-refactor-phone.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, groundStrip, pane, bubbleLine, tagChip, from, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'long-refactor-phone.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/long-refactor-phone');

// shop's agent, and two more on the ground.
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

// Minute forty: the agent asks, and nobody is there.
export function artWait(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 540, h: 140, title: 'CLAUDE CODE · SHOP', color: C.text, lines: [['moved internal/cart to pay/v2, 12 files', C.dim], ['go test ./internal/cart/...  ok', GREEN], ['Allow: git push origin migrate/pay-v2?', C.ask]] }), at('hook', 5.2)),
    from(s, tagChip(s, '12:40 asked', { x: ARTX, y: 228, fill: C.ask }), at('hook', 6.6)),
    from(s, tagChip(s, 'you: in a meeting', { x: ARTX + 180, y: 228, fill: C.card, color: C.text }), at('hook', 7.4)),
    from(s, tagChip(s, '13:45 still waiting', { x: ARTX + 40, y: 292, fill: C.blocked, color: C.text }), at('pain', 1.5)),
    from(s, tagChip(s, 'an hour, for one Enter key', { x: ARTX + 120, y: 352, fill: C.card, color: C.text }), at('pain', 4.4)));
}

// The promise: the box works, the plan tracks, you tap.
export function artLanes(s, at) {
  const step = (y, label, chip, fill, color, o) => g({},
    from(s, s.text(label, { x: ARTX, y, font: 'pixel', size: 13, fill: C.dim }), at('promise', o)),
    from(s, tagChip(s, chip, { x: ARTX, y: y + 16, fill, color }), at('promise', o + 0.4)));
  return g({},
    step(70, 'DEV BOX', 'runs all afternoon', C.card, C.text, 1.6),
    step(160, 'PHONE', 'the questions come to you', C.card, C.text, 4.4),
    step(250, 'PANO', 'six batches, six tasks', C.card, C.text, 5.4),
    from(s, tagChip(s, 'go build: just runs', { x: ARTX + 290, y: 266, fill: C.card, color: C.text }), at('promise', 7.8)),
    from(s, tagChip(s, 'git push: one tap', { x: ARTX + 120, y: 340, fill: GREEN }), at('promise', 9.5)));
}

// The laptop closes, and the agent stops with it.
function artLid(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 480, h: 96, title: 'LAPTOP', color: C.blocked, lines: [['lid closed · agent stopped', C.dim]] }), at('box-pain', 1.4)),
    from(s, term(s, { x: ARTX + 60, y: 190, w: 480, h: 96, title: 'DEVBOX', color: GREEN, lines: [['agentrqd · online · up 41 days', GREEN]] }), at('box-pain', 3.4)),
    from(s, tagChip(s, 'stays on', { x: ARTX + 260, y: 312, fill: GREEN }), at('box-pain', 4.6)));
}

// One prompt for six hours drifts; batches don't.
export function artBatches(s, at) {
  const B = ['checkout and cart · 34 files', 'billing and invoices · 41 files', 'refunds and disputes · 27 files', 'subscriptions · 46 files'];
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 60, w: 480, text: 'Migrate all 186 files to pay/v2.', you: true }), at('plan-pain', 0.9)),
    from(s, tagChip(s, 'drifts by hour three', { x: ARTX + 260, y: 124, fill: C.blocked, color: C.text }), at('plan-pain', 2.2)),
    ...B.map((b, i) => from(s, g({},
      el('rect', { x: ARTX, y: 178 + i * 44, width: 18, height: 18, fill: 'none', stroke: C.text, 'stroke-width': 2, class: 'px' }),
      s.text(`Batch ${i + 1}: ${b}`, { x: ARTX + 30, y: 193 + i * 44, font: 'mono', size: 14, fill: C.text })), at('plan-pain', 2.8 + i * 0.5))));
}

// Yes to go build, again and again.
function artYes(s, at) {
  const ASKS = ['go build ./...', 'go test ./internal/cart/...', 'gofmt -l ./internal/cart', 'go build ./...'];
  return g({},
    ...ASKS.map((a, i) => from(s, g({},
      el('rect', { x: ARTX + i * 18, y: 60 + i * 58, width: 470, height: 44, fill: C.panel, stroke: C.line, 'stroke-width': 2, class: 'px' }),
      s.text(`Allow: ${a}?`, { x: ARTX + 14 + i * 18, y: 87 + i * 58, font: 'mono', size: 13, fill: C.text })), at('rule-pain', 0.8 + i * 0.5))),
    from(s, tagChip(s, 'only the risky ones', { x: ARTX + 220, y: 310, fill: GREEN }), at('rule-pain', 3.8)));
}

// The question reaches your pocket.
function artPocket(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 470, h: 96, title: 'A SCREEN NOBODY WATCHES', color: C.dim, lines: [['Authorization Required: git push', C.ask]] }), at('phone-pain', 1.0)),
    from(s, g({},
      el('rect', { x: ARTX + 80, y: 200, width: 400, height: 76, rx: 0, fill: C.card, stroke: C.text, 'stroke-width': 2, class: 'px' }),
      s.text('AGENTRQ · now', { x: ARTX + 96, y: 226, font: 'pixel', size: 11, fill: C.dim }),
      s.text('Reply on: Batch 1: checkout and cart', { x: ARTX + 96, y: 254, font: 'semi', size: 15, fill: C.text })), at('phone-pain', 3.6)),
    from(s, tagChip(s, 'in your pocket', { x: ARTX + 300, y: 302, fill: GREEN }), at('phone-pain', 4.8)));
}

// Hours later: what is it doing?
function artWonder(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 70, w: 420, text: 'Is it still on batch two?', you: true }), at('steer-pain', 1.0)),
    from(s, bubbleLine(s, { x: ARTX + 60, y: 150, w: 460, text: 'Did it get the old invoices right?', you: true }), at('steer-pain', 3.4)),
    from(s, tagChip(s, 'a card, a reply, a log', { x: ARTX + 160, y: 260, fill: GREEN }), at('steer-pain', 4.8)));
}

// Six boxes, and nobody ticks them.
export function artTicks(s, at) {
  return g({},
    ...[0, 1, 2, 3, 4, 5].map((i) => from(s, g({},
      el('rect', { x: ARTX + i * 70, y: 110, width: 40, height: 40, fill: GREEN, stroke: C.ink, 'stroke-width': 2, class: 'px' }),
      s.text('✓', { x: ARTX + 20 + i * 70, y: 140, font: 'bold', size: 26, fill: C.ink, anchor: 'middle' })), at('done-pain', 1.2 + i * 0.4))),
    from(s, tagChip(s, 'ticked by the tasks', { x: ARTX + 120, y: 200, fill: C.card, color: C.text }), at('done-pain', 3.6)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Machines, Pano and approvals from your phone', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 540, y: 290, width: 640, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('What would you migrate if the questions came to you?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('phone-card', 7.0),
    thumbnail: at('phone-card', 7.0),
    description: 'AgentRQ tutorial, narrated over real screens of the app: a dev box enrolled with agentrqd, the shop workspace started on it, a Pano plan of six migration batches each assigned as a task, Always Allow rules for go and gofmt, git push approved with Allow Once on a phone, a live progress card, a reply held by the send delay that steers the agent mid-batch, the trajectory of what it ran, and the plan ticking itself to six of six with the pull request open.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('pain')], kicker: 'MINUTE 40', headline: ['The agent asks.', 'Nobody answers.'], sub: 'An hour lost to one Enter key.', art: artWait },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['The box works.', 'You tap.'], sub: 'Dev box, a Pano plan, your phone.', art: artLanes },
    { span: [start('box-pain'), end('box-pain')], kicker: '01 / ON THE DEV BOX', headline: ['Lid closed,', 'agent stopped.'], sub: 'Run it on a box that stays on.', art: artLid },
    { span: [start('plan-pain'), end('plan-pain')], kicker: '02 / THE PLAN IS A DOC', headline: ['One prompt,', 'six hours.'], sub: 'Batches that build on their own.', art: artBatches },
    { span: [start('rule-pain'), end('rule-pain')], kicker: '03 / ONLY RISKY ASKS', headline: ['Yes to go build.', 'Again.'], sub: 'Let the safe commands run.', art: artYes },
    { span: [start('phone-pain'), end('phone-pain')], kicker: '04 / FROM YOUR PHONE', headline: ['A question', 'nobody sees.'], sub: 'Bring it to your pocket.', art: artPocket },
    { span: [start('steer-pain'), end('steer-pain')], kicker: '05 / SEE AND STEER', headline: ['Hours later:', 'is it right?'], sub: 'Read it, steer it, audit it.', art: artWonder },
    { span: [start('done-pain'), end('done-pain')], kicker: '06 / SIX TICKS', headline: ['Nobody ticks', 'a box.'], sub: 'The plan tracks itself.', art: artTicks },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['The box works.', 'You tap.'], sub: 'Long jobs, approved from anywhere.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  // The three agents stand under every card and react to its story.
  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { ask: [sp('hook', 6.6), sp('phone-pain', 1.0)], done: [sp('promise', 9.5), sp('done-pain', 3.6), sp('cta', 1)], work: [sp('box-pain', 3.4)] },
    codex: { work: [sp('plan-pain', 2.8)], done: [sp('cta', 1.3)], say: [['?', [sp('steer-pain', 1.0)]]] },
    hermes: { ask: [sp('rule-pain', 0.8)], done: [sp('promise', 7.8), sp('cta', 1.6)], say: [['zZ', [sp('pain', 1.5)]]] },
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
  const PHONE = [520, 18, 420, 774]; // the whole phone, framed
  const TASKP = [660, 265, 740, 300]; // a task's card
  // Measured on the shots (CSS px).
  const TILES = [300, 215, 520, 70]; // machines-online: devbox's CPU and memory
  const MODEL = [720, 395, 630, 125]; // start-form: model and effort
  const READY = [810, 405, 440, 80]; // ws-online: connected and ready
  const RULE1 = [600, 228, 760, 50]; // automations: the go rule
  const TRASH = [1316, 230, 22, 22]; // automations: the go rule's delete icon
  const ROWS = [690, 375, 684, 92]; // b2-card: packages, done, running, queued
  const PENDING = [757, 432, 595, 40]; // b2-steer: the held reply
  const TRAJ_TAB = [1286, 113, 100, 20]; // b2-traj: the Trajectory tab
  const TIMELINE = [670, 172, 700, 18]; // a task's timeline
  const B6_CARD = [690, 270, 660, 330]; // b6-task: the steps card
  const P_TL = [568, 84, 324, 20]; // phone-ask: the timeline, waiting on you
  const P_RAN = [575, 526, 300, 18]; // phone-allowed: Ran git push

  // 01 On the dev box
  sc.show('machines-add', start('box-add'), { fade: 0 }).cut(start('box-add'), 'window');
  sc.look(at('box-add', 0.6), [280, 20, 1120, 470], { dur: 0.8 });
  sc.callout(at('box-add', 1.6), at('box-add', 3.0), 'add', { label: 'Add machine', side: 'below' });
  sc.click(at('box-add', 2.3), 'add');
  sc.away(at('box-add', 3.0));
  sc.callout(at('box-add', 3.2), end('box-add') - 0.3, 'warning', { label: 'read this first', side: 'below' });
  sc.look(start('box-enrol'), [290, 280, 1110, 200], { dur: 0.6 });
  sc.callout(at('box-enrol', 1.6), at('box-enrol', 3.1), 'install', { label: 'install agentrqd', side: 'above' });
  sc.callout(at('box-enrol', 3.2), at('box-enrol', 5.9), 'enrol', { label: 'enrol, with a one-time code', side: 'below' });
  sc.callout(at('box-enrol', 6.0), end('box-enrol') - 0.3, 'enrol', { label: 'add --name devbox', side: 'below' });
  sc.show('machines-online', start('box-online'), { fade: 0.3 }).away(at('box-online', 0.1)).cut(start('box-online'), [280, 20, 1120, 330]);
  sc.callout(at('box-online', 0.6), at('box-online', 2.3), 'devbox', { label: 'devbox, online', side: 'below' });
  sc.callout(at('box-online', 2.4), at('box-online', 3.3), TILES, { label: 'CPU and memory', side: 'below' });
  sc.callout(at('box-online', 3.4), end('box-online') - 0.3, 'devbox', { label: 'the daemon started itself', side: 'below' });
  sc.show('ws-general', start('box-ws'), { fade: 0.3 }).cut(start('box-ws'), 'window');
  sc.look(at('box-ws', 0.5), [520, 120, 880, 420], { dur: 0.7 });
  sc.callout(at('box-ws', 1.4), at('box-ws', 2.3), 'name', { label: 'shop', side: 'below' });
  sc.callout(at('box-ws', 2.4), at('box-ws', 3.9), 'workdir', { label: 'the clone on the dev box', side: 'below' });
  sc.callout(at('box-ws', 4.0), end('box-ws') - 0.3, 'mission', { label: 'the job, the branch, the never-dos', side: 'above' });
  sc.show('start-form', start('box-start'), { fade: 0.3 }).cut(start('box-start'), 'window');
  sc.look(at('box-start', 0.5), [690, 160, 690, 560], { dur: 0.7 });
  sc.callout(at('box-start', 1.4), at('box-start', 2.9), 'form', { label: 'Start Claude Code opens this', side: 'left' });
  sc.callout(at('box-start', 3.0), at('box-start', 5.5), [727, 255, 610, 34], { label: 'two machines: it asks where', side: 'below' });
  sc.click(at('box-start', 5.9), 'devbox');
  sc.callout(at('box-start', 6.0), at('box-start', 7.1), 'what', { label: 'Claude Code', side: 'right' });
  sc.callout(at('box-start', 7.2), at('box-start', 8.4), MODEL, { label: 'Opus, high effort', side: 'above' });
  sc.callout(at('box-start', 8.5), end('box-start') - 0.3, 'start', { label: 'Start an agent', side: 'above' });
  sc.click(at('box-start', 9.0), 'start');
  sc.show('ws-online', start('box-close'), { fade: 0.3 }).away(at('box-close', 0.1)).cut(start('box-close'), 'window');
  sc.look(at('box-close', 2.3), [280, 20, 560, 160], { dur: 0.5 });
  sc.callout(at('box-close', 3.0), at('box-close', 4.0), 'head', { label: 'shop: online', side: 'below' });
  sc.look(at('box-close', 4.1), [760, 340, 540, 220], { dur: 0.5 });
  sc.callout(at('box-close', 4.7), end('box-close') - 0.3, READY, { label: 'connected and ready', side: 'below' });

  // 02 The plan is a doc
  sc.show('pano-plan', start('plan-doc'), { fade: 0 }).cut(start('plan-doc'), 'window');
  sc.look(at('plan-doc', 0.6), [300, 130, 740, 590], { dur: 0.8 });
  sc.callout(at('plan-doc', 2.0), at('plan-doc', 4.5), 'title', { label: 'the plan, as a doc', side: 'below' });
  sc.callout(at('plan-doc', 4.6), at('plan-doc', 6.4), 'rules', { label: 'the rules for every batch', side: 'above' });
  sc.callout(at('plan-doc', 6.5), end('plan-doc') - 0.3, 'list', { label: 'six batches, by package', side: 'below' });
  sc.show('pano-menu', start('plan-assign'), { fade: 0.3 }).cut(start('plan-assign'), [300, 520, 600, 280]);
  sc.callout(at('plan-assign', 0.9), at('plan-assign', 2.8), 'dots', { label: 'hover, then ⋮', side: 'above' });
  sc.click(at('plan-assign', 2.4), 'dots');
  sc.callout(at('plan-assign', 3.0), at('plan-assign', 4.7), 'shop', { label: 'Assign to: shop', side: 'right' });
  sc.click(at('plan-assign', 4.4), 'shop');
  sc.show('pano-assigned', at('plan-assign', 4.8), { fade: 0.3 }).away(at('plan-assign', 4.9)).cut(at('plan-assign', 4.8), [300, 470, 740, 260]);
  sc.callout(at('plan-assign', 5.1), end('plan-assign') - 0.3, 'chip', { label: 'a task in shop', side: 'above' });
  sc.look(start('plan-chip'), [300, 185, 1110, 520], { dur: 0.6 });
  sc.callout(at('plan-chip', 0.7), at('plan-chip', 3.7), 'chips', { label: 'each item: Not started', side: 'above' });
  sc.callout(at('plan-chip', 3.8), at('plan-chip', 6.6), 'related', { label: 'Related tasks', side: 'below' });
  sc.callout(at('plan-chip', 6.7), end('plan-chip') - 0.3, 'progress', { label: '0 of 6', side: 'right' });
  sc.show('task-desc', start('plan-read'), { fade: 0.3 }).cut(start('plan-read'), [660, 60, 740, 290]);
  sc.callout(at('plan-read', 0.7), end('plan-read') - 0.3, 'pano', { label: 'read the doc with the pano tool', side: 'below' });

  // 03 Only the risky commands ask
  sc.show('b1-start', start('rule-ask'), { fade: 0 }).cut(start('rule-ask'), TASKP);
  sc.callout(at('rule-ask', 2.4), at('rule-ask', 3.9), 'card', { label: 'its progress card', side: 'above' });
  sc.show('b1-ask', at('rule-ask', 4.0), { fade: 0.3 }).cut(at('rule-ask', 4.0), [660, 330, 740, 250]);
  sc.callout(at('rule-ask', 4.4), at('rule-ask', 7.0), 'cmd', { label: 'go build asks', side: 'above' });
  sc.callout(at('rule-ask', 7.1), end('rule-ask') - 0.3, 'always', { label: 'Always Allow', side: 'below' });
  sc.click(at('rule-ask', 7.7), 'always');
  sc.show('automations', start('rule-list'), { fade: 0.3 }).away(at('rule-list', 0.1)).cut(start('rule-list'), 'window');
  sc.look(at('rule-list', 0.6), [520, 110, 880, 250], { dur: 0.7 });
  sc.callout(at('rule-list', 2.4), at('rule-list', 5.8), 'list', { label: 'saved on the first word', side: 'below' });
  sc.callout(at('rule-list', 5.9), at('rule-list', 6.7), 'go', { label: 'every go command', side: 'right' });
  sc.callout(at('rule-list', 6.8), at('rule-list', 7.8), 'gofmt', { label: 'every gofmt command', side: 'right' });
  sc.callout(at('rule-list', 7.9), end('rule-list') - 0.3, TRASH, { label: 'delete a rule', side: 'left' });
  sc.look(start('rule-yolo'), [520, 405, 880, 310], { dur: 0.6 });
  sc.callout(at('rule-yolo', 0.8), at('rule-yolo', 3.9), 'yolo', { label: 'YOLO mode: off', side: 'above' });
  sc.callout(at('rule-yolo', 4.0), end('rule-yolo') - 0.3, 'clear', { label: 'a fresh context per batch', side: 'above' });
  sc.look(start('rule-git'), [520, 215, 880, 200], { dur: 0.6 });
  sc.callout(at('rule-git', 1.0), at('rule-git', 5.9), RULE1, { label: 'on git commit, it would be git: push too', side: 'below' });
  sc.callout(at('rule-git', 6.0), end('rule-git') - 0.3, RULE1, { label: 'allow git commit in Claude Code instead', side: 'below' });

  // 04 Approve from your phone
  sc.show('phone-notif', start('phone-push'), { fade: 0 }).cut(start('phone-push'), PHONE);
  sc.callout(at('phone-push', 0.7), at('phone-push', 3.0), 'phone', { label: 'your phone\'s browser', side: 'right' });
  sc.look(at('phone-push', 3.0), [480, 300, 500, 300], { dur: 0.5 });
  sc.callout(at('phone-push', 3.6), at('phone-push', 4.9), 'message', { label: 'Notifications', side: 'right' });
  sc.callout(at('phone-push', 5.0), end('phone-push') - 0.3, 'push', { label: 'Enable Push, for shop', side: 'right' });
  sc.click(at('phone-push', 5.5), 'push');
  sc.show('phone-list', start('phone-ask'), { fade: 0.3 }).away(at('phone-ask', 0.1)).cut(start('phone-ask'), [470, 60, 520, 320]);
  sc.callout(at('phone-ask', 0.7), at('phone-ask', 4.3), 'task', { label: 'batch 1 asks to push', side: 'below' });
  sc.callout(at('phone-ask', 4.4), at('phone-ask', 7.1), 'task', { label: 'yellow: Needs input', side: 'below' });
  sc.callout(at('phone-ask', 7.2), end('phone-ask') - 0.3, 'task', { label: 'push: Reply on, and its title', side: 'below' });
  sc.click(at('phone-card', 0.8), 'task');
  sc.show('phone-ask', at('phone-card', 1.2), { fade: 0.3 }).away(at('phone-card', 1.3)).cut(at('phone-card', 1.2), [500, 40, 460, 300]);
  sc.callout(at('phone-card', 1.6), at('phone-card', 4.2), P_TL, { label: 'waiting on you', side: 'right' });
  sc.callout(at('phone-card', 4.3), at('phone-card', 6.1), 'why', { label: 'why it asks', side: 'right' });
  sc.look(at('phone-card', 6.0), [500, 250, 460, 320], { dur: 0.3 });
  sc.callout(at('phone-card', 6.4), end('phone-card') - 0.3, 'cmd', { label: 'the exact command', side: 'right' });
  sc.look(start('phone-allow'), [480, 330, 500, 300], { dur: 0.5 });
  sc.callout(at('phone-allow', 0.6), at('phone-allow', 1.6), 'once', { label: 'Allow Once', side: 'below' });
  sc.click(at('phone-allow', 1.1), 'once');
  sc.show('phone-allowed', at('phone-allow', 1.8), { fade: 0.3 }).away(at('phone-allow', 1.9)).cut(at('phone-allow', 1.8), [480, 380, 500, 300]);
  sc.callout(at('phone-allow', 2.2), at('phone-allow', 4.6), P_RAN, { label: 'git push ran, the agent goes on', side: 'right' });
  sc.show('phone-ask', at('phone-allow', 4.7), { fade: 0.3 }).cut(at('phone-allow', 4.7), [480, 330, 500, 300]);
  sc.callout(at('phone-allow', 5.0), end('phone-allow') - 0.3, 'deny', { label: 'Deny: it doesn\'t run', side: 'below' });

  // 05 See and steer
  sc.show('b2-card', start('steer-card'), { fade: 0 }).cut(start('steer-card'), 'window');
  sc.look(at('steer-card', 1.0), TASKP, { dur: 0.7 });
  sc.callout(at('steer-card', 2.1), at('steer-card', 5.3), 'card', { label: 'one card, updated in place', side: 'above' });
  sc.callout(at('steer-card', 5.4), at('steer-card', 6.1), 'bar', { label: 'files moved', side: 'above' });
  sc.callout(at('steer-card', 6.2), at('steer-card', 8.3), ROWS, { label: 'done, running, queued', side: 'below' });
  sc.callout(at('steer-card', 8.4), end('steer-card') - 0.3, 'tests', { label: 'the tests so far', side: 'below' });
  sc.callout(at('steer-quiet', 0.9), at('steer-quiet', 5.6), 'card', { label: 'an edit: nothing buzzes', side: 'above' });
  sc.show('b1-ask', at('steer-quiet', 5.7), { fade: 0.3 }).cut(at('steer-quiet', 5.7), [660, 330, 740, 250]);
  sc.callout(at('steer-quiet', 6.0), end('steer-quiet') - 0.3, 'cmd', { label: 'a question does', side: 'above' });
  sc.show('b2-steer', start('steer-reply'), { fade: 0.3 }).cut(start('steer-reply'), [660, 422, 740, 290]);
  sc.callout(at('steer-reply', 5.0), end('steer-reply') - 0.3, PENDING, { label: 'old invoices keep v1 rounding', side: 'above' });
  sc.callout(at('steer-delay', 0.7), at('steer-delay', 3.3), 'count', { label: 'held for ten seconds', side: 'above' });
  sc.callout(at('steer-delay', 3.4), at('steer-delay', 4.2), 'cancel', { label: 'Cancel', side: 'below' });
  sc.callout(at('steer-delay', 4.3), end('steer-delay') - 0.3, 'now', { label: 'or Send Now', side: 'below' });
  sc.click(at('steer-delay', 4.8), 'now');
  sc.show('b2-ack', start('steer-ack'), { fade: 0.3 }).away(at('steer-ack', 0.1)).cut(start('steer-ack'), [660, 442, 740, 260]);
  sc.callout(at('steer-ack', 0.4), at('steer-ack', 2.6), 'mine', { label: 'your reply', side: 'above' });
  sc.callout(at('steer-ack', 2.7), end('steer-ack') - 0.3, 'ack', { label: 'it answers mid-batch', side: 'below' });
  sc.show('b2-traj', start('steer-traj'), { fade: 0.3 }).cut(start('steer-traj'), [660, 30, 740, 320]);
  sc.callout(at('steer-traj', 0.5), at('steer-traj', 1.7), TRAJ_TAB, { label: 'Trajectory', side: 'below' });
  sc.callout(at('steer-traj', 1.8), at('steer-traj', 2.4), 'filters', { label: 'Tools', side: 'below' });
  sc.click(at('steer-traj', 2.1), 'filters');
  sc.show('b2-traj-tools', at('steer-traj', 2.5), { fade: 0.3 }).away(at('steer-traj', 2.6)).cut(at('steer-traj', 2.5), [660, 362, 740, 260]);
  sc.callout(at('steer-traj', 2.8), at('steer-traj', 6.4), [690, 385, 300, 140], { label: 'every command it asked to run', side: 'right' });
  sc.callout(at('steer-traj', 6.5), at('steer-traj', 8.3), 'status', { label: 'git push: Allowed, by you', side: 'below' });
  sc.show('b2-traj-auto', at('steer-traj', 8.4), { fade: 0.3 }).cut(at('steer-traj', 8.4), [660, 362, 740, 260]);
  sc.callout(at('steer-traj', 8.7), end('steer-traj') - 0.3, 'status', { label: 'go build: Auto-allowed', side: 'below' });

  // 06 Six ticks
  sc.show('pano-mid', start('done-mid'), { fade: 0 }).cut(start('done-mid'), 'window');
  sc.look(at('done-mid', 0.6), [300, 170, 1110, 520], { dur: 0.8 });
  sc.callout(at('done-mid', 2.0), at('done-mid', 4.5), 'progress', { label: '3 of 6, counted for you', side: 'right' });
  sc.callout(at('done-mid', 4.6), at('done-mid', 7.5), 'b1', { label: 'ticked by itself', side: 'above' });
  sc.callout(at('done-mid', 7.6), end('done-mid') - 0.3, 'b3', { label: 'running now', side: 'below' });
  sc.callout(at('done-order', 0.6), at('done-order', 3.4), 'b5', { label: 'batch 5, before 3 and 4', side: 'below' });
  sc.callout(at('done-order', 3.5), end('done-order') - 0.3, 'related', { label: 'one task each, in any order', side: 'below' });
  sc.show('b6-task', start('done-pr'), { fade: 0.3 }).cut(start('done-pr'), [660, 40, 740, 330]);
  sc.callout(at('done-pr', 0.6), at('done-pr', 5.0), B6_CARD, { label: 'delete v1, tidy, test, the PR', side: 'above' });
  sc.callout(at('done-pr', 5.1), at('done-pr', 8.0), TIMELINE, { label: 'three asks, three taps', side: 'below' });
  sc.look(at('done-pr', 8.0), [640, 420, 780, 390], { dur: 0.4 });
  sc.callout(at('done-pr', 8.5), end('done-pr') - 0.3, 'pr', { label: 'the pull request', side: 'above' });
  sc.show('pano-done', start('done-all'), { fade: 0.3 }).cut(start('done-all'), [300, 170, 1110, 520]);
  sc.callout(at('done-all', 0.6), at('done-all', 1.7), 'progress', { label: '6 of 6', side: 'right' });
  sc.callout(at('done-all', 1.8), at('done-all', 3.3), 'list', { label: 'every box ticked itself', side: 'above' });
  sc.callout(at('done-all', 3.4), at('done-all', 4.7), 'related', { label: 'all six tasks done', side: 'below' });
  sc.callout(at('done-all', 4.8), end('done-all') - 0.3, 'list', { label: 'the review is yours', side: 'above' });

  // Recap
  sc.show('machines-online', start('recap'), { fade: 0.4 }).cut(start('recap'), [280, 20, 1120, 330]);
  sc.callout(at('recap', 0.6), at('recap', 2.4), 'devbox', { label: 'the dev box', side: 'below' });
  sc.show('pano-done', at('recap', 2.5), { fade: 0.3 }).cut(at('recap', 2.5), [300, 170, 1110, 520]);
  sc.callout(at('recap', 2.7), at('recap', 4.3), 'progress', { label: 'the plan tracks itself', side: 'right' });
  sc.show('automations', at('recap', 4.4), { fade: 0.3 }).cut(at('recap', 4.4), [520, 110, 880, 250]);
  sc.callout(at('recap', 4.6), at('recap', 6.1), 'list', { label: 'safe commands run', side: 'below' });
  sc.show('phone-ask', at('recap', 6.2), { fade: 0.3 }).cut(at('recap', 6.2), [480, 330, 500, 300]);
  sc.callout(at('recap', 6.5), end('recap') - 0.3, 'once', { label: 'one tap', side: 'below' });

  sc.visible([
    [start('box-add'), end('box-close')],
    [start('plan-doc'), end('plan-read')],
    [start('rule-ask'), end('rule-git')],
    [start('phone-push'), end('phone-allow')],
    [start('steer-card'), end('steer-traj')],
    [start('done-mid'), end('recap')],
  ]).build();

  chapterChips(s, [['01 / ON THE DEV BOX', 'box-add', 'box-close'], ['02 / THE PLAN IS A DOC', 'plan-doc', 'plan-read'], ['03 / ONLY RISKY ASKS', 'rule-ask', 'rule-git'],
    ['04 / FROM YOUR PHONE', 'phone-push', 'phone-allow'], ['05 / SEE AND STEER', 'steer-card', 'steer-traj'], ['06 / SIX TICKS', 'done-mid', 'done-all']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
