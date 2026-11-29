// AgentRQ tutorial video: announce every feature release with event-driven agents, about five
// minutes. A solo founder asks the supervisor once; it makes three workspaces (release-scout, blog,
// social), three events (code_changed, feature_released, blog_published) and a trigger on each.
// The founder connects GitHub with the built-in hook. Then a push that is only a bump stops at
// release-scout, and a push that ships gift cards runs the chain: the launch post goes live and
// the X thread waits for Allow Once. Everything on screen ran for real on a local AgentRQ: the
// supervisor's calls, a GitHub-signed push through the hook, the triggers' tasks and the agents'
// permission request. The captures and their regions are in videos/screens/feature-release-events.
// Build: node bin/video.js videos/feature-release-events.js --size 3840x2160
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { el, g } from '../src/index.js';
import { C, mascotByName, mascot } from '../kit/agentrq.js';
import { loadTimeline, beatsById, videoScene, showDuring, captions, VW } from './lib.js';
import { BAND, LIFT, ARTX, collect, groundStrip, pane, bubbleLine, doc, tagChip, from, addCards, chapterChips } from './house.js';
import { Screen, loadShots } from './screen.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'feature-release-events.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, 'screens/feature-release-events');

// release-scout's, blog's and social's agents.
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

// A week: shipped on Tuesday, announced never.
export function artWeek(s, at) {
  const D = [['MON', ''], ['TUE', 'SHIPPED'], ['WED', ''], ['THU', ''], ['FRI', '?']];
  return g({},
    ...D.map(([d, mark], i) => {
      const x = ARTX + i * 118;
      const ship = mark === 'SHIPPED';
      return from(s, g({},
        el('rect', { x, y: 100, width: 104, height: 120, fill: C.panel, stroke: ship ? GREEN : C.line, 'stroke-width': 2, class: 'px' }),
        s.text(d, { x: x + 52, y: 130, font: 'pixel', size: 13, fill: ship ? GREEN : C.dim, anchor: 'middle' }),
        s.text(mark, { x: x + 52, y: 186, font: 'pixel', size: ship ? 11 : 26, fill: ship ? GREEN : C.ask, anchor: 'middle' })), at('hook', 0.7 + i * 0.4));
    }),
    from(s, tagChip(s, 'blog post: someday', { x: ARTX + 60, y: 250, fill: C.ask }), at('hook', 4.5)),
    from(s, tagChip(s, 'X thread: someday', { x: ARTX + 300, y: 250, fill: C.blocked, color: C.text }), at('hook', 5.8)),
    from(s, tagChip(s, 'nobody hears about it', { x: ARTX + 150, y: 310, fill: C.card, color: C.text }), at('pain', 4.6)));
}

// The promise: the chain of three events.
export function artChain(s, at) {
  const E = [['code_changed', 'push to main', 2.4], ['feature_released', 'it is a feature', 4.4], ['blog_published', 'the post is live', 6.6]];
  return g({},
    ...E.map(([name, what, o], i) => from(s, g({},
      el('rect', { x: ARTX + i * 30, y: 70 + i * 90, width: 330, height: 74, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
      s.text(name, { x: ARTX + i * 30 + 18, y: 102 + i * 90, font: 'mono', size: 18, fill: C.lit }),
      s.text(what, { x: ARTX + i * 30 + 18, y: 128 + i * 90, font: 'body', size: 15, fill: C.text })), at('promise', o))),
    from(s, tagChip(s, 'you: Allow Once', { x: ARTX + 400, y: 290, fill: GREEN }), at('promise', 8.5)));
}

// One plain message instead of the forms.
function artAsk(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 70, w: 300, h: 140, title: 'NEW TRIGGER', color: C.dim, lines: [['workspace: ...', C.dim], ['title: ...', C.dim], ['{{EVENT_PAYLOAD}}', C.dim]] }), at('sup-pain', 0.7)),
    from(s, tagChip(s, 'times three', { x: ARTX + 330, y: 120, fill: C.blocked, color: C.text }), at('sup-pain', 3.0)),
    from(s, bubbleLine(s, { x: ARTX, y: 250, w: 560, text: 'Announce every feature release, please.', you: true }), at('sup-pain', 5.2)));
}

// The secret is yours: a key, and GitHub's push.
function artKey(s, at) {
  return g({},
    from(s, term(s, { x: ARTX, y: 80, w: 330, h: 120, title: 'ACME/SHOP · WEBHOOK', color: C.text, lines: [['events: push', C.text], ['secret: ••••••••', GREEN]] }), at('gh-pain', 0.9)),
    from(s, tagChip(s, 'only you hold the secret', { x: ARTX + 60, y: 240, fill: C.ask }), at('gh-pain', 3.3)),
    from(s, tagChip(s, 'push → code_changed', { x: ARTX + 200, y: 300, fill: GREEN }), at('gh-pain', 5.0)));
}

// Three pushes: two are noise.
function artPushes(s, at) {
  const P = [['chore(deps): bump stripe', C.dim, '×', C.blocked], ['fix: cart badge flicker', C.dim, '×', C.blocked], ['feat: gift cards', C.text, '✓', GREEN]];
  return g({},
    ...P.map(([msg, fill, mark, mc], i) => from(s, g({},
      el('rect', { x: ARTX, y: 80 + i * 70, width: 470, height: 54, fill: C.panel, stroke: C.line, 'stroke-width': 2, class: 'px' }),
      s.text(msg, { x: ARTX + 18, y: 113 + i * 70, font: 'mono', size: 15, fill }),
      s.text(mark, { x: ARTX + 440, y: 115 + i * 70, font: 'bold', size: 22, fill: mc, anchor: 'middle' })), at('scout-pain', 0.9 + i * 1.2))),
    from(s, tagChip(s, 'only features reach X', { x: ARTX + 120, y: 310, fill: C.ask }), at('scout-pain', 5.1)));
}

// The launch post, an hour you never have.
function artPost(s, at) {
  return g({},
    from(s, g({ transform: `translate(${ARTX + 40} 80) scale(2.2)` }, doc(s, 'launch post', { w: 110 })), at('blog-pain', 0.8)),
    from(s, tagChip(s, '1 hour', { x: ARTX + 330, y: 110, fill: C.blocked, color: C.text }), at('blog-pain', 2.1)),
    from(s, tagChip(s, 'a task for the blog agent', { x: ARTX + 260, y: 200, fill: GREEN }), at('blog-pain', 4.8)));
}

// Posting in your name waits for you.
function artYes(s, at) {
  const btn = (label, x, fill, color, t) => from(s, g({},
    el('rect', { x, y: 200, width: 150, height: 46, fill, stroke: C.line, 'stroke-width': 2, class: 'px' }),
    s.text(label, { x: x + 75, y: 229, font: 'semi', size: 15, fill: color, anchor: 'middle' })), t);
  return g({},
    from(s, term(s, { x: ARTX, y: 60, w: 500, h: 110, title: 'AUTHORIZATION REQUIRED', color: C.ask, lines: [['xurl -X POST /2/tweets ...', C.text], ['as @acmeshop', C.dim]] }), at('x-pain', 1.0)),
    btn('Allow Once', ARTX, C.text, C.ink, at('x-pain', 3.2)),
    btn('Deny', ARTX + 170, C.panel, C.blocked, at('x-pain', 3.6)),
    from(s, tagChip(s, 'nothing posts until you answer', { x: ARTX + 40, y: 290, fill: C.ask }), at('x-pain', 4.6)));
}

// The end card: the question to answer, and where to try it.
function artEnd(s) {
  return g({},
    s.text('agentrq.com', { x: 860, y: 200, font: 'bold', size: 64, fill: C.text, anchor: 'middle', spacing: -1.5 }),
    s.text('Events, hooks and the supervisor', { x: 860, y: 244, font: 'body', size: 20, fill: C.dim, anchor: 'middle' }),
    el('rect', { x: 580, y: 290, width: 560, height: 54, fill: C.panel, stroke: C.lit, 'stroke-width': 2, class: 'px' }),
    s.text('What would you hang on your next push?', { x: 860, y: 324, font: 'semi', size: 18, fill: C.lit, anchor: 'middle' }));
}

// ---------------------------------------------------------------- the video

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);

  const s = videoScene({
    tl,
    ground: false,
    poster: at('x-allow', 2.9),
    thumbnail: at('x-allow', 2.9),
    description: 'AgentRQ tutorial, narrated over real screens of the app: a solo founder asks the supervisor to announce every feature release; it makes release-scout, blog and social workspaces, the events code_changed, feature_released and blog_published, and a trigger on each; the founder connects GitHub with the built-in hook; a dependency bump stops at release-scout, and a gift cards push runs the chain to a live launch post and an X thread posted after Allow Once.',
  });
  groundStrip(s);

  // ------------------------------------------------ cards
  const CARDS = [
    { span: [0, end('pain')], kicker: 'SHIPPED, NOT ANNOUNCED', headline: ['Shipped Tuesday.', 'Told nobody.'], sub: 'The post and the thread wait for someday.', art: artWeek },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['You ship.', 'They announce.'], sub: 'One event hands off to the next.', art: artChain },
    { span: [start('sup-pain'), end('sup-pain')], kicker: '01 / TELL THE SUPERVISOR', headline: ['Forms, names,', 'templates.'], sub: 'Or one plain message.', art: artAsk },
    { span: [start('gh-pain'), end('gh-pain')], kicker: '02 / CONNECT GITHUB', headline: ['One step', 'is yours.'], sub: 'The secret belongs to you.', art: artKey },
    { span: [start('scout-pain'), end('scout-pain')], kicker: '03 / IS IT A FEATURE', headline: ['Not every push', 'is news.'], sub: 'A bump should never reach your feed.', art: artPushes },
    { span: [start('blog-pain'), end('blog-pain')], kicker: '04 / THE LAUNCH POST', headline: ['An hour you', 'never have.'], sub: 'Now another agent picks it up.', art: artPost },
    { span: [start('x-pain'), end('x-pain')], kicker: '05 / YOU APPROVE IT', headline: ['Your name.', 'Your yes.'], sub: 'Nothing posts until you answer.', art: artYes },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['You ship.', 'They announce.'], sub: 'Every feature, told for you.', art: artEnd },
  ];
  addCards(s, CARDS, at);

  // The three agents stand under every card and react to its story.
  const cardSpans = CARDS.map((c) => c.span);
  const sp = (id, a) => [at(id, a), end(id) - 0.2];
  const BEHAVE = {
    claude: { work: [sp('scout-pain', 0.9)], done: [sp('promise', 4.4), sp('cta', 1)], say: [['zZ', [sp('pain', 1)]]] },
    codex: { ask: [sp('blog-pain', 2.1)], done: [sp('promise', 6.6), sp('cta', 1.3)], work: [sp('sup-pain', 3.0)], say: [['zZ', [sp('hook', 2)]]] },
    hermes: { ask: [sp('x-pain', 1.0), sp('gh-pain', 3.3)], done: [sp('promise', 8.5), sp('cta', 1.6)], say: [['?', [sp('pain', 4.6)]]] },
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
  const FORM = [320, 175, 1050, 320]; // the supervisor's New Task form
  const TASK = [650, 102, 760, 230]; // a task: title, what started it, the thread
  const TASK_TALL = [650, 102, 760, 440]; // a task down to its permission card
  const TOASTS = [860, 510, 580, 290]; // the corner where toasts come in
  const BOARD = [260, 110, 640, 260]; // the board's first column
  const LEFT = [96, 520, 900, 240]; // a trigger form's left side
  const TRIG_ROW = [90, 260, 900, 160]; // an event's trigger
  const EV_TASKS = [90, 270, 900, 360]; // an event's trigger and its tasks
  // Measured on the shots (CSS px).
  const TITLE_IN = [757, 400, 612, 40]; // ev-code-trigger: "Feature check: {{EVENT_SUBJECT}}"
  const RULE = [119, 569, 640, 156]; // ev-code-trigger: the instructions, left part
  const BLOG_TRIG = [150, 305, 240, 24]; // ev-feature: blog > Write the launch post
  const BLOG_TASK = [97, 474, 700, 64]; // ev-feature-tasks: the task it made
  const BOTH = [97, 474, 700, 136]; // ev-code-tasks: both checks
  const DELIV = [306, 444, 1068, 84]; // hook-deliveries: both pushes
  const THREAD = [673, 250, 718, 150]; // x-done: the four posts
  const DONE_TOAST = [1012, 530, 408, 130]; // board-social: blog finished

  // 01 Tell the supervisor
  sc.show('sup-ask', start('sup-ask'), { fade: 0 }).cut(start('sup-ask'), 'window');
  sc.look(at('sup-ask', 0.5), FORM, { dur: 0.9 });
  sc.callout(at('sup-ask', 1.5), at('sup-ask', 3.9), 'title', { label: 'a task for the supervisor', side: 'above' });
  sc.callout(at('sup-ask', 4.1), end('sup-ask') - 1.2, 'body', { label: 'the job, in plain words', side: 'below' });
  sc.click(end('sup-ask') - 0.9, 'submit');
  sc.show('sup-reply', start('sup-plan'), { fade: 0.3 }).away(at('sup-plan', 0.1)).cut(start('sup-plan'), 'window');
  sc.look(at('sup-plan', 0.6), TASK, { dur: 0.8 });
  sc.callout(at('sup-plan', 1.6), end('sup-plan') - 0.3, 'plan', { label: 'its plan', side: 'below' });
  sc.look(start('sup-card'), [470, 200, 930, 400], { dur: 0.6 });
  sc.callout(at('sup-card', 1.0), at('sup-card', 4.2), 'card', { label: 'built with its own tools', side: 'left' });
  sc.callout(at('sup-card', 4.3), end('sup-card') - 0.3, 'yours', { label: 'and the one step left for you', side: 'below' });
  sc.show('events', start('sup-events'), { fade: 0.3 }).cut(start('sup-events'), [270, 120, 1140, 280]);
  sc.callout(at('sup-events', 1.9), at('sup-events', 4.2), [289, 164, 1102, 208], { label: 'three handoffs', side: 'below' });
  sc.callout(at('sup-events', 4.3), end('sup-events') - 0.3, 'feature', { label: 'what to put in it', side: 'below' });
  sc.show('ev-code-trigger', start('sup-trigger'), { fade: 0.3 }).cut(start('sup-trigger'), [96, 395, 1300, 360]);
  sc.callout(at('sup-trigger', 2.9), at('sup-trigger', 4.4), 'ws', { label: 'release-scout gets the task', side: 'below' });
  sc.callout(at('sup-trigger', 4.5), at('sup-trigger', 5.5), TITLE_IN, { label: 'named after the push', side: 'below' });
  sc.look(at('sup-trigger', 5.5), LEFT, { dur: 0.5 });
  sc.callout(at('sup-trigger', 6.2), end('sup-trigger') - 0.3, RULE, { label: 'feature_released, only for a feature', side: 'right' });
  sc.show('ev-feature', start('sup-chain'), { fade: 0.3 }).cut(start('sup-chain'), TRIG_ROW);
  sc.callout(at('sup-chain', 1.0), at('sup-chain', 4.9), BLOG_TRIG, { label: 'the blog writes the post', side: 'right' });
  sc.callout(at('sup-chain', 5.0), end('sup-chain') - 0.3, 'emits', { label: 'then fires blog_published', side: 'right' });

  // 02 Connect GitHub
  sc.show('hooks-empty', start('gh-hook'), { fade: 0 }).cut(start('gh-hook'), [270, 20, 1150, 300]);
  sc.callout(at('gh-hook', 2.0), at('gh-hook', 3.2), 'emptyNew', { label: 'a new registration', side: 'below' });
  sc.click(at('gh-hook', 3.3), 'emptyNew');
  sc.show('hook-form', at('gh-hook', 3.6), { fade: 0.25 }).away(at('gh-hook', 3.7));
  sc.look(at('gh-hook', 3.6), [96, 150, 740, 320], { dur: 0.5 });
  sc.callout(at('gh-hook', 4.9), end('gh-hook') - 0.3, 'hook', { label: 'the built-in github hook', side: 'right' });
  sc.look(start('gh-secret'), [96, 440, 740, 260], { dur: 0.6 });
  sc.callout(at('gh-secret', 1.0), at('gh-secret', 4.1), 'secret', { label: 'a webhook secret', side: 'above' });
  sc.callout(at('gh-secret', 4.2), end('gh-secret') - 0.3, 'branches', { label: 'main only', side: 'below' });
  sc.show('hook-route', start('gh-route'), { fade: 0.3 }).cut(start('gh-route'), [700, 440, 720, 350]);
  sc.callout(at('gh-route', 1.0), at('gh-route', 3.3), 'push', { label: 'push → code_changed', side: 'above' });
  sc.callout(at('gh-route', 3.4), end('gh-route') - 1.0, 'submit', { label: 'create it', side: 'below' });
  sc.click(end('gh-route') - 0.8, 'submit');
  sc.show('hook-url', start('gh-url'), { fade: 0.3 }).away(at('gh-url', 0.1)).cut(start('gh-url'), [96, 150, 900, 200]);
  sc.callout(at('gh-url', 1.0), at('gh-url', 6.8), 'url', { label: 'into the repository\'s webhook', side: 'above' });
  sc.callout(at('gh-url', 6.9), end('gh-url') - 0.3, 'once', { label: 'shown once', side: 'below' });

  // 03 Is it a feature?
  sc.show('scout-skip', start('scout-skip'), { fade: 0 }).cut(start('scout-skip'), TASK);
  sc.callout(at('scout-skip', 0.7), at('scout-skip', 3.6), 'payload', { label: 'a Stripe bump and a cart fix', side: 'below' });
  sc.callout(at('scout-skip', 3.7), end('scout-skip') - 0.3, 'reply', { label: 'not a feature: nothing published', side: 'below' });
  sc.show('board-scout', start('scout-board'), { fade: 0.3 }).cut(start('scout-board'), TOASTS);
  sc.callout(at('scout-board', 3.2), at('scout-board', 4.9), 'toast', { label: 'GitHub called the hook', side: 'left' });
  sc.look(at('scout-board', 4.9), BOARD, { dur: 0.5 });
  sc.callout(at('scout-board', 5.5), end('scout-board') - 0.3, 'card', { label: 'a feature check', side: 'right' });
  sc.show('scout-yes', start('scout-yes'), { fade: 0.3 }).cut(start('scout-yes'), TASK);
  sc.callout(at('scout-yes', 0.9), at('scout-yes', 2.9), 'payload', { label: 'buy and redeem gift cards', side: 'below' });
  sc.callout(at('scout-yes', 3.0), end('scout-yes') - 0.3, 'reply', { label: 'yes: feature_released', side: 'below' });
  sc.show('ev-feature-tasks', start('scout-event'), { fade: 0.3 }).cut(start('scout-event'), EV_TASKS);
  sc.callout(at('scout-event', 1.0), at('scout-event', 2.7), 'emits', { label: 'the event fired', side: 'right' });
  sc.callout(at('scout-event', 2.8), end('scout-event') - 0.3, BLOG_TASK, { label: 'the blog has its task', side: 'right' });

  // 04 The launch post
  sc.show('blog-task', start('blog-task'), { fade: 0 }).cut(start('blog-task'), TASK);
  sc.callout(at('blog-task', 0.8), at('blog-task', 3.9), 'payload', { label: 'what release-scout sent', side: 'below' });
  sc.callout(at('blog-task', 4.0), end('blog-task') - 0.3, 'draft', { label: 'drafted, no refund promise', side: 'below' });
  sc.callout(at('blog-live', 1.0), end('blog-live') - 0.3, 'live', { label: 'pushed, deployed, live', side: 'below' });
  sc.show('board-social', start('blog-next'), { fade: 0.3 }).cut(start('blog-next'), TOASTS);
  sc.callout(at('blog-next', 1.0), at('blog-next', 2.7), DONE_TOAST, { label: 'blog: done', side: 'left' });
  sc.callout(at('blog-next', 2.8), end('blog-next') - 0.3, 'toast', { label: 'social: a new task', side: 'left' });

  // 05 You approve every post
  sc.show('x-done', start('x-thread'), { fade: 0 }).cut(start('x-thread'), TASK_TALL);
  sc.callout(at('x-thread', 1.0), end('x-thread') - 0.3, THREAD, { label: 'the thread, first', side: 'above' });
  sc.show('x-ask', start('x-ask'), { fade: 0.3 }).cut(start('x-ask'), TASK_TALL);
  sc.callout(at('x-ask', 1.0), at('x-ask', 4.5), 'card', { label: 'it asks before it posts', side: 'left' });
  sc.callout(at('x-ask', 4.6), end('x-ask') - 0.3, 'cmd', { label: 'the command, word for word', side: 'below' });
  sc.look(start('x-allow'), [560, 360, 600, 280], { dur: 0.6 });
  sc.callout(at('x-allow', 1.0), at('x-allow', 2.8), 'allow', { label: 'Allow Once', side: 'below' });
  sc.click(at('x-allow', 2.9), 'allow');
  sc.show('x-done', start('x-done'), { fade: 0.3 }).away(at('x-done', 0.1)).cut(start('x-done'), TASK_TALL);
  sc.callout(at('x-done', 1.0), at('x-done', 2.9), 'posted', { label: 'four of four, posted', side: 'above' });
  sc.callout(at('x-done', 3.0), end('x-done') - 0.3, 'posted', { label: 'the next one asks again', side: 'above' });

  // Recap
  sc.show('ev-code-tasks', start('recap'), { fade: 0.4 }).cut(start('recap'), EV_TASKS);
  sc.callout(at('recap', 2.3), at('recap', 3.9), BOTH, { label: 'both checks', side: 'right' });
  sc.show('hook-deliveries', at('recap', 4.0), { fade: 0.3 }).cut(at('recap', 4.0), [290, 280, 1110, 300]);
  sc.callout(at('recap', 4.3), at('recap', 5.7), DELIV, { label: 'every request GitHub sent', side: 'above' });
  sc.show('sup-reply', at('recap', 5.8), { fade: 0.3 }).cut(at('recap', 5.8), [470, 200, 930, 400]);
  sc.callout(at('recap', 6.1), at('recap', 7.4), 'card', { label: 'explained once', side: 'left' });
  sc.show('x-done', at('recap', 7.5), { fade: 0.3 }).cut(at('recap', 7.5), TASK_TALL);
  sc.callout(at('recap', 7.8), end('recap') - 0.3, 'posted', { label: 'every feature, told', side: 'above' });

  sc.visible([
    [start('sup-ask'), end('sup-chain')],
    [start('gh-hook'), end('gh-url')],
    [start('scout-skip'), end('scout-event')],
    [start('blog-task'), end('blog-next')],
    [start('x-thread'), end('recap')],
  ]).build();

  chapterChips(s, [['01 / TELL THE SUPERVISOR', 'sup-ask', 'sup-chain'], ['02 / CONNECT GITHUB', 'gh-hook', 'gh-url'], ['03 / IS IT A FEATURE', 'scout-skip', 'scout-event'],
    ['04 / THE LAUNCH POST', 'blog-task', 'blog-next'], ['05 / YOU APPROVE IT', 'x-thread', 'x-done']].map(([label, a, z]) => [label, start(a), end(z)]));

  captions(s, tl, { band: BAND, size: 28, chars: 72, lineGap: 32, baseline: 51 });
  return s;
};
