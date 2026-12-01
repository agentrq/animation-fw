// AgentRQ tutorial video: weekly dependency upgrades with a scheduled AI agent, about seven
// minutes. A deps workspace works in the shop-web checkout with YOLO mode off. A scheduled task,
// repeated weekly at 09:00, gives its agent the playbook every Monday: one branch, every patch and
// minor upgrade, the tests and the build, and one pull request after Allow Once. The majors wait on
// an A2UI card; a click on Try eslint 9 becomes a task, which Spin up runs in a fork with its own
// folder, branch and agent, and Merge into deps folds back. Everything on screen ran for real on a
// local AgentRQ: the scheduler made the Monday run, the agent's replies, card and permission
// requests went over MCP, and Allow Once, the card's button, Spin up and the merge dialog were
// clicked in the browser. The captures and their regions are in videos/screens/weekly-deps.
// Build: node bin/video.js videos/weekly-deps.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, groundStrip, pane, bubbleLine, tagChip, from, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'weekly-deps.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/weekly-deps');

// deps's agent, and two more on the ground.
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

// Thirty pull requests, one per package, nobody merges.
export function artPile(s, at) {
  const PRS = ['bump axios 1.7.7 to 1.13.2', 'bump typescript 5.6.3 to 5.9.3', 'bump prettier 3.3.3 to 3.6.2'];
  return g({},
    ...PRS.map((p, i) => from(s, g({},
      el('rect', { x: ARTX, y: 60 + i * 56, width: 520, height: 44, fill: C.panel, stroke: C.line, 'stroke-width': 2, class: 'px' }),
      el('rect', { x: ARTX + 14, y: 77 + i * 56, width: 10, height: 10, fill: C.ask, class: 'px' }),
      s.text(p, { x: ARTX + 36, y: 87 + i * 56, font: 'mono', size: 13, fill: C.text })), at('hook', 1.7 + i * 0.5))),
    from(s, tagChip(s, '+27 more', { x: ARTX + 380, y: 236, fill: C.card, color: C.text }), at('hook', 3.2)),
    from(s, tagChip(s, 'merge conflict', { x: ARTX, y: 236, fill: C.blocked, color: C.text }), at('hook', 5.9)),
    from(s, tagChip(s, 'stale, rebased, stale', { x: ARTX, y: 290, fill: C.card, color: C.text }), at('pain', 1.1)),
    from(s, tagChip(s, 'a two week major', { x: ARTX + 250, y: 290, fill: C.ask }), at('pain', 6.2)));
}

// The promise: one pull request a week, majors on a card.
export function artWeek(s, at) {
  return g({},
    from(s, s.text('EVERY MONDAY 09:00', { x: ARTX, y: 90, font: 'pixel', size: 13, fill: C.dim }), at('promise', 2.4)),
    from(s, tagChip(s, '11 upgrades, one branch', { x: ARTX, y: 106, fill: C.card, color: C.text }), at('promise', 3.7)),
    from(s, tagChip(s, 'tests pass', { x: ARTX + 260, y: 106, fill: C.card, color: C.text }), at('promise', 6.0)),
    from(s, tagChip(s, 'one PR, after your yes', { x: ARTX, y: 150, fill: GREEN }), at('promise', 6.9)),
    from(s, s.text('MAJORS', { x: ARTX, y: 230, font: 'pixel', size: 13, fill: C.dim }), at('promise', 8.5)),
    from(s, tagChip(s, 'on a card: you pick', { x: ARTX, y: 246, fill: C.ask }), at('promise', 9.7)));
}

// A workspace with a leash.
function artHome(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 500, h: 120, title: 'WORKSPACE · DEPS', color: C.text, lines: [['dir   ~/code/shop-web', C.text], ['yolo  off', GREEN]] }), at('ws-pain', 1.0)),
    from(s, tagChip(s, 'every push waits for you', { x: ARTX + 120, y: 220, fill: C.ask }), at('ws-pain', 5.1)));
}

// The same instructions, retyped and drifting.
function artDrift(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 70, w: 460, text: 'upgrade the deps, run the tests, open a PR', you: true }), at('task-pain', 1.0)),
    from(s, bubbleLine(s, { x: ARTX + 40, y: 110, w: 380, text: 'bump stuff and open a PR?', you: true }), at('task-pain', 2.6)),
    from(s, bubbleLine(s, { x: ARTX + 80, y: 150, w: 300, text: 'deps again pls', you: true }), at('task-pain', 3.4)),
    from(s, tagChip(s, 'a scheduled task: written once', { x: ARTX, y: 230, fill: GREEN }), at('task-pain', 4.2)));
}

// Runs that pile up while nobody is there.
function artPileUp(s, at) {
  const RUNS = ['Mon 09:00', 'Mon 09:00', 'Mon 09:00', 'Mon 09:00'];
  return g({},
    ...RUNS.map((r, i) => from(s, tagChip(s, r, { x: ARTX + i * 120, y: 90 + i * 34, fill: i === 3 ? C.blocked : C.card, color: C.text }), at('run-pain', 1.1 + i * 0.4))),
    from(s, tagChip(s, 'one run waiting, never four', { x: ARTX + 60, y: 280, fill: GREEN }), at('run-pain', 4.4)));
}

// A command you never saw.
function artPush(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 520, h: 96, title: 'BASH', color: C.blocked, lines: [['$ git push origin main', C.text]] }), at('pr-pain', 0.9)),
    from(s, tagChip(s, 'nobody asked you', { x: ARTX + 220, y: 190, fill: C.blocked, color: C.text }), at('pr-pain', 2.4)),
    from(s, tagChip(s, 'Allow Once', { x: ARTX + 40, y: 250, fill: GREEN }), at('pr-pain', 3.9)));
}

// A major is a decision.
export function artMajor(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 500, h: 120, title: 'NPM OUTDATED · MAJOR', color: C.ask, lines: [['eslint       8.57.1  9.39.1', C.text], ['tailwindcss  3.4.17  4.1.17', C.text]] }), at('maj-pain', 0.9)),
    from(s, tagChip(s, 'breaks things', { x: ARTX + 40, y: 210, fill: C.blocked, color: C.text }), at('maj-pain', 2.0)),
    from(s, tagChip(s, 'you decide', { x: ARTX + 250, y: 210, fill: GREEN }), at('maj-pain', 3.9)));
}

// One checkout, two jobs.
function artCheckout(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 500, h: 120, title: '~/CODE/SHOP-WEB', color: C.text, lines: [['deps/eslint-9   day 2 of 2', C.ask], ['deps/weekly     Monday 09:00', C.dim]] }), at('fork-pain', 1.0)),
    from(s, tagChip(s, 'blocked', { x: ARTX + 330, y: 210, fill: C.blocked, color: C.text }), at('fork-pain', 4.4)),
    from(s, tagChip(s, 'a fork: its own folder', { x: ARTX + 40, y: 270, fill: GREEN }), at('fork-pain', 5.4)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Scheduled tasks, agent cards and forks', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 540, y: 290, width: 640, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('Which dependency would you never let an agent upgrade?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('maj-card', 6.0),
    thumbnail: at('maj-card', 6.0),
    description: 'AgentRQ tutorial, narrated over real screens of the app: a deps workspace in the shop-web checkout with YOLO mode off; a scheduled task, repeated weekly at 09:00, with the whole playbook; the scheduler makes the Monday run, the agent upgrades 11 patch and minor versions on one branch, runs the tests and opens one pull request after Allow Once; the 3 majors wait on an agent card, Try eslint 9 becomes a task, Spin up runs it in a fork with its own folder, branch and agent, and Merge into deps folds the fork back.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('pain')], kicker: 'MONDAY MORNING', headline: ['Thirty PRs.', 'None merged.'], sub: 'One per package, each in conflict.', art: artPile },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['One PR a week.', 'Majors you pick.'], sub: 'Tested, and opened when you say yes.', art: artWeek },
    { span: [start('ws-pain'), end('ws-pain')], kicker: '01 / ONE WORKSPACE', headline: ['A home,', 'and a leash.'], sub: 'Its own checkout. Nothing runs unasked.', art: artHome },
    { span: [start('task-pain'), end('task-pain')], kicker: '02 / THE WEEKLY TASK', headline: ['Retyped every', 'Monday.'], sub: 'Write the playbook once.', art: artDrift },
    { span: [start('run-pain'), end('run-pain')], kicker: '03 / EVERY MONDAY AT 9', headline: ['Runs that', 'pile up.'], sub: 'Worse than no schedule at all.', art: artPileUp },
    { span: [start('pr-pain'), end('pr-pain')], kicker: '04 / ONE PULL REQUEST', headline: ['Nothing leaves', 'without a yes.'], sub: 'Every push waits for you.', art: artPush },
    { span: [start('maj-pain'), end('maj-pain')], kicker: '05 / MAJORS YOU PICK', headline: ['A decision,', 'not a script.'], sub: 'Majors break things.', art: artMajor },
    { span: [start('fork-pain'), end('fork-pain')], kicker: '06 / A FORK PER MAJOR', headline: ['One checkout,', 'two jobs.'], sub: 'A migration blocks next Monday.', art: artCheckout },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['One PR a week.', 'Majors you pick.'], sub: 'Dependencies, kept current for you.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  // The three agents stand under every card and react to its story.
  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { work: [sp('promise', 3.5)], done: [sp('promise', 8.3), sp('cta', 1)], say: [['zZ', [sp('hook', 7.5)]]] },
    codex: { ask: [sp('pr-pain', 2.4), sp('maj-pain', 2.0)], done: [sp('cta', 1.3)], work: [sp('task-pain', 4.2)], say: [['?', [sp('run-pain', 1.5)]]] },
    hermes: { ask: [sp('pain', 6.2), sp('fork-pain', 4.4)], done: [sp('ws-pain', 5.1), sp('cta', 1.6)], say: [['zZ', [sp('hook', 1)]]] },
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
  const TASK = [650, 80, 760, 330]; // a task: title and the first reply
  // Measured on the shots (CSS px).
  const AGENT_BTN = [436, 578, 56, 28]; // new-task: Agent picked
  const BRANCH = [330, 285, 520, 19]; // new-task: step 1, a branch from main
  const OUTDATED = [330, 306, 520, 36]; // step 2, npm outdated
  const UPGRADE = [330, 343, 520, 19]; // step 3, every patch and minor
  const TESTS = [330, 363, 520, 37]; // step 4, tests, build, pin back
  const ONE_PR = [330, 401, 520, 37]; // step 5, one pull request
  const REPLY = [330, 438, 520, 19]; // step 6, the results
  const CARD_STEP = [330, 457, 520, 56]; // step 7, the majors card
  const POPOVER = [655, 310, 335, 250]; // sched-pop: the schedule popover
  const REPEATED = [850, 358, 95, 28]; // sched-pop: Repeated
  const SCHED_CARD = [290, 285, 345, 125]; // run-board: the schedule under Scheduled
  const IN6 = [305, 388, 100, 18]; // run-board: In 6 days
  const CRON_TITLE = [305, 365, 319, 21]; // run-board: the schedule's title
  const INSTANCES = [670, 280, 720, 32]; // run-runs: four runs, newest first
  const ONGOING_ROW = [290, 140, 345, 64]; // run-start: today's run, 09:00
  const ASK_CARD = [676, 290, 724, 256]; // pr-ask: Authorization Required
  const MAJ_ROWS = [680, 340, 690, 350]; // maj-card: the three majors
  const VERS = [680, 490, 185, 28]; // maj-card: eslint 8.57.1 -> 9.39.1
  const BREAKS = [682, 528, 690, 44]; // maj-card: what breaks
  const ESLINT_ROW = [680, 492, 680, 125]; // maj-card: the eslint row
  const YOU = [1250, 408, 150, 60]; // maj-task: your click, as your reply
  const MADE = [673, 520, 718, 46]; // maj-task: the task the agent made
  const ANSWERED = [1200, 326, 160, 30]; // maj-task: a Try button, disabled
  const ROW = [290, 232, 345, 70]; // fork-hover: Upgrade eslint to 9, under Not Started
  const POP = [530, 184, 380, 463]; // fork-pop: the Spin up popover
  const DIALOG = [560, 290, 380, 260]; // fork-merge: the Merge into deps dialog

  // 01 One workspace
  sc.show('ws-general', start('ws-make'), { fade: 0 }).cut(start('ws-make'), 'window');
  sc.look(at('ws-make', 0.5), [530, 140, 850, 400], { dur: 0.7 });
  sc.callout(at('ws-make', 1.2), at('ws-make', 2.5), 'name', { label: 'deps', side: 'below' });
  sc.callout(at('ws-make', 2.6), end('ws-make') - 0.3, 'mission', { label: 'one weekly PR, never a major alone', side: 'below' });
  sc.look(start('ws-dir'), [530, 150, 850, 130], { dur: 0.5 });
  sc.callout(at('ws-dir', 0.7), at('ws-dir', 4.3), 'workdir', { label: 'the repository\'s checkout', side: 'below' });
  sc.show('ws-yolo', at('ws-dir', 4.4), { fade: 0.3 }).cut(at('ws-dir', 4.4), [530, 470, 850, 160]);
  sc.callout(at('ws-dir', 5.6), end('ws-dir') - 0.3, 'yolo', { label: 'YOLO mode: off', side: 'above' });

  // 02 The weekly task
  sc.show('ws-head', start('task-new'), { fade: 0 }).cut(start('task-new'), [860, 20, 560, 140]);
  sc.callout(at('task-new', 0.8), at('task-new', 1.7), 'newtask', { label: 'New Task', side: 'below' });
  sc.click(at('task-new', 1.8), 'newtask');
  sc.show('new-task', at('task-new', 2.3), { fade: 0.25 }).away(at('task-new', 2.4)).cut(at('task-new', 2.3), [300, 190, 1080, 140]);
  sc.callout(at('task-new', 3.3), end('task-new') - 0.3, 'title', { label: 'every run gets this title', side: 'below' });
  sc.look(start('task-body'), [310, 280, 600, 280], { dur: 0.6 });
  sc.callout(at('task-body', 0.7), at('task-body', 2.7), [330, 285, 520, 264], { label: 'the whole playbook', side: 'right' });
  sc.callout(at('task-body', 2.8), at('task-body', 3.9), BRANCH, { label: 'a branch from main', side: 'right' });
  sc.callout(at('task-body', 4.0), at('task-body', 5.0), OUTDATED, { label: 'npm outdated', side: 'right' });
  sc.callout(at('task-body', 5.1), at('task-body', 7.4), UPGRADE, { label: 'every patch and minor', side: 'right' });
  sc.callout(at('task-body', 7.5), end('task-body') - 0.3, TESTS, { label: 'tests, build, pin back', side: 'right' });
  sc.callout(at('task-body2', 0.8), at('task-body2', 2.4), ONE_PR, { label: 'one pull request', side: 'right' });
  sc.callout(at('task-body2', 2.5), at('task-body2', 3.9), REPLY, { label: 'the results', side: 'right' });
  sc.callout(at('task-body2', 4.0), at('task-body2', 6.8), CARD_STEP, { label: 'majors on a card', side: 'right' });
  sc.callout(at('task-body2', 6.9), end('task-body2') - 0.3, UPGRADE, { label: 'never a major', side: 'right' });
  sc.look(start('task-agent'), [300, 520, 700, 120], { dur: 0.6 });
  sc.callout(at('task-agent', 1.2), at('task-agent', 2.6), AGENT_BTN, { label: 'Agent', side: 'above' });
  sc.callout(at('task-agent', 2.7), end('task-agent') - 0.3, 'yolo', { label: 'YOLO off: it asks first', side: 'above' });
  sc.callout(at('task-sched', 0.9), at('task-sched', 2.2), 'sched', { label: 'the calendar button', side: 'above' });
  sc.click(at('task-sched', 2.3), 'sched');
  sc.show('sched-pop', at('task-sched', 2.7), { fade: 0.25 }).away(at('task-sched', 2.8)).cut(at('task-sched', 2.7), POPOVER);
  sc.callout(at('task-sched', 3.2), at('task-sched', 4.3), REPEATED, { label: 'Repeated', side: 'above' });
  sc.callout(at('task-sched', 4.4), at('task-sched', 6.0), 'preset', { label: 'Weekly', side: 'below' });
  sc.callout(at('task-sched', 6.1), end('task-sched') - 0.3, 'time', { label: '09:00, your time zone', side: 'below' });
  sc.callout(at('task-day', 0.9), at('task-day', 3.9), 'preset', { label: 'Weekly: today\'s weekday', side: 'below' });
  sc.callout(at('task-day', 4.0), end('task-day') - 0.3, 'preset', { label: 'other days: Custom, then Mon', side: 'below' });
  sc.callout(at('task-cron', 0.9), at('task-cron', 5.9), 'cron', { label: 'saved in UTC: 07:00 on Mondays', side: 'above' });
  sc.callout(at('task-cron', 6.0), at('task-cron', 7.6), 'next', { label: 'the first run', side: 'above' });
  sc.look(at('task-cron', 7.6), [900, 450, 480, 180], { dur: 0.4 });
  sc.callout(at('task-cron', 8.1), at('task-cron', 9.0), 'create', { label: 'create it', side: 'above' });
  sc.click(at('task-cron', 9.1), 'create');

  // 03 Every Monday at 9
  sc.show('run-board', start('run-list'), { fade: 0 }).away(start('run-list') + 0.1).cut(start('run-list'), 'window');
  sc.look(at('run-list', 0.5), [280, 255, 620, 250], { dur: 0.6 });
  sc.callout(at('run-list', 2.3), at('run-list', 4.9), SCHED_CARD, { label: 'under Scheduled', side: 'right' });
  sc.callout(at('run-list', 5.0), at('run-list', 6.3), IN6, { label: 'the next run', side: 'right' });
  sc.click(at('run-list', 6.6), CRON_TITLE);
  sc.show('run-runs', start('run-runs'), { fade: 0.3 }).away(at('run-runs', 0.1)).cut(start('run-runs'), [650, 100, 760, 240]);
  sc.callout(at('run-runs', 0.8), at('run-runs', 3.9), 'badge', { label: 'weekly, Mondays at 09:00', side: 'below' });
  sc.callout(at('run-runs', 4.0), end('run-runs') - 0.3, INSTANCES, { label: 'one task per run, newest first', side: 'below' });
  sc.callout(at('run-skip', 0.7), at('run-skip', 6.3), 'next', { label: 'still open at 09:00? skipped', side: 'below' });
  sc.callout(at('run-skip', 6.4), end('run-skip') - 0.3, INSTANCES, { label: 'one run waiting, never four', side: 'below' });
  sc.show('run-start', start('run-start'), { fade: 0.3 }).cut(start('run-start'), [280, 30, 1130, 300]);
  sc.callout(at('run-start', 0.9), at('run-start', 5.2), ONGOING_ROW, { label: 'made by the scheduler at 09:00', side: 'below' });
  sc.look(at('run-start', 5.2), TASK, { dur: 0.4 });
  sc.callout(at('run-start', 5.7), end('run-start') - 0.3, 'behind', { label: '14 behind: 11 patch or minor, 3 major', side: 'below' });
  sc.show('run-tests', start('run-tests'), { fade: 0.3 }).cut(start('run-tests'), [650, 180, 760, 470]);
  sc.callout(at('run-tests', 0.9), at('run-tests', 3.5), 'intro', { label: 'one branch: deps/weekly', side: 'above' });
  sc.callout(at('run-tests', 3.6), at('run-tests', 5.5), 'table', { label: '11 upgrades, from and to', side: 'above' });
  sc.callout(at('run-tests', 5.6), at('run-tests', 7.8), [692, 574, 330, 21], { label: '214 passed', side: 'right' });
  sc.callout(at('run-tests', 7.9), at('run-tests', 8.9), [692, 599, 380, 21], { label: 'build ok', side: 'right' });
  sc.callout(at('run-tests', 9.0), end('run-tests') - 0.3, [692, 624, 300, 21], { label: 'nothing pinned back', side: 'right' });

  // 04 One pull request
  sc.show('pr-ask', start('pr-ask'), { fade: 0 }).cut(start('pr-ask'), [650, 280, 770, 290]);
  sc.callout(at('pr-ask', 2.4), at('pr-ask', 4.8), ASK_CARD, { label: 'it asks first', side: 'above' });
  sc.callout(at('pr-ask', 4.9), end('pr-ask') - 0.3, 'cmd', { label: 'the exact command', side: 'above' });
  sc.look(start('pr-allow'), [676, 470, 330, 80], { dur: 0.6 });
  sc.callout(at('pr-allow', 1.0), at('pr-allow', 2.8), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('pr-allow', 2.9), 'allow');
  sc.show('pr-open', start('pr-open'), { fade: 0.3 }).away(at('pr-open', 0.1)).cut(start('pr-open'), [650, 440, 770, 180]);
  sc.callout(at('pr-open', 0.8), at('pr-open', 3.6), 'pr', { label: 'shop-web#318', side: 'above' });
  sc.callout(at('pr-open', 3.7), at('pr-open', 6.2), 'title', { label: '11 packages, patch and minor only', side: 'below' });
  sc.look(at('pr-open', 6.2), [650, 170, 770, 130], { dur: 0.4 });
  sc.callout(at('pr-open', 6.6), end('pr-open') - 0.3, 'links', { label: 'the Links bar', side: 'below' });

  // 05 Majors you pick
  sc.show('maj-card', start('maj-card'), { fade: 0 }).cut(start('maj-card'), [650, 230, 770, 470]);
  sc.callout(at('maj-card', 0.8), at('maj-card', 3.1), 'title', { label: 'not upgraded: on a card', side: 'below' });
  sc.callout(at('maj-card', 3.2), at('maj-card', 5.1), MAJ_ROWS, { label: 'react-router-dom, eslint, tailwindcss', side: 'above' });
  sc.callout(at('maj-card', 5.2), at('maj-card', 7.9), VERS, { label: 'current, then latest', side: 'above' });
  sc.callout(at('maj-card', 8.0), at('maj-card', 8.9), BREAKS, { label: 'what breaks', side: 'above' });
  sc.callout(at('maj-card', 9.0), end('maj-card') - 0.3, 'guide', { label: 'the upgrade guide', side: 'below' });
  sc.look(start('maj-eslint'), [650, 470, 770, 170], { dur: 0.6 });
  sc.callout(at('maj-eslint', 0.8), at('maj-eslint', 2.0), VERS, { label: 'eslint 8 to 9', side: 'above' });
  sc.callout(at('maj-eslint', 2.1), at('maj-eslint', 6.6), BREAKS, { label: 'flat config; .eslintrc no longer read', side: 'above' });
  sc.callout(at('maj-eslint', 6.7), end('maj-eslint') - 0.3, ESLINT_ROW, { label: 'dev only: a good first major', side: 'above' });
  sc.show('maj-try', start('maj-try'), { fade: 0.3 }).cut(start('maj-try'), [880, 420, 540, 180]);
  sc.callout(at('maj-try', 1.0), at('maj-try', 2.9), 'try', { label: 'Try eslint 9', side: 'above' });
  sc.click(at('maj-try', 3.0), 'try');
  sc.show('maj-task', start('maj-task'), { fade: 0.3 }).away(at('maj-task', 0.1)).cut(start('maj-task'), [650, 300, 770, 290]);
  sc.callout(at('maj-task', 0.8), at('maj-task', 4.7), YOU, { label: 'your click, as your reply', side: 'left' });
  sc.callout(at('maj-task', 4.9), at('maj-task', 9.0), MADE, { label: 'a task: Upgrade eslint to 9', side: 'below' });
  sc.callout(at('maj-task', 9.1), end('maj-task') - 0.3, ANSWERED, { label: 'answered: buttons off', side: 'left' });

  // 06 A fork per major
  sc.show('fork-hover', start('fork-hover'), { fade: 0 }).cut(start('fork-hover'), 'window');
  sc.look(at('fork-hover', 0.5), [280, 205, 620, 250], { dur: 0.6 });
  sc.callout(at('fork-hover', 2.0), at('fork-hover', 4.4), ROW, { label: 'under Not Started', side: 'right' });
  sc.callout(at('fork-hover', 4.5), at('fork-hover', 7.1), 'bolt', { label: 'Spin up in a fork', side: 'right' });
  sc.click(at('fork-hover', 7.2), 'bolt');
  sc.show('fork-pop', start('fork-pop'), { fade: 0.3 }).away(at('fork-pop', 0.1)).cut(start('fork-pop'), POP);
  sc.callout(at('fork-pop', 0.7), at('fork-pop', 4.4), 'forks', { label: 'named after the task', side: 'right' });
  sc.callout(at('fork-pop', 4.5), at('fork-pop', 5.9), 'machine', { label: 'your machine', side: 'right' });
  sc.callout(at('fork-pop', 6.0), at('fork-pop', 6.8), 'go', { label: 'Spin Up', side: 'right' });
  sc.click(at('fork-pop', 6.9), 'go');
  sc.show('fork-work', start('fork-work'), { fade: 0.3 }).away(at('fork-work', 0.1)).cut(start('fork-work'), [0, 200, 720, 280]);
  sc.callout(at('fork-work', 0.8), at('fork-work', 3.6), 'side', { label: 'a fork of deps', side: 'right' });
  sc.look(at('fork-work', 3.6), [650, 235, 770, 200], { dur: 0.4 });
  sc.callout(at('fork-work', 4.0), end('fork-work') - 0.3, 'work', { label: 'its own worktree and branch', side: 'below' });
  sc.show('fork-pr', start('fork-pr'), { fade: 0.3 }).cut(start('fork-pr'), [650, 440, 770, 180]);
  sc.callout(at('fork-pr', 2.7), at('fork-pr', 7.7), 'pr', { label: 'shop-web#319: eslint 9 alone', side: 'below' });
  sc.look(at('fork-pr', 7.7), [280, 380, 620, 150], { dur: 0.4 });
  sc.callout(at('fork-pr', 8.1), end('fork-pr') - 0.3, 'done', { label: 'done, in the fork', side: 'right' });
  sc.show('fork-menu', start('fork-merge'), { fade: 0.3 }).cut(start('fork-merge'), [0, 250, 520, 180]);
  sc.callout(at('fork-merge', 2.8), at('fork-merge', 4.6), 'merge', { label: 'right click: Merge into deps', side: 'right' });
  sc.click(at('fork-merge', 4.7), 'merge');
  sc.show('fork-merge', at('fork-merge', 5.1), { fade: 0.25 }).away(at('fork-merge', 5.2)).cut(at('fork-merge', 5.1), DIALOG);
  sc.callout(at('fork-merge', 5.7), at('fork-merge', 7.7), 'box', { label: 'delete the fork\'s folder', side: 'below' });
  sc.callout(at('fork-merge', 7.8), at('fork-merge', 9.2), 'text', { label: 'its git branch is kept', side: 'above' });
  sc.callout(at('fork-merge', 9.3), end('fork-merge') - 0.3, 'merge', { label: 'Merge', side: 'below' });

  // Recap
  sc.show('run-runs', start('recap'), { fade: 0.4 }).cut(start('recap'), [650, 100, 760, 240]);
  sc.callout(at('recap', 0.8), at('recap', 2.2), 'badge', { label: 'one schedule', side: 'below' });
  sc.show('pr-open', at('recap', 2.3), { fade: 0.3 }).cut(at('recap', 2.3), [650, 440, 770, 180]);
  sc.callout(at('recap', 2.6), at('recap', 6.1), 'pr', { label: 'one tested pull request', side: 'above' });
  sc.show('maj-card', at('recap', 6.2), { fade: 0.3 }).cut(at('recap', 6.2), [650, 230, 770, 470]);
  sc.callout(at('recap', 6.5), at('recap', 7.6), MAJ_ROWS, { label: 'majors on a card', side: 'above' });
  sc.show('fork-work', at('recap', 7.7), { fade: 0.3 }).cut(at('recap', 7.7), [0, 200, 720, 280]);
  sc.callout(at('recap', 8.0), end('recap') - 0.3, 'side', { label: 'a fork of its own', side: 'right' });

  sc.visible([
    [start('ws-make'), end('ws-dir')],
    [start('task-new'), end('task-cron')],
    [start('run-list'), end('run-tests')],
    [start('pr-ask'), end('pr-open')],
    [start('maj-card'), end('maj-task')],
    [start('fork-hover'), end('recap')],
  ]).build();

  chapterChips(s, [['01 / ONE WORKSPACE', 'ws-make', 'ws-dir'], ['02 / THE WEEKLY TASK', 'task-new', 'task-cron'], ['03 / EVERY MONDAY AT 9', 'run-list', 'run-tests'],
    ['04 / ONE PULL REQUEST', 'pr-ask', 'pr-open'], ['05 / MAJORS YOU PICK', 'maj-card', 'maj-task'], ['06 / A FORK PER MAJOR', 'fork-hover', 'fork-merge']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
