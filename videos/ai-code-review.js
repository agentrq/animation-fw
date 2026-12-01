// AgentRQ tutorial video: AI code review on every pull request, about seven minutes. A reviewer
// workspace works in its own clone of acme/shop. Its agent saves the team's code-review skill; a
// trigger on review_requested gives it a task for every pull request labeled agent-review; the
// github hook checks the webhook secret and routes only pr.labeled for that label. Then #245 gets a
// findings card, Post review and Allow Once post it, a developer's pushback becomes a memory, #248's
// review leaves that finding out, and Deliveries and the Auto-Allow List keep you in control.
// Everything on screen ran for real on a local AgentRQ: GitHub-signed pull_request deliveries through
// the hook, the trigger's tasks, the agent's replies, A2UI cards, memory saves and permission
// requests over MCP, and Post review, Allow Once and Always Allow clicked in the browser. GitHub's
// own webhook form is drawn. The captures and their regions are in videos/screens/ai-code-review.
// Build: node bin/video.js videos/ai-code-review.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, groundStrip, pane, bubbleLine, tagChip, from, fadeSpan, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'ai-code-review.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/ai-code-review');

// reviewer's agent, and two more on the ground.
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

// A pull request that waits a day for a review a machine could have written.
export function artWait(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 50, w: 520, h: 96, title: 'PULL REQUEST #245', color: C.text, lines: [['checkout: pay part of an order', C.text], ['opened 10:00 · reviews: none yet', C.dim]] }), at('hook', 1.9)),
    from(s, tagChip(s, 'first review: next day, 15:40', { x: ARTX, y: 170, fill: C.ask }), at('hook', 4.4)),
    from(s, tagChip(s, 'a missing test', { x: ARTX, y: 230, fill: C.card, color: C.text }), at('pain', 0.8)),
    from(s, tagChip(s, 'can go negative', { x: ARTX + 190, y: 230, fill: C.card, color: C.text }), at('pain', 1.7)),
    from(s, tagChip(s, 'two writes, no transaction', { x: ARTX, y: 280, fill: C.card, color: C.text }), at('pain', 3.5)),
    from(s, tagChip(s, 'a machine could catch these', { x: ARTX + 60, y: 340, fill: C.blocked, color: C.text }), at('pain', 5.5)));
}

// The promise: a label in, a ranked review out, posted on your click.
export function artFlow(s, at) {
  const STEPS = [['label: agent-review', C.card, C.text, 0.5], ['checkout + go test', C.card, C.text, 2.5], ['ranked findings', GREEN, C.ink, 4.2], ['you: Post review', C.ask, C.ink, 5.0]];
  return g({}, ...STEPS.map(([text, fill, color, o], i) => from(s, tagChip(s, text, { x: ARTX + (i % 2) * 250, y: 90 + i * 66, fill, color }), at('promise', o))));
}

// Three reviewers, three different checklists.
export function artReviewers(s, at) {
  const SAY = ['naming, please', 'where is the test?', 'is this safe?'];
  return g({},
    ...SAY.map((t, i) => from(s, bubbleLine(s, { x: ARTX + i * 60, y: 70 + i * 50, w: 250, text: t }), at('skill-pain', 1.0 + i * 0.6))),
    from(s, tagChip(s, 'a bot forgets what you agreed', { x: ARTX + 40, y: 250, fill: C.blocked, color: C.text }), at('skill-pain', 4.4)),
    from(s, tagChip(s, 'one playbook: a skill', { x: ARTX + 140, y: 310, fill: GREEN }), at('skill-pain', 5.6)));
}

// A poller you host yourself.
function artPoller(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 500, h: 96, title: 'CRON · */5 * * * *', color: C.dim, lines: [['GET /repos/acme/shop/pulls', C.dim], ['GET /repos/acme/shop/pulls', C.dim]] }), at('ev-pain', 1.0)),
    from(s, tagChip(s, 'one more service', { x: ARTX + 40, y: 200, fill: C.card, color: C.text }), at('ev-pain', 2.9)),
    from(s, tagChip(s, 'broken at 3 am', { x: ARTX + 220, y: 260, fill: C.blocked, color: C.text }), at('ev-pain', 5.5)));
}

// Every label and every branch, all on the board.
function artFlood(s, at) {
  const R = ['labeled: needs-design', 'labeled: wontfix', 'push: docs/typo', 'labeled: release/1.4'];
  return g({},
    ...R.map((r, i) => from(s, tagChip(s, r, { x: ARTX + (i % 2) * 230, y: 70 + Math.floor(i / 2) * 50, fill: C.card, color: C.text }), at('gh-pain', 1.6 + i * 0.6))),
    from(s, tagChip(s, 'work nobody asked for', { x: ARTX + 60, y: 210, fill: C.blocked, color: C.text }), at('gh-pain', 5.3)),
    from(s, tagChip(s, 'only agent-review, only main', { x: ARTX + 120, y: 280, fill: GREEN }), at('gh-pain', 6.0)));
}

// A day of waiting, now minutes.
function artClock(s, at) {
  return g({},
    from(s, tagChip(s, 'before: 1 day', { x: ARTX, y: 120, fill: C.card, color: C.text }), at('run-pain', 1.0)),
    from(s, el('rect', { x: ARTX - 6, y: 132, width: 160, height: 3, fill: C.blocked, class: 'px' }), at('run-pain', 2.6)),
    from(s, tagChip(s, 'now: minutes', { x: ARTX + 200, y: 200, fill: GREEN }), at('run-pain', 3.3)));
}

// The same wrong comment, again and again.
export function artRepeat(s, at) {
  return g({},
    ...[0, 1, 2].map((i) => from(s, bubbleLine(s, { x: ARTX + i * 40, y: 70 + i * 46, w: 300, text: `#24${i + 1}: add t.Parallel()` }), at('mem-pain', 1.6 + i * 0.7))),
    from(s, tagChip(s, 'muted', { x: ARTX + 260, y: 230, fill: C.blocked, color: C.text }), at('mem-pain', 5.2)),
    from(s, tagChip(s, 'tell it once: memory', { x: ARTX + 60, y: 300, fill: GREEN }), at('mem-pain', 5.8)));
}

// What an agent must never do on its own.
function artNever(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 460, h: 74, title: 'NEVER ON ITS OWN', color: C.blocked, lines: [['gh pr merge 245', C.blocked]] }), at('ctl-pain', 1.2)),
    from(s, tagChip(s, 'it asks, you answer', { x: ARTX + 60, y: 180, fill: GREEN }), at('ctl-pain', 3.4)),
    from(s, tagChip(s, 'every delivery on record', { x: ARTX + 140, y: 240, fill: C.card, color: C.text }), at('ctl-pain', 4.3)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Skills, events, hooks and memory', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 560, y: 290, width: 600, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('What should your review agent check first?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// GitHub's own webhook form can't be captured here: drawn from the settings the tutorial uses.
function githubPane(s, at) {
  const X = 220;
  const Y = 56;
  const ROWS = [
    ['Payload URL', 'https://app.agentrq.com/api/v1/hooks/in/…?agentrq_hook_token=…', 0.6],
    ['Content type', 'application/json', 2.3],
    ['Secret', '••••••••••••  (the registration\'s webhook secret)', 3.2],
    ['Which events?', '◉ Let me select individual events:  ☑ Pull requests', 3.7],
    ['Labels', 'agent-review', 4.6],
  ];
  return g({},
    el('rect', { x: 0, y: 0, width: VW, height: BAND, fill: C.bg }),
    pane(s, { x: X, y: Y, w: 760, h: 420, title: 'GITHUB · ACME/SHOP · SETTINGS · WEBHOOKS · ADD WEBHOOK', color: C.text }),
    ...ROWS.map(([k, v, o], i) => from(s, g({},
      s.text(k, { x: X + 28, y: Y + 70 + i * 66, font: 'semi', size: 14, fill: C.dim }),
      el('rect', { x: X + 28, y: Y + 80 + i * 66, width: 704, height: 30, fill: C.panel, stroke: i === 4 ? C.ask : C.line, 'stroke-width': 2, class: 'px' }),
      s.text(v, { x: X + 40, y: Y + 100 + i * 66, font: 'mono', size: 13, fill: C.text })), at('gh-github', o))),
    from(s, tagChip(s, 'drawn: GitHub\'s own form', { x: X + 520, y: Y + 400, fill: C.card, color: C.dim }), at('gh-github', 0.6)));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('run-card', 3.4),
    thumbnail: at('run-card', 3.4),
    description: 'AgentRQ tutorial, narrated over real screens of the app: a reviewer workspace in its own clone of acme/shop; its agent saves the team\'s code-review skill; a review_requested event and trigger; the github hook with a generated webhook secret, branch main, repository acme/shop and the agent-review label, routing only pr.labeled; #245 becomes a task, the agent replies with a ranked findings card, Post review and Allow Once post one review; a developer\'s pushback becomes the memory review-exceptions.md and #248\'s review leaves that finding out; Deliveries show the duplicate and the bad signature, and the Always Allow rule is deleted.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('pain')], kicker: 'CODE REVIEW', headline: ['A day to wait.', 'Half was easy.'], sub: 'A machine could catch most of it.', art: artWait },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Label it.', 'Click post.'], sub: 'A ranked first review, in minutes.', art: artFlow },
    { span: [start('skill-pain'), end('skill-pain')], kicker: '01 / THE PLAYBOOK', headline: ['Every reviewer', 'checks something else.'], sub: 'Write the review down once.', art: artReviewers },
    { span: [start('ev-pain'), end('ev-pain')], kicker: '02 / ONE EVENT', headline: ['No poller', 'to babysit.'], sub: 'GitHub calls you instead.', art: artPoller },
    { span: [start('gh-pain'), end('gh-pain')], kicker: '03 / CONNECT GITHUB', headline: ['Every label', 'is too many.'], sub: 'Only the one that asks for a review.', art: artFlood },
    { span: [start('run-pain'), end('run-pain')], kicker: '04 / LABEL TO REVIEW', headline: ['From a day', 'to minutes.'], sub: 'Label #245 and watch.', art: artClock },
    { span: [start('mem-pain'), end('mem-pain')], kicker: '05 / IT LEARNS', headline: ['The same wrong', 'comment, again.'], sub: 'Tell it once. It remembers.', art: artRepeat },
    { span: [start('ctl-pain'), end('ctl-pain')], kicker: '06 / YOU STAY IN CONTROL', headline: ['It asks.', 'You answer.'], sub: 'Every delivery and rule on record.', art: artNever },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Label it.', 'Click post.'], sub: 'AI code review on every pull request.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  // The three agents stand under every card and react to its story.
  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { work: [sp('run-pain', 3.3)], done: [sp('promise', 4.2), sp('cta', 1)], say: [['zZ', [sp('hook', 4.4)]]] },
    codex: { ask: [sp('gh-pain', 5.3)], done: [sp('cta', 1.3)], work: [sp('skill-pain', 5.6)], say: [['?', [sp('ev-pain', 2.9)]]] },
    hermes: { ask: [sp('pain', 5.5), sp('mem-pain', 5.2)], done: [sp('promise', 5.0), sp('ctl-pain', 3.4), sp('cta', 1.6)], say: [['zZ', [sp('pain', 1)]]] },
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
  // Measured on the shots (CSS px).
  const ASK = [676, 104, 740, 70]; // skill-task: the title and the one-line description
  const SKILL_TOP = [520, 185, 880, 250]; // skill-page: name, agents switch, workspaces
  const SKILL_BODY = [780, 440, 600, 360]; // skill-page: the steps
  const PAYLOAD = [311, 330, 400, 75]; // trig-bottom: {{EVENT_PAYLOAD}} and {{EVENT_FAQ}}
  const STEPS = [311, 425, 700, 110]; // trig-bottom: load the skill, steps 1 to 4
  const HOOK_CARD = [310, 140, 360, 90]; // hook-form: the github hook
  const COUNTS = [676, 280, 290, 24]; // run-card: 1 critical, 1 major, 1 minor
  const CRIT = [676, 364, 710, 42]; // run-card: the critical finding
  const MAJOR = [676, 400, 710, 50]; // next-card: the one major finding
  const CLICKED = [1240, 250, 170, 50]; // run-done: your Post review reply
  const DONE_ROW = [290, 150, 340, 50]; // run-done: the task under Recently Completed
  const MEM_NAME = [555, 212, 200, 20]; // mem-tab: review-exceptions.md
  const RULE_ROW = [546, 212, 812, 58]; // auto-rule: Bash gh *
  const TRASH = [1310, 228, 30, 30]; // auto-rule: its delete icon

  // 01 The playbook
  sc.show('skill-task', start('skill-ask'), { fade: 0 }).cut(start('skill-ask'), 'window');
  sc.look(at('skill-ask', 1.2), TASK, { dur: 0.7 });
  sc.callout(at('skill-ask', 2.3), end('skill-ask') - 0.3, ASK, { label: 'a task: save this playbook as a skill', side: 'below' });
  sc.callout(at('skill-saved', 0.9), at('skill-saved', 2.6), 'reply', { label: 'saved, it replies', side: 'below' });
  sc.callout(at('skill-saved', 2.7), end('skill-saved') - 0.3, 'reply', { label: 'in your account, not one laptop', side: 'below' });
  sc.show('skill-page', start('skill-page'), { fade: 0.3 }).cut(start('skill-page'), 'window');
  sc.look(at('skill-page', 0.8), SKILL_TOP, { dur: 0.7 });
  sc.callout(at('skill-page', 2.0), at('skill-page', 2.6), 'name', { label: 'code-review', side: 'right' });
  sc.callout(at('skill-page', 2.7), at('skill-page', 4.0), 'enabled', { label: 'available to agents', side: 'left' });
  sc.callout(at('skill-page', 4.1), end('skill-page') - 0.3, 'workspaces', { label: 'on for reviewer', side: 'below' });
  sc.look(start('skill-steps'), SKILL_BODY, { dur: 0.6 });
  sc.callout(at('skill-steps', 1.7), end('skill-steps') - 0.3, 'body', { label: 'the steps every review follows', side: 'left' });
  sc.show('ws-general', start('ws-mission'), { fade: 0.3 }).cut(start('ws-mission'), [530, 140, 850, 400]);
  sc.callout(at('ws-mission', 2.3), at('ws-mission', 4.0), [755, 162, 300, 42], { label: 'its own clone', side: 'right' });
  sc.callout(at('ws-mission', 4.1), end('ws-mission') - 0.3, 'mission', { label: 'the checklist, in order', side: 'below' });
  sc.show('ws-yolo', start('ws-yolo'), { fade: 0.3 }).cut(start('ws-yolo'), [530, 420, 850, 250]);
  sc.callout(at('ws-yolo', 1.8), end('ws-yolo') - 0.3, 'yolo', { label: 'YOLO mode: off', side: 'above' });

  // 02 One event
  sc.show('events', start('ev-new'), { fade: 0 }).cut(start('ev-new'), 'window');
  sc.look(at('ev-new', 0.6), [270, 20, 1150, 300], { dur: 0.6 });
  sc.callout(at('ev-new', 1.9), at('ev-new', 3.0), 'newev', { label: 'New Event', side: 'below' });
  sc.callout(at('ev-new', 3.1), end('ev-new') - 0.3, 'rev', { label: 'review_requested', side: 'below' });
  sc.show('event-page', start('ev-trigger'), { fade: 0.3 }).cut(start('ev-trigger'), [280, 30, 1130, 380]);
  sc.callout(at('ev-trigger', 1.3), at('ev-trigger', 2.1), 'add', { label: 'Add Trigger', side: 'below' });
  sc.click(at('ev-trigger', 2.2), 'add');
  sc.show('trig-top', at('ev-trigger', 2.4), { fade: 0.25 }).away(at('ev-trigger', 2.5)).cut(at('ev-trigger', 2.4), [290, 420, 800, 140]);
  sc.callout(at('ev-trigger', 2.6), at('ev-trigger', 3.9), 'ws', { label: 'reviewer gets the task', side: 'below' });
  sc.callout(at('ev-trigger', 4.0), end('ev-trigger') - 0.3, 'title', { label: 'Review {{EVENT_SUBJECT}}', side: 'below' });
  sc.show('trig-bottom', start('ev-body'), { fade: 0.3 }).cut(start('ev-body'), [290, 260, 760, 300]);
  sc.callout(at('ev-body', 0.6), at('ev-body', 3.4), PAYLOAD, { label: 'what GitHub sent', side: 'right' });
  sc.callout(at('ev-body', 3.5), end('ev-body') - 0.3, STEPS, { label: 'the skill; post nothing until I click', side: 'above' });
  sc.look(start('ev-yolo'), [600, 580, 800, 220], { dur: 0.6 });
  sc.callout(at('ev-yolo', 1.4), at('ev-yolo', 4.0), 'yolo', { label: 'YOLO off', side: 'above' });
  sc.callout(at('ev-yolo', 4.1), end('ev-yolo') - 0.3, 'submit', { label: 'save', side: 'above' });

  // 03 Connect GitHub
  sc.show('hooks-empty', start('gh-new'), { fade: 0 }).cut(start('gh-new'), 'window');
  sc.look(at('gh-new', 1.0), [700, 20, 720, 260], { dur: 0.6 });
  sc.callout(at('gh-new', 2.0), at('gh-new', 2.9), 'newreg', { label: 'New registration', side: 'below' });
  sc.click(at('gh-new', 3.0), 'newreg');
  sc.show('hook-form', at('gh-new', 3.3), { fade: 0.25 }).away(at('gh-new', 3.4)).cut(at('gh-new', 3.3), [290, 20, 760, 250]);
  sc.callout(at('gh-new', 3.5), at('gh-new', 4.5), [314, 32, 420, 42], { label: 'a name', side: 'right' });
  sc.callout(at('gh-new', 4.6), end('gh-new') - 0.3, HOOK_CARD, { label: 'the built-in github hook', side: 'right' });
  sc.look(start('gh-secret'), [290, 320, 600, 150], { dur: 0.6 });
  sc.callout(at('gh-secret', 1.0), at('gh-secret', 2.9), 'gen', { label: 'Generate', side: 'below' });
  sc.callout(at('gh-secret', 3.0), at('gh-secret', 3.6), 'copy', { label: 'Copy', side: 'right' });
  sc.callout(at('gh-secret', 3.7), end('gh-secret') - 0.3, 'secret', { label: 'GitHub gets the same value', side: 'right' });
  sc.look(start('gh-filter'), [290, 480, 600, 300], { dur: 0.6 });
  sc.callout(at('gh-filter', 0.6), at('gh-filter', 2.4), 'branches', { label: 'the base branch: main', side: 'right' });
  sc.callout(at('gh-filter', 2.5), at('gh-filter', 3.7), 'repos', { label: 'acme/shop only', side: 'right' });
  sc.callout(at('gh-filter', 3.8), end('gh-filter') - 0.3, 'labels', { label: 'only agent-review', side: 'right' });
  sc.show('hook-routes', start('gh-routes'), { fade: 0.3 }).cut(start('gh-routes'), [560, 240, 840, 260]);
  sc.callout(at('gh-routes', 1.0), at('gh-routes', 2.5), [856, 388, 512, 52], { label: 'pr.labeled: review_requested', side: 'left' });
  sc.callout(at('gh-routes', 2.6), end('gh-routes') - 0.3, [856, 316, 512, 60], { label: 'not routed: fires for any reviewer', side: 'left' });
  sc.look(start('gh-url'), [700, 560, 700, 220], { dur: 0.5 });
  sc.click(at('gh-url', 0.8), 'submit');
  sc.show('hook-url', at('gh-url', 1.2), { fade: 0.3 }).away(at('gh-url', 1.3)).cut(at('gh-url', 1.2), [290, 100, 1100, 250]);
  sc.callout(at('gh-url', 1.6), at('gh-url', 2.8), 'url', { label: 'the payload URL', side: 'above' });
  sc.callout(at('gh-url', 2.9), at('gh-url', 4.2), 'once', { label: 'shown only this once', side: 'below' });
  sc.callout(at('gh-url', 4.3), end('gh-url') - 0.3, 'rotate', { label: 'Rotate Token: a new one', side: 'below' });

  // 04 Label to review
  sc.show('run-board', start('run-label'), { fade: 0 }).cut(start('run-label'), 'window');
  sc.look(at('run-label', 0.4), [860, 600, 580, 210], { dur: 0.6 });
  sc.callout(at('run-label', 1.1), at('run-label', 3.3), 'toast', { label: 'the label fired the hook', side: 'left' });
  sc.look(at('run-label', 3.3), [280, 107, 600, 250], { dur: 0.4 });
  sc.callout(at('run-label', 3.7), end('run-label') - 0.3, 'row', { label: 'a task, named after the pull request', side: 'right' });
  sc.show('run-task', start('run-payload'), { fade: 0.3 }).cut(start('run-payload'), TASK);
  sc.callout(at('run-payload', 0.9), at('run-payload', 4.5), 'payload', { label: 'what GitHub sent', side: 'below' });
  sc.callout(at('run-payload', 4.6), end('run-payload') - 0.3, 'payload', { label: 'the branches and the link', side: 'below' });
  sc.show('run-pick', start('run-pick'), { fade: 0.3 }).cut(start('run-pick'), [650, 180, 760, 200]);
  sc.callout(at('run-pick', 1.4), end('run-pick') - 0.3, 'pick', { label: 'checked out, go test: ok', side: 'below' });
  sc.show('run-card', start('run-card'), { fade: 0.3 }).cut(start('run-card'), [650, 220, 760, 380]);
  sc.callout(at('run-card', 1.5), at('run-card', 2.9), 'card', { label: 'a findings card', side: 'above' });
  sc.callout(at('run-card', 3.0), end('run-card') - 0.3, COUNTS, { label: 'ranked by severity', side: 'right' });
  sc.callout(at('run-critical', 0.6), end('run-critical') - 0.3, CRIT, { label: 'the same $50, spent twice', side: 'above' });
  sc.callout(at('run-post', 0.7), at('run-post', 2.9), 'card', { label: 'nothing on GitHub yet', side: 'above' });
  sc.callout(at('run-post', 3.0), at('run-post', 3.7), 'post', { label: 'Post review', side: 'left' });
  sc.click(at('run-post', 3.8), 'post');
  sc.callout(at('run-post', 4.0), end('run-post') - 0.3, 'skip', { label: 'Skip: posts nothing', side: 'below' });
  sc.show('run-perm', start('run-perm'), { fade: 0.3 }).away(at('run-perm', 0.1)).cut(start('run-perm'), [650, 300, 760, 280]);
  sc.callout(at('run-perm', 2.2), at('run-perm', 4.6), 'cmd', { label: 'the exact command', side: 'above' });
  sc.callout(at('run-perm', 4.7), at('run-perm', 5.2), 'once', { label: 'Allow Once', side: 'below' });
  sc.click(at('run-perm', 5.3), 'once');
  sc.show('run-done', start('run-done'), { fade: 0.3 }).away(at('run-done', 0.1)).cut(start('run-done'), [650, 230, 760, 370]);
  sc.callout(at('run-done', 0.2), at('run-done', 1.1), CLICKED, { label: 'your click', side: 'left' });
  sc.callout(at('run-done', 1.2), at('run-done', 4.0), 'posted', { label: 'one review, a comment per line', side: 'above' });
  sc.look(at('run-done', 4.0), [280, 145, 480, 100], { dur: 0.4 });
  sc.callout(at('run-done', 4.5), end('run-done') - 0.3, DONE_ROW, { label: 'completed', side: 'right' });

  // 05 It learns
  sc.show('mem-typed', start('mem-reply'), { fade: 0 }).cut(start('mem-reply'), [650, 540, 760, 240]);
  sc.callout(at('mem-reply', 0.7), end('mem-reply') - 0.3, 'box', { label: 'tell it why, in the task', side: 'above' });
  sc.show('mem-saved', start('mem-saved'), { fade: 0.3 }).cut(start('mem-saved'), [650, 340, 760, 260]);
  sc.callout(at('mem-saved', 0.8), at('mem-saved', 2.3), 'mine', { label: 'a reply reopens it', side: 'above' });
  sc.callout(at('mem-saved', 2.4), end('mem-saved') - 0.3, 'saved', { label: 'saved: review-exceptions.md', side: 'above' });
  sc.show('mem-tab', start('mem-tab'), { fade: 0.3 }).cut(start('mem-tab'), [530, 160, 860, 260]);
  sc.callout(at('mem-tab', 2.2), at('mem-tab', 3.7), MEM_NAME, { label: 'Settings, Memories', side: 'right' });
  sc.callout(at('mem-tab', 3.8), end('mem-tab') - 0.3, 'rule', { label: 'the rule, why, who', side: 'below' });
  sc.show('next-card', start('mem-next'), { fade: 0.3 }).cut(start('mem-next'), [650, 250, 760, 330]);
  sc.callout(at('mem-next', 1.7), at('mem-next', 2.7), 'card', { label: '#248: one finding', side: 'above' });
  sc.callout(at('mem-next', 2.8), at('mem-next', 3.7), MAJOR, { label: 'a real one', side: 'above' });
  sc.callout(at('mem-next', 3.8), end('mem-next') - 0.3, 'left', { label: 'left out, per memory', side: 'below' });

  // 06 You stay in control
  sc.show('deliveries', start('ctl-deliv'), { fade: 0 }).cut(start('ctl-deliv'), [290, 200, 1100, 450]);
  sc.callout(at('ctl-deliv', 1.5), at('ctl-deliv', 2.9), 'd3', { label: '#245: a task', side: 'above' });
  sc.callout(at('ctl-deliv', 3.0), at('ctl-deliv', 4.7), 'd1', { label: 'Duplicate: fires nothing', side: 'above' });
  sc.callout(at('ctl-deliv', 4.8), end('ctl-deliv') - 0.3, 'd0', { label: 'Rejected: a wrong secret', side: 'above' });
  sc.show('next-perm', start('ctl-rule'), { fade: 0.3 }).cut(start('ctl-rule'), [650, 300, 760, 280]);
  sc.callout(at('ctl-rule', 1.9), at('ctl-rule', 2.7), 'always', { label: 'Always Allow', side: 'below' });
  sc.show('auto-rule', at('ctl-rule', 2.8), { fade: 0.3 }).cut(at('ctl-rule', 2.8), [530, 120, 860, 330]);
  sc.callout(at('ctl-rule', 3.3), end('ctl-rule') - 0.3, RULE_ROW, { label: 'gh *: every gh command', side: 'below' });
  sc.callout(at('ctl-delete', 0.3), at('ctl-delete', 0.8), TRASH, { label: 'delete it', side: 'left' });
  sc.click(at('ctl-delete', 0.9), TRASH);
  sc.show('auto-deleted', at('ctl-delete', 1.1), { fade: 0.3 }).away(at('ctl-delete', 1.2)).cut(at('ctl-delete', 1.1), [530, 420, 860, 300]);
  sc.callout(at('ctl-delete', 1.4), at('ctl-delete', 2.9), 'update', { label: 'Update Workspace', side: 'above' });
  sc.callout(at('ctl-delete', 3.0), end('ctl-delete') - 0.3, 'update', { label: 'and a token that can\'t merge', side: 'above' });

  // Recap
  sc.show('run-card', start('recap'), { fade: 0.4 }).cut(start('recap'), [650, 220, 760, 380]);
  sc.callout(at('recap', 1.8), at('recap', 3.6), COUNTS, { label: 'a ranked first review', side: 'right' });
  sc.show('next-checked', at('recap', 3.7), { fade: 0.3 }).cut(at('recap', 3.7), [650, 200, 760, 330]);
  sc.callout(at('recap', 3.9), at('recap', 4.6), 'post', { label: 'posted when you say so', side: 'left' });
  sc.show('mem-tab', at('recap', 4.7), { fade: 0.3 }).cut(at('recap', 4.7), [530, 160, 860, 260]);
  sc.callout(at('recap', 4.9), end('recap') - 0.3, 'rule', { label: 'and it learns', side: 'below' });

  sc.visible([
    [start('skill-ask'), end('ws-yolo')],
    [start('ev-new'), end('ev-yolo')],
    [start('gh-new'), end('gh-url')],
    [start('run-label'), end('run-done')],
    [start('mem-reply'), end('mem-next')],
    [start('ctl-deliv'), end('recap')],
  ]).build();
  s.add(fadeSpan(s, githubPane(s, at), [start('gh-github'), end('gh-github')]));

  chapterChips(s, [['01 / THE PLAYBOOK', 'skill-ask', 'ws-yolo'], ['02 / ONE EVENT', 'ev-new', 'ev-yolo'], ['03 / CONNECT GITHUB', 'gh-new', 'gh-github'],
    ['04 / LABEL TO REVIEW', 'run-label', 'run-done'], ['05 / IT LEARNS', 'mem-reply', 'mem-next'], ['06 / YOU STAY IN CONTROL', 'ctl-deliv', 'ctl-delete']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
