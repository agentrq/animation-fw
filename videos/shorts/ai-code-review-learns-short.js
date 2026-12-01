// A short of "AI code review on every pull request" (videos/ai-code-review.js): about a
// minute and forty seconds, vertical, told over the same real screens. The review agent is
// asked to save the team's playbook as the skill code-review; Priya pushes back on a minor
// finding in #245, the agent saves the rule to memory as review-exceptions.md, and on #248
// the review leaves that finding out and says which memory said so.
// Build: node bin/video.js videos/shorts/ai-code-review-learns-short.js --size 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTimeline, beatsById } from '../lib.js';
import { loadShots } from '../screen.js';
import { shortScene, shortScreen, screenFrame, shortCaptions, shortChips, shortCards, moved, crowd, endArt, retime } from '../short.js';
import { artRepeat, artReviewers } from '../ai-code-review.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const IDS = JSON.parse(fs.readFileSync(path.join(dir, 'ai-code-review-learns-short.narration.json'), 'utf8')).lines.map((l) => l.id);
export const SHOTS = path.join(dir, '../screens/ai-code-review');

// The long video's art, timed to this short's words. The same comment comes back on
// "flags", "every" and "request", "muted" lands on "never" and "tell it once" after
// "listens". The reviewers' three checklists come in quickly, "a bot forgets" on "agent"
// and "one playbook: a skill" on "playbook". The keys use the art's own expressions, so
// the float strings match.
const HOOK = { [`mem-pain:${1.6 + 0 * 0.7}`]: 1.6, [`mem-pain:${1.6 + 1 * 0.7}`]: 2.8, [`mem-pain:${1.6 + 2 * 0.7}`]: 3.4, 'mem-pain:5.2': 5.7, 'mem-pain:5.8': 6.6 };
const PROMISE = { [`skill-pain:${1.0 + 0 * 0.6}`]: 0.2, [`skill-pain:${1.0 + 1 * 0.6}`]: 0.4, [`skill-pain:${1.0 + 2 * 0.6}`]: 0.6, 'skill-pain:4.4': 1.6, 'skill-pain:5.6': 2.1 };

export default () => {
  const tl = loadTimeline();
  const { at, start, end } = beatsById(tl, IDS);
  const s = shortScene({
    tl,
    poster: at('mem-left', 2.0),
    thumbnail: at('mem-left', 2.0),
    description: 'A vertical short of an AgentRQ review agent that learns, over real screens of the app: the agent is asked to save the team\'s review playbook as the skill code-review and turns it on for the reviewer workspace; Priya pushes back on a minor finding in pull request #245 by replying in the task; the agent saves the rule to memory as review-exceptions.md, which Settings, Memories shows; on #248 the review has one real finding and a line saying what it left out and which memory said so.',
  });

  shortCards(s, [
    { span: [0, end('hook')], kicker: 'CODE REVIEW', headline: ['Same comment.', 'Every PR.'], mark: 1, sub: 'You said no. It forgot.',
      art: (sc, y) => moved(artRepeat(sc, retime(at, 'hook', HOOK)), y) },
    { span: [start('promise'), end('promise')], kicker: 'AGENTRQ', headline: ['Tell it once.', 'It remembers.'], mark: 1, sub: 'A playbook skill and a memory.',
      art: (sc, y) => moved(artReviewers(sc, retime(at, 'promise', PROMISE)), y) },
    { span: [start('cta'), tl.end], kicker: 'TRY IT', headline: ['Tell it once.', 'It remembers.'], mark: 1, sub: 'Every review loads what it learned.',
      art: (sc, y) => endArt(sc, y, { question: 'What would you teach your reviewer first?', line: 'Free during beta. Open source.' }) },
  ]);
  crowd(s, ['claude', 'codex', 'hermes'], { y: 740, spans: [[start('cta'), tl.end]], hops: [at('cta', 1), at('cta', 1.2), at('cta', 1.4)], gap: 150 });

  const sc = shortScreen(s, loadShots(SHOTS));

  // Frames are about 480-560 CSS px wide so a phone reads the 15 px text; boxes were
  // measured on the shots (1440x810 CSS).
  // 01 The playbook
  sc.show('skill-task', start('skill-ask'), { fade: 0 }).cut(start('skill-ask'), [660, 95, 460, 388]);
  sc.callout(at('skill-ask', 0.8), at('skill-ask', 2.6), 'title', { label: 'a task for reviewer', side: 'below' });
  sc.callout(at('skill-ask', 2.8), end('skill-ask') - 0.3, [668, 154, 447, 22], { label: 'save it as a skill', side: 'below' });
  sc.callout(at('skill-saved', 1.2), end('skill-saved') - 0.3, [668, 212, 447, 72], { label: 'saved, on for reviewer', side: 'below' });
  sc.show('skill-page', start('skill-steps'), { fade: 0.3 }).cut(start('skill-steps'), [530, 170, 460, 388]);
  sc.callout(at('skill-steps', 0.8), at('skill-steps', 2.1), [546, 356, 262, 50], { label: 'on for reviewer', side: 'below' });
  sc.look(at('skill-steps', 2.2), [780, 470, 460, 388], { dur: 0.4 });
  sc.callout(at('skill-steps', 2.7), at('skill-steps', 3.6), [794, 494, 440, 26], { label: 'load memory first', side: 'above' });
  sc.callout(at('skill-steps', 3.7), at('skill-steps', 5.3), [794, 522, 440, 48], { label: 'check out, run the tests', side: 'below' });
  sc.callout(at('skill-steps', 5.4), end('skill-steps') - 0.3, [794, 612, 440, 80], { label: 'rank each finding', side: 'above' });

  // 02 Push back once
  sc.show('run-card', start('mem-card'), { fade: 0.3 }).cut(start('mem-card'), [670, 225, 460, 388]);
  sc.callout(at('mem-card', 0.6), at('mem-card', 1.9), [690, 240, 250, 30], { label: '#245', side: 'right' });
  sc.look(at('mem-card', 2.0), [680, 360, 460, 388], { dur: 0.4 });
  sc.callout(at('mem-card', 2.4), end('mem-card') - 0.3, [688, 470, 450, 28], { label: 'minor: no t.Parallel()', side: 'above' });
  sc.show('mem-typed', start('mem-reply'), { fade: 0.3 }).cut(start('mem-reply'), [670, 560, 460, 388]);
  sc.callout(at('mem-reply', 1.8), at('mem-reply', 5.0), [684, 672, 444, 22], { label: 'one shared Postgres database', side: 'above' });
  sc.callout(at('mem-reply', 5.2), end('mem-reply') - 0.3, [676, 665, 452, 60], { label: 'her reply, in the task', side: 'above' });
  sc.show('mem-saved', start('mem-saved'), { fade: 0.3 }).cut(start('mem-saved'), [660, 400, 460, 388]);
  sc.callout(at('mem-saved', 1.6), end('mem-saved') - 0.3, [673, 500, 445, 66], { label: 'saved: review-exceptions.md', side: 'below' });
  sc.show('mem-tab', start('mem-tab'), { fade: 0.3 }).cut(start('mem-tab'), [540, 190, 460, 388]);
  sc.callout(at('mem-tab', 0.8), at('mem-tab', 3.3), [598, 216, 210, 24], { label: 'Settings, Memories', side: 'right' });
  sc.callout(at('mem-tab', 3.5), end('mem-tab') - 0.3, [560, 328, 438, 52], { label: 'the rule, why, who said it', side: 'below' });

  // 03 It remembers
  sc.show('next-card', start('mem-next'), { fade: 0.3 }).cut(start('mem-next'), [670, 260, 460, 388]);
  sc.callout(at('mem-next', 1.6), at('mem-next', 3.5), [690, 272, 250, 30], { label: '#248: one finding', side: 'below' });
  sc.callout(at('mem-next', 3.7), end('mem-next') - 0.3, [688, 398, 440, 56], { label: 'and it\'s real', side: 'above' });
  sc.callout(at('mem-left', 1.0), end('mem-left') - 0.3, [688, 466, 440, 32], { label: 'left out, per memory', side: 'above' });

  const on = [[start('skill-ask'), end('mem-left')]];
  sc.visible(on).build();
  screenFrame(s, on);
  shortChips(s, [['01 / THE PLAYBOOK', 'skill-ask', 'skill-steps'], ['02 / PUSH BACK ONCE', 'mem-card', 'mem-tab'], ['03 / IT REMEMBERS', 'mem-next', 'mem-left']].map(([label, a, z]) => [label, start(a), end(z)]));
  shortCaptions(s, tl);
  return s;
};
