// A short of "planner, builder, reviewer agent team" (videos/agent-team.js): about a
// minute and forty five seconds, vertical, told over the same real screens. Three tasks
// for one agent wait in line; the supervisor wires a planner, a builder and a reviewer;
// the planner splits gift cards into three builder tasks; Spin up forks builder once per
// task, so three agents build at the same time, each in its own git worktree.
// Build: node bin/video.js videos/shorts/agent-team-parallel-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artQueue, artTeam } from '../agent-team.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'agent-team-parallel-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/agent-team');

// The long video's art, timed to this short's words. The queue's three rows land on
// "model", "redeem" and "field", and "one after another" on "There goes". The team's
// planner lands on "planner", its three builders on "Three builders work", and the
// reviewer and "you merge" just after "worktree".
const HOOK = { [`fan-pain:${1.0}`]: 3.0, [`fan-pain:${1.0 + 0.4}`]: 3.7, [`fan-pain:${1.0 + 2 * 0.4}`]: 4.7, 'fan-pain:3.5': 5.4 };
const PROMISE = { 'promise:2.1': 1.9, [`promise:${3.7}`]: 2.8, [`promise:${3.7 + 0.4}`]: 3.1, [`promise:${3.7 + 2 * 0.4}`]: 3.5, 'promise:7': 5.3, 'promise:10.2': 5.6 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('fan-forks', 2.0),
    thumbnail: at('fan-forks', 2.0),
    description: 'A vertical short of an AgentRQ agent team over real screens of the app: the supervisor wires a planner, a builder and a reviewer from one plain request; the planner splits gift cards for checkout into three builder tasks with plan_ready; Spin up forks builder once per task, so three agents build at the same time, each in its own git worktree on its own branch.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'ONE AGENT, THREE TASKS', headline: ['One queue.', 'One at a time.'], mark: 1, sub: 'Three tasks still wait in line.',
      art: (sc, y) => moved(artQueue(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Three builders.', 'Same time.'], mark: 1, sub: 'Each in its own git worktree.',
      art: (sc, y) => moved(artTeam(sc, retime(at, 'promise', PROMISE)), y + 40) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Three builders.', 'Same time.'], mark: 1, sub: 'Plan, build, review, merge.',
      art: (sc, y) => endArt(sc, y, { question: 'What would you build in parallel?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 400-460 CSS px wide so a phone reads the 14-15 px text; the boxes
  // were measured on the shots (rows at 1440x810 CSS).
  // 01 Ask for the team
  sc.show('sup-ask', start('sup-ask'), { fade: 0 }).cut(start('sup-ask'), [330, 205, 400, 338]);
  sc.callout(at('sup-ask', 0.6), at('sup-ask', 2.5), [340, 268, 385, 60], { label: 'the team, in plain words', side: 'below' });
  sc.look(at('sup-ask', 2.6), [690, 205, 400, 338], { dur: 0.4 });
  sc.callout(at('sup-ask', 2.9), at('sup-ask', 4.0), [700, 270, 380, 20], { label: 'a planner splits the work', side: 'above' });
  sc.callout(at('sup-ask', 4.1), at('sup-ask', 5.1), [700, 290, 70, 20], { label: 'builders, in parallel', side: 'below' });
  sc.callout(at('sup-ask', 5.2), end('sup-ask') - 0.3, [775, 290, 295, 20], { label: 'a reviewer checks every change', side: 'below' });
  sc.show('sup-reply', start('sup-card'), { fade: 0.3 }).cut(start('sup-card'), [660, 195, 470, 397]);
  sc.callout(at('sup-card', 0.6), at('sup-card', 2.4), [673, 216, 455, 64], { label: 'built with its own tools', side: 'below' });
  sc.callout(at('sup-card', 2.5), at('sup-card', 3.4), [673, 216, 455, 20], { label: 'one workspace per role', side: 'below' });
  sc.look(at('sup-card', 3.5), [670, 330, 470, 397], { dur: 0.4 });
  sc.callout(at('sup-card', 3.9), at('sup-card', 5.0), [690, 385, 440, 125], { label: 'one event per handoff', side: 'below' });
  sc.callout(at('sup-card', 5.1), end('sup-card') - 0.3, [688, 350, 230, 28], { label: 'on a card', side: 'right' });

  // 02 The planner splits
  sc.show('fan-ask', start('fan-ask'), { fade: 0.3 }).cut(start('fan-ask'), [10, 40, 460, 388]);
  sc.callout(at('fan-ask', 0.7), at('fan-ask', 2.2), [14, 342, 200, 20], { label: 'in planner', side: 'right' });
  sc.look(at('fan-ask', 2.3), [330, 205, 400, 338], { dur: 0.4 });
  sc.callout(at('fan-ask', 2.6), end('fan-ask') - 0.3, [340, 228, 385, 64], { label: 'buy a card, redeem it', side: 'below' });
  sc.show('fan-event', start('fan-event'), { fade: 0.3 }).cut(start('fan-event'), [270, 30, 460, 388]);
  sc.callout(at('fan-event', 0.7), at('fan-event', 3.0), [292, 40, 250, 32], { label: 'fired three times', side: 'below' });
  sc.look(at('fan-event', 3.1), [270, 330, 460, 388], { dur: 0.4 });
  sc.callout(at('fan-event', 3.5), at('fan-event', 4.8), [289, 474, 250, 210], { label: 'three builder tasks', side: 'right' });
  sc.callout(at('fan-event', 4.9), at('fan-event', 5.3), [300, 485, 218, 42], { label: 'the field', side: 'right' });
  sc.callout(at('fan-event', 5.4), at('fan-event', 6.3), [300, 558, 218, 42], { label: 'the redeem step', side: 'right' });
  sc.callout(at('fan-event', 6.4), end('fan-event') - 0.3, [300, 630, 218, 42], { label: 'the model', side: 'right' });

  // 03 Spin up each one
  sc.show('fan-board', start('fan-spin'), { fade: 0.3 }).cut(start('fan-spin'), [285, 215, 400, 338]);
  sc.callout(at('fan-spin', 0.7), at('fan-spin', 2.2), [300, 330, 330, 52], { label: 'a task in builder', side: 'below' });
  sc.callout(at('fan-spin', 2.3), at('fan-spin', 2.9), 'bolt', { label: 'Spin up', side: 'above' });
  sc.click(at('fan-spin', 3.0), 'bolt');
  sc.show('fan-spin', at('fan-spin', 3.2), { fade: 0.25 }).away(at('fan-spin', 3.3)).cut(at('fan-spin', 3.2), [510, 170, 420, 354]);
  sc.callout(at('fan-spin', 3.4), at('fan-spin', 5.6), 'what', { label: 'fork it, move the task in', side: 'below' });
  sc.callout(at('fan-spin', 5.7), end('fan-spin') - 0.3, [544, 250, 262, 22], { label: 'an agent on your machine', side: 'below' });
  sc.show('fan-fork', start('fan-forks'), { fade: 0.3 }).cut(start('fan-forks'), [10, 250, 460, 388]);
  sc.callout(at('fan-forks', 0.7), at('fan-forks', 2.3), [36, 340, 210, 88], { label: 'three forks under builder', side: 'right' });
  sc.look(at('fan-forks', 2.4), [665, 95, 460, 388], { dur: 0.4 });
  sc.callout(at('fan-forks', 2.8), end('fan-forks') - 0.3, [673, 217, 330, 22], { label: 'its own worktree and branch', side: 'below' });
  sc.callout(at('fan-work', 0.7), at('fan-work', 2.7), [685, 110, 190, 26], { label: 'the model builder', side: 'below' });
  sc.look(at('fan-work', 2.8), [10, 250, 460, 388], { dur: 0.4 });
  sc.callout(at('fan-work', 3.2), end('fan-work') - 0.3, [36, 340, 210, 88], { label: 'all three at once', side: 'right' });

  const on = [[start('sup-ask'), end('fan-work')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / ASK FOR THE TEAM', 'sup-ask', 'sup-card'], ['02 / THE PLANNER SPLITS', 'fan-ask', 'fan-event'], ['03 / SPIN UP EACH ONE', 'fan-spin', 'fan-work']].map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
