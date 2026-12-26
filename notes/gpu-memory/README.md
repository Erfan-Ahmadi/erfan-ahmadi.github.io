# GPU memory video: the bench and the video

The animations for the video about GPU memory, told through two conversations: order-independent transparency and the global prefix sum. `outline.md` is the map of where the video is going and what exists; `notes/video-process.md` says how the videos are made.

`gpu-memory-video.html` is the built page: one self-contained file that requests nothing, so it opens straight from disk or in a sandboxed iframe. It is not part of the blog: nothing in `src/content` links to it.

The page opens on the **bench**: separate scenes, each a place to try an animation, not in the video's order. The **video** (<kbd>V</kbd>) plays the beats of `script.md`, one key press each: every press marked in the script is a beat, in the script's order. So far that is the cold open, part 1, and part 2 up to the lists blended into the final image, that whole part once more as a loop, and a thread for every pixel a quad covers, down to one thread reading, inserting and storing (beats 1 to 37e). A press whose animation the script leaves to be filled in changes nothing yet.

## Build

```sh
node notes/gpu-memory/build.mjs
```

Edit `src/` and `script.md`, never the built page. The fonts come from the blog's `node_modules`, so run `npm install` first.

- `src/shell.html`: the markup and the CSS.
- `src/engine.js`: the palette, the tweens, text that writes itself in, cards and memory cells.
- `src/figure.js`: Erfan's stick figure (the strokes of the volumetrics video), the thought trail, the speech bubble, the "?!".
- `src/oit.js`: the transparency scene, and the picture of the flickering pixels.
- `src/scan.js`: the chained scan, as a network or as running sums.
- `src/blend.js`: blending order, the same scene drawn in other orders.
- `src/memory.js`: "order" beside the question mark, the memory model opening up, and coherency.
- `src/pixels.js`: the slice through the glass, and the pixels sending fragments to a pool of threads.
- `src/ways.js`: the compare view (several ways of showing one thing, as tiles) and what the ways share. `src/ways-order.js`, `ways-pixel.js`, `ways-buffer.js`, `ways-threads.js` and `ways-race.js` hold the ways of each part; `ways-end.js` names the parts and adds, last in each, what was built before.
- `src/quads.js`: the three quads: a camera, its image plane, the image beside it, the quads crossing, two rays stepped through them, a list in every pixel, and the lists blended into the image.
- `src/threads.js`: a thread for every pixel a quad covers, the race, the lock and the caches (beats 36b to 58), drawn over the three quads picture in its third layout (the camera view top left, the image's plain pixels under it: what the rasterizer gives, no lists, no title): each quad's pixels get a thread among the GPU's threads, counted (the bench's 4D, for the three quads); then one pixel location: the pixels go, the camera view comes straight down to the middle of the stage's height and shows that pixel's ray and where it meets the quads, each point tied to its thread; then the camera view gets smaller and goes left, and the three threads grow into three cards with the same three lines, over a GPU memory block like the intro's with that pixel's list in it; the first thread is followed once, a press a line: it reads the list into a small copy, inserts itself, stores it back. The lines from the ray's three points to the three picked threads are curved, dashed and end in an arrowhead; each leaves its point across the ray, so none runs along it. The three cards stand blue, pink, yellow (`TH.slot`), which is not the order they belong in: where the threads go one after another it is from the left, so yellow comes last and goes into the middle of the list. What the three threads do on their cards comes from `threadsRun()` in `intro.js`: the blue one alone; the race (all three read the empty list, insert themselves first, store one over the other, one element left); inside the first aside the race as it looks from outside (`flickerRun`: frame after frame the three threads go through their three lines at random paces and in a random order, each lighting its line to memory when it loads and when its store lands, and the list flickers between one, two and sometimes three entries, always in order; a real race played fast, not a made-up pattern); the lock (`beginPixelLock()` and `endPixelLock()` in the accent colour around the three lines, later with a closed and an open padlock after them; the three go through one at a time, each reading what the ones before stored, a press a step); and inside the second aside the same flicker with the lock there: the code is traced in order, blue, pink, yellow and round again, each thread taking the lock, going down its lines and letting go, and the list still comes out wrong. The padlock is drawn once, opaque, on a canvas of its own (`thPadlock`), so that nothing shows through it when it is dim. After the second aside only the threads and memory are left, in the middle of the stage: a dashed frame goes round the threads and then moves to memory (`hi`, `hiAt`: one frame, never two at the same time), then the fuller picture comes in (`tier`), as a morph and not a cross-fade: over the first part of it the cards go to their places and memory moves down and widens, its nine cells getting smaller and becoming the middle of a long row (`thMemMorph`); over the last part the boxes, the caches and the line to memory appear. It is the floor plan Erfan picked on bench tab 18 and then changed (25 Dec), drawn by `ways-cache.js` (`clPlanGeo`, `clPlanFrames`, `clPlanCaches`, `clPlanCopies`): each SM a box with its threads' cards over its L1 cache (blue alone in one, pink and yellow in the other; the SM is not named), no L2 cache, the boxes over GPU memory with a lane between them: what goes between a cache and memory goes along a line in that lane (`clBus`). The caches have the same strip of five cells each; memory has one row of cells from end to end (Erfan, after seeing two rows: "make gpu memory single row it's ok"). The list is picked out in memory with its three colours (`listA`, `full`) and copies of it go into the caches (`copies`). Then the example (`exampleRun` in `intro.js`, handed over as `run.ex`; beats 51 to 51k a press a step, and again without presses at 53): a read asks its way down as a dot, by the thread's cache and on to memory if the list is not there; the list comes back along the line and a copy of it stays in the cache; a store goes into the cache. Blue's write stays in its cache (it was first drawn creeping towards memory, which Erfan did not want); pink reads the old list from memory; yellow reads pink's list out of the cache they share; at the end, a press each, blue's write goes to memory and the other cache's lands over it, which leaves yellow and pink. At beat 53b the threads are numbered in the order they run (`run.nums`, a badge in each card's corner), each highlighted as its number comes, and the example plays again. The other scenario (`staleRun`, beats 56 to 56c): each cache already holds the empty list; blue takes its whole turn and its write goes all the way to memory; pink's read stops at its cache and takes the old list. Focus (`veil`, `foc`): everything drawn so far is decoloured (a `saturation` blend) and steps back, and what is focused on is drawn again over it, lit: an L1 cache, the list in memory. The lists of the caches picture carry their slots' numbers, 0 to 2 (`clList`; on the thread's own copy too): faint in a free slot, dark on an entry, so an empty list reads as a list and not as an empty cache. A list's slots also stand on a ground of their own, a plain dark grey lighter than the cells (`CL_SLOT`, `clSlotFill`), so that even an empty list is not the colour of the cache's or memory's cells round it. (A tint of the accent was tried first: it read as a glow and blurred the numbers.) In the second aside (beat 45) the thread that holds the lock is in focus: the other two step back and its line is marked more strongly (`run.hot`). At beat 48 each cache glows once as it appears. The layouts keep the bottom strip of the stage clear, for YouTube's own overlays.
- `src/code.js`: the fix as code (beats 59 to 60b): two cards, HLSL and SPIR-V, their lines as tokens with a kind each (the syntax colours); a token of kind `add` is what comes in (`globallycoherent`; the Vulkan memory model's operands on OpLoad and OpStore): it fades up in the accent and pushes along what stands after it on its line. After Erfan's two Compiler Explorer examples, simplified; the SPIR-V is not valid SPIR-V, on purpose.
- `src/units.js`: the GPU as one unit (its cores, GPU memory in it), the CPU, and PCIe between them (beat 61: the caches picture shrinks into the GPU's box, the CPU and PCIe come from the left). The bench's views tab draws its CPU and GPU with the same pieces.
- `src/lego.js`, `src/lego-wgsl.js`: the castle, drawn with WebGPU (see "The castle" below).
- `src/intro.js`: the video's beats so far, and where things sit on its stage.
- `src/bench.js`: the bench's scenes, their buttons and settings, its keys.
- `src/notes.js`: the notes window.
- `src/main.js`: the stage, the clock, the video, the keys, and the hooks for rendering to a file.
- `build.mjs` puts them into the shell in that order, as they are, with the fonts as data URIs, the narration read from `script.md`, and the castle's data from `lego/`. It warns when a beat on the page has no press in the script, or the other way round.

## The bench

### Ways to compare: the transparency section

The first five tabs are the five parts of the transparency section, in the order of the flow at the end of `script.md` (its sections 3 to 7). Each tab shows several ways of sending the same message, side by side as lettered tiles, every tile looping on its own. Click a tile, pick it under the stage, or press its letter (<kbd>A</kbd> to <kbd>E</kbd>) to see that way alone on the whole stage, where <kbd>←</kbd> <kbd>→</kbd> step through its moments; click the stage, or press the letter again, to go back. The last way in each tab is what was built before.

| Key | Part | Its ways |
|---|---|---|
| 1 | Why order matters | **A** two sheets drawn in two orders: where they overlap the colour differs. **B** one pixel as a bar: every coat takes half of it, so the sheet drawn last is half of what you see. **C** four sheets from above with the camera going round them, sorted once and then sorted every frame, beside what the camera sees. **D** the same scene in three orders (as built). |
| 2 | Order per pixel | **A** two sheets that cross, and the screen three times: either draw order gets one half wrong. **B** the screen from the front, one pixel fixed and one moving, with what each has behind it. **C** the glass in space with the eye, and a ray from each of two pixels reading out what it met. **D** a slice through the glass, a ray per pixel (as built). |
| 3 | An array per pixel | **A** the eye and the glass on the left, the screen with an array in every pixel on the right, in step. **B** a tower of bricks on every pixel. **C** one pixel twice: blended as the sheets come, or kept in order and blended at the end. **D** one pixel, with the eye (as built). |
| 4 | Fragments are threads | **A** a timeline of six threads; the four runs for one pixel overlap. **B** the pixel's three lines of code four times, a thread on each. **C** every sheet leaves a thread in each pixel it covers; one pixel's four step out. **D** from the pixels to a pool of threads and back (as built). |
| 5 | Race and lock | Each plays the race, then the same with a lock. **A** each thread's own copy of the array. **B** a timeline of read, insert, write. **C** the code, with two threads in it. **D** two people, their notebooks and a whiteboard. **E** threads at the array, in the eye view (as built). |

Ways C and D of part 2 and way A of part 3 share one piece of glass: the slice is that scene seen from above. The other ways with a screen use the eight by six screen of the thread pool.

### Scenes

The scenes follow `outline.md`, whose sections are the letters in the last column.

| Key | Scene | What it shows | Settings | Outline |
|---|---|---|---|---|
| 6 | Blending order | The scene copied down three times, each copy with its own draw order (the numbers on its quads) and its own screen, the quads from the front. With traditional blending each quad goes onto the screen as it is drawn, so the one drawn last wins and the screens differ; with order-independent transparency they are the same. "Copy down", "Focus on the first" (the first comes forward, the copies leave, then new orders every loop with order-independent blending: Erfan's guide for beat 13) and "Back to three". | Blending; how the order-independent screen fills (as the quads come in, or all at once at the end); new orders every loop; fade-in; time between quads. | C |
| 7 | Transparency | One ray through one pixel and the four quads, fading in one at a time, each numbered by the order it is drawn in, and the pixel's array. Three buttons set it up for a section. "Straight into the array": one object at a time reads the array, finds its place by depth and goes in, the entries behind it moving over (yellow first, then blue in front of it). "Threads, one at a time": each point goes to a thread of its own, and the threads take turns at the array. "Threads, all at once": no sync, so two threads read the same array, each writes back its own copy with itself in it, and the second write knocks out what the first one put there; every loop another race, and the pixel comes out another colour. | Draw order (click two chips to swap them; Shuffle, Front to back, Back to front); new order every loop; straight into the array or through threads; near and far along the array; the threads take turns or not; the pixel over the last loops, as a strip beside it (one colour, or flicker); when the points leave for the threads; numbers; fade-in; time between quads. | D, E, F, G |
| 8 | Flickering pixels | What he saw: where the quads overlap, pixels keep losing a layer. | How often; ticks a second; the right picture beside it. | F |
| 9 | Half of the story | The setup, threads taking turns, goes into a card on the left under the word "order"; a question mark fills the right, then the whole stage. | None. | H |
| 10 | Memory model | The picture so far, four threads over the one array, opens up: the threads go into two groups, each group gets a cache, a cache they share comes between, and then the array is in every one of them, each outlined the same way. | None; <kbd>←</kbd> <kbd>→</kbd> step through the five stages. | I |
| 11 | Coherency | Two threads taking turns, a cache each, one memory: the yellow fragment first, the blue one, in front of it, second. Three ways it plays out. A write stays in its cache: blue never sees yellow, and later one lands on top of the other in memory (which one, changes every loop). A read of an old copy: yellow's write reaches memory, and blue is served from a copy made before it. Coherent: writes are sent on and reads go to memory, and the pixel comes out right. | What happens. | L |
| 12 | Chained scan | Two blocks scan their own numbers at the same time, the first one slower: as a network, round by round, every number adding the one 1 and then 2 places before it, or as running sums. Then the first block writes its total into one cell; the next one reads that cell until the total is there and adds it. | Inside each block: the network or running sums. | A, and after L |
| 13 | Three quads | The picture of script beats 26 to 28f, as a loop (the video's beats 25 to 35 drive the same picture from its state, `tqDraw`). A camera, its image plane and three see-through quads (pink nearest, then yellow, then blue), and beside them the image the camera gets, 16 pixels by 9: a copy of the image plane that leaves it and straightens out. The quads are drawn into the image one at a time, back to front. Then they go into each other, all meeting in one place, and a ray from one pixel, then from another, steps from one quad to the next. <kbd>←</kbd> <kbd>→</kbd> step through it, one ray step at a time. | The image: as drawn object by object, back to front (pink ends up on top everywhere), or as it should look, every pixel in its own order. | flow 4 |
| 14 | Castle | The castle as the video draws it, on the whole stage: WebGPU in the page (below). Buttons play what the beats use: the pieces appearing in drawing order, the sort frozen, the camera going to the other side, the pieces leaving upwards. | Drawn with MLAB without the interlock, or ordinary blending with the pieces sorted or in a random order; the camera going round; resolution; MLAB's layers and race window; opacity. | flow 1, 3 |
| 15 | Lego (live) | Erfan's artifact "MLAB without an interlock", shown live in place of the stage by the app's embed: the castle and the other models, MLAB with and without the interlock, sorted, random and frozen order. It runs only inside the Claude app; the built page opened from disk shows a link to it. The video (<kbd>V</kbd>) takes it away while it plays. | Its own. | flow 3 |
| 16 | Numbers in the lists | A compare tab like the first five, at the end so the others keep their numbers: four designs for writing 0, 1, 2 in the lists' slots, on the color arrays as the video has them while blue, yellow and pink go in. **A** faint in the slots, an entry covers its number. **B** in the slots, and on the entries too. **C** small, under the slots. **D** only in the lists that hold something. Click a tile or press its letter to see one at full size. Erfan picked **B**, and the video uses it (`idx` in `tqDraw`). | the design | flow 4 |
| 17 | The lock | A compare tab: four ways to show the lock, on the three threads' cards over GPU memory as the video has them, while blue, pink and yellow go through one at a time (`src/ways-lock.js`, drawn by `thDraw` with `run.style`). **A** a padlock on every thread, which opens for the one whose turn it is (Erfan's idea). **B** a padlock on every way into memory. **C** one padlock on the list, shut in the colour of the thread that holds it. **D** one key, handed from card to card. Erfan's verdict: C reads well but looks as if memory were locked, A is not how locks work, and the lock should sit in the threads, not in memory (so not B, and not the key). He kept the video's own: the two icons after the lock's two lines. |
| 18 | Cache layout | A compare tab: four layouts for the threads, the L1 caches, the L2 cache and GPU memory (`src/ways-cache.js`), after a look at how NVIDIA draws an SM (its cores over its L1 cache in one box, the SMs over one shared L2 cache). In all four the caches are strips of cells wider than the list, and what is on one SM has a frame round it (blue and pink on one, yellow on another; the SM is not named). **A** NVIDIA's floor plan: each SM a box with its threads on top and its L1 cache a bar along its bottom, over the L2 cache, over memory. **B** the tree the video has, with a frame round each SM. **C** boxes in boxes: what is inside a box shares its cache. **D** the cores in their SM, the code above them. Erfan picked **A**, and the video uses it. He asked for the grids inside the caches to be the same size and in the same place in every one, not representative of a GPU: every cache has the same strip of five cells under its name, in the middle of its bar. On 25 Dec he changed A: no L2 cache, pink and yellow on one L1 cache and blue on its own, many more cells in memory, the list and its copies in their colours. A on the bench is that picture; B, C and D are as they were shown (with the L2 cache, blue and pink together), now with the colours and a longer strip in memory. |
| 19 | CPU and GPU views | A compare tab: four setups for "the CPU's view of something and the GPU's view of something" without saying RAM or VRAM, since it is "simply address spaces and not where things are resident" (`src/ways-view.js`). The same small story in each: the views agree, the CPU writes, the GPU's view is the old one (they do not agree), the write is carried over, they agree again. **A** two windows onto one thing that is in neither. **B** two address spaces, each a long row of addresses; the same thing is in both, at an address of its own in each. **C** each looks at the thing (an eye, a cone); what it sees shows in its own box. **D** only the two views, one in each box, and whether they agree. Erfan picked **D**, "where the view is inside them": the video uses it at beat 61b (`drawUnits` in `units.js`, with this tab's `vwNow`, `vwPanel` and `vwSign`). The data in all four is generic, a run of four bytes in hex of which the write changes two ("in the cpu gpu data don't do the color array thing it doesn't make sense"). |
| 20 | Accent colour | A compare tab: six colours to take the place of the orange the page had (`C.accent`: the frame round a list, what lights up, the lock's two lines and icons, the word that comes into the code card), each on the same stretch of the caches example (`src/ways-accent.js`): mint, teal, lime, violet, red, ivory. Erfan picked **mint**, and the whole page uses it. With a tile enlarged, "Use this colour on the whole page" puts another one everywhere, to look; "Back to the page's own (mint)" undoes that. The same choice is in the controls row on every tab (see "The accent colour" below). |

The scenes with caches are a model, not a diagram of any one GPU.

Every scene loops. Its clock and length are under the stage.

| Key | On the bench |
|---|---|
| <kbd>1</kbd>–<kbd>9</kbd>, <kbd>[</kbd> <kbd>]</kbd> | Pick a tab. Two digits typed quickly pick tabs 10 to 20. |
| <kbd>A</kbd>–<kbd>E</kbd> | In a tab of ways: that way alone; the same letter again, all of them. |
| <kbd>Space</kbd> | Pause; again to go on. |
| <kbd>R</kbd> | Start the scene's loop again. |
| <kbd>←</kbd> <kbd>→</kbd> | To the scene's previous or next moment (each quad in, each entry in, …), paused there. |
| <kbd>V</kbd> | Play the video. |
| <kbd>M</kbd> (or <kbd>N</kbd>) | The presenter view with the transcript (the notes, below). |
| <kbd>H</kbd> | Nothing but the stage, to record a scene; <kbd>H</kbd>, <kbd>Esc</kbd> or the corner button brings the rest back. |
| <kbd>F</kbd> | Full screen. |

`#w-order`, `#w-pixel`, `#w-buffer`, `#w-threads`, `#w-race`, `#blend`, `#oit`, `#flicker`, `#half`, `#memory`, `#coherency`, `#scan`, `#quads`, `#castle`, `#lego`, `#w-index`, `#w-lock`, `#w-cache`, `#w-view` and `#w-accent` at the end of the address open that tab.

## The castle

The video's castle is drawn in the page with WebGPU, by a cut-down port of Erfan's artifact "MLAB without an interlock" (its version 1798011780-d70a). The live embed on tab 15 is that artifact itself; it can't be used on the video's stage, which needs to draw over it, drive it from the presses and step it frame by frame.

- **What was ported:** the model code, the camera, the opaque pass, MLAB with nothing guarding the read-modify-write (the flicker), and ordinary blending with the pieces drawn back to front or in a random order. The shaders in `src/lego-wgsl.js` are the artifact's, but for the lines marked "added" or "changed".
- **What was left out:** its controls, the other models, the split view, the loupe, the flicker map, the interlocked MLAB and the exact sort.
- **What was added:** the pieces leaving upwards one by one, the top of the castle first; a colour behind the model, so its picture has no edge on the stage; and the picture read back from the GPU into an ordinary 2D canvas (`LEGO.canvas`), a frame or two after it is asked for, which the stage draws like any other picture.
- **The data:** `lego/castle.json` is Erfan's model and `lego/parts.json` the parts it is built from, both as they are in the artifact. The parts are LDraw's ([ldraw.org](https://www.ldraw.org), CC BY 2.0): the video's description has to credit them.
- **Where there is no WebGPU** the cold open shows the transparency picture it had before, and from beat 9b a line says the castle can't be drawn.
- **Its speeds in the video** (`PRES_LEGO` in `src/intro.js`): the pieces appear at 3 times the artifact's speed (beats 22 and 23) with the camera held still until they are in, and leave in 1.7 seconds.
- **The flicker** is a race between fragments on a real GPU. A software renderer shades pixels strictly in order, so it shows none: that is what the checks here ran on.

## The video

| Key | In the video |
|---|---|
| <kbd>→</kbd> (or <kbd>Enter</kbd>, <kbd>↓</kbd>, <kbd>Page Down</kbd>) | The next beat. If the one before is still moving, it jumps to its end first. |
| <kbd>←</kbd> | The beat before, the way it ends. |
| <kbd>Space</kbd> | Pauses every animation; again to go on. |
| <kbd>R</kbd> | Replays the beat. |
| <kbd>Home</kbd> | Beat 1, with the cold open from its first frame, so every take begins the same way. |
| <kbd>M</kbd> (or <kbd>N</kbd>) | The presenter view with the transcript (the notes). <kbd>T</kbd> resets their time. |
| <kbd>I</kbd> | The beat counter in the lower left corner, on or off: the beat's number in the script, where it is among them all, its name, its part of the script, and the seconds since its press. It is there to point at when something needs fixing; take it off for a take. It is not on the canvas, so a rendered video never has it. |
| <kbd>Q</kbd> | Fast drawing, at the screen's own pixels, for a machine that can't keep up. |
| <kbd>F</kbd> | Full screen. |
| <kbd>Esc</kbd> or <kbd>V</kbd> | Back to the bench. |

Nothing but the stage and the beat counter is on the page while the video plays. `#present` opens the video, `#present-3b` at beat 3b. The video's two scenes have settings of their own (`PRES_OIT`, `PRES_SCAN` in `src/intro.js`), so what is tried on the bench never changes a take.

## The notes

<kbd>M</kbd> (or <kbd>N</kbd>, the key the volumetrics page has it on) opens a second window that follows the video, as in the volumetrics video: the narration of the current beat from `script.md`, what to say now large, what was said dimmed, what comes later in grey, the press markers where they fall (the next one in orange: press there), what the press after that leads to, and the time in all and on this beat. Put it on another screen, or out of the capture. Keys pressed in it drive the page. Where a second window can't open (the artifact viewer blocks it), the same notes open in a panel under the stage; for recording, open the page from the file.

On a phone or a tablet (`main.js`, `shell.html`): Play the video starts it; a touch on the right half of the screen is the next press, on the left half the one before (a tap, not a drag, and the mouse never steps, so a click into the window while recording changes nothing). Two buttons stay visible in the corner, Notes and Show controls (which leaves the video). The notes open in a panel, not a window: under the stage when the screen is held upright, beside it when it is on its side. The beat counter shows only the beat and its place in the video.

## Rendering to a file

The page has the same hooks as the volumetrics video (`renderInit`, `renderFrame`, `PRES`, `BEATS`, and its copy of the script in `SCRIPT_NOTES`), so that video's tools are meant to work on it with `--html`:

```sh
cd notes/volumetrics/tools
node align.mjs --html ../../gpu-memory/gpu-memory-video.html --transcript out/words.json --out out/timeline.json
node render.mjs --html ../../gpu-memory/gpu-memory-video.html --timeline out/timeline.json --out out/video.mp4
```

The page has been stepped frame by frame through these hooks, at 1920 × 1080. Each frame waits for the castle's picture to come back from the GPU before it is taken. Neither tool has been run on it yet: there is no recording to align, and the machine that renders needs WebGPU.

## The accent colour

The accent is mint (`#6FD3A3`; `C.accent` in `engine.js` on the stage, `--accent` in `shell.html` in the page round it, and the presenter view's own styles in `notes.js`). Erfan picked it on 26 Dec from the six on bench tab 20, in place of the orange (`#F0784F`) the page had ("you're using a lot of claude orange colors"). It is the frame round a list, what lights up, the lock's two lines and icons, the word that comes into the code card. The code cards' types and opcodes are blue, so that what comes in stands apart from them.

It can still be swapped while looking: the controls row has an "Accent" picker with mint, the other five, the orange, and a field for any other colour, and in the video <kbd>C</kbd> goes to the next of them (<kbd>Shift</kbd>+<kbd>C</kbd> to the one before; the heads-up line names it when it is not mint). The choice is kept for the next visit where the browser allows it (`localStorage`); choosing mint again forgets it.

Known clash: the first transparency picture of the intro has four quads, one of them green (`C.green`), which is close to mint. The intro is to be reworked; the rest of the video uses blue, yellow and pink only.

## Not built yet

- The animations the script leaves to be filled in: beats 4b, 6b, 6c, 8f to 8h, 9, 20, 21, 39, 41 and 62 are presses that change nothing yet (62 is a parked line). Where the page does something at a press because the next animation needs it, or in a way the script does not spell out (beats 27b, 30, 31, 32, 35b, 35e, 36b, 38, 40, 41, 42, 44, 46, 48, 49, 50, 51, 53, 56, 59, 60 and 61), the script says so after `Built:`.
- Beats 3b, 8b and 8c were drawn for the transparency picture's array. With the castle in the card, what hung off that array hangs off the middle of the card's lower edge.

- Everything after beat 62.
