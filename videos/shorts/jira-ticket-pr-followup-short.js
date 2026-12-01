// A short of "Assign a Jira ticket to an AI agent, get a pull request back" (videos/jira-ticket-pr.js):
// a review comment on a ticket usually means a new branch and a lost thread. Here the jira hook
// ignores the agent's own changes and wakes only on an assignment or an @agent comment; Priya's
// comment lands as a follow-up task, Move Task puts it in the ticket's fork, one more commit goes
// into pull request #318, and the registration's deliveries and Merge into app close it.
// Build: node bin/video.js videos/shorts/jira-ticket-pr-followup-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artThread, artFlood } from '../jira-ticket-pr.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'jira-ticket-pr-followup-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/jira-ticket-pr');

// The long video's art on this short's words: Priya's question on "a comment lands", "new
// branch?" and "lost thread?" on their words; "same fork, same PR" is the promise's, so it lands
// after the card has gone.
const HOOK = { 'fu-pain:1': 2.3, 'fu-pain:4': 6.5, 'fu-pain:5': 7.1, 'fu-pain:5.8': 20 };
// Jira's flood of webhooks on "And only", "only these two" on "wake it".
const PROMISE = { 'conn-pain:1': 4.9, 'conn-pain:4.4': 7.2 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('fu-done', 4.0),
    thumbnail: at('fu-done', 4.0),
    description: 'A vertical short of an @agent follow-up on a Jira ticket, on real screens of AgentRQ: the jira hook ignores the agent\'s own changes and wakes only on the assignee field or an @agent comment, the comment lands as a follow-up task, Move Task puts it in the ticket\'s fork, one more commit goes into the same pull request #318, and the deliveries list and Merge into app close it.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'ONE MORE CHANGE', headline: ['A new comment.', 'A new branch?'], mark: 1, sub: 'And the thread gets lost.',
      art: (sc, y) => moved(artThread(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Same fork.', 'Same PR.'], mark: 1, sub: 'Only @agent comments wake it.',
      art: (sc, y) => moved(artFlood(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Comment @agent.', 'Same branch.'], mark: 1, sub: 'Every follow-up, one pull request.',
      art: (sc, y) => endArt(sc, y, { question: 'What would you ask the agent to change next?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames about 400 CSS px wide, so a phone reads the 13-15 px text; boxes measured on the
  // shots (1440x810 CSS).
  // 01 Only two webhooks
  sc.show('hook-filters', start('quiet'), { fade: 0 }).cut(start('quiet'), [300, 335, 420, 300]);
  sc.callout(at('quiet', 2.2), end('quiet') - 0.3, [314, 371, 410, 42], { label: 'ignore the agent itself', side: 'below' });
  sc.look(start('quiet2'), [300, 440, 420, 220], { dur: 0.4 });
  sc.callout(at('quiet2', 0.8), at('quiet2', 3.0), [314, 478, 410, 42], { label: 'only the assignee', side: 'below' });
  sc.callout(at('quiet2', 3.2), end('quiet2') - 0.3, [314, 584, 410, 42], { label: "@agent, or the agent's id", side: 'below' });

  // 02 Same fork
  sc.show('fu-task', start('fu-task'), { fade: 0.3 }).cut(start('fu-task'), [668, 200, 420, 250]);
  sc.callout(at('fu-task', 0.9), at('fu-task', 3.2), [676, 284, 410, 64], { label: "Priya's comment", side: 'below' });
  sc.look(at('fu-task', 3.3), [280, 230, 420, 250], { dur: 0.4 });
  sc.callout(at('fu-task', 3.9), end('fu-task') - 0.3, [289, 330, 350, 55], { label: 'a follow-up task in app', side: 'below' });
  sc.show('fu-menu', start('fu-move'), { fade: 0.3 }).cut(start('fu-move'), [280, 260, 420, 220]);
  sc.callout(at('fu-move', 0.7), at('fu-move', 2.8), 'row', { label: 'it landed in app', side: 'above' });
  sc.callout(at('fu-move', 3.0), at('fu-move', 4.9), 'move', { label: 'Move Task', side: 'right' });
  sc.click(at('fu-move', 5.0), 'move');
  sc.show('fu-move', start('fu-pick'), { fade: 0.3 }).away(at('fu-pick', 0.1)).cut(start('fu-pick'), [520, 250, 420, 330]);
  sc.callout(at('fu-pick', 0.9), at('fu-pick', 2.4), [585, 395, 325, 39], { label: "the ticket's fork", side: 'above' });
  sc.callout(at('fu-pick', 2.5), at('fu-pick', 3.2), 'go', { label: 'Move', side: 'above' });
  sc.click(at('fu-pick', 3.3), 'go');
  sc.show('fu-done', start('fu-done'), { fade: 0.3 }).away(at('fu-done', 0.1)).cut(start('fu-done'), [665, 235, 420, 200]);
  sc.callout(at('fu-done', 0.7), at('fu-done', 2.2), 'picked', { label: 'same fork, same branch', side: 'above' });
  sc.callout(at('fu-done', 2.3), end('fu-done') - 0.3, [692, 303, 400, 22], { label: 'one more commit to #318', side: 'below' });
  sc.look(start('fu-answer'), [665, 400, 420, 180], { dur: 0.4 });
  sc.callout(at('fu-answer', 0.9), end('fu-answer') - 0.3, [673, 459, 410, 22], { label: 'answered on the ticket', side: 'below' });

  // 03 Check and clean up
  sc.show('log-list', start('end-log'), { fade: 0.3 }).cut(start('end-log'), [300, 560, 420, 230]);
  sc.callout(at('end-log', 2.3), at('end-log', 3.1), [306, 692, 250, 84], { label: 'two assignments', side: 'right' });
  sc.callout(at('end-log', 3.2), at('end-log', 4.1), [306, 644, 250, 36], { label: 'the @agent comment', side: 'right' });
  sc.callout(at('end-log', 4.2), at('end-log', 5.5), [306, 596, 410, 36], { label: 'wrong secret: Rejected', side: 'above' });
  sc.callout(at('end-log', 5.6), end('end-log') - 0.3, [306, 590, 410, 190], { label: "the agent's own: no row", side: 'above' });
  sc.show('end-menu', start('end-merge'), { fade: 0.3 }).cut(start('end-merge'), [10, 240, 420, 220]);
  sc.callout(at('end-merge', 1.8), at('end-merge', 3.2), 'fork', { label: "the ticket's fork", side: 'right' });
  sc.callout(at('end-merge', 3.3), at('end-merge', 4.3), 'merge', { label: 'Merge into app', side: 'right' });
  sc.click(at('end-merge', 4.4), 'merge');
  sc.show('end-merge', at('end-merge', 4.7), { fade: 0.3 }).away(at('end-merge', 4.8)).cut(at('end-merge', 4.7), [540, 360, 420, 220]);
  sc.callout(at('end-merge', 5.0), end('end-merge') - 0.3, 'box', { label: "Delete the fork's folder", side: 'below' });

  const on = [[start('quiet'), end('end-merge')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / ONLY TWO WEBHOOKS', 'quiet', 'quiet2'], ['02 / SAME FORK', 'fu-task', 'fu-answer'], ['03 / CHECK AND CLEAN UP', 'end-log', 'end-merge']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
