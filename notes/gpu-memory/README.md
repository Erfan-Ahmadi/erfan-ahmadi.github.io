# GPU memory video: the stage

The animations of the video about GPU memory, told through two conversations: order-independent transparency and the global prefix sum. So far the cold open and part 1, beats 1 to 8e of `script.md`.

`gpu-memory-video.html` is the built page: one self-contained file that requests nothing, so it opens straight from disk or in a sandboxed iframe. It is not part of the blog: nothing in `src/content` links to it. `notes/video-process.md` says how the videos are made.

## Build

```sh
node notes/gpu-memory/build.mjs
```

Edit `src/` and `script.md`, never the built page. The fonts come from the blog's `node_modules`, so run `npm install` first.

- `src/shell.html`: the markup and the CSS.
- `src/engine.js`: the palette, the tweens, text that writes itself in, cards and memory cells.
- `src/figure.js`: Erfan's stick figure (the strokes of the volumetrics video), the thought trail, the speech bubble, the "?!".
- `src/oit.js`: the transparency scene, and the picture of the flickering pixels.
- `src/scan.js`: the chained scan.
- `src/intro.js`: where things sit on the stage, the beats, and what each press starts.
- `src/main.js`: the clock, the keys, the beats and the narration under the stage, and the hooks for rendering to a file.
- `build.mjs` puts them into the shell in that order, as they are, with the fonts as data URIs and the narration read from `script.md`. It warns when a beat on the page has no press in the script, or the other way round.

## Playing it

Each beat of `script.md` is one press. Under the stage: the beats, to jump to, and what is said on this one, with the presses marked.

| Key | What it does |
|---|---|
| <kbd>→</kbd> (or <kbd>Enter</kbd>, <kbd>↓</kbd>, <kbd>Page Down</kbd>) | The next beat. If the one before is still moving, it jumps to its end first. |
| <kbd>←</kbd> | The beat before, the way it ends. |
| <kbd>Space</kbd> | Pauses every animation; again to go on. |
| <kbd>R</kbd> | Replays the beat. |
| <kbd>Home</kbd> | Beat 1, with the cold open from its first frame, so every take begins the same way. |
| <kbd>V</kbd> | Nothing but the stage, for recording; <kbd>V</kbd>, <kbd>Esc</kbd> or a double click brings the rest back. |
| <kbd>F</kbd> | Full screen. |
| <kbd>Q</kbd> | Fast drawing, at the screen's own pixels, for a machine that can't keep up. |

`#present` at the end of the address opens with nothing but the stage, `#present-3b` at beat 3b, and `#beat-3b` at beat 3b with the rest of the page.

## The two scenes

Both are functions of the stage's clock alone, so they loop without ever restarting when a beat is rebuilt, and can be stepped frame by frame.

- **Transparency** (`src/oit.js`): four see-through quads, a ray through one pixel, the four points flying to four threads, and each thread in turn reading the pixel's array and inserting itself by depth. Six orders in which the points land on the threads, one after the other (`OIT.orders`); the array and the colour come out the same every time. The clock of a cycle is `OT`.
- **Chained scan** (`src/scan.js`): two blocks of four numbers (`SCAN.vals`), their own running sums in parallel, then the second pass: the first block writes its total into one cell, the next block reads that cell until the total is there and adds it. The clock is `ST`. For three blocks, the layout and the clock have to grow with it.

The memory each scene's threads share (the pixel's array, the one cell between the blocks) is drawn the same way in both, square cells with a thin wall, and that is what beat 3b outlines and beat 8c ties to the module.

## Rendering to a file

The page has the same hooks as the volumetrics video (`renderInit`, `renderFrame`, `PRES`, `BEATS`, and its copy of the script in `SCRIPT_NOTES`), so that video's tools are meant to work on it with `--html`:

```sh
cd notes/volumetrics/tools
node align.mjs --html ../../gpu-memory/gpu-memory-video.html --transcript out/words.json --out out/timeline.json
node render.mjs --html ../../gpu-memory/gpu-memory-video.html --timeline out/timeline.json --out out/video.mp4
```

The page has been stepped frame by frame through these hooks, at 1920 × 1080. Neither tool has been run on it yet: there is no recording to align.

## Not built yet

- The notes window for recording (the volumetrics video's <kbd>N</kbd>).
- Everything after beat 8e.
