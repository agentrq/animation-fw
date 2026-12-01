// A short of "Let an AI agent upgrade your dependencies every Monday" (videos/weekly-deps.js):
// major versions are a decision, not a script. The Monday run upgrades the safe ones and
// puts the three majors on a card; one click on Try eslint 9 becomes a task, Spin up runs it
// in a fork with its own worktree and branch, and the fork is merged back when its pull
// request lands.
// Build: node bin/video.js videos/shorts/weekly-deps-majors-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artMajor, artWeek } from '../weekly-deps.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'weekly-deps-majors-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/weekly-deps');

// The long video's majors art on this hook's words: the outdated list on "major version",
// "breaks things" on "breaks", "you decide" on "waits for you".
const HOOK = { 'maj-pain:0.9': 0.8, 'maj-pain:2.0': 1.6, 'maj-pain:3.9': 6.2 };
// The promise art on "upgrade the safe ones" and "hand you the majors".
const PROMISE = { 'promise:2.4': 1.0, 'promise:3.7': 1.9, 'promise:6.0': 2.4, 'promise:6.9': 3.0, 'promise:8.5': 3.6, 'promise:9.7': 4.4 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('maj-card', 5.0),
    thumbnail: at('maj-card', 5.0),
    description: 'A vertical short of major version upgrades with an AI agent, on real screens of AgentRQ: the Monday run upgrades eleven patch and minor packages and puts three majors on a card; Try eslint 9 becomes a task, Spin up runs it in a fork with its own git worktree and branch, it opens a pull request for eslint 9 alone, and the fork is merged back.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'MAJOR VERSIONS', headline: ['One major.', 'One lost week.'], mark: 1, sub: 'Upgrade it blind, or put it off.',
      art: (sc, y) => moved(artMajor(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Safe ones done.', 'Majors you pick.'], mark: 1, sub: 'Each pick gets a fork of its own.',
      art: (sc, y) => moved(artWeek(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Majors you pick.', 'A fork for each.'], mark: 1, sub: 'Dependencies, kept current for you.',
      art: (sc, y) => endArt(sc, y, { question: 'Which major do you keep putting off?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames about 300-400 CSS px wide, so a phone reads the 13-15 px text; boxes measured
  // on the shots (1440x810 CSS).
  // 01 Majors on a card
  sc.show('run-start', start('run-start'), { fade: 0 }).cut(start('run-start'), [665, 200, 400, 240]);
  sc.callout(at('run-start', 0.7), at('run-start', 3.4), [673, 216, 400, 21], { label: 'Monday, 09:00', side: 'above' });
  sc.callout(at('run-start', 3.5), end('run-start') - 0.3, [683, 269, 400, 21], { label: '14 behind: 3 major', side: 'below' });
  sc.show('maj-card', start('maj-card'), { fade: 0.3 }).cut(start('maj-card'), [670, 260, 400, 300]);
  sc.callout(at('maj-card', 0.7), at('maj-card', 3.3), [690, 248, 400, 50], { label: 'not in this week\'s PR', side: 'below' });
  sc.callout(at('maj-card', 3.4), end('maj-card') - 0.3, [688, 334, 240, 22], { label: 'current, then latest', side: 'below' });
  sc.look(start('maj-eslint'), [670, 480, 400, 160], { dur: 0.5 });
  sc.callout(at('maj-eslint', 0.7), at('maj-eslint', 1.9), [688, 487, 165, 22], { label: 'eslint 8 to 9', side: 'above' });
  sc.callout(at('maj-eslint', 2.0), at('maj-eslint', 4.3), [682, 518, 380, 22], { label: 'flat config only', side: 'below' });
  sc.callout(at('maj-eslint', 4.4), end('maj-eslint') - 0.3, [682, 518, 385, 40], { label: 'dev only: nothing ships to users', side: 'below' });
  sc.show('maj-try', start('maj-try'), { fade: 0.3 }).cut(start('maj-try'), [940, 450, 420, 200]);
  sc.callout(at('maj-try', 0.9), at('maj-try', 2.6), 'try', { label: 'Try eslint 9', side: 'above' });
  sc.click(at('maj-try', 2.7), 'try');
  sc.show('maj-task', start('maj-task'), { fade: 0.3 }).away(at('maj-task', 0.1)).cut(start('maj-task'), [990, 380, 400, 240]);
  sc.callout(at('maj-task', 0.7), at('maj-task', 2.5), [1256, 410, 110, 56], { label: 'your click, as a reply', side: 'left' });
  sc.look(at('maj-task', 2.6), [670, 470, 400, 160], { dur: 0.4 });
  sc.callout(at('maj-task', 3.2), end('maj-task') - 0.3, [673, 524, 400, 43], { label: 'a task: Upgrade eslint to 9', side: 'below' });

  // 02 A fork per major
  sc.show('fork-hover', start('fork-hover'), { fade: 0.3 }).away(at('fork-hover', 0.1)).cut(start('fork-hover'), [285, 190, 360, 210]);
  sc.callout(at('fork-hover', 0.8), at('fork-hover', 3.8), [290, 232, 345, 70], { label: 'Not Started', side: 'below' });
  sc.callout(at('fork-hover', 3.9), at('fork-hover', 6.0), 'bolt', { label: 'Spin up in a fork', side: 'below' });
  sc.click(at('fork-hover', 6.1), 'bolt');
  sc.show('fork-pop', start('fork-pop'), { fade: 0.3 }).away(at('fork-pop', 0.1)).cut(start('fork-pop'), [540, 180, 360, 160]);
  sc.callout(at('fork-pop', 0.7), at('fork-pop', 3.2), 'forks', { label: 'upgrade-eslint-to-9', side: 'below' });
  sc.callout(at('fork-pop', 3.3), end('fork-pop') - 0.3, 'machine', { label: 'your machine', side: 'below' });
  sc.show('fork-work', start('fork-work'), { fade: 0.3 }).cut(start('fork-work'), [665, 225, 400, 240]);
  sc.callout(at('fork-work', 0.7), at('fork-work', 4.2), [673, 251, 400, 43], { label: 'its own worktree and branch', side: 'below' });
  sc.callout(at('fork-work', 4.3), end('fork-work') - 0.3, [673, 272, 400, 22], { label: 'Monday is not blocked', side: 'below' });
  sc.show('fork-pr', start('fork-pr'), { fade: 0.3 }).cut(start('fork-pr'), [665, 420, 400, 200]);
  sc.callout(at('fork-pr', 0.7), end('fork-pr') - 0.3, [673, 502, 400, 21], { label: 'shop-web#319: eslint 9 alone', side: 'below' });
  sc.show('fork-menu', start('fork-merge'), { fade: 0.3 }).cut(start('fork-merge'), [20, 250, 320, 160]);
  sc.callout(at('fork-merge', 0.8), at('fork-merge', 3.4), 'merge', { label: 'right click: Merge into deps', side: 'below' });
  sc.click(at('fork-merge', 3.5), 'merge');
  sc.show('fork-merge', at('fork-merge', 3.9), { fade: 0.25 }).away(at('fork-merge', 4.0)).cut(at('fork-merge', 3.9), [560, 290, 380, 260]);
  sc.callout(at('fork-merge', 4.3), end('fork-merge') - 0.3, 'merge', { label: 'Merge', side: 'below' });

  const on = [[start('run-start'), end('fork-merge')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / MAJORS ON A CARD', 'run-start', 'maj-task'], ['02 / A FORK PER MAJOR', 'fork-hover', 'fork-merge']]
    .map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
