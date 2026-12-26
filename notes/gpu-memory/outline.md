# GPU memory video: the outline

Where the video is going, what exists, and what comes next. Erfan's outline in his own words is in `script-drafts.md` ("The outline up to coherency"). This file is the working map: it changes whenever the script or the page does.

Status words:

- **in the video**: its beats are built; <kbd>V</kbd> plays them.
- **scripted**: in `script.md`, its pictures not in the video yet.
- **on the bench**: a prototype to try on the page's first screen.
- **to write**: Erfan hasn't written it yet.

## Decisions

- **26 Dec, the other side of the coin, the fix, CPU and GPU.** Erfan's next stretch (drafts; script beats 53 to 61b). At "run in order" the threads are numbered and highlighted one at a time. A second scenario: "it's not always about writes making it in time": memory has a valid, updated value, and the thread reads its own stale value in its cache instead (pink reads an empty list in its cache instead of the one with blue in it). Both are "two sides of the same coin, when your caches aren't synchronized": incoherent reads and writes (the words go above the picture). Then the aside ("what can we do about it"), and the fix, which answers open question 6: in HLSL a `globallycoherent` keyword on the texture descriptors; for 64-bit GPU pointers, SPIR-V by hand, OpLoad and OpStore with the Vulkan memory model's make visible and make available (his two Compiler Explorer examples are in the drafts). Then wider: it is also about the CPU's view of something and the GPU's view of it staying in agreement. His rule, for all pictures: "when I say focus on something try to decolor other things as well" (now in the process notes). All in the video except the picture for the two views, which he wants to choose from four setups first: bench tab 19 (windows onto one thing; two address spaces; each looks at it; only the two views). What Claude decided, to be overruled: the first sentence of 53 gets a press of its own, where the lists go back to the start, so that the numbers come exactly at "run in order"; the example still plays again after the numbers (his direction of 25 Dec); in the second scenario each cache gets its copy of the empty list first, and blue's whole turn is one press; the two code cards stand one over the other, over the picture stepped back; the SPIR-V card leaves the scope operand out; the caches picture shrinks into a GPU box with its cores and GPU memory, and the CPU has only cores (nothing says RAM or VRAM). The line about the CPU keeping loads and stores coherent (from 24 Dec) is in none of his later texts: parked as the last line, beat 62.
- **26 Dec, notes on the caches part.** Erfan's: the dashed rect is one rect, there only while that part is spoken about, moving to the next point, "there is 2 at the same time right now which is wrong" (beats 47, 47b: one frame that goes from the threads to memory and is gone at 48); from 47b to 48 "I want the stuff to morph into their position and caches appearing", not a fade-out and fade-in (the cards and memory move, memory widening into its long row; then the boxes, the caches and the line appear); the two writes back to memory at the end of the example are a press each (51j blue's, 51k the other cache's over it; his sentence has no words for the first, so that press falls inside it); no slow movement of the blue list towards memory (it stays in its cache until 51j); GPU memory is a single row.
- **25 Dec, the caches in his own words, and the example.** Erfan wrote the part after "But why?!" himself, from the second of the three versions offered (drafts; script beats 46 to 54): an animation lied earlier, and this picture isn't the whole truth either, a bunch of threads and only one GPU memory that they all talk to; between the cores and the memory sit caches; "while this is not exactly how caches are laid out in a gpu, it's good enough of a representation" (which answers open question 2: a model, said to be one); the list doesn't only exist in GPU memory, copies of it sit in the caches. Then the example, which is his: blue reads the list, it is brought into the cache, blue inserts itself and writes it back to the cache; before that write is back in memory the next thread runs, reads the stale value, inserts pink and finishes; yellow shares pink's cache, reads the list, inserts yellow; a list with only yellow and pink is left. Then the same again in order ("we made sure all threads run in order ... but we still had the same flickering problem, because some writes didn't have the time to make it all the way back to gpu memory and some reads could read stale old data"), and a third aside: "So how do we fix this?", the sticky thinking "What can I do about it?". His edit to the picture, the same message: no L2 cache; pink and yellow have the same L1 cache, blue its own; many more cells in memory (one row of them: two were built first, and he asked for a single row); the copies in their full colours. All of it is in the video (beats 46 to 54). What Claude decided, to be overruled: a lane with a line between the caches and memory, which everything between them travels along; a read shown as a dot asking its way down before the list comes back; blue's write staying in its cache until the last press, where it goes to memory and the other cache's write lands over it (it was first drawn creeping along the lane all that time; Erfan: "I don't like the slow movement to the gpu of the blue list don't do tha[t]"); the colours and the copies going at "let's see where things go wrong" so the example starts empty. One sentence of his stops half way ("the idea is simple the closer the cache."): the script finishes it with his line of 24 Dec, marked to check. The line about the CPU (was beat 52) is not in the new text: kept as the last line, beat 55, until he says. The three versions of 46 to 52 left the script; two whole versions of the example and what it shows (50 to 54) are under his lines.
- **24 Dec, the lie in the animation.** Before 36, Erfan admits it: "something in this animation is a lie: I show all of the blue pixels inserting first, then all the yellow, and then all the pink. This is rarely what happens in the GPU." The inserts play again, a press each and without yellow's two groups (beats 35b to 35d); then the GPU's threads. At "rarely what happens" the inserts play once more with blue, yellow and pink going in mixed, all at the same time, again and again (beat 35e; Claude's idea, taken). Open: whether "But we have missed something important here" stays as well.
- **24 Dec, numbers in the lists.** A subtle 0, 1, 2 in the color lists: of the four designs on the bench's tab 16 Erfan picked B (in the slots, and on the entries too), and the video uses it from where the lists appear. The rays' hits are numbered 0, 1, 2 to match. The two lists filled from the rays are cleared before blue goes in (left there, they were stale data).
- **24 Dec, the lists and the threads, more notes.** Erfan's edits: the list is "sorted in the order we need to blend, and not in the order they get drawn. Let me show you what I mean"; blue's pixels "insert themselves into the first position". His request: yellow is described as pink was, with the two groups picked out (in front of blue: at the beginning; behind blue: at the end), and pink is kept simple ("Similarly for pink"). Beats 32, 32b, 32c, 33; pink's 33b and 33c are gone. A press of its own shows the threads picture empty and still before blue's threads (36b; blue is 36c). In the small camera view, lines and dots shrink with it, and a faint line with proper margins separates it from the cards.
- **24 Dec, the crossing part reordered.** The two blending orders (blue, yellow, pink; pink, yellow, blue) come right after the quads cross and before the rays, "just to show the audience that no matter the order of blending, this will look wrong" (beats 27b to 27h; they were 29b to 29h). Then the rays (28 to 28f). At "so what do we do" (29) the rays continue and the order of what each meets is shown; when the array shows up (30) those dots move to their places in it. The draw loop at 26 fades the quads in the camera view as well.
- **24 Dec, the pseudo code on the cards** (Erfan's choice): `list = load(x, y)`, `insert(list, me)`, `store(x, y, list)`.
- **24 Dec, after the count.** At the focus the camera view only comes down to the middle of the stage's height ("minimal movement"); the ray appears and the points and threads are highlighted and tied together. Then it gets smaller and goes to the left while the three threads grow into their cards, placed properly; the list sits in a larger "GPU memory" block like the one at the video's start, in place of the name `lists[x][y]`. This replaces the camera at the bottom centre.
- **24 Dec, Erfan's own start for the threads part** (his pushed edit): "But we have missed something important here: the GPU issues threads for every pixel each quad covers." Then the count, with "yellow covers 40, so it issues 40 threads for it". The openers offered below are not taken.
- **24 Dec, a round of notes.** Beat 34: no stepping up through resolutions; the colours fade quickly to the picture at its highest resolution, and the grid goes. Beat 35: the loop adds pink like blue and yellow, without picking out its two groups. Beats 36b to 36e: the pixels under the camera view show what the rasterizer gives, so they hold no lists and carry no title; the loop keeps running through "who fills in these lists?" (36), and its picture hands over at the start of blue's press. Beat 37: the pixels fade away as one thing, and the camera view, a bit smaller, comes to sit low and centred, where it stays. For every layout: the page is captured full screen for YouTube, so what is in focus is placed properly and nothing that matters sits under YouTube's overlays (now a rule in notes/video-process.md).
- **24 Dec, the picked threads.** They run once and finish (no loop), and the insert into the array is shown. At the focus the color arrays go (they only take up space when one pixel is looked at); then the other elements fade and "the thread thing" sits near the middle of the stage. The camera setup stays for now ("I don't want the camera setup to go away after 59"). The first GPU thread is followed: "Every thread reads its array, inserts itself to the right position, and then stores it back into memory", with a mini copy of the pixel's array inside the thread that moves down a line for the insert and is written back. Pseudo code, per location: `list = lists[x][y]`, `insert(list, my_color)`, `lists[x][y] = list` (Claude's wording of the middle and last lines; Erfan asked for something understandable). Beats 37 to 37e.
- **24 Dec, threads, third round.** Erfan takes approach B (by counting): "But we have missed something important here, who fills in these lists? The blue quad covers 28 pixels, so the GPU issues 28 threads for it, 40 for the yellow quad, and 28 more for the pink one, and all 96 of them could potentially run at the same time", synced with the animation, each quad's addition on its own press (beats 36b to 36e, with the numbers beside "GPU threads"). He does not want the quick question and answer ("who fills? the pixel shader": no curiosity, too quick to make sense), and is looking for a better start for this part (openers offered below).
- **24 Dec, threads, second round.** Erfan's second try at the lines: "But we have missed something important. Who fills in those lists? The pixel shader doesn't run once, the GPU issues a thread for every pixel a quad covers. So when the blue quad gets one thread for each pixel it covers, then ... and the ..., all could potentially run at the same time." He doesn't like the word "copy", and still doesn't feel good about it: other ways to approach it are wanted (see the ideas). On the picture: beat 34 ends at the highest resolution, correct and not blocky, the grid grown finer and faded away. From 36b the pixels are no output image (the threads are working: they are the color arrays), the camera view is in the picture, and the picked pixel shows there too: its ray and the three points where it meets the quads, the rest held back (no rectangles around those points: "the rect highlights here not needed"). From 37 to 37b it runs slower: every other thread fades away, then the three move into place.
- **24 Dec, threads.** After the loop: "But we have missed something important. The pixel shader runs a thread for each quad's pixel, so all blue quad pixels run in parallel to all the yellow quad pixels and the pink quad pixels." Of the bench's tab 4, Erfan likes 4B (the same code on each thread) and 4D (pixels to a pool of GPU threads), not 4A or 4C. His tentative direction: show how they all map to GPU threads running at the same time, then focus on a single pixel location and show something like 4B. Built that way as beats 36 to 37b. Still open, in his words: "I need to explain and show this better", and what to say exactly.
- **24 Dec, the blend and the loop.** On beat 34 the lists don't merge layer by layer: in every pixel at once the entries go together and the pixel's final colour appears in one go, and in the same move the image turns higher res (5 times: 80 by 45 pixels) with its grid. Beat 35: beats 30 to 34 again and again by themselves, like a gif, under "This is the idea behind most order-independent transparency algorithms."
- **24 Dec, evening.** Blended as they come in, the objects look wrong in either order: blue, yellow, pink, then pink, yellow, blue, each arrival on its own press (beats 29b to 29h). The image beside the 3D view is labelled, small: "output image", and "color arrays" while it holds the lists. Beat 34: the sorted lists are merged and blended in order into the final output image. On beat 25 the quads come down from the top, since the Lego pieces left upwards; on 22 and 23 the pieces come in at 3 times the artifact's speed.
- **24 Dec, the caches: which layout?** Erfan: the caches should be wider than the list; look at how NVIDIA draws an SM and do a similar layout; what shares a cache should have something round it, showing it is one execution unit; four ideas in a new tab before deciding. Bench tab 18 has them: A NVIDIA's floor plan (an SM is a box with its threads over its L1 cache; the SMs over the L2 cache; memory under it), B the tree the video has, with frames, C boxes in boxes (what is inside a box shares its cache), D the cores in their SM with the code above them. What the look-up found: NVIDIA's SM diagrams are floor plans, a column of bars and a grid of cores with "Shared Memory / L1 Cache" as a bar at the bottom of the SM; all SMs connect through one L2 cache, which NVIDIA's Nsight guide calls "a central point of coherency" (a fact the coherency part could lean on; read from a search result, not the page). Erfan picked A, the floor plan ("I like the first version let's use that"), with the grids inside the caches the same size and in the same place in every one: "it's ok if they are similar length and not representative of gpu. It's not like a full gpu memory can hold only a few color arrays anyways". The video uses it from beat 48. The same day he asked for more than one-line rephrases: three whole versions of beats 46 to 52 are in the script under his own lines (A close to his, B the picture was lying, C from load and store and why caches exist).
- **24 Dec, after "But why?!".** Erfan's next stretch (drafts; script beats 46 to 52): everything except the threads and their memory fades away; "This is where things start to get interesting, and GPU specific" (moved here from beat 43); the setup with a bunch of threads and the GPU memory is not the whole truth; GPUs and the cores within them have multiple cache levels, smaller but faster the closer to the cores; the list does not live in a single place, copies of it could live in each cache level; how that becomes problematic (examples to be written); on the CPU you did not have to worry, because CPUs keep your loads and stores coherent, on a GPU you handle it yourself or at least care about it. He asked for a better way to write it: one suggested wording a line is in the script. In the video: 46 to 49b are built; the cache levels at 48 were first Claude's picture, then Erfan's direction the same day: they are named L1 and L2 caches, and blue and pink have the same L1 cache (they are on the same SM, which is not named), yellow its own; 50 to 52 change nothing yet. A fragment he left unfinished ("GPUs have multiple cache hierarchies and you") is in the drafts only.
- **24 Dec, the lock, shown how?** Erfan: "looking for more ideas with the locks, open a new tab. maybe a single icon for a thread and locks unlock as each thread reads. something easily understandable." Bench tab 17 has four ways side by side, on the three cards as the video has them: A a padlock on every thread, open for the one whose turn it is (his idea); B a padlock on every way into memory; C one padlock on the list, shut in the colour of the thread that holds it; D one key, handed on. Erfan's verdict: he liked C, but it is misleading, as if it locked the memory; he liked A, but that is not how locks work; not the key at all; not B, because the lock should sit inside the threads, not in memory. "I think I like the original lock thing": the video keeps the two icons after the lock's two lines, now the same size and drawn so that nothing shows through them. In the asides the code is traced too: at random in the first (40b), and in order under the lock in the second, blue, pink, yellow and round again (45). The same day: the castle stands still in both asides ("the camera shouldn't move or orbit").
- **24 Dec, a round of notes on the lists and the threads.** Erfan's, all in the video: pink is explained in two groups again, like yellow (beats 33, 33d, 33e; the words are his from the first dictation, after "Similarly for pink"); the mixed loop goes to its next iteration without waiting for the entries to settle (35e); the lines from the ray to the picked threads are curved, dashed arrows, none along the ray (37); yellow's card is at the far right in every threads picture, so the threads are not in front-to-back order and yellow inserts in the middle (the lock walk goes blue, pink, yellow, and the narration with it); the sticky draws 2.5 times as fast (40), and at the next press its cloud reads "This is a classic race condition" (40b); in the aside the code walk is gone: the connections to memory light in random order and the list flickers between one, two and sometimes three entries, always in order (40b); the lock gets a lock and an unlock icon at "This is where things get interesting", with "In theory this should've fixed our flickering, because access to the list is limited to only 1 thread at a time" (43), and the walk again, a press a step: "Blue would read, insert, write..." (44 to 44i); then "But we still get the flickering", a second aside with the sticky thinking "But why?!", the lock there and the list still flickering, the castle again (45). The step-by-step walk replaces the one-press-per-thread walk (beats 42b to 42d went, after Erfan's "why am I seeing repeat of what happens?"; Claude had first put it after). Claude's readings, for Erfan to overrule: the second aside is one press; the flicker under the lock has the threads strictly one after another, each sometimes reading a list older than the one just stored.
- **24 Dec, the race, the aside, the lock.** Erfan's lines for beats 37 to 43 (drafts): the three threads that map to a single pixel; the blue thread reads the list, inserts, writes it back; nothing stops all three from reading the empty list, inserting themselves first and storing, and a list with a single element is left; "a classic race condition"; an aside where "this is nothing new" is what you might say, and where the camera setup turns into the flickering castle next to the race playing as if a gif; "we fixed that and still had the flickering"; the fix was a lock around the three lines (`beginPixelLock()`, `endPixelLock()`), blue, then yellow, then pink; "this is where things get interesting, and GPU specific". All of it is in the video (beats 37 to 43). Claude's choices in the build, for Erfan to overrule: the aside is the first aside's form (the picture goes into a card); inside it the threads get smaller to give the castle room; beats 39, 41 and 43 change nothing; at the lock the two waiting cards step back while one thread is inside. Erfan's notes on it, the same day: the thought is "this is nothing new" in a cloud over the sticky, not the whole card; and the race in the aside has a turn where one thread reads what another inserted, so two are left in the end (it comes first, then the three-at-once race). "But we have missed something important here:" (beat 36) went, on his "yes please": the lie in the animation leads into the threads now. Its number is not used again.
- **24 Dec, later still.** A list for every pixel (script beats 29 to 33c, in the video): the objects blended as they come in, in both views; then a list in every pixel of the screen; blue and yellow insert; pink goes to the beginning for the pixels where it is in front and to the end for those where it is behind, each group picked out in turn. Notes on what was built: on beats 22 and 23 the pieces appear at 1.5x with the orbit held until they are in; on 25 the pieces leave twice as fast, the quads come in one by one through the camera's own view, the pixel grid comes over the whole stage, and the view moves away to show the camera. The video has a beat counter in the lower left corner (I).
- **24 Dec, later.** Script and animation directions go straight into presentation mode from now on (the process notes have the rule). The castle is drawn in the page with WebGPU, by a port of only the parts of the Lego artifact that the video shows; the camera is driven by the beats. Erfan records everything in the page and cuts nothing in. The cold open is the castle with the camera orbiting; it carries on in its card until 9b zooms into it. In the three quads, the image has its pixel grid again, and the crossed quads all meet in the same place. In the video: beats 1 to 28f, every press of the script.
- **24 Dec.** The transparency section's direction, as narration and animation guides (drafts; script beats 9b and 20 to 28f). The left card enlarges and the castle remains. The camera orbits the castle, with no flicker and no MLAB: those are for the cold open only. Then the Lego artifact's own animations: random order, sorted back to front, the sort frozen and seen from the other side. Then the pieces move up, each on its own, and three quads (pink, yellow, blue) come in, evenly spaced: drawn back to front, with the image on the right; they go into each other and form a cross; a ray from one pixel and then another, stepped by hand. On the bench: Three quads (tab 13) and the Lego artifact, live (tab 14).
- **23 Dec.** The transparency section is thought out (dictation in the drafts; steps in the flow at the end of script.md): a see-through Lego structure, also in the cold open; sorted back to front and why that isn't enough; four pieces of glass going through each other; a synced view of the screen with an array per pixel. Erfan's own artifact has the Lego scenes: "MLAB without an interlock", slug bb735cd4-a6a8-44ca-8b2e-d8dd53abccb8 (live WebGPU; brick models; MLAB with and without the interlock, sorted, frozen sort, random order, exact per-pixel sort; a loupe and a flicker map).
- **23 Dec.** "I'm not going to teach you these two algorithms in too much detail" opens Part 2, in Erfan's words. It needs a good bridge into the first example (three are offered under beat 9).
- **23 Dec.** Beat 5 keeps Erfan's wording (see the facts below).
- **23 Dec.** The examples of beat 6b: Erfan will find them and fill them in later. Not a priority.
- **23 Dec.** More time on order-independent transparency, without rushing to coherency: the focus is on this one example, and then that knowledge is mapped onto the others. Part 2's first draft (old beats 10 to 18b) is out of the script and kept in the drafts; its bench scenes stay.
- **23 Dec.** The intro says what the video is for (beats 8f to 8h): a better mental model of GPU memory and communication through it that doesn't break; what memory order and memory coherency mean; the patterns where atomic operations synchronize and hand over other data, and where they break.
- **23 Dec.** The first few minutes have one job: make the viewer as curious and as eager to learn as possible.
- **21 Dec.** The outline up to coherency (sections C to L).

## Facts to stay true to

Erfan won't say on video what didn't happen. Check every line and every picture against these.

- **The prefix sum: the tests were fine; the code wasn't.** Nothing was seen to fail. Never say or show, as something that happened, that its results were wrong or changed from one run to the next. What could go wrong may be shown later, as what could.
- **The transparency bug was seen:** pixels flickering.
- **The two algorithms are not taught in too much detail.** No interlock internals, no rasterization. Most parts are skipped, to get to fragments reading and writing memory.

## The flow

Erfan reads and reorders the flow at the end of `script.md` ("Not in the script: the flow"). That list's order wins; this table follows it and adds what exists on the bench.

| | Section | What the viewer leaves with | Script | Bench scene | Status |
|---|---|---|---|---|---|
| A | Cold open | Curiosity: two things working, no words. | 1 | Transparency, Chained scan | in the video |
| B | The same conversation, twice | Two unrelated bugs, one cause: GPU memory. It applies to any algorithm where threads talk through memory; what the video is for. | 2–8h (reworked 23 Dec: 6 to 6c and 8f to 8h are new; 7 is gone; "not in too much detail" moved to 9) | | in the video up to 5; from 6 on the page still plays the earlier beats, to rebuild once the text settles |
| C | Transparency: why | Blending depends on the order things are drawn in. Order-independent transparency makes it not. | being rewritten; first draft (old 9–13c) in the drafts | Blending order | to rewrite, on the bench |
| D | Transparency: the trick | Don't draw. Keep a list at the pixel, sorted near to far; draw once at the end. | being rewritten; first draft (old 14–18b) in the drafts | Transparency, "Straight into the array" | to rewrite, on the bench |
| E | Fragments are threads | Each object's fragment at this pixel runs as its own thread on the GPU, and they all touch the same array. | to write | Transparency, "Threads, one at a time" | to write, on the bench |
| F | The flicker, and the guess | The bug. The viewer is given enough to guess: a race, threads that aren't synced. | to write | Flickering pixels; Transparency, "Threads, all at once" | to write, on the bench |
| G | Not a race | "A great guess, but not what happens here." The fragments take turns (fragment shader interlock): 1 reads and writes, then 2 reads and writes and inserts itself, and so on. No details. | to write | Transparency, "Threads, one at a time" | to write, on the bench |
| H | Still flickering: half of the story | Order is taken care of, and a piece is still missing. The setup goes to the left under "order"; a question mark fills the right, then the whole window. | to write | Half of the story | to write, on the bench |
| I | The wrong mental model | The array doesn't live in one place. GPU memory is a hierarchy: threads in groups, caches at several levels. | to write | Memory model | to write, on the bench |
| J | Why caches | The same reason as on the CPU: what is used often is kept close, so it is fast to reach. | to write | none yet (an idea below) | to write |
| K | "CPUs are the same, and I never had this problem" | Why this bites on the GPU and not on the CPU. | to write | none yet (an idea below) | to write |
| L | Coherency | A write can sit in a cache and not be broadcast. A read can be of stale data. How to teach it is open. | to write | Coherency | to write, on the bench |
| M | Memory order | What "memory order" means. From the goals of beat 8g; what exactly it covers is an open question below. | to write | | to write |
| N | Atomics | The patterns where atomic operations synchronize threads and hand over other data, and where those break. From the goals of beat 8h. | to write | | to write |
| O | Onto the others | What was learned on the one example, mapped onto the others: the prefix sum, and the examples of beat 6b. | to write | Chained scan | to write |
| P… | After that | Erfan will write these. The order of M, N and O is a guess. | | | not known yet |

## Set up earlier, not paid off yet

Things the video has already promised or shown. Each needs a place after L, or a decision to drop it.

- **The second conversation.** Part 1 says there were two co-workers. The prefix sum hasn't come back since beat 5. In the cold open its second block "waits, reading the cell again and again": that is a read that may never see the write.
- **The fix.** What the co-workers actually changed. Is it in this video?
- **"Performance and correctness"** (beats 8d, 8e). The flicker is the correctness half. The performance half could be J, the caches, or the cost of asking for coherency.
- **The memory module** of beat 8b, "GPU memory" as one strip of cells. It is the picture I says is wrong.
- **The cold open.** Played again at the end, the viewer can now read it.
- **The examples of beat 6b.** "It applies to any other algorithm": once named, they are owed a moment in O.
- **The picture of beat 6c,** if it is kept: threads over one strip of memory, as the common theme. Section I is where it is said to be wrong.

## Open questions for Erfan

- **The flicker after the cold open.** MLAB and its flicker stay on in the castle's card through the intro and stop when the video goes into the castle (9b). Or should they stop at beat 2, when the first word is said?
- **The image beside the three quads, once they cross.** As drawn object by object (pink on top everywhere, wrong on one side), or as it should look (a seam down the middle)? The bench has both; it opens on the first.

1. **The interlock's name.** Which one goes on screen? Direct3D calls it rasterizer ordered views, Metal raster order groups, Intel shipped it first as PixelSync, AMD's hardware name is primitive ordered pixel shading, and OpenGL and Vulkan say fragment shader interlock.
2. **How literal is the cache picture?** Answered 25 Dec, in the narration itself: "this is not exactly how caches are laid out in a GPU, it's a good enough representation". A model, said to be one.
3. **One flicker or two?** Is the flicker shown at F, before the interlock, the same picture as the one that remains at H?
4. **Two objects or four** through D to G? Part 2's walk-through starts with yellow and blue.
5. **Where does the prefix sum come back,** and how much of it?
6. **Is the fix in this video,** and at what level? Answered 26 Dec: yes, briefly: `globallycoherent` in HLSL, and OpLoad and OpStore with make visible and make available in SPIR-V. Atomics are still open.
7. **Does the intro name coherency?** Beat 8g does. The first draft said "I don't want to say it out loud yet".
8. **"Memory order" in beat 8g:** the order the threads touch memory in (the "order" of G and H), or the ordering rules of atomic operations (acquire, release)?
9. **Beat 7's bullets:** their line went out with the "great excuse" sentence, so the beat is out of the script. Gone for good, or back with new words?

## Ideas (Claude's; take any or none)

### The script as of beat 52 (offered 24 Dec, when Erfan asked for ideas; none is in the script)

Since then (25 Dec) Erfan wrote the example himself, so the third idea below is settled his way, and the line about the CPU is beat 55 now. The second and the fourth still stand: his new ending asks "So how do we fix this?", which the fix would answer.

- **Pay off the promise at "But why?!".** Beat 8g promised "why doing everything in the right order still isn't enough". Right after the lock walk and "But we still get the flickering" is where that comes true; saying it back in the same words ("we did everything in the right order, and it still isn't enough") lets the viewer feel the promise kept.
- **Let beat 52 answer the first aside.** At 40 the viewer thinks "this is nothing new, we have the same thing with CPU threads". "On a CPU you never had to worry about this" is the answer to exactly that thought. Bringing the sticky and its cloud back for a moment, or one clause ("remember 'this is nothing new'?"), ties the two together.
- **Two tiny stories are enough for the examples (beat 51).** Both are on the bench already (tab Coherency), with the same three threads: a store that stays in its thread's own cache, so the next thread through the lock loads an empty list from memory; and a thread that loads its own old copy although memory has changed. Then the same run made coherent, and the pixel right.
- **End the caches part with the fix, in one line.** "You need to handle that yourself" leaves the viewer asking how. What the co-workers changed (the outline's open question 6), even as a single sentence, closes the story; and a minute on the prefix sum after it pays off the second conversation, or Part 1 says less about it.

### The intro, after the edits of 23 Dec

What works: the first four lines are a mystery. Two problems, one conversation, something about memory that caught both of them off guard. Beat 4 names what was seen. Beat 5 says what the other conversation was about, and no more than is true. And focusing on one example, then mapping it onto the others, is the right plan, worth saying out loud.

Where the curiosity leaks:

- **A minute about the video.** The hook, beats 2 to 5, is about 100 words, some 40 seconds. Then 6 to 8h are about 150 words, close to a minute, in which nothing about the mystery moves: it applies to other algorithms, the common theme, why I'm excited, my goal, I'll show you, also show you. That is where a viewer who came for the mystery leaves.
- **The goal names the culprit.** "Memory order and memory coherency" (8g) tells the viewer what is behind section H's question mark, ten minutes before it appears.
- **The thesis three times.** "How their algorithms were using GPU memory" (3), "threads… communicate with each other through GPU memory" (6c), "safe memory communication" (8f). 6c says it best; once is stronger.
- **Small ones.** "Neither of them saw coming" and "caught them off guard" (3) are the same thing. "Show you… also show you" (8g, 8h) is a table of contents.

Corrected: an earlier note here said "not here to teach you these algorithms" clashed with teaching one of them at length. It doesn't: the video skips most of each algorithm. The sentence now opens Part 2 in Erfan's words, and what it needed was a bridge.

What could be added:

- **"The tests were fine, but the code wasn't."** Erfan's own sentence, and the most curious true thing about the second bug. Offered under beat 5, if he wants it said.
- **No bug to look at for beat 5.** An earlier idea here was to show the scan's numbers coming out wrong, the way beat 4 shows its flicker. That never happened, so it has no place in the intro. Later, in O, what could go wrong can be shown as what could.
- **Examples at 6b, said in one breath,** each a small looping card. Erfan will pick them; the GPU-Driven Anything video's scenes are there to reuse.
- **6c's picture as a plant.** Threads over one strip of memory, drawn as "what all of these have in common". Section I comes back to exactly this drawing to say it is wrong.
- **Words as rewards.** "Order" arrives at G and H, "coherency" takes the question mark's place at L, atomics after that. In the intro, atomics can be teased without a spoiler: "patterns that look safe, and where they break".
- **If it is still long:** the line about the hardware (beat 8) could wait for sections I and J, where the hardware is on screen and "how fast" and "correct at all" pay off.

Erfan took some of these into the script on 23 Dec; the rest stay here as ideas.

### A gentler way into order-independent transparency

- Two quads before four. With two, swapping the order already changes the overlap's colour, and there is less to hold in your head. The other two can join once the idea has landed.
- Say once, with numbers, why the order matters: half-see-through blue over yellow is mostly blue; yellow over blue is mostly yellow. The one drawn last is on top, whatever its distance.
- Give the trick a picture people know: a waiting list at the pixel. Nobody paints; each object signs the list, which is kept sorted near to far. When everyone has signed, the pixel paints the list from far to near, once. Two phases, collect and then resolve, each with its own pause.
- Play one whole walk-through slowly, objects one at a time with no threads, right up to the resolve, and stop on the finished pixel. Only then ask: "but on a GPU, these objects aren't drawn one at a time, are they?" That is where the threads come in, and coherency becomes the next question instead of a rush.
- A short recap before moving on: "don't draw, take notes; keep them sorted; draw once at the end".

### Ways of showing the transparency section (built 23 Dec, on the bench's first five tabs)

Erfan asked for really different ways of sending each message of sections 3 to 7 of the flow, to find the best one. Twenty are on the bench, lettered; the README lists them. None is in the script. What each tab is for, in Erfan's words:

- **Why order matters** (flow 3): the motivation for sorting at all.
- **Order per pixel** (flow 4): "how the order in those pixels are different".
- **An array per pixel** (flow 4): "for each screen pixel, you hold an array", with "a synced view of the screen".
- **Fragments are threads** (flow 5): "the 4 drawn objects on a single location map to 4 different threads"; it doesn't run once.
- **Race and lock** (flow 6 and 7): "they might read the same empty array, insert their own, and then try to write it back".

Claude's picks, for Erfan to overrule:

- Part 1: A to state it; C beside the Lego demo, because it shows why the model looks inside out once the camera has moved.
- Part 2: A, the shortest proof that no draw order works, then D for four sheets.
- Part 3: C for the idea (keep, then blend), then A, the synced view Erfan asked for.
- Part 4: C to get from the screen to four threads on one pixel, then B.
- Part 5: A; D is the same with people in it.

Parts 4 and 5 each have a timeline (4A, 5B) and a code view (4B, 5C): picking the same one in both carries one picture from "four threads" into the race. Threads, pixels and arrays look the same in every way, so ways can be mixed.

Not built: anything with the Lego model itself (Erfan's own artifact has it), and the flicker on these pictures.

### A thread for every pixel a quad covers (offered 24 Dec; not in the script)

Three ways to approach the lines, each with the order of pictures it asks for (Erfan's words where he has them; no "copy"):

```text
A. From one pixel, then all of them (the focus comes first, the pool after)
But we have missed something important. Look at this one pixel. Three quads cover it, so the GPU issued three threads for it: one for blue, one for yellow, one for pink. And nothing makes them take turns. Now that is true for every pixel on the screen.

B. By counting (the pool as it is, with a number going up beside it)
But we have missed something important. Who fills in those lists? The pixel shader, and it doesn't run once. The blue quad covers 28 pixels, so the GPU issues 28 threads for it. 40 more for the yellow quad, 28 more for the pink one. And all 96 could potentially run at the same time.

C. Against the loop you would write (first one pixel at a time, then all at once)
But we have missed something important. On a CPU, I'd fill those lists with a loop: one quad at a time, one pixel at a time. The GPU has no such loop. It issues a thread for every pixel a quad covers, and all of them could potentially run at the same time.
```

Ways to start this part, offered 24 Dec after Erfan took B (each leads into "The blue quad covers 28 pixels, so the GPU issues 28 threads for it..."):

```text
1. Bring back the flicker (it pays off the cold open; the castle is on the screen again for a moment)
So that's order-independent transparency. Except, run it on a real GPU, and you get this. The lists are right. What's wrong is who is filling them.

2. Admit the animation lied (it turns the loop he has just shown into the setup)
One thing in that animation was a lie. I showed blue going in, then yellow, then pink, one after the other. The GPU doesn't wait like that.

3. Ask for a guess
Quick question: to draw these three quads, how many threads does the GPU run? Not one. Not three.
```

Other ways to show it:

- **From the shader.** Show the pixel shader once, as its three lines; then it lands on every pixel of the blue quad, and those are what fly to the threads.
- **A count.** Beside "GPU threads", a number that goes up as the dots land: 28, then 68, then 96.

### The whole video

- **Three suspects.** The flicker is a whodunnit with three suspects, and each part clears one: the order things are drawn in (cleared by the sorted list), threads racing (cleared by taking turns), and the third one behind the question mark. A small board with the three, two crossed out, makes H's question mark the third suspect and gives the ending its recap for free.
- **The same two characters throughout.** Yellow, drawn first, and blue, in front of it, from the walk-through on: in the race, the turns and the coherency demo. The last demo is then the very insert the viewer already knows, failing for a new reason: blue never sees yellow.
- **Let each guess play out before it is ruled out.** At F, show the race actually happening and losing entries, then say why it can't be that. A guess that was seen working is remembered; one that was only named isn't.
- **A breath after every idea.** One beat where the picture loops and nothing new arrives, before the next "but".

### Section by section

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
- **After L, the prefix sum in one minute.** "Remember the second conversation?" The second block reading the first block's total is a read that could be stale, in a loop: it could wait forever, or add an old total. Said as what could happen: in Erfan's case the tests were fine (see the facts above). Same cause, second example.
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
