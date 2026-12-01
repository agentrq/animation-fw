// A short of "Assign a Jira ticket to an AI agent, get a pull request back" (videos/jira-ticket-pr.js):
// small tickets nobody picks up become tasks an agent takes. SHOP-412 assigned in Jira lands as a
// task named after the ticket, spins up in its own fork with its own worktree and branch, and the
// agent asks before it pushes and before it moves the ticket: pull request #318, In Review.
// Build: node bin/video.js videos/shorts/jira-ticket-pr-assign-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artBacklog, artLanes } from '../jira-ticket-pr.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'jira-ticket-pr-assign-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/jira-ticket-pr');

// The long video's art on this short's words: the tickets on "small tickets", "button" and
// "optional field", "30 min" on "Half an hour", the eight days on "To Do", and "nobody picks
// them up" on "a week".
const HOOK = { 'hook:0.6': 0.5, 'hook:0.8': 1.7, 'hook:2.1': 3.1, 'hook:3': 4.0, 'hook:5.8': 5.3, 'hook:7.5': 6.9, 'pain:1': 7.4 };
// Assign on "assign", the fork on "Each one", the pull request on "pull request".
const PROMISE = { 'promise:0.8': 0.8, 'promise:1': 1.0, 'promise:6.3': 5.1, 'promise:8.1': 6.8, 'promise:9.8': 7.1 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('pr-push', 4.5),
    thumbnail: at('pr-push', 4.5),
    description: 'A vertical short of assigning a Jira ticket to an AI agent, on real screens of AgentRQ: SHOP-412 assigned in Jira lands as a task named after the ticket, spins up in its own fork with its own git worktree and branch, and the agent asks before it pushes and before it moves the ticket to In Review, then pull request #318 is open.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'EVERY SPRINT', headline: ['Small tickets.', 'Nobody takes them.'], mark: 1, sub: 'Half an hour each, a week in To Do.',
      art: (sc, y) => moved(artBacklog(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Assign it.', 'Get a PR back.'], mark: 1, sub: 'In Jira, like you would a person.',
      art: (sc, y) => moved(artLanes(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['A ticket in.', 'A PR out.'], mark: 1, sub: 'One fork per ticket.',
      art: (sc, y) => endArt(sc, y, { question: 'Which ticket would you hand an agent first?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames about 400 CSS px wide, so a phone reads the 13-15 px text; boxes measured on the
  // shots (1440x810 CSS).
  // 01 A ticket lands
  sc.show('asg-board', start('fork-task'), { fade: 0 }).cut(start('fork-task'), [995, 560, 420, 250]);
  sc.callout(at('fork-task', 3.1), at('fork-task', 4.3), 'toast', { label: 'Jira called the hook', side: 'above' });
  sc.look(at('fork-task', 4.4), [280, 180, 420, 300], { dur: 0.4 });
  sc.callout(at('fork-task', 5.0), end('fork-task') - 0.3, 'card', { label: 'named after the ticket', side: 'below' });
  sc.show('asg-task', start('fork-payload'), { fade: 0.3 }).cut(start('fork-payload'), [668, 195, 420, 300]);
  sc.callout(at('fork-payload', 0.8), at('fork-payload', 2.3), [676, 212, 410, 21], { label: 'assigned by Sam Rivera', side: 'above' });
  sc.callout(at('fork-payload', 2.4), at('fork-payload', 3.3), 'link', { label: 'the ticket', side: 'right' });
  sc.callout(at('fork-payload', 3.4), end('fork-payload') - 0.3, [695, 312, 390, 22], { label: 'from nobody to Agent', side: 'below' });

  // 02 Its own fork
  sc.show('spin-hover', start('fork-spin'), { fade: 0.3 }).cut(start('fork-spin'), [280, 180, 420, 300]);
  sc.callout(at('fork-spin', 0.9), at('fork-spin', 2.4), 'row412', { label: 'hover the task', side: 'below' });
  sc.callout(at('fork-spin', 2.5), at('fork-spin', 3.4), 'bolt', { label: 'the bolt', side: 'above' });
  sc.click(at('fork-spin', 3.5), 'bolt');
  sc.show('spin-pop', start('fork-pop'), { fade: 0.3 }).away(at('fork-pop', 0.1)).cut(start('fork-pop'), [527, 175, 400, 340]);
  sc.callout(at('fork-pop', 0.8), at('fork-pop', 2.9), 'name', { label: 'named after the ticket', side: 'above' });
  sc.callout(at('fork-pop', 3.0), at('fork-pop', 3.8), [547, 258, 330, 18], { label: 'your machine', side: 'below' });
  sc.look(at('fork-pop', 3.85), [527, 440, 400, 220], { dur: 0.3 });
  sc.callout(at('fork-pop', 4.3), at('fork-pop', 4.9), 'go', { label: 'Spin up', side: 'right' });
  sc.click(at('fork-pop', 5.0), 'go');
  sc.show('spin-after', at('fork-pop', 5.3), { fade: 0.3 }).away(at('fork-pop', 5.4)).cut(at('fork-pop', 5.3), [10, 240, 420, 220]);
  sc.callout(at('fork-pop', 5.6), end('fork-pop') - 0.3, 'forks', { label: 'its own fork', side: 'right' });
  sc.show('fork-two', start('fork-two'), { fade: 0.3 }).cut(start('fork-two'), [10, 240, 420, 220]);
  sc.callout(at('fork-two', 0.8), at('fork-two', 2.5), 'f415', { label: 'and one for SHOP-415', side: 'right' });
  sc.look(at('fork-two', 2.6), [665, 220, 420, 180], { dur: 0.4 });
  sc.callout(at('fork-two', 3.2), at('fork-two', 4.6), [673, 250, 410, 21], { label: 'its own worktree and branch', side: 'above' });
  sc.callout(at('fork-two', 4.7), end('fork-two') - 0.3, [673, 353, 410, 22], { label: 'side by side', side: 'below' });

  // 03 After your yes
  sc.show('pr-work', start('pr-work'), { fade: 0.3 }).cut(start('pr-work'), [665, 220, 420, 200]);
  sc.callout(at('pr-work', 1.3), at('pr-work', 3.8), [673, 279, 410, 68], { label: 'the button and its test', side: 'above' });
  sc.callout(at('pr-work', 3.9), end('pr-work') - 0.3, [673, 353, 410, 22], { label: 'npm test, committed', side: 'below' });
  sc.show('pr-push', start('pr-push'), { fade: 0.3 }).cut(start('pr-push'), [665, 330, 420, 260]);
  sc.callout(at('pr-push', 0.9), at('pr-push', 2.6), [676, 338, 410, 226], { label: 'it waits for you', side: 'above' });
  sc.callout(at('pr-push', 2.7), at('pr-push', 4.0), [686, 444, 400, 56], { label: 'git push, gh pr create', side: 'above' });
  sc.callout(at('pr-push', 4.1), at('pr-push', 5.1), 'allow', { label: 'Allow Once', side: 'right' });
  sc.click(at('pr-push', 5.2), 'allow');
  sc.show('pr-ask', start('pr-ask'), { fade: 0.3 }).away(at('pr-ask', 0.1)).cut(start('pr-ask'), [665, 330, 420, 260]);
  sc.callout(at('pr-ask', 0.8), at('pr-ask', 3.0), [686, 444, 400, 56], { label: 'move it to In Review', side: 'above' });
  sc.look(at('pr-ask', 3.1), [940, 330, 420, 260], { dur: 0.4 });
  sc.callout(at('pr-ask', 3.7), end('pr-ask') - 0.3, [944, 444, 410, 56], { label: 'comment the link', side: 'above' });
  sc.show('pr-done', start('pr-done'), { fade: 0.3 }).cut(start('pr-done'), [665, 440, 420, 200]);
  sc.callout(at('pr-done', 0.9), at('pr-done', 2.6), [692, 477, 400, 43], { label: 'pull request #318', side: 'above' });
  sc.callout(at('pr-done', 2.7), end('pr-done') - 0.3, [692, 523, 400, 43], { label: 'In Review, with the link', side: 'below' });

  const on = [[start('fork-task'), end('pr-done')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / A TICKET LANDS', 'fork-task', 'fork-payload'], ['02 / ITS OWN FORK', 'fork-spin', 'fork-two'], ['03 / AFTER YOUR YES', 'pr-work', 'pr-done']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
