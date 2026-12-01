// AgentRQ tutorial video: a planner, builder and reviewer agent team that works in parallel, about
// six and a half minutes. The supervisor makes three workspaces (one per role, the role written in
// each mission), four events and a trigger on each. You give each workspace its own checkout. The
// planner fires plan_ready three times; each builder task is spun up into a fork with its own git
// worktree; finished builds fire code_changed and the reviewer gets a task; one passes, one goes
// back with changes_requested and is moved into the fork that wrote it; review_passed gives you a
// merge task, and the fork merges back into builder. Everything on screen ran for real on a local
// AgentRQ: the supervisor's own tools over coremcp, every agent's replies and events over MCP, an
// enrolled agentrqd for Spin up, and the dialogs clicked in the browser. The one drawn pane is the
// git worktree terminal, from the commands' real output. The captures and their regions are in
// videos/screens/agent-team.
// Build: node bin/video.js videos/agent-team.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, fadeSpan, groundStrip, pane, bubbleLine, tagChip, from, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'agent-team.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/agent-team');

// The planner, a builder and the reviewer.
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

// One agent on the whole feature: slow, and it reviews itself.
export function artSolo(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 96, title: 'ONE AGENT · GIFT CARDS', color: C.blocked, lines: [['step 2 of 7 · 3 h 12 m', C.text], ['review: approved by itself', C.dim]] }), at('hook', 0.8)),
    from(s, tagChip(s, '3 hours, step two', { x: ARTX, y: 180, fill: C.card, color: C.text }), at('hook', 3.9)),
    from(s, tagChip(s, 'grades its own homework', { x: ARTX + 220, y: 180, fill: C.blocked, color: C.text }), at('hook', 7.2)),
    ...['same files', 'same branch', 'same port'].map((t, i) => from(s, tagChip(s, t, { x: ARTX + i * 170, y: 290, fill: C.ask }), at('pain', 6.5 + i * 0.7))));
}

// The promise: planner, three builders side by side, a reviewer, you.
export function artTeam(s, at) {
  const step = (x, y, text, fill, color, o) => from(s, tagChip(s, text, { x, y, fill, color }), at('promise', o));
  return g({},
    step(ARTX, 80, 'planner splits', C.card, C.text, 2.1),
    ...['builder · worktree 1', 'builder · worktree 2', 'builder · worktree 3'].map((t, i) => step(ARTX + 190, 40 + i * 50, t, C.card, C.text, 3.7 + i * 0.4)),
    step(ARTX + 120, 230, 'reviewer reads every change', C.card, C.text, 7.0),
    step(ARTX + 120, 300, 'you merge', GREEN, C.ink, 10.2));
}

// A team by hand: the count of things to make.
function artByHand(s, at) {
  return g({},
    ...[['3 workspaces', 1.8], ['4 events', 3.0], ['4 triggers', 4.0]].map(([t, o], i) => from(s, tagChip(s, t, { x: ARTX + i * 160, y: 110, fill: C.card, color: C.text }), at('sup-pain', o))),
    from(s, bubbleLine(s, { x: ARTX + 40, y: 220, w: 420, text: 'Set up a planner, builder and reviewer.', you: true }), at('sup-pain', 4.9)));
}

// Two agents writing one file in one folder.
function artClash(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 140, title: '~/CODE/SHOP', color: C.blocked, lines: [['claude  edit internal/checkout/redeem.go', C.text], ['codex   edit internal/checkout/redeem.go', C.text], ['git: your local changes would be overwritten', C.blocked]] }), at('dir-pain', 0.8)),
    from(s, tagChip(s, 'one checkout per role', { x: ARTX + 140, y: 250, fill: GREEN }), at('dir-pain', 4.3)));
}

// You, carrying one agent's answer to the next.
function artGlue(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 70, w: 440, text: 'planner: here are the three items...' }), at('wire-pain', 1.0)),
    from(s, bubbleLine(s, { x: ARTX + 60, y: 150, w: 440, text: 'builder, please do item one: ...', you: true }), at('wire-pain', 3.0)),
    from(s, tagChip(s, 'you are the glue', { x: ARTX + 160, y: 260, fill: C.blocked, color: C.text }), at('wire-pain', 5.2)));
}

// Three tasks queued behind one agent.
export function artQueue(s, at) {
  return g({},
    ...['Build gift card model', 'Build gift card redeem', 'Build gift card field'].map((t, i) => from(s, g({},
      el('rect', { x: ARTX, y: 60 + i * 62, width: 460, height: 48, fill: C.panel, stroke: C.line, 'stroke-width': 2, class: 'px' }),
      el('rect', { x: ARTX + 14, y: 78 + i * 62, width: 10, height: 10, fill: i === 0 ? GREEN : C.dim, class: 'px' }),
      s.text(t, { x: ARTX + 36, y: 89 + i * 62, font: 'mono', size: 13, fill: C.text })), at('fan-pain', 1.0 + i * 0.4))),
    from(s, tagChip(s, 'one after another', { x: ARTX + 140, y: 270, fill: C.blocked, color: C.text }), at('fan-pain', 3.5)));
}

// The builder reviewing its own change.
export function artSelf(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 80, w: 420, text: 'I checked my own code: looks great!' }), at('rev-pain', 1.0)),
    from(s, tagChip(s, 'reviewed by: itself', { x: ARTX + 60, y: 200, fill: C.blocked, color: C.text }), at('rev-pain', 2.1)),
    from(s, tagChip(s, 'always passes', { x: ARTX + 260, y: 270, fill: C.ask }), at('rev-pain', 3.7)));
}

// main, behind a person.
export function artGate(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 460, h: 96, title: 'MAIN', color: C.lit, lines: [['feat/gift-card-ui   reviewed, waiting', C.text], ['merged by: you', GREEN]] }), at('merge-pain', 1.0)),
    from(s, tagChip(s, 'no agent merges to main', { x: ARTX + 80, y: 200, fill: C.ask }), at('merge-pain', 2.4)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Workspaces, events, triggers and forks', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 560, y: 290, width: 600, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('Which role would you add to your agent team?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// Drawn from the commands' real output: the two worktrees, made once.
function worktreePane(s, at) {
  const X = 140;
  const Y = 70;
  const T = (o) => at('dir-tree', o);
  const row = (y, cols, fill, t) => from(s, g({}, ...cols.map(([x, text]) => s.text(text, { x: X + 22 + x, y, font: 'mono', size: 17, fill }))), t);
  return g({},
    el('rect', { x: 0, y: 0, width: VW, height: BAND, fill: C.bg }),
    pane(s, { x: X, y: Y, w: 920, h: 430, title: 'DEV-LAPTOP · ~/CODE/SHOP · TERMINAL', color: C.lit }),
    row(Y + 70, [[0, '$ git worktree add --detach ~/code/shop-build main']], C.lit, T(2.0)),
    row(Y + 100, [[0, 'Preparing worktree (detached HEAD abe0403)']], C.dim, T(2.6)),
    row(Y + 140, [[0, '$ git worktree add --detach ~/code/shop-review main']], C.lit, T(5.2)),
    row(Y + 170, [[0, 'Preparing worktree (detached HEAD abe0403)']], C.dim, T(5.8)),
    row(Y + 210, [[0, '$ git worktree list']], C.lit, T(6.6)),
    row(Y + 240, [[0, '/home/ada/code/shop'], [330, 'abe0403'], [440, '[main]']], C.text, T(7.0)),
    row(Y + 270, [[0, '/home/ada/code/shop-build'], [330, 'abe0403'], [440, '(detached HEAD)']], C.text, T(7.3)),
    row(Y + 300, [[0, '/home/ada/code/shop-review'], [330, 'abe0403'], [440, '(detached HEAD)']], C.text, T(7.6)),
    from(s, tagChip(s, 'main stays free', { x: X + 620, y: Y + 350, fill: GREEN }), T(8.4)));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('fan-spin', 5.0),
    thumbnail: at('fan-spin', 5.0),
    description: 'AgentRQ tutorial, narrated over real screens of the app: the supervisor builds a planner, builder and reviewer team (three workspaces, four events, a trigger on each); each role gets its own git worktree as its working directory; the planner fires plan_ready three times and each builder task is spun up into a fork; finished builds fire code_changed for the reviewer, who passes one and sends one back with changes_requested, moved into the fork that wrote it; review_passed gives you a merge task, and the fork merges back into builder.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('pain')], kicker: 'ONE AGENT, ONE FEATURE', headline: ['Three hours.', 'Self-approved.'], sub: 'Slow, and it grades its own work.', art: artSolo },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Plan. Build.', 'Review. Merge.'], sub: 'A small agent team, in parallel.', art: artTeam },
    { span: [start('sup-pain'), end('sup-pain')], kicker: '01 / ASK FOR THE TEAM', headline: ['Eleven things', 'to set up.'], sub: 'Or one request to the supervisor.', art: artByHand },
    { span: [start('dir-pain'), end('dir-pain')], kicker: '02 / ONE FOLDER PER ROLE', headline: ['Two agents.', 'One folder.'], sub: 'They overwrite each other.', art: artClash },
    { span: [start('wire-pain'), end('wire-pain')], kicker: '03 / EVENTS HAND OFF', headline: ['You are', 'the glue.'], sub: 'Copying answers between chats.', art: artGlue },
    { span: [start('fan-pain'), end('fan-pain')], kicker: '04 / FAN OUT', headline: ['One queue.', 'One at a time.'], sub: 'Three tasks still wait in line.', art: artQueue },
    { span: [start('rev-pain'), end('rev-pain')], kicker: '05 / A SECOND PAIR OF EYES', headline: ['It reviewed', 'itself.'], sub: 'So it always passes.', art: artSelf },
    { span: [start('merge-pain'), end('merge-pain')], kicker: '06 / YOU MERGE', headline: ['main is', 'yours.'], sub: 'Nothing lands until you say so.', art: artGate },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Plan. Build.', 'Review. Merge.'], sub: 'Your agent team, in parallel.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  // The three agents stand under every card and react to its story.
  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { work: [sp('hook', 1.0), sp('fan-pain', 1.0)], done: [sp('promise', 10.2), sp('cta', 1)], say: [['zZ', [sp('rev-pain', 1.5)]]] },
    codex: { ask: [sp('dir-pain', 2.3)], done: [sp('cta', 1.3)], work: [sp('promise', 3.7)], say: [['?', [sp('wire-pain', 3.0)]]] },
    hermes: { ask: [sp('pain', 5.5), sp('merge-pain', 2.4)], done: [sp('promise', 7.0), sp('cta', 1.6)], say: [['!', [sp('sup-pain', 2)]]] },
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
  const FORM = [320, 200, 1040, 290]; // the new-task form
  const MSG = [650, 215, 760, 130]; // a task's first message
  const TASKV = [650, 90, 760, 260]; // a task: title, then its body
  const SIDE = [10, 285, 640, 220]; // the sidebar's workspaces, with the list beside them
  const TEAM_SIDE = [26, 310, 200, 82]; // sup-reply: builder, planner, reviewer
  const FORKS = [40, 340, 200, 88]; // fan-fork: the three forks under builder
  const MISSION = [530, 320, 850, 220]; // dir-*: the mission box
  const MISSION_ROLE = [552, 349, 306, 26]; // the role line
  const PLAN_RULE = [552, 388, 790, 86]; // the rule: plan_ready per item
  const NAME = (y) => [305, y, 580, 42]; // events: an event's name and guidelines
  const PAYLOAD = [362, 538, 112, 24]; // trig-plan: Insert Event payload
  const TASK_ROW = (y) => [320, y, 200, 40]; // fan-event: a task's name and status
  const MACHINE = [544, 250, 262, 22]; // fan-spin: On dev-laptop
  const BRANCH = [672, 213, 170, 24]; // rev-task: Branch
  const CHECK = [672, 278, 360, 22]; // rev-task: Check first
  const BUG = [670, 216, 700, 44]; // rev-bug: the negative total
  const MOVE_TEXT = [580, 252, 275, 48]; // rev-move: Move fix-review-comments
  const MOVE_DLG = [480, 170, 480, 470];
  const BRANCH_M = [672, 213, 170, 44]; // merge-task: Branch and Commit
  const MERGE_DLG = [480, 250, 480, 310];
  const EMIT = [992, 625, 190, 42]; // trig-plan-2: the picked event
  const NOTE = [990, 690, 385, 30]; // trig-plan-2: its agent publishes it before completing
  const STOPS = [580, 333, 330, 46]; // merge-fork: the agent stops, the task moves back
  const KEPT = [580, 380, 330, 44]; // merge-fork: the folder deleted, the branch kept

  // 01 Ask for the team
  sc.show('sup-ask', start('sup-ask'), { fade: 0 }).cut(start('sup-ask'), 'window');
  sc.look(at('sup-ask', 0.6), FORM, { dur: 0.7 });
  sc.callout(at('sup-ask', 1.4), at('sup-ask', 3.7), 'title', { label: 'in the supervisor workspace', side: 'above' });
  sc.callout(at('sup-ask', 3.8), at('sup-ask', 8.9), 'body', { label: 'the team, in plain words', side: 'below' });
  sc.callout(at('sup-ask', 9.0), end('sup-ask') - 0.4, 'submit', { label: 'send it', side: 'below' });
  sc.click(end('sup-ask') - 0.3, 'submit');
  sc.show('sup-reply', start('sup-plan'), { fade: 0.3 }).away(at('sup-plan', 0.1)).cut(start('sup-plan'), MSG);
  sc.callout(at('sup-plan', 1.0), at('sup-plan', 3.5), 'plan', { label: 'its plan', side: 'below' });
  sc.callout(at('sup-plan', 3.6), end('sup-plan') - 0.3, 'plan', { label: 'a workspace per role, an event per handoff', side: 'below' });
  sc.look(start('sup-card'), [650, 320, 760, 300], { dur: 0.6 });
  sc.callout(at('sup-card', 0.9), at('sup-card', 4.3), 'card', { label: 'built with its own tools', side: 'above' });
  sc.look(at('sup-card', 4.3), SIDE, { dur: 0.4 });
  sc.callout(at('sup-card', 4.7), at('sup-card', 7.2), TEAM_SIDE, { label: 'planner, builder, reviewer', side: 'right' });
  sc.show('dir-planner', at('sup-card', 7.3), { fade: 0.3 }).cut(at('sup-card', 7.3), MISSION);
  sc.callout(at('sup-card', 7.6), end('sup-card') - 0.3, MISSION_ROLE, { label: 'the role, in the mission', side: 'right' });

  // 02 One folder per role (the git worktree pane is drawn below)
  sc.show('dir-planner', start('dir-set'), { fade: 0 }).cut(start('dir-set'), 'window');
  sc.look(at('dir-set', 0.6), [545, 150, 840, 160], { dur: 0.7 });
  sc.callout(at('dir-set', 1.4), at('dir-set', 5.1), 'workdir', { label: 'only you can set this', side: 'below' });
  sc.callout(at('dir-set', 5.2), at('dir-set', 6.8), 'workdir', { label: 'planner: the main checkout', side: 'below' });
  sc.show('dir-reviewer', at('dir-set', 6.9), { fade: 0.3 }).cut(at('dir-set', 6.9), [545, 150, 840, 160]);
  sc.callout(at('dir-set', 7.1), end('dir-set') - 0.3, 'workdir', { label: 'reviewer: its own worktree', side: 'below' });
  sc.show('dir-planner', start('dir-mission'), { fade: 0.3 }).cut(start('dir-mission'), MISSION);
  sc.callout(at('dir-mission', 1.0), at('dir-mission', 5.0), MISSION_ROLE, { label: 'plans, never edits code', side: 'right' });
  sc.callout(at('dir-mission', 5.1), end('dir-mission') - 0.3, PLAN_RULE, { label: 'plan_ready, once per item', side: 'below' });

  // 03 Events hand off the work
  sc.show('events', start('wire-events'), { fade: 0 }).cut(start('wire-events'), 'window');
  sc.look(at('wire-events', 0.6), [270, 120, 1150, 340], { dur: 0.7 });
  sc.callout(at('wire-events', 1.8), at('wire-events', 3.7), [289, 164, 1102, 280], { label: 'one event per handoff', side: 'above' });
  sc.callout(at('wire-events', 3.8), at('wire-events', 4.7), NAME(392), { label: 'plan_ready', side: 'right' });
  sc.callout(at('wire-events', 4.8), at('wire-events', 5.7), NAME(320), { label: 'code_changed', side: 'right' });
  sc.callout(at('wire-events', 5.8), at('wire-events', 7.4), NAME(248), { label: 'changes_requested', side: 'right' });
  sc.callout(at('wire-events', 7.5), end('wire-events') - 0.3, NAME(176), { label: 'review_passed', side: 'right' });
  sc.show('ev-plan', start('wire-trigger'), { fade: 0.3 }).cut(start('wire-trigger'), [270, 20, 1150, 400]);
  sc.callout(at('wire-trigger', 1.0), at('wire-trigger', 3.3), 'trigger', { label: 'its trigger', side: 'below' });
  sc.show('trig-plan', at('wire-trigger', 3.4), { fade: 0.3 }).cut(at('wire-trigger', 3.4), [300, 330, 1080, 450]);
  sc.callout(at('wire-trigger', 3.6), at('wire-trigger', 4.8), 'ws', { label: 'builder gets the task', side: 'above' });
  sc.callout(at('wire-trigger', 4.9), at('wire-trigger', 6.4), 'title', { label: 'Build a plan item', side: 'above' });
  sc.callout(at('wire-trigger', 6.5), at('wire-trigger', 7.6), PAYLOAD, { label: 'Event payload', side: 'right' });
  sc.callout(at('wire-trigger', 7.7), end('wire-trigger') - 0.3, 'body', { label: 'what the planner sent', side: 'above' });
  sc.show('trig-plan-2', start('wire-fire'), { fade: 0.3 }).cut(start('wire-fire'), [975, 600, 420, 200]);
  sc.callout(at('wire-fire', 0.9), at('wire-fire', 4.9), EMIT, { label: 'then fire: code_changed', side: 'right' });
  sc.callout(at('wire-fire', 5.0), end('wire-fire') - 0.3, NOTE, { label: 'every finished build calls the reviewer', side: 'below' });
  sc.show('ev-code', start('wire-review'), { fade: 0.3 }).cut(start('wire-review'), [270, 20, 1150, 400]);
  sc.callout(at('wire-review', 0.8), at('wire-review', 3.7), 'trigger', { label: 'reviewer: fires nothing by itself', side: 'below' });
  sc.callout(at('wire-review', 3.8), end('wire-review') - 0.3, 'trigger', { label: 'it publishes pass or changes itself', side: 'below' });
  sc.show('ev-passed', start('wire-human'), { fade: 0.3 }).cut(start('wire-human'), [270, 20, 1150, 400]);
  sc.callout(at('wire-human', 1.0), at('wire-human', 3.7), 'trigger', { label: 'planner gets the task', side: 'below' });
  sc.callout(at('wire-human', 3.8), end('wire-human') - 0.3, 'assignee', { label: 'Human: a task for you', side: 'right' });

  // 04 Fan out in parallel
  sc.show('fan-ask', start('fan-ask'), { fade: 0 }).cut(start('fan-ask'), 'window');
  sc.look(at('fan-ask', 0.6), FORM, { dur: 0.7 });
  sc.callout(at('fan-ask', 1.5), at('fan-ask', 3.4), 'title', { label: 'in planner', side: 'above' });
  sc.callout(at('fan-ask', 3.5), end('fan-ask') - 0.3, 'body', { label: 'buy a card, redeem it at checkout', side: 'below' });
  sc.show('fan-event', start('fan-event'), { fade: 0.3 }).cut(start('fan-event'), [270, 280, 1150, 420]);
  sc.callout(at('fan-event', 1.0), at('fan-event', 4.3), 'trigger', { label: 'plan_ready, three times', side: 'below' });
  sc.callout(at('fan-event', 4.4), at('fan-event', 6.9), [289, 474, 1102, 209], { label: 'three builder tasks', side: 'above' });
  sc.callout(at('fan-event', 7.0), at('fan-event', 7.6), TASK_ROW(631), { label: 'the model', side: 'right' });
  sc.callout(at('fan-event', 7.7), at('fan-event', 8.4), TASK_ROW(559), { label: 'the redeem step', side: 'right' });
  sc.callout(at('fan-event', 8.5), end('fan-event') - 0.3, TASK_ROW(486), { label: 'the checkout field', side: 'right' });
  sc.show('fan-board', start('fan-spin'), { fade: 0.3 }).cut(start('fan-spin'), [290, 250, 380, 200]);
  sc.callout(at('fan-spin', 1.0), at('fan-spin', 2.4), 'r1', { label: 'a task in builder', side: 'below' });
  sc.callout(at('fan-spin', 2.5), at('fan-spin', 3.3), 'bolt', { label: 'Spin up', side: 'right' });
  sc.click(at('fan-spin', 3.4), 'bolt');
  sc.show('fan-spin', at('fan-spin', 3.7), { fade: 0.25 }).away(at('fan-spin', 3.8)).cut(at('fan-spin', 3.7), [480, 150, 560, 500]);
  sc.callout(at('fan-spin', 3.9), at('fan-spin', 7.7), 'what', { label: 'fork, name, move the task in', side: 'right' });
  sc.callout(at('fan-spin', 7.8), end('fan-spin') - 0.3, MACHINE, { label: 'an agent on your machine', side: 'right' });
  sc.show('fan-fork', start('fan-forks'), { fade: 0.3 }).cut(start('fan-forks'), SIDE);
  sc.callout(at('fan-forks', 0.8), at('fan-forks', 3.6), FORKS, { label: 'three forks under builder', side: 'right' });
  sc.look(at('fan-forks', 3.7), MSG, { dur: 0.4 });
  sc.callout(at('fan-forks', 4.1), end('fan-forks') - 0.3, 'msg', { label: 'its own worktree, its own branch', side: 'below' });
  sc.look(start('fan-work'), TASKV, { dur: 0.5 });
  sc.callout(at('fan-work', 1.0), at('fan-work', 2.6), 'title', { label: 'the model builder', side: 'right' });
  sc.callout(at('fan-work', 2.7), at('fan-work', 5.8), 'msg', { label: 'feat/gift-card-model', side: 'below' });
  sc.look(at('fan-work', 5.8), SIDE, { dur: 0.4 });
  sc.callout(at('fan-work', 6.2), end('fan-work') - 0.3, FORKS, { label: 'all three at once', side: 'right' });
  sc.callout(at('fan-share', 0.8), at('fan-share', 3.6), FORKS, { label: 'one memory, one set of skills', side: 'right' });
  sc.callout(at('fan-share', 3.7), end('fan-share') - 0.3, FORKS, { label: 'a lesson saved once', side: 'right' });

  // 05 A second pair of eyes
  sc.show('rev-task', start('rev-task'), { fade: 0 }).cut(start('rev-task'), TASKV);
  sc.callout(at('rev-task', 2.4), at('rev-task', 5.4), 'title', { label: 'a task for the reviewer', side: 'right' });
  sc.callout(at('rev-task', 5.5), at('rev-task', 7.3), BRANCH, { label: 'the branch', side: 'right' });
  sc.callout(at('rev-task', 7.4), end('rev-task') - 0.3, CHECK, { label: 'where to look first', side: 'below' });
  sc.show('rev-pass', start('rev-detach'), { fade: 0.3 }).cut(start('rev-detach'), MSG);
  sc.callout(at('rev-detach', 0.9), at('rev-detach', 5.1), 'msg', { label: 'git switch --detach, in shop-review', side: 'below' });
  sc.callout(at('rev-detach', 5.2), end('rev-detach') - 0.3, 'msg', { label: 'nothing to push or fetch', side: 'below' });
  sc.callout(at('rev-bug', 0.6), at('rev-bug', 2.2), 'msg', { label: 'passed', side: 'below' });
  sc.show('rev-bug', at('rev-bug', 2.3), { fade: 0.3 }).cut(at('rev-bug', 2.3), [650, 291, 760, 145]);
  sc.callout(at('rev-bug', 2.5), at('rev-bug', 6.4), BUG, { label: 'the total goes negative', side: 'above' });
  sc.callout(at('rev-bug', 6.5), end('rev-bug') - 0.3, 'list', { label: 'changes_requested, a numbered list', side: 'below' });
  sc.show('rev-move', start('rev-move'), { fade: 0.3 }).cut(start('rev-move'), MOVE_DLG);
  sc.callout(at('rev-move', 0.8), at('rev-move', 5.5), MOVE_TEXT, { label: 'it landed in builder', side: 'right' });
  sc.callout(at('rev-move', 5.6), at('rev-move', 7.6), MOVE_TEXT, { label: 'right click, Move Task', side: 'right' });
  sc.callout(at('rev-move', 7.7), at('rev-move', 8.7), 'fork', { label: 'the fork that wrote it', side: 'right' });
  sc.callout(at('rev-move', 8.8), end('rev-move') - 0.5, 'move', { label: 'Move', side: 'below' });
  sc.click(end('rev-move') - 0.4, 'move');

  // 06 You merge
  sc.show('merge-task', start('merge-task'), { fade: 0 }).away(at('merge-task', 0.1)).cut(start('merge-task'), [280, 90, 1130, 260]);
  sc.callout(at('merge-task', 0.9), at('merge-task', 3.4), 'title', { label: 'review passed: your task', side: 'above' });
  sc.callout(at('merge-task', 3.5), at('merge-task', 4.4), 'human', { label: 'Human', side: 'right' });
  sc.callout(at('merge-task', 4.5), end('merge-task') - 0.3, BRANCH_M, { label: 'the branch and the commit', side: 'right' });
  sc.show('merge-menu', start('merge-fork'), { fade: 0.3 }).cut(start('merge-fork'), SIDE);
  sc.callout(at('merge-fork', 1.4), at('merge-fork', 4.8), 'item', { label: 'Merge into builder', side: 'right' });
  sc.click(at('merge-fork', 4.9), 'item');
  sc.show('merge-fork', at('merge-fork', 5.1), { fade: 0.25 }).away(at('merge-fork', 5.2)).cut(at('merge-fork', 5.1), MERGE_DLG);
  sc.callout(at('merge-fork', 5.4), end('merge-fork') - 0.3, STOPS, { label: 'agent stops, tasks come back', side: 'left' });
  sc.callout(at('merge-folder', 0.8), at('merge-folder', 4.0), 'box', { label: 'delete the worktree too', side: 'below' });
  sc.callout(at('merge-folder', 4.1), at('merge-folder', 6.5), KEPT, { label: 'the branch is kept', side: 'left' });
  sc.callout(at('merge-folder', 6.6), end('merge-folder') - 0.3, 'go', { label: 'refused while a task is open', side: 'below' });

  // Recap
  sc.show('fan-event', start('recap'), { fade: 0.4 }).cut(start('recap'), [270, 440, 1150, 260]);
  sc.callout(at('recap', 0.8), at('recap', 4.0), [289, 474, 1102, 209], { label: 'one request, three branches', side: 'above' });
  sc.show('rev-bug', at('recap', 4.1), { fade: 0.3 }).cut(at('recap', 4.1), [650, 291, 760, 145]);
  sc.callout(at('recap', 4.3), at('recap', 7.0), 'msg', { label: 'each one reviewed', side: 'above' });
  sc.show('merge-task', at('recap', 7.1), { fade: 0.3 }).cut(at('recap', 7.1), [280, 90, 1130, 260]);
  sc.callout(at('recap', 7.4), end('recap') - 0.3, 'human', { label: 'and you merge', side: 'right' });

  sc.visible([
    [start('sup-ask'), end('sup-card')],
    [start('dir-set'), end('dir-mission')],
    [start('wire-events'), end('wire-human')],
    [start('fan-ask'), end('fan-share')],
    [start('rev-task'), end('rev-move')],
    [start('merge-task'), end('recap')],
  ]).build();

  s.add(fadeSpan(s, worktreePane(s, at), [start('dir-tree'), end('dir-tree')]));

  chapterChips(s, [['01 / ASK FOR THE TEAM', 'sup-ask', 'sup-card'], ['02 / ONE FOLDER PER ROLE', 'dir-tree', 'dir-mission'], ['03 / EVENTS HAND OFF', 'wire-events', 'wire-human'],
    ['04 / FAN OUT', 'fan-ask', 'fan-share'], ['05 / A SECOND PAIR OF EYES', 'rev-task', 'rev-move'], ['06 / YOU MERGE', 'merge-task', 'merge-folder']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
