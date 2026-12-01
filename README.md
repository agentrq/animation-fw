# animation-fw

Animated SVG scenes as code, for READMEs: pixel sprites, a timeline in
seconds compiled to CSS keyframes, fonts embedded and cut to the characters
used, a checker for what GitHub will run, and exact PNG/GIF previews.

```sh
npm install && npx playwright install chromium   # once; fonts need: pip install fonttools brotli
node bin/animfw.js preview scenes/task-board.js  # dist/task-board.svg, .gif, -sheet.png, -poster.png
node bin/animfw.js check dist/*.svg
npm test
```

Making an AgentRQ scene? Read [SCENES.md](SCENES.md): the house style lives
in `kit/agentrq.js`, and `scenes/task-board.js` is the reference.

## Why it is built this way

GitHub shows a README SVG as an `<img>`: scripts are stripped and nothing
outside the file loads. So motion is CSS `@keyframes` only, and fonts are
inlined as WOFF2 subsets. `animfw check` fails a scene that breaks either.

Every animation runs on the scene's loop, or on a period that divides it,
so the picture repeats as one. With `prefers-reduced-motion` the scene stops
on its `poster` second.

## A scene

A scene module's default export returns a `Scene`:

```js
import { Scene, FONTS, sprite } from '../src/index.js';

export default () => {
  const s = new Scene({ width: 1200, height: 440, loop: 24, poster: 12, background: '#09090b',
    description: 'Alt text: what happens in the loop.' })
    .font('pixel', FONTS.silkscreen)
    .font('bold', FONTS.inter, { axes: { wght: 700 } });
  const bot = sprite(`
    .##.
    #oo#
  `, { '#': '#d97757', o: '#000' }, { px: 4 });
  // Keys are [second, props, ease]; props carry forward. x/y/scale/rotate
  // become one transform, anything else is written as CSS (opacity, fill).
  s.add(s.anim(bot, [[0, { x: 100, y: 300 }], [2, { x: 400 }, 'inOut'], [3, { opacity: 0 }, 'step']]));
  s.add(s.text('Hello', { x: 40, y: 60, font: 'bold', size: 40 }));
  return s;
};
```

Draw animated content at the origin and give its position in the keys: the
CSS transform replaces any `transform` attribute on the same element.

Eases: `linear` (default), `step` (hold, then jump at the key), `in`, `out`,
`inOut`, `back`, or any CSS timing function.

## Fonts

Bundled, all SIL OFL 1.1 (licences in `fonts/`): Silkscreen, Inter and
JetBrains Mono. Subsets are cached in `.cache/fonts`.

## Narrated videos

`videos/` holds stories told with a voice, as 16:9 video rather than a README loop: the house kit on top (left column,
stage, mascots) and the narration as captions underneath. One command takes a story from script to finished files.

```sh
node bin/video.js setup                              # once: fetches the local voice (Piper)
node bin/video.js new weekly-digest                  # a story to start from: scene + script
node bin/video.js videos/weekly-digest.js --draft    # a rough cut in seconds, to check timing
node bin/video.js videos/weekly-digest.js            # the real thing
```

A video is two files that share a name: the scene (`videos/overview.js`) and its script (`videos/overview.narration.json`,
one line per beat: `{ id, min, text }`, where `min` is the beat's shortest length in seconds). From the script the pipeline:

1. **Speaks it** with the local voice and measures every line. A beat lasts as long as its speech needs, never less than its
   `min`. Each line's audio is kept by what it says, so changing one line speaks only that line, and an unchanged script is
   not spoken again (`.cache/voice/<name>`). Nothing leaves the machine.
2. **Times the scene to the speech.** The scene reads `loadTimeline()` from `videos/lib.js`: `tl.S[b]` is where beat `b`
   starts, `tl.T(b, offset)` a moment inside it (authored against `min`, stretched to the real length), `tl.at(b, 0.7)` a
   fraction of the way through. The captions are the script's sentences, each on screen while it is spoken.
3. **Draws every frame in parallel.** A frame is "pause all CSS animations, set them to this moment, take a picture", so frames
   do not depend on each other: several browsers draw them at once and one ffmpeg receives them in order, with a bounded
   backlog. One browser draws about 14 frames a second at 1080p; eight draw about a hundred. The 70 s story (2,100 frames at
   1920x1080) renders in about 20 s on a 20-core machine instead of about 2.5 minutes, and as a draft in about 5 s.
4. **Packs the files** into `out/`: `<name>.mp4`, `<name>-poster.png` (1920x1080) and `<name>-poster-1280x720.jpg` from the
   frame the scene names as its `thumbnail`, and `<name>-preview.mp4` (480 p, mono, under 4 MB, for places that cap uploads).

```js
const s = videoScene({ tl, thumbnail: tl.at(1, 0.75), description: '...' }); // the poster frame: caption showing, stage full
```

| flag | |
|---|---|
| `--draft` | 960 wide, 15 fps, fastest encode; written as `<name>-draft.mp4`, no posters |
| `--quality hq\|web\|draft` | `hq` (default): 1920x1080, 30 fps, crf 14, slow. `web`: crf 20, medium |
| `--out <dir>` | where the files go (default `out`) |
| `--workers <n>` | browsers drawing frames (default: half the CPUs, at most 8; each is about 300 MB) |
| `--poster-at <s>` | poster frame, instead of the scene's `thumbnail` |
| `--no-pack` | the video only |
| `--fps`, `--size 1920x1080`, `--crf`, `--preset` | override the quality's settings |
| `--audio <wav> --timeline <json>` | use a voice made elsewhere instead of the script (a second argument ending in `.mp4` names the file) |

Say the brand as `Agent R Q` in a script (and `Agent R Q dot com`): the voice reads "agentrq" as "agentek". The captions put
`AgentRQ` and `agentrq.com` back; a script with the lowercase name is refused. More caption spellings go in a `"captions"`
object beside `"lines"`. The voice reads "Pano" as "PAH-no", so write `Panno` in the script ("PAN-oh", as in panoramic) and
map it back with `"captions": { "Panno": "Pano" }`. To see how the voice reads a word without speaking a whole script,
phonemize it with the bundled tool:

```sh
P=~/.cache/animfw/voice/piper
echo "Pano Panno" | LD_LIBRARY_PATH=$P $P/piper_phonemize -l en-us --espeak_data $P/espeak-ng-data   # pˈɑːnoʊ pˈænoʊ
```

**What it needs.** ffmpeg (on the PATH, `FFMPEG=/path/to/ffmpeg`, or the optional `ffmpeg-static` package), Chromium
(`npx playwright install chromium`), and the voice: `node bin/video.js setup` downloads Piper (MIT) and the `en_US-bryce-medium` (public domain, free for commercial use; avoid the `ryan` voices, whose data is CC BY-NC-SA)
voice into `~/.cache/animfw/voice` (`ANIMFW_VOICE_HOME` moves it; `PIPER` and `PIPER_VOICE` point at your own). Fonts need
Python's `fonttools` and `brotli`; if they are installed with `pip install --target DIR`, set `ANIMFW_PYLIB=DIR`.

### Real screens in a video

A video can show the product itself, not a drawing of it. `videos/pano-collaboration.js` (about 7 minutes),
`videos/teams-collaboration.js` (about 6.5 minutes, three people sharing workspaces in a team),
`videos/workspaces-memory-skills.js` (about 6 minutes, one workspace per project with its own key, memory and skills),
`videos/see-every-agent.js` (about 6 minutes, four agents on one board: who waits on you, what each is doing, where the time went),
`videos/automate-work.js` (about 6 minutes, schedules, events, a GitHub webhook and a workflow that start work on their own),
`videos/run-anywhere.js` (about 5.5 minutes, agents on your own machines, started from the browser, alerts and YOLO),
`videos/into-your-tools.js` (about 5.5 minutes, any agent connected with one MCP config, its seven tools, the `agentrq-ws`
CLI, and a team that hands it work and approves it from Slack),
`videos/hand-off-fast.js` (about 5.5 minutes, tasks named by a model in the browser, replies spoken and transcribed by
Whisper on your machine, presets, the send delay, single-key shortcuts and /clear before each task),
`videos/end-to-end.js` (about 7 minutes, the overview: one chapter per feature, told over the screens of the videos above),
`videos/agent-cards.js` (about 6.5 minutes, A2UI cards an agent sends in a task: charts, a status card, a list, media,
buttons, a form asked with elicit and a live card, all with real data),
`videos/task-manager.js` (about 9 minutes, how a task board for AI agents should work: the loop every task goes through,
on the screens of the videos above, with the mesher.sh tools chapter drawn),
`videos/feature-release-events.js` (about 5.5 minutes, event-driven agents for a solo founder: the supervisor wires
three events and triggers, a GitHub push hook fires code_changed, release-scout decides if it is a feature, then a blog
post and an X thread follow, posted only after Allow Once),
`videos/sentry-triage.js` (about 6.5 minutes, Sentry errors triaged by an agent: a Sentry hook routes new and
regressed issues to an agent that finds the root cause and opens a fix pull request after Allow Once, while critical
alerts become a Human task, and every delivery is logged),
`videos/agent-team.js` (about 6.5 minutes, a planner, builder and reviewer team: the supervisor creates the three
workspaces with their events and triggers, each works in its own git worktree, the builder spins up a fork per plan
item, the reviewer passes one and sends one back, and you merge each fork into the builder, with the worktree terminal
drawn),
`videos/long-refactor-phone.js` (about 7.5 minutes, a long refactor on a dev box: a Pano plan split into batch
tasks, Always Allow rules for safe commands, and every push approved from a phone, shot in a phone-sized browser and
framed on a drawn handset),
`videos/ai-code-review.js` (about 7 minutes, AI code review on every pull request: the agent saves a code-review
skill, the github hook routes only pr.labeled for the agent-review label, the agent replies with a ranked findings
card, Post review and Allow Once post it, a developer's pushback becomes a memory the next review honors, and the
Always Allow rule is deleted),
`videos/red-main-build.js` (about 6 minutes, a red main build fixed by an agent: the github hook turns a failed run on
main into a task, the agent reads the log and opens a fix pull request after Allow Once, a timed-out E2E run gets a
re-run instead of a branch, and a green run closes the loop) and
`videos/weekly-deps.js` (about 7 minutes, weekly dependency upgrades: a scheduled task makes a Monday run, the agent
upgrades every patch and minor version on one branch and opens one pull request after Allow Once, the majors wait on an
agent card, and the one you pick runs in a fork)
are the examples: each
chapter opens on a pain in the house style, then shows the fix on screenshots of the real app. The pieces they share
are in `videos/house.js`: the pain card (kicker, headline, a line under it, art on the right), the logo, the ground, and
the chapter chip over the screens.

**Capture** with `src/capture.js`: one browser page drives the app through a run of states. Each shot is saved as a lossless
WebP, along with the boxes of the parts the video points at, its *regions*, named and measured in CSS pixels:

```js
const shooter = await openShooter({ baseURL, outDir: 'videos/screens/my-video', scale: 3, cookies, storage: { theme: 'dark' } });
await shooter.shoot({
  name: 'board', route: '/pano',
  actions: [{ click: 'text=New note' }, { type: 'textarea', text: '- [ ] ship it' }],  // also fill, hover, press, eval, waitFor, wait, goto
  regions: { card0: { sel: '.card', nth: 0 }, menu: { sel: '[role=menu]', optional: true }, toasts: [1016, 214, 400, 572] },
});
await shooter.close(); // writes manifest.json, merged into the one already there
```

At 1440x810 with `scale: 3`, a shot stays sharp at 4K under a 2.4x zoom. A missing region fails the shot unless it is
`optional`.

**Show** them with `videos/screen.js`. A `Screen` puts the shots in an app window with a camera. It crossfades or wipes
from one state to the next, draws green callouts on regions by name, and moves a pointer that clicks:

```js
const sc = new Screen(s, loadShots('videos/screens/my-video'), { safe: { x: 0, y: 0, w: 1200, h: 595 } });
sc.show('board', at('board')).cut(at('board'), 'window').look(at('board', 2), 'card0');   // the camera eases in
sc.callout(at('board', 3.5), end('board') - 0.3, 'foot0', { label: 'who wrote it' });     // the camera must hold still
sc.click(at('post', 1.6), 'save').show('posted', at('post', 1.9)).show('typed', at('post', 3), { wipe: 1.2 });
sc.visible([[at('board'), end('post')]]).build();
```

A focus is `'window'`, a region name, `[x, y, w, h]`, or `{ region, shot?, by?, x?, y?, w?, h? }` for a part of a region.
After a re-shoot, the camera and the callouts follow the regions' new places. For a long script, `beatsById(tl, ids)` (in
`videos/lib.js`) gives `at(id, offset)`, `start(id)` and `end(id)` by line id instead of beat number. `captions(s, tl,
{ band, size, chars, lineGap, baseline })` sets the caption band, and `videoScene({ ground: false })` leaves the ground out.

**YouTube posters.** `videos/posters.js` draws one 1280x720 thumbnail per video in the same house style: a two-line
headline, a close-up of one of the video's own shots in a tilted window with a green chip, and the mascots on the ground.
Each poster is a row in `POSTERS` (its shot, the crop in CSS px, the copy), so changing one is an edit and a rebuild:

```sh
ANIMFW_PYLIB=DIR node videos/posters.js out/posters                 # every poster
ANIMFW_PYLIB=DIR node videos/posters.js out/posters run-anywhere    # just one
```

**Shorts.** `videos/shorts/` holds a 9:16 YouTube short of about two minutes for six of the videos (teams, workspaces,
see every agent, automate, run anywhere, into your tools), plus three of agent cards (charts, buttons and forms, live
cards) four of the task manager video (pushed, memory, ask and answer, a team), and one of the feature release video (push, post, thread). The AI code review video has two (a label to a posted review, and a reviewer that remembers what you told it), and so does the Sentry triage video (an issue to a fix pull request; a regression and a critical alert to you), the agent team video (builders in parallel, and the reviewer), and the long refactor video (approve from your phone, and a plan that ticks itself). Each short has a script of its own and reuses its long video's screens and card art. `videos/short.js` is the vertical kit. Its hook card shows from the first frame. The app sits in a
box, clipped to it, with the camera close in on about 340 CSS px of a row so a phone can read it. Under the box come big
captions, one sentence at a time, and the end card asks the question for the comments. Everything stays clear of
YouTube's controls, its right-hand buttons and the title along the bottom. `Screen`'s `clip` and `labels` options do the
clipping and the bigger callout labels.

```sh
node bin/video.js videos/shorts/run-anywhere-short.js --size 1080x1920
```
