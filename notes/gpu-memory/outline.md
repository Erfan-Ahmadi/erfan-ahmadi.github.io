# GPU memory video: the outline

Where the video is going, what exists, and what comes next. Erfan's outline in his own words is in `script-drafts.md` ("The outline up to coherency"). This file is the working map: it changes whenever the script or the page does.

Status words:

- **in the video**: its beats are built; <kbd>V</kbd> plays them.
- **scripted**: in `script.md`, its pictures not in the video yet.
- **on the bench**: a prototype to try on the page's first screen.
- **to write**: Erfan hasn't written it yet.

## The flow

| | Section | What the viewer leaves with | Script | Bench scene | Status |
|---|---|---|---|---|---|
| A | Cold open | Curiosity: two things working, no words. | 1 | Transparency, Chained scan | in the video |
| B | The same conversation, twice | Two unrelated problems, one cause: GPU memory. | 2–8e | | in the video |
| C | Transparency: why | Blending depends on the order things are drawn in. Order-independent transparency makes it not. | 9–13c | Blending order | scripted, on the bench |
| D | Transparency: the trick | Don't draw. Keep a list at the pixel, sorted near to far; draw once at the end. | 14–18b, then the other objects and the resolve | Transparency, "Straight into the array" | scripted in part, on the bench |
| E | Fragments are threads | Each object's fragment at this pixel runs as its own thread on the GPU, and they all touch the same array. | to write | Transparency, "Threads, one at a time" | to write, on the bench |
| F | The flicker, and the guess | The bug. The viewer is given enough to guess: a race, threads that aren't synced. | to write | Flickering pixels; Transparency, "Threads, all at once" | to write, on the bench |
| G | Not a race | "A great guess, but not what happens here." The fragments take turns (fragment shader interlock): 1 reads and writes, then 2 reads and writes and inserts itself, and so on. No details. | to write | Transparency, "Threads, one at a time" | to write, on the bench |
| H | Still flickering: half of the story | Order is taken care of, and a piece is still missing. The setup goes to the left under "order"; a question mark fills the right, then the whole window. | to write | Half of the story | to write, on the bench |
| I | The wrong mental model | The array doesn't live in one place. GPU memory is a hierarchy: threads in groups, caches at several levels. | to write | Memory model | to write, on the bench |
| J | Why caches | The same reason as on the CPU: what is used often is kept close, so it is fast to reach. | to write | none yet (an idea below) | to write |
| K | "CPUs are the same, and I never had this problem" | Why this bites on the GPU and not on the CPU. | to write | none yet (an idea below) | to write |
| L | Coherency | A write can sit in a cache and not be broadcast. A read can be of stale data. How to teach it is open. | to write | Coherency | to write, on the bench |
| M… | After coherency | Erfan will write these. | | | not known yet |

## Set up earlier, not paid off yet

Things the video has already promised or shown. Each needs a place after L, or a decision to drop it.

- **The second conversation.** Part 1 says there were two co-workers. The prefix sum hasn't come back since beat 5. In the cold open its second block "waits, reading the cell again and again": that is a read that may never see the write.
- **The fix.** What the co-workers actually changed. Is it in this video?
- **"Performance and correctness"** (beats 8d, 8e). The flicker is the correctness half. The performance half could be J, the caches, or the cost of asking for coherency.
- **The memory module** of beat 8b, "GPU memory" as one strip of cells. It is the picture I says is wrong.
- **The cold open.** Played again at the end, the viewer can now read it.

## Open questions for Erfan

1. **The interlock's name.** Which one goes on screen? Direct3D calls it rasterizer ordered views, Metal raster order groups, Intel shipped it first as PixelSync, AMD's hardware name is primitive ordered pixel shading, and OpenGL and Vulkan say fragment shader interlock.
2. **How literal is the cache picture?** Levels, groups and where copies sit differ between GPUs. The specifications only say an implementation *may* keep copies and need not keep them coherent. Is the picture a model, said to be one, or a diagram of a real GPU?
3. **One flicker or two?** Is the flicker shown at F, before the interlock, the same picture as the one that remains at H?
4. **Two objects or four** through D to G? Part 2's walk-through starts with yellow and blue.
5. **Where does the prefix sum come back,** and how much of it?
6. **Is the fix in this video,** and at what level: the word `coherent`, the memory model's availability and visibility, atomics?

## Ideas (Claude's; take any or none)

For the whole video:

- **Three suspects.** The flicker is a whodunnit with three suspects, and each part clears one: the order things are drawn in (cleared by the sorted list), threads racing (cleared by taking turns), and the third one behind the question mark. A small board with the three, two crossed out, makes H's question mark the third suspect and gives the ending its recap for free.
- **The same two characters throughout.** Yellow, drawn first, and blue, in front of it, from beat 17 on: in the walk-through, the race, the turns and the coherency demo. The last demo is then the very insert the viewer already knows, failing for a new reason: blue never sees yellow.
- **Let each guess play out before it is ruled out.** At F, show the race actually happening and losing entries, then say why it can't be that. A guess that was seen working is remembered; one that was only named isn't.
- **A breath after every idea.** One beat where the picture loops and nothing new arrives, before the next "but".

Section by section:

- **E, fragments are threads.** Say the chain once, with the picture doing it: an object covers the pixel, that makes a fragment, and the fragment's code runs on a thread of its own. The dot leaving the quad and becoming the thread square is that sentence.
- **F, the flicker.** Show it twice: on the whole picture (Flickering pixels), and for our one pixel as a strip of its colour frame after frame (the Transparency scene's "the pixel over the last loops"). A strip that isn't one colour is flicker you can point at.
- **G, taking turns.** Explain it without its name: a turnstile, one at a time. The name comes last, as one line.
- **H, half of the story.** Name both halves when the second is found, as a pair that stays on screen for the rest of the video: "order" on the left and, once I to L have earned it, a word on the right in place of the question mark ("who sees what", "visibility", "coherency"). Who goes when; who sees what.
- **I, the wrong mental model.** Morph the drawing the video has used since beat 3b, the strip of cells under the threads, and say so: "this is how I have been drawing memory, and it is wrong". The memory module of beat 8b can be the thing that opens up.
- **J, why caches.** Distance is time. A read from memory makes a long trip, a read from a cache a short hop; play both and let the difference be felt before it is said.
- **K, "but the CPU".** The honest answer fits in one picture: the same hierarchy twice. On the CPU, when one core writes, the hardware tells every other copy; the programmer never sees a stale copy. On the GPU nobody promises that unless you ask. Then the reason: keeping thousands of threads' copies in step all the time would cost the speed the caches were for, so it is opt-in. This is where "performance and correctness" pays off.
- **L, coherency.** Teach the two failures as two tiny stories with the same two characters (the Coherency scene):
  - *The write that stays home.* Yellow writes; the write sits in its own cache. Blue, taking its turn after yellow, reads memory, sees nothing, writes only itself. Later both land in memory, one on top of the other.
  - *The old copy.* Blue's side still has a copy of the array from earlier. Yellow's write goes all the way down; blue reads its old copy anyway.
  - Then the same run with both fixed, and the pixel right.
  - The specification says the same in two sentences, which could be shown as the source: an implementation may keep shader-written memory in several caches and need not keep them coherent, and may return a value it read earlier even if memory has changed since.
- **After L, the prefix sum in one minute.** "Remember the second conversation?" The second block reading the first block's total is a stale read in a loop: it waits forever, or adds an old total. Same cause, second example.
- **The ending.** Three lines for the three suspects: draw order, sort at the pixel; threads racing, take turns; stale copies, ask for coherency. Then the cold open again.

## Sources checked for the notes above

- OpenGL wiki, Memory Model: what an implementation may cache, and what `coherent` promises. https://www.khronos.org/opengl/wiki/Memory_Model
- `glMemoryBarrier` reference page: "Implementations may cache buffer object and texture image memory that could be written by shaders in multiple caches", and stale reads. https://registry.khronos.org/OpenGL-Refpages/gl4/html/glMemoryBarrier.xhtml
- Vulkan specification, Memory Model appendix: availability and visibility operations. https://docs.vulkan.org/spec/latest/appendices/memorymodel.html
- SPV_KHR_vulkan_memory_model: `MakePointerAvailable`, `MakePointerVisible`, and `Coherent` replaced by them. https://github.khronos.org/SPIRV-Registry/extensions/KHR/SPV_KHR_vulkan_memory_model.html
- Intel, Rasterizer Order Views 101: the Direct3D name, and PixelSync before it. https://www.intel.com/content/www/us/en/developer/articles/technical/rasterizer-order-views-101-a-primer.html
- Mesa, Primitive Ordered Pixel Shading: AMD's name for the same thing. https://docs.mesa3d.org/drivers/amd/hw/pops.html
- Apple, Metal 2 on A11, raster order groups. https://developer.apple.com/videos/play/tech-talks/605

Read from search results, not from the full pages. Not checked: what any particular GPU's caches do, and K's claim about CPUs beyond the textbook one (cache coherence protocols keep cores' caches consistent).
