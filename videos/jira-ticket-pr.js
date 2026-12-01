// AgentRQ tutorial video: assign a Jira ticket to an AI agent and get a pull request back, one fork
// per ticket, about seven minutes. An app workspace sits on the shop-web checkout with its own agent
// off. Three events (ticket_assigned, ticket_commented, ticket_pr_opened) with triggers; the jira
// hook checks Jira's signature and routes an assignment and an @agent comment, for the agent's
// account only. Then SHOP-412 and SHOP-415 each spin up in their own fork, SHOP-412's agent asks
// before it pushes, opens the pull request and moves the ticket to In Review, a merge task lands for
// the human, an @agent comment becomes a follow-up moved into the same fork, and the registration's
// Deliveries and the Merge into app dialog close it. Everything on screen ran for real on a local
// AgentRQ: Jira-signed webhooks through the hook, Spin up on a real machine making real worktrees,
// the agents' replies and permission requests over MCP, and Allow Once, Move Task and Merge clicked
// in the browser. The captures and their regions are in videos/screens/jira-ticket-pr.
// Build: node bin/video.js videos/jira-ticket-pr.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, groundStrip, pane, bubbleLine, tagChip, from, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'jira-ticket-pr.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/jira-ticket-pr');

// The two fork agents, and one more on the ground.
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

// A To Do column of small tickets, getting older.
export function artBacklog(s, at) {
  const T = [['SHOP-412', 'Rename Checkout button', 0.8], ['SHOP-415', 'Add optional phone field', 2.1], ['SHOP-419', 'Flip the gift wrap flag', 3.0]];
  return g({},
    from(s, s.text('TO DO', { x: ARTX, y: 70, font: 'pixel', size: 13, fill: C.dim }), at('hook', 0.6)),
    ...T.map(([key, title, o], i) => from(s, g({},
      el('rect', { x: ARTX, y: 84 + i * 58, width: 420, height: 46, fill: C.panel, stroke: C.line, 'stroke-width': 2, class: 'px' }),
      s.text(key, { x: ARTX + 14, y: 112 + i * 58, font: 'mono', size: 13, fill: C.lit }),
      s.text(title, { x: ARTX + 110, y: 112 + i * 58, font: 'semi', size: 13, fill: C.text })), at('hook', o))),
    from(s, tagChip(s, '30 min each', { x: ARTX + 440, y: 96, fill: C.card, color: C.text }), at('hook', 5.8)),
    from(s, tagChip(s, 'in To Do: 8 days', { x: ARTX + 440, y: 154, fill: C.blocked, color: C.text }), at('hook', 7.5)),
    from(s, tagChip(s, 'nobody picks them up', { x: ARTX + 60, y: 280, fill: C.ask }), at('pain', 1.0)));
}

// The promise: assign, fork, pull request, In Review after a yes.
export function artLanes(s, at) {
  const steps = [['assign in Jira', C.card, C.text, 1.0], ['its own fork', C.card, C.text, 6.3], ['a pull request', C.card, C.text, 8.1], ['In Review, after your yes', GREEN, C.ink, 9.8]];
  return g({},
    from(s, s.text('EVERY TICKET', { x: ARTX, y: 80, font: 'pixel', size: 13, fill: C.dim }), at('promise', 0.8)),
    ...steps.map(([text, fill, color, o], i) => from(s, tagChip(s, text, { x: ARTX + (i % 2) * 260, y: 100 + Math.floor(i / 2) * 60, fill, color }), at('promise', o))));
}

// One workspace on the repository.
function artHome(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 470, h: 96, title: 'WORKSPACE: APP', color: C.lit, lines: [['~/code/shop-web', C.text], ['its own agent: off', C.dim]] }), at('set-pain', 1.6)),
    from(s, tagChip(s, 'tickets land here', { x: ARTX + 60, y: 190, fill: GREEN }), at('set-pain', 3.2)));
}

// Jira's webhook for every edit; only two matter.
export function artFlood(s, at) {
  const E = [['issue_updated: priority', C.dim], ['issue_updated: label', C.dim], ['issue_updated: assignee → Agent', GREEN], ['comment_created: "@agent ..."', GREEN], ['issue_updated: sprint', C.dim]];
  return g({},
    from(s, term(s, { x: ARTX, y: 50, w: 520, h: 160, title: 'JIRA WEBHOOK', color: C.text, lines: E }), at('conn-pain', 1.0)),
    from(s, tagChip(s, 'only these two', { x: ARTX + 300, y: 230, fill: GREEN }), at('conn-pain', 4.4)));
}

// Two tickets, one checkout, one branch at a time.
function artCollide(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 470, h: 120, title: '~/CODE/SHOP-WEB', color: C.text, lines: [['$ git checkout shop-412', C.text], ['$ git checkout shop-415', C.blocked], ['  your changes would be overwritten', C.dim]] }), at('fork-pain', 1.0)),
    from(s, tagChip(s, 'one fork per ticket', { x: ARTX + 120, y: 230, fill: GREEN }), at('fork-pain', 4.5)));
}

// The agent moved a ticket nobody asked it to.
function artSurprise(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 80, w: 470, text: 'Who moved SHOP-412 to Done?' , you: true }), at('pr-pain', 1.0)),
    from(s, tagChip(s, 'it asks first', { x: ARTX + 80, y: 170, fill: GREEN }), at('pr-pain', 4.2)),
    from(s, tagChip(s, 'you read the command', { x: ARTX + 140, y: 230, fill: C.card, color: C.text }), at('pr-pain', 5.4)));
}

// A review comment starts a new branch and loses the thread.
export function artThread(s, at) {
  return g({},
    from(s, bubbleLine(s, { x: ARTX, y: 70, w: 470, text: 'Priya: can you also change the email subject?' }), at('fu-pain', 1.0)),
    from(s, tagChip(s, 'new branch?', { x: ARTX, y: 140, fill: C.blocked, color: C.text }), at('fu-pain', 4.0)),
    from(s, tagChip(s, 'lost thread?', { x: ARTX + 180, y: 140, fill: C.blocked, color: C.text }), at('fu-pain', 5.0)),
    from(s, tagChip(s, 'same fork, same PR', { x: ARTX + 80, y: 220, fill: GREEN }), at('fu-pain', 5.8)));
}

// Check, then clean up.
function artTidy(s, at) {
  return g({},
    from(s, tagChip(s, 'every delivery, on record', { x: ARTX, y: 90, fill: C.card, color: C.text }), at('end-pain', 1.4)),
    from(s, tagChip(s, 'the fork merged back', { x: ARTX + 100, y: 160, fill: GREEN }), at('end-pain', 3.6)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Hooks, events, triggers and forks', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 540, y: 290, width: 640, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('Which ticket would you assign an agent first?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('pr-allow', 1.4),
    thumbnail: at('pr-allow', 1.4),
    description: 'AgentRQ tutorial, narrated over real screens of the app: an app workspace on the shop-web checkout with its own agent off; ticket_assigned, ticket_commented and ticket_pr_opened events with their triggers; the jira hook with a secret, the agent as the only assignee, the teammates as actors, two routes and three quiet filters; SHOP-412 and SHOP-415 assigned in Jira, each spun up in its own fork with its own worktree; the agent asks before it pushes, opens the pull request and moves the ticket to In Review; a merge task for the human; an @agent comment becomes a follow-up moved into the same fork; Deliveries and Merge into app close it.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('pain')], kicker: 'EVERY SPRINT', headline: ['Small tickets.', 'Nobody takes them.'], sub: 'Half an hour each, a week in To Do.', art: artBacklog },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Assign it.', 'Get a PR back.'], sub: 'In Jira, like you would a person.', art: artLanes },
    { span: [start('set-pain'), end('set-pain')], kicker: '01 / SET IT UP', headline: ['A home for', 'the tickets.'], sub: 'One workspace on your repository.', art: artHome },
    { span: [start('conn-pain'), end('conn-pain')], kicker: '02 / CONNECT JIRA', headline: ['Every edit', 'is a webhook.'], sub: 'You want only two of them.', art: artFlood },
    { span: [start('fork-pain'), end('fork-pain')], kicker: '03 / ONE FORK PER TICKET', headline: ['Two tickets,', 'one checkout.'], sub: 'They keep switching branches.', art: artCollide },
    { span: [start('pr-pain'), end('pr-pain')], kicker: '04 / PULL REQUEST', headline: ['No surprises', 'in Jira.'], sub: 'It asks before anything leaves.', art: artSurprise },
    { span: [start('fu-pain'), end('fu-pain')], kicker: '05 / @AGENT FOLLOW-UP', headline: ['One more', 'change, please.'], sub: 'Same fork, same pull request.', art: artThread },
    { span: [start('end-pain'), end('end-pain')], kicker: '06 / CHECK AND CLEAN UP', headline: ['What came in.', 'What goes.'], sub: 'Deliveries, then merge the fork.', art: artTidy },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Assign it.', 'Get a PR back.'], sub: 'Jira tickets, one fork each.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  // The three agents stand under every card and react to its story.
  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { work: [sp('fork-pain', 4.5)], done: [sp('promise', 9.8), sp('cta', 1)], say: [['zZ', [sp('hook', 3)]]] },
    codex: { ask: [sp('pr-pain', 4.2)], done: [sp('cta', 1.3)], work: [sp('fu-pain', 5.8)], say: [['?', [sp('conn-pain', 1.5)]]] },
    hermes: { ask: [sp('pain', 1.0)], done: [sp('promise', 11), sp('end-pain', 3.6), sp('cta', 1.6)], say: [['zZ', [sp('set-pain', 1)]]] },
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
  // Measured on the shots (CSS px).
  const START_CC = [821, 500, 421, 37]; // ws-offline: START CLAUDE CODE
  const STEP_BRANCH = [314, 429, 1000, 22]; // trig-asg-2: step 1
  const STEP_PR = [314, 451, 1000, 22]; // step 2
  const STEP_JIRA = [314, 473, 1000, 46]; // steps 3 and 4
  const SECRET = [314, 238, 506, 87]; // hook-routes: the secret, Generate, Copy
  const ASSIGNEES = [314, 392, 506, 40];
  const ACTORS = [314, 514, 506, 40];
  const PROJECTS = [314, 621, 506, 40];
  const POP_NAME = [547, 195, 340, 45]; // spin-pop: Forks app as <name>
  const POP_MACHINE = [547, 258, 330, 18]; // On dev-laptop
  const ASK_CARD = [676, 338, 714, 226]; // pr-push / pr-ask: the Authorization Required card
  const MOVE_FORK = [585, 395, 325, 39]; // fu-move: the ticket's fork
  const MERGE_PATH = [585, 400, 330, 22]; // end-merge: the fork's folder
  const ROW = (y) => [306, y, 420, 36]; // log-list: a delivery's status and event

  // 01 Set it up
  sc.show('ws-general', start('set-ws'), { fade: 0 }).cut(start('set-ws'), 'window');
  sc.look(at('set-ws', 0.4), [530, 130, 850, 420], { dur: 0.7 });
  sc.callout(at('set-ws', 1.2), at('set-ws', 2.4), 'name', { label: 'app', side: 'below' });
  sc.callout(at('set-ws', 2.5), at('set-ws', 5.4), 'workdir', { label: 'your shop-web checkout', side: 'below' });
  sc.show('ws-yolo', at('set-ws', 5.5), { fade: 0.3 }).cut(at('set-ws', 5.5), [530, 470, 850, 160]);
  sc.callout(at('set-ws', 5.8), at('set-ws', 6.7), 'yolo', { label: 'YOLO mode: off', side: 'above' });
  sc.show('ws-offline', at('set-ws', 6.8), { fade: 0.3 }).cut(at('set-ws', 6.8), [780, 340, 520, 260]);
  sc.callout(at('set-ws', 7.1), end('set-ws') - 0.3, START_CC, { label: 'leave its own agent off', side: 'below' });
  sc.show('events', start('set-events'), { fade: 0.3 }).cut(start('set-events'), 'window');
  sc.look(at('set-events', 0.5), [270, 20, 1150, 350], { dur: 0.7 });
  sc.callout(at('set-events', 1.6), at('set-events', 3.8), 'newev', { label: 'New Event', side: 'left' });
  sc.callout(at('set-events', 3.9), at('set-events', 5.5), 'asg', { label: 'ticket_assigned', side: 'below' });
  sc.callout(at('set-events', 5.6), at('set-events', 7.3), 'com', { label: 'ticket_commented', side: 'below' });
  sc.callout(at('set-events', 7.4), end('set-events') - 0.3, 'pr', { label: 'ticket_pr_opened', side: 'below' });
  sc.show('trig-asg', start('set-trig'), { fade: 0.3 }).cut(start('set-trig'), [290, 330, 1100, 160]);
  sc.callout(at('set-trig', 2.6), at('set-trig', 4.6), 'ws', { label: 'app gets the task', side: 'below' });
  sc.callout(at('set-trig', 4.7), end('set-trig') - 0.3, 'title', { label: 'named after the ticket', side: 'below' });
  sc.show('trig-asg-2', start('set-steps'), { fade: 0.3 }).cut(start('set-steps'), [290, 260, 1100, 300]);
  sc.callout(at('set-steps', 0.6), at('set-steps', 2.6), 'body', { label: 'the steps', side: 'below' });
  sc.look(at('set-steps', 2.6), [300, 400, 760, 150], { dur: 0.3 });
  sc.callout(at('set-steps', 2.9), at('set-steps', 5.2), STEP_BRANCH, { label: 'a branch named after the key', side: 'above' });
  sc.callout(at('set-steps', 5.3), at('set-steps', 6.3), STEP_PR, {});
  sc.callout(at('set-steps', 6.4), end('set-steps') - 0.3, STEP_JIRA, {});
  sc.look(start('set-agent'), [290, 580, 760, 150], { dur: 0.6 });
  sc.callout(at('set-agent', 0.8), at('set-agent', 2.3), 'who', { label: 'the agent', side: 'above' });
  sc.callout(at('set-agent', 2.4), at('set-agent', 5.7), 'yolo', { label: 'YOLO off: it asks first', side: 'above' });
  sc.look(at('set-agent', 5.7), [700, 580, 690, 150], { dur: 0.4 });
  sc.callout(at('set-agent', 6.3), end('set-agent') - 0.3, 'emit', { label: 'then fires ticket_pr_opened', side: 'above' });
  sc.show('trig-com', start('set-others'), { fade: 0.3 }).cut(start('set-others'), [290, 330, 1100, 160]);
  sc.callout(at('set-others', 2.8), at('set-others', 5.4), 'title', { label: 'Follow-up on {{EVENT_SUBJECT}}', side: 'below' });
  sc.show('trig-pr', at('set-others', 5.5), { fade: 0.3 }).cut(at('set-others', 5.5), [290, 130, 1100, 600]);
  sc.callout(at('set-others', 6.0), at('set-others', 7.9), 'title', { label: 'Review and merge', side: 'below' });
  sc.callout(at('set-others', 8.0), end('set-others') - 0.3, 'who', { label: 'Human: your task', side: 'above' });

  // 02 Connect Jira
  sc.show('events', start('conn-new'), { fade: 0 }).cut(start('conn-new'), [270, 20, 1150, 350]);
  sc.callout(at('conn-new', 1.6), at('conn-new', 2.7), 'hooks', { label: 'Hooks', side: 'right' });
  sc.click(at('conn-new', 2.8), 'hooks');
  sc.show('hook-form', at('conn-new', 3.2), { fade: 0.25 }).away(at('conn-new', 3.3));
  sc.look(at('conn-new', 3.2), [300, 90, 740, 280], { dur: 0.5 });
  sc.callout(at('conn-new', 3.8), at('conn-new', 4.8), 'name', { label: 'New registration', side: 'below' });
  sc.callout(at('conn-new', 4.9), end('conn-new') - 0.3, 'hook', { label: 'the built-in jira hook', side: 'below' });
  sc.show('hook-routes', start('conn-secret'), { fade: 0.3 }).cut(start('conn-secret'), [300, 200, 560, 230]);
  sc.callout(at('conn-secret', 0.6), at('conn-secret', 3.6), SECRET, { label: 'Generate, then Copy', side: 'right' });
  sc.look(at('conn-secret', 3.6), [300, 370, 560, 310], { dur: 0.4 });
  sc.callout(at('conn-secret', 4.0), at('conn-secret', 6.6), ASSIGNEES, { label: "the agent's account id", side: 'right' });
  sc.callout(at('conn-secret', 6.7), at('conn-secret', 9.4), ACTORS, { label: 'teammates who hand it tickets', side: 'right' });
  sc.callout(at('conn-secret', 9.5), end('conn-secret') - 0.3, PROJECTS, { label: 'SHOP only', side: 'right' });
  sc.look(start('conn-routes'), [840, 190, 560, 400], { dur: 0.6 });
  sc.callout(at('conn-routes', 1.0), at('conn-routes', 5.0), 'updated', { label: 'an assignment is an update', side: 'below' });
  sc.callout(at('conn-routes', 5.1), at('conn-routes', 7.8), 'comment', { label: 'an @agent comment', side: 'below' });
  sc.callout(at('conn-routes', 7.9), end('conn-routes') - 0.3, 'sent', { label: 'not routed', side: 'below' });
  sc.show('hook-filters', start('conn-quiet'), { fade: 0.3 }).cut(start('conn-quiet'), [300, 330, 560, 320]);
  sc.callout(at('conn-quiet', 2.6), at('conn-quiet', 5.7), 'ignore', { label: 'ignore the agent itself', side: 'right' });
  sc.callout(at('conn-quiet', 5.8), at('conn-quiet', 8.3), 'fields', { label: 'only the assignee', side: 'right' });
  sc.callout(at('conn-quiet', 8.4), end('conn-quiet') - 0.3, 'keywords', { label: "@agent, or the agent's id", side: 'right' });
  sc.look(at('conn-url', 0.2), [850, 560, 560, 200], { dur: 0.4 });
  sc.callout(at('conn-url', 0.6), at('conn-url', 1.9), 'submit', { label: 'Create Registration', side: 'above' });
  sc.click(at('conn-url', 2.0), 'submit');
  sc.show('hook-url', at('conn-url', 2.4), { fade: 0.3 }).away(at('conn-url', 2.5)).cut(at('conn-url', 2.4), [290, 150, 1100, 250]);
  sc.callout(at('conn-url', 2.7), at('conn-url', 4.1), 'url', { label: 'the payload URL', side: 'below' });
  sc.callout(at('conn-url', 4.2), at('conn-url', 5.8), 'once', { label: 'shown only once', side: 'below' });
  sc.callout(at('conn-url', 5.9), end('conn-url') - 0.3, 'routes', { label: 'issue updated, comment created', side: 'below' });

  // 03 One fork per ticket
  sc.show('asg-board', start('fork-task'), { fade: 0 }).cut(start('fork-task'), 'window');
  sc.look(at('fork-task', 4.0), TOASTS, { dur: 0.7 });
  sc.callout(at('fork-task', 4.8), at('fork-task', 6.7), 'toast', { label: 'Jira called the hook', side: 'left' });
  sc.look(at('fork-task', 6.7), [280, 100, 600, 250], { dur: 0.4 });
  sc.callout(at('fork-task', 7.2), end('fork-task') - 0.3, 'card', { label: 'a task named after the ticket', side: 'right' });
  sc.show('asg-task', start('fork-payload'), { fade: 0.3 }).cut(start('fork-payload'), TASK);
  sc.callout(at('fork-payload', 0.8), at('fork-payload', 2.6), 'who', { label: 'assigned by Sam Rivera', side: 'below' });
  sc.callout(at('fork-payload', 2.7), at('fork-payload', 4.9), 'link', { label: 'the ticket', side: 'right' });
  sc.callout(at('fork-payload', 5.0), end('fork-payload') - 0.3, 'changed', { label: 'assignee: (none) → Agent', side: 'below' });
  sc.show('spin-hover', start('fork-spin'), { fade: 0.3 }).cut(start('fork-spin'), [280, 100, 600, 330]);
  sc.callout(at('fork-spin', 0.8), at('fork-spin', 4.0), 'row415', { label: 'SHOP-415, a minute later', side: 'below' });
  sc.callout(at('fork-spin', 4.1), at('fork-spin', 6.8), 'row412', { label: 'hover SHOP-412', side: 'below' });
  sc.callout(at('fork-spin', 6.9), at('fork-spin', 8.4), 'bolt', { label: 'Spin up in a fork', side: 'above' });
  sc.click(at('fork-spin', 8.5), 'bolt');
  sc.show('spin-pop', start('fork-pop'), { fade: 0.3 }).away(at('fork-pop', 0.1)).cut(start('fork-pop'), [510, 150, 420, 510]);
  sc.callout(at('fork-pop', 0.8), at('fork-pop', 3.2), POP_NAME, { label: 'named after the ticket', side: 'right' });
  sc.callout(at('fork-pop', 3.3), at('fork-pop', 5.0), POP_MACHINE, { label: 'your machine', side: 'right' });
  sc.callout(at('fork-pop', 5.1), at('fork-pop', 6.0), 'go', { label: 'Spin up', side: 'right' });
  sc.click(at('fork-pop', 6.1), 'go');
  sc.show('spin-after', at('fork-pop', 6.5), { fade: 0.3 }).away(at('fork-pop', 6.6)).cut(at('fork-pop', 6.5), 'window');
  sc.look(at('fork-pop', 6.8), [10, 20, 640, 360], { dur: 0.6 });
  sc.callout(at('fork-pop', 7.6), end('fork-pop') - 0.3, 'forks', { label: 'a fork, the task moved in', side: 'right' });
  sc.show('fork-two', start('fork-two'), { fade: 0.3 }).cut(start('fork-two'), [10, 230, 640, 200]);
  sc.callout(at('fork-two', 1.0), at('fork-two', 3.8), 'f415', { label: 'SHOP-415, its own fork', side: 'right' });
  sc.look(at('fork-two', 3.8), [650, 200, 760, 200], { dur: 0.5 });
  sc.callout(at('fork-two', 4.4), at('fork-two', 7.9), 'branch', { label: 'its own worktree and branch', side: 'above' });
  sc.callout(at('fork-two', 8.0), end('fork-two') - 0.3, 'test', { label: 'side by side', side: 'below' });

  // 04 Pull request, In Review
  sc.show('pr-work', start('pr-work'), { fade: 0 }).cut(start('pr-work'), [650, 200, 760, 210]);
  sc.callout(at('pr-work', 0.8), at('pr-work', 3.5), 'branch', { label: 'the fork for SHOP-412', side: 'above' });
  sc.callout(at('pr-work', 3.6), at('pr-work', 6.4), 'files', {});
  sc.callout(at('pr-work', 6.5), end('pr-work') - 0.3, 'test', { label: 'npm test, committed', side: 'below' });
  sc.show('pr-push', start('pr-push'), { fade: 0.3 }).cut(start('pr-push'), [650, 290, 760, 300]);
  sc.callout(at('pr-push', 0.8), at('pr-push', 4.4), ASK_CARD, { label: 'it waits for you', side: 'above' });
  sc.callout(at('pr-push', 4.5), at('pr-push', 6.6), 'cmd', { label: 'git push, gh pr create', side: 'above' });
  sc.look(at('pr-push', 6.6), [665, 470, 420, 160], { dur: 0.3 });
  sc.callout(at('pr-push', 6.9), at('pr-push', 7.9), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('pr-push', 8.0), 'allow');
  sc.show('pr-ask', start('pr-ask'), { fade: 0.3 }).away(at('pr-ask', 0.1)).cut(start('pr-ask'), [650, 290, 760, 300]);
  sc.callout(at('pr-ask', 0.8), at('pr-ask', 3.4), ASK_CARD, { label: 'then the ticket', side: 'above' });
  sc.callout(at('pr-ask', 3.5), end('pr-ask') - 0.3, 'cmd', { label: 'In Review, and the link, word for word', side: 'above' });
  sc.look(start('pr-allow'), [665, 470, 420, 160], { dur: 0.6 });
  sc.callout(at('pr-allow', 0.8), at('pr-allow', 1.8), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('pr-allow', 1.9), 'allow');
  sc.show('pr-allowed', at('pr-allow', 2.4), { fade: 0.3 }).away(at('pr-allow', 2.5)).cut(at('pr-allow', 2.4), [650, 470, 760, 180]);
  sc.callout(at('pr-allow', 2.7), end('pr-allow') - 0.3, [696, 558, 560, 20], { label: 'it runs', side: 'above' });
  sc.show('pr-done', start('pr-done'), { fade: 0.3 }).cut(start('pr-done'), [650, 420, 760, 220]);
  sc.callout(at('pr-done', 0.8), at('pr-done', 2.9), 'pr', { label: 'pull request #318', side: 'above' });
  sc.callout(at('pr-done', 3.0), at('pr-done', 5.8), 'jira', {});
  sc.callout(at('pr-done', 5.9), end('pr-done') - 0.3, 'fired', { label: 'fired ticket_pr_opened', side: 'below' });
  sc.show('pr-merge', start('pr-merge'), { fade: 0.3 }).cut(start('pr-merge'), [280, 90, 1130, 260]);
  sc.callout(at('pr-merge', 1.0), at('pr-merge', 3.3), 'human', { label: 'marked Human', side: 'right' });
  sc.callout(at('pr-merge', 3.4), end('pr-merge') - 0.3, 'payload', { label: 'the pull request, the ticket, the fork', side: 'below' });

  // 05 @agent follow-up
  sc.show('fu-task', start('fu-task'), { fade: 0 }).cut(start('fu-task'), [280, 90, 1130, 280]);
  sc.callout(at('fu-task', 0.7), at('fu-task', 5.4), 'comment', { label: "Priya's comment", side: 'below' });
  sc.callout(at('fu-task', 5.5), at('fu-task', 7.6), [289, 330, 350, 55], { label: 'a follow-up task in app', side: 'below' });
  sc.callout(at('fu-task', 7.7), end('fu-task') - 0.3, [676, 312, 330, 20], { label: '[~accountid:...], the agent', side: 'above' });
  sc.show('fu-menu', start('fu-move'), { fade: 0.3 }).cut(start('fu-move'), [280, 90, 760, 330]);
  sc.callout(at('fu-move', 0.8), at('fu-move', 3.8), 'row', { label: 'it landed in app', side: 'below' });
  sc.callout(at('fu-move', 3.9), at('fu-move', 6.0), 'move', { label: 'Move Task', side: 'right' });
  sc.click(at('fu-move', 6.1), 'move');
  sc.show('fu-move', at('fu-move', 6.5), { fade: 0.3 }).away(at('fu-move', 6.6)).cut(at('fu-move', 6.5), [470, 215, 520, 400]);
  sc.callout(at('fu-move', 6.8), at('fu-move', 8.6), MOVE_FORK, { label: "the ticket's fork", side: 'right' });
  sc.callout(at('fu-move', 8.7), end('fu-move') - 0.5, 'go', { label: 'Move', side: 'right' });
  sc.click(end('fu-move') - 0.4, 'go');
  sc.show('fu-done', start('fu-done'), { fade: 0.3 }).away(at('fu-done', 0.1)).cut(start('fu-done'), 'window');
  sc.look(at('fu-done', 0.3), [270, 200, 1150, 300], { dur: 0.6 });
  sc.callout(at('fu-done', 1.0), at('fu-done', 3.7), [289, 395, 350, 175], { label: 'same fork, both tasks', side: 'right' });
  sc.callout(at('fu-done', 3.8), at('fu-done', 6.6), 'same', { label: 'one more commit to #318', side: 'below' });
  sc.callout(at('fu-done', 6.7), end('fu-done') - 0.3, 'done', { label: 'answered on the ticket', side: 'below' });

  // 06 Check and clean up
  sc.show('log-list', start('end-log'), { fade: 0 }).cut(start('end-log'), [290, 420, 1100, 360]);
  sc.callout(at('end-log', 0.9), at('end-log', 3.3), [306, 590, 1068, 190], { label: 'every delivery', side: 'above' });
  sc.callout(at('end-log', 3.4), at('end-log', 4.7), [306, 692, 420, 84], { label: 'two assignments', side: 'right' });
  sc.callout(at('end-log', 4.8), at('end-log', 5.8), ROW(644), { label: 'the @agent comment', side: 'right' });
  sc.callout(at('end-log', 5.9), at('end-log', 7.7), ROW(596), { label: 'wrong secret: Rejected', side: 'right' });
  sc.callout(at('end-log', 7.8), end('end-log') - 0.3, [306, 590, 1068, 190], { label: "the agent's own changes: no row", side: 'above' });
  sc.show('end-menu', start('end-merge'), { fade: 0.3 }).cut(start('end-merge'), [10, 200, 640, 300]);
  sc.callout(at('end-merge', 3.4), at('end-merge', 5.4), 'fork', { label: "the ticket's fork", side: 'below' });
  sc.callout(at('end-merge', 5.5), at('end-merge', 6.4), 'merge', { label: 'Merge into app', side: 'right' });
  sc.click(at('end-merge', 6.5), 'merge');
  sc.show('end-merge', at('end-merge', 6.8), { fade: 0.3 }).away(at('end-merge', 6.9)).cut(at('end-merge', 6.8), [470, 300, 520, 280]);
  sc.callout(at('end-merge', 7.1), at('end-merge', 8.8), 'box', { label: "Delete the fork's folder", side: 'below' });
  sc.callout(at('end-merge', 8.9), end('end-merge') - 0.3, MERGE_PATH, { label: 'the worktree goes, the branch stays', side: 'below' });

  // Recap
  sc.show('fork-two', start('recap'), { fade: 0.4 }).cut(start('recap'), [10, 230, 640, 200]);
  sc.callout(at('recap', 0.8), at('recap', 3.1), 'f412', { label: 'a ticket, a fork', side: 'right' });
  sc.show('pr-done', at('recap', 3.2), { fade: 0.3 }).cut(at('recap', 3.2), [650, 420, 760, 220]);
  sc.callout(at('recap', 3.4), at('recap', 6.0), 'pr', { label: 'a pull request', side: 'above' });
  sc.show('fu-done', at('recap', 6.1), { fade: 0.3 }).cut(at('recap', 6.1), [650, 200, 760, 300]);
  sc.callout(at('recap', 6.4), end('recap') - 0.3, 'same', { label: 'the fix, same branch', side: 'below' });

  sc.visible([
    [start('set-ws'), end('set-others')],
    [start('conn-new'), end('conn-url')],
    [start('fork-task'), end('fork-two')],
    [start('pr-work'), end('pr-merge')],
    [start('fu-task'), end('fu-done')],
    [start('end-log'), end('recap')],
  ]).build();

  chapterChips(s, [['01 / SET IT UP', 'set-ws', 'set-others'], ['02 / CONNECT JIRA', 'conn-new', 'conn-url'], ['03 / ONE FORK PER TICKET', 'fork-task', 'fork-two'],
    ['04 / PULL REQUEST', 'pr-work', 'pr-merge'], ['05 / @AGENT FOLLOW-UP', 'fu-task', 'fu-done'], ['06 / CHECK AND CLEAN UP', 'end-log', 'end-merge']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
