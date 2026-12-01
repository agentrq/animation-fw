// A short of "planner, builder, reviewer agent team" (videos/agent-team.js): about a
// minute and thirty five seconds, vertical, told over the same real screens. An agent that
// approves its own code always passes; a reviewer agent gets a task for every finished
// build, passes the checkout field and sends the redeem step back with a numbered list;
// the fix is moved into the fork that wrote it; review_passed gives you a Human task, and
// the fork merges back into builder with its git branch kept.
// Build: node bin/video.js videos/shorts/agent-team-review-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artSelf, artGate } from '../agent-team.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'agent-team-review-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/agent-team');

// The long video's art, timed to this short's words. The builder's "looks great!" lands on
// "read its own code", "reviewed by: itself" on "approved", "always passes" on "Now". The
// main branch pane lands on "reviewer", and "no agent merges to main" on "only you merge".
const HOOK = { 'rev-pain:1': 2.2, 'rev-pain:2.1': 3.2, 'rev-pain:3.7': 3.8 };
const PROMISE = { 'merge-pain:1': 2.8, 'merge-pain:2.4': 4.9 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('rev-bug', 3.5),
    thumbnail: at('rev-bug', 3.5),
    description: 'A vertical short of an AgentRQ reviewer agent over real screens of the app: every finished build fires code_changed and the reviewer gets a task with the branch and where to look first; it checks out the branch in its own worktree, passes the checkout field and sends the redeem step back with changes_requested and a numbered list; the fix is moved into the fork that wrote it; review_passed gives you a Human task in planner, and the fork merges back into builder with its git branch kept.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'ONE AGENT, ITS OWN REVIEW', headline: ['It reviewed', 'itself.'], mark: 1, sub: 'So it always passes.',
      art: (sc, y) => moved(artSelf(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['A second', 'pair of eyes.'], mark: 1, sub: 'A reviewer agent, and you merge.',
      art: (sc, y) => moved(artGate(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['A second', 'pair of eyes.'], mark: 1, sub: 'Nothing reaches main without you.',
      art: (sc, y) => endArt(sc, y, { question: 'Who reviews your agents\' code today?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 460 CSS px wide so a phone reads the 14-15 px text; the boxes were
  // measured on the shots (rows at 1440x810 CSS).
  // 01 The reviewer reads
  sc.show('rev-task', start('rev-task'), { fade: 0 }).cut(start('rev-task'), [665, 95, 460, 388]);
  sc.callout(at('rev-task', 1.0), at('rev-task', 4.9), [685, 110, 190, 26], { label: 'a task for the reviewer', side: 'below' });
  sc.callout(at('rev-task', 5.0), at('rev-task', 6.3), [674, 212, 160, 22], { label: 'the branch', side: 'right' });
  sc.callout(at('rev-task', 6.4), end('rev-task') - 0.3, [674, 277, 350, 22], { label: 'where to look first', side: 'below' });
  sc.show('rev-pass', start('rev-pass'), { fade: 0.3 }).cut(start('rev-pass'), [665, 150, 460, 388]);
  sc.callout(at('rev-pass', 1.0), at('rev-pass', 3.5), [673, 217, 445, 20], { label: 'its own worktree', side: 'below' });
  sc.look(at('rev-pass', 3.6), [820, 150, 460, 388], { dur: 0.4 });
  sc.callout(at('rev-pass', 4.0), at('rev-pass', 5.2), [838, 237, 100, 22], { label: 'runs the tests', side: 'below' });
  sc.callout(at('rev-pass', 5.3), end('rev-pass') - 0.3, [1205, 237, 70, 22], { label: 'passes', side: 'below' });

  // 02 Changes requested
  sc.show('rev-bug', start('rev-bug'), { fade: 0.3 }).cut(start('rev-bug'), [665, 95, 460, 388]);
  sc.callout(at('rev-bug', 0.7), at('rev-bug', 2.0), [685, 110, 220, 26], { label: 'the redeem step', side: 'below' });
  sc.look(at('rev-bug', 2.1), [900, 95, 460, 388], { dur: 0.4 });
  sc.callout(at('rev-bug', 2.5), at('rev-bug', 4.8), [975, 217, 382, 20], { label: 'the total goes negative', side: 'below' });
  sc.look(at('rev-bug', 4.9), [665, 150, 460, 388], { dur: 0.4 });
  sc.callout(at('rev-bug', 5.3), end('rev-bug') - 0.3, [690, 264, 430, 48], { label: 'changes_requested, a numbered list', side: 'below' });
  sc.show('rev-move', start('rev-move'), { fade: 0.3 }).cut(start('rev-move'), [490, 170, 460, 388]);
  sc.callout(at('rev-move', 0.8), at('rev-move', 2.3), [583, 252, 272, 46], { label: 'it landed in builder', side: 'below' });
  sc.callout(at('rev-move', 2.4), at('rev-move', 4.6), [540, 212, 160, 36], { label: 'right click, Move Task', side: 'right' });
  sc.callout(at('rev-move', 4.7), at('rev-move', 6.4), 'fork', { label: 'the fork that wrote it', side: 'below' });
  sc.look(at('rev-move', 6.5), [490, 250, 460, 388], { dur: 0.4 });
  sc.callout(at('rev-move', 6.9), end('rev-move') - 0.5, 'move', { label: 'Move', side: 'above' });
  sc.click(end('rev-move') - 0.4, 'move');

  // 03 You merge
  sc.show('merge-task', start('merge-task'), { fade: 0.3 }).away(at('merge-task', 0.1)).cut(start('merge-task'), [285, 95, 460, 388]);
  sc.callout(at('merge-task', 0.8), at('merge-task', 3.6), [300, 240, 330, 56], { label: 'a task for you, in planner', side: 'below' });
  sc.callout(at('merge-task', 3.7), at('merge-task', 4.5), 'human', { label: 'Human', side: 'right' });
  sc.look(at('merge-task', 4.6), [665, 95, 460, 388], { dur: 0.4 });
  sc.callout(at('merge-task', 5.0), end('merge-task') - 0.3, [674, 212, 200, 44], { label: 'the branch and the commit', side: 'below' });
  sc.callout(at('merge-fork', 0.7), at('merge-fork', 2.4), [674, 183, 335, 22], { label: 'merge it your usual way', side: 'above' });
  sc.show('merge-menu', at('merge-fork', 2.5), { fade: 0.3 }).cut(at('merge-fork', 2.5), [10, 250, 460, 388]);
  sc.callout(at('merge-fork', 2.8), at('merge-fork', 4.2), 'item', { label: 'Merge into builder', side: 'right' });
  sc.click(at('merge-fork', 4.3), 'item');
  sc.show('merge-fork', at('merge-fork', 4.5), { fade: 0.25 }).away(at('merge-fork', 4.6)).cut(at('merge-fork', 4.5), [490, 250, 460, 388]);
  sc.callout(at('merge-fork', 4.8), at('merge-fork', 5.6), [580, 333, 330, 46], { label: 'its agent stops', side: 'below' });
  sc.callout(at('merge-fork', 5.7), at('merge-fork', 6.7), 'box', { label: 'its folder goes', side: 'below' });
  sc.callout(at('merge-fork', 6.8), end('merge-fork') - 0.3, [580, 380, 330, 44], { label: 'the git branch stays', side: 'above' });

  const on = [[start('rev-task'), end('merge-fork')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / THE REVIEWER READS', 'rev-task', 'rev-pass'], ['02 / CHANGES REQUESTED', 'rev-bug', 'rev-move'], ['03 / YOU MERGE', 'merge-task', 'merge-fork']].map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
