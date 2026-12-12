# Making a video

How Erfan and Claude make a YouTube video for the channel. Read this before working on one. The rules in `CLAUDE.md` under "Working with Erfan" apply here too.

Two videos were made this way:

| Video | Files | What to look at |
|---|---|---|
| GPU-Driven Anything (October 2026) | `notes/video/`, `src/content/posts/2026-10-24-gpu-driven-anything/gpu-push-back.html` | One interactive page that is also the post's demo, with presentation mode inside it. |
| The Hidden Assumption in Every Volume Renderer (November 2026) | `notes/volumetrics/` | A test bench of separate scenes built from `src/`, presentation mode on top, a notes window, and tools that render the video from a narration recording. Its `README.md` describes all of it. |

## The order of work

Erfan works in this order. Don't jump ahead: no presentation mode, script or slides while the visualizations are still being shaped, unless Erfan asks.

1. **Visualizations.** Erfan describes the visualizations wanted. Build them as an artifact and iterate until they look right.
2. **Script.** Erfan braindumps the narration; it is rewritten into the working script, beat by beat (see "Narration").
3. **Presentation mode.** Added on top of the finished visualizations: the video's beats, one key press each, in sync with the script.
4. **Recording.** Erfan records the narration, then the presentation is recorded or rendered against it.
5. **Release.** Description, chapters, social texts, clip, thumbnail, blog post.

## Files

A video gets its own folder, `notes/<slug>/`, kept out of the blog: nothing in `src/content` links to it until the post is written.

- `README.md`: what the page is, how to build it, the scenes, the keys.
- The page itself: one self-contained HTML file. If it is built from parts, the sources are in `src/` and only they are edited, never the built page.
- `script-drafts.md`: Erfan's drafts, word for word. Never edited, only added to.
- `script.md`: the working script.
- `publish.md`: the release texts.

Whether a new video reuses the volumetrics engine (`build.mjs`, the engine in `src/app.js`, `src/present.js`, `tools/`) or starts as a fresh page is decided per video, with Erfan.

## Visualizations

- Each scene is a place to try one animation. Scenes don't have to be in the video's order or run into each other.
- When it is open how to show something, build the ways side by side in one scene so Erfan can compare them, and write down which one the video uses.
- Every element on screen has to help the viewer understand something. No labels, readouts, legends or decorations that the narration at that moment doesn't need. When in doubt, leave it out and say so.
- Motion in the manner of manim: formulas write in and reshape into each other, things move to where they are needed instead of cutting.
- A colour keeps one meaning for the whole video (in volumetrics: red takes light away, green adds it).
- Before showing anything: open the page in the pre-installed Chromium, take screenshots of what changed, look at them, and fix what is off. Then republish the artifact and say what to look at. Republish often, not only at milestones.

## Narration

Erfan braindumps: the drafts are thoughts in the order they come, with stage directions in brackets. They are not the final wording.

- Keep every draft exactly as written in `script-drafts.md`.
- In `script.md`, rewrite the narration into better phrases and better English. The model is how Grant Sanderson (3Blue1Brown) speaks:
  - Talk to one viewer, as "you" and "we", at a calm pace.
  - Raise the question the viewer is about to have, then answer it.
  - Start from something concrete and let the general statement come out of it. Name a thing after the viewer has seen it.
  - One idea per sentence, in plain words, and sentences that sound right read aloud.
  - Say honestly what is hard, what is skipped and what comes later.
- Keep what is Erfan's: the story, the opinions, the jokes, the meaning of every line. Don't add claims Erfan didn't make. If a rewrite changes what a line says, point it out.
- Videos are personal and story-led, not purely technical. Open with Erfan's own way into the subject, and lead with what makes the viewer curious (the volumetrics hook is the example: wanting to render clouds for years, then the scary formula nobody explained).
- Erfan also edits `script.md` directly. Read the current file before changing it, and keep those edits.
- Show a rewritten part in full, ready to paste or read aloud, not as a list of changes.

## The script's format

```markdown
**12.** [What is on screen, and what moves.]
> What Erfan says.
```

- Each numbered beat is one key press. Animations inside a beat play on their own.
- A beat added later takes a letter (`25d`), so the numbers of the others never change. A removed beat leaves a gap.
- A beat can be silent or a `PAUSE`.
- The stage direction describes the picture as it is built now, so the script and the page always agree.

## Presentation mode

- <kbd>V</kbd> or a Present button starts it. <kbd>→</kbd> next beat, <kbd>←</kbd> back, <kbd>Space</kbd> pauses every animation, <kbd>R</kbd> replays the beat, <kbd>Esc</kbd> leaves.
- Stepping back shows a beat the way it ends.
- `#present` opens in it, `#present-15b` at beat 15b.
- Nothing is on the stage but the video: no beat numbers, no controls, no pause mark.
- A notes window (<kbd>N</kbd>) follows the beats with the narration from `script.md`: this beat's words large, where the next press falls, the line after it, and a timer. It is a second window, out of the capture.

## Recording

- Capturing the screen was laggy on Erfan's machine. Volumetrics has a fast-drawing mode (<kbd>Q</kbd>) for that.
- The better way is to render: `notes/volumetrics/tools/` transcribes the narration recording, aligns its words to the script's press markers, and draws the presentation frame by frame into a 1920 × 1080, 60 fps file. Its `README.md` has the steps and a prompt for an agent on the PC that renders.

## Release

Judge each of these as someone who has never heard of the video: would they click, and would they keep watching?

- YouTube title (and an A/B title), and a description that opens with the story or the question, not a summary. Then the chapters, with Erfan's names and times from the final cut, the blog link and the credits.
- LinkedIn and X posts with a short clip. The link goes in the first comment or reply, not in the post.
- A suggestion for the clip: a stretch that ends on a question or a surprise.
- Thumbnail ideas as a Design artifact, several to choose from.
- The blog post: the video at the top with `<YouTube />`, the description's opening, and the chapters.

## Commits

- One change per commit, named by the video and the beat: `Volumetrics video: 42 keeps the full beam; a point walks it`.
- Commit locally as the work goes. Push only when Erfan says "push".
