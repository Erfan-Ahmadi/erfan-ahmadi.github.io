# GPU memory video: script

Each numbered beat is one key press in presentation mode (<kbd>→</kbd> next, <kbd>←</kbd> back, <kbd>Space</kbd> pauses every animation, <kbd>R</kbd> replays the beat). A press does one small thing; what it starts plays on its own, and what loops keeps looping until the next press. A marker like `[2b]` in the narration is where that press falls. The beat's first press falls on its first word.

How to read a beat:

- `[...]` after the number is the animation, in Erfan's words. `[Animation: to fill in.]` is a place for Erfan to describe one. Its press is in the video all the same, and changes nothing yet, unless a `Built:` note after it says what the page does there for now (a step the next animation needs).
- `>` is the narration, in Erfan's words. `(to be written: ...)` is a note from the draft where the words don't exist yet.
- `Suggested:` is a wording offered and not accepted. It becomes part of the script only when Erfan moves it into the `>` line.

The drafts, word for word, are in script-drafts.md.

## Cold open: before the first word

**1.** [Plays by itself, before the first word, with no explanation. Left: the castle, the camera orbiting around it. The flickering and MLAB are only here, in the cold open. The castle carries on until we zoom into it. Right, on a card: the chained scan, as a network. Two blocks scan in parallel, then the next block waits and adds the previous results in a pass underneath.]
> (no narration)

## Part 1: the same conversation, twice

**2.–2c.** [Animation: to fill in.]
> Recently at work, I was helping [2b] two people on my team with [2c] two problems that had nothing to do with each other. Or so it seemed.

**3.–3c.** [Animation: to fill in.]
> Because I ended up having almost the same conversation with both of them. It came down to how their algorithms were using [3b] GPU memory, and to [3c] something about that memory that caught both of them off guard.

**4.–4b.** [Animation: to fill in.]
> One was about order-independent transparency, [4b] and a weird flickering bug he had run into.

**5.** [Animation: to fill in.]
> The other was about getting consistent, correct results with a global prefix sum on the GPU.

**6.** [Aside.]
> And it isn't just these two. The conversations I had with them apply to any algorithm where many threads read and write the same memory.

**6b.** [Erfan: naming examples and showing their animations here, to see it applies to more. To fill in later.]
> (to be written: the examples, by name.)

**6c.** [Animation: to fill in.]
> What they all have in common: a lot of threads, running at the same time, talking to each other through GPU memory.

**8.–8e.** [Animation: to fill in.]
> I'm particularly excited about this one, because it's one of those cases where knowing more about [8b] the hardware [8c] pays off directly in the programs you write: in [8d] how fast they run, and in [8e] whether they are correct at all.

**8f.–8h.** [Animation: to fill in.]
> My goal in this video is to give you a better mental model of GPU memory: one that lets your own threads communicate through memory without breaking the way ours did. [8g] On the way, we'll see why doing everything in the right order still isn't enough, [8h] and later I'll show you a few patterns with atomic operations that look safe, but could break if not careful.

## Part 2: order-independent transparency

**9.–9b.** [We enlarge the left card and the other examples fade away, and the castle thing remains, when I say we're choosing order-independent transparency.]
> I'm not going to teach you these algorithms in detail; that's not the goal here. [9b] But we do need an example to work with, so let's take the more visual one: order-independent transparency. It's easier to build an intuition with this.

(Beats 10 to 18b were the first draft of this part. They are in script-drafts.md, and their numbers are not used again.)

**20.** [The camera is orbiting around the castle. No flickering and no MLAB yet: that was only in the cold open.]
> When we say transparency, we simply mean we want to render stuff that you can partly see what's behind them, like these colored glass pieces of legos here.
Suggested: By transparency, we simply mean rendering things that let you partly see what's behind them, like these Lego pieces made of colored glass. (the single sentence you asked for)

**21.** [Animation: to fill in.]
> It looks like a simple ask, but it's usually challenging to get right.

**22.** [The random order animation in that artifact. Played at 1.5x the speed, then 2x faster again, and the orbit freezes until the pieces are done.]
> For example, traditionally in computer graphics, if you drew these Lego pieces in the wrong order, you'd get a weird look, where you can't tell the inside of something from its outside.

**23.** [The sorted back to front animation. Played at 1.5x the speed, then 2x faster again, and the orbit freezes until the pieces are done.]
> That's why one way to fix this was to sort them from back to front, depending on how far something is from the camera.

**24.** [Freeze, and go look from the other way around.]
> And if you didn't sort every frame, you'd get these weird looks again. But that's not the only problem with sorting objects.

**25.** [Move the Lego pieces upwards in a cool animation, the Lego pieces individually moved up, 2x faster than it was. Bring our 3 quads (pink, yellow, blue), evenly spaced, into the scene: they show up first, one by one, coming from top to bottom (because the Legos faded away to the top), and not as if they're part of two different scenes. Once they do, a grid shows up fullscreen, and we move away, seeing the camera (which we were viewing from a moment ago).]
> Let me show you a simpler scenario.

**26.** [Eventually towards something similar to way 2C on the bench, worked on more: a camera instead of the eye; the image plane and everything else is cluttered. Start with the quads evenly spaced, and drawn one at a time from back to front with respect to the camera. Maybe the final image on the right, similar to 2B, synced with the camera view, but higher-res, not pixelated. Maybe the image plane also transitions, duplicates and morphs into that output image on the right. When they appear they are highlighted, and they should also fade in and appear in the camera view.]
> Here everything looks fine,

**27.** [The 3 quads go into each other and form a cross shape thing.]
> but as soon as your objects start intersecting, or going inside each other, there is no one correct order.

**27b.–27h.** [These come before the rays, just to show the audience that no matter the order of blending, this will look wrong. I navigate as they come in: each object fades in on its own press, synced in both views, the screen and the 3D view. Above the image on the right, written small: "output image". Built: 27b clears the objects away first.]
> If you blend them as they come in, they'll look wrong no matter the order they come in: [27c] blue, [27d] yellow, [27e] pink, or [27f] pink, [27g] yellow, [27h] blue.

**28.–28f.** [The ray moves forward step by step as I name the colors, similar to 2C, but the steps controlled by me.]
> A pixel here sees pink first, [28b] then yellow, [28c] then blue. [28d] But a pixel here sees blue first, [28e] then yellow, [28f] then pink.

**29.** [Continue the rays here, and show the order.]
> So what do we do when every pixel needs to blend the colors in a different order?

**30.** [Then move them to their place in the array, once the array shows up. When the image transforms into the array thing, the small writing above it says "color arrays". A subtle 0, 1, 2 is written in these color lists: in the slots, and on the entries too (design B on the bench). In 29 to 30 the camera setup becomes empty after the colors move to the per-pixel array: it should remain, and be consistent with what's there on the color array. Built: the screen grows and the 3D view makes way, an empty list comes into every pixel, and the rays' numbered dots go into their two pixels' lists. The three objects and the two rays stay in the camera view: the lists hold all three colors, for those two pixels.]
> The solution is simple: instead of blending objects as they come in, for each pixel we keep a list, and we make sure that list is sorted in the order we need to blend, and not in the order they get drawn. Let me show you what I mean.

(Beats 29b to 29h became 27b to 27h; their old numbers are not used again.)

**31.** [Animation of what is said. Built: the two lists filled from the rays are cleared first, so that no stale data shows; with them the two rays, yellow and pink go from the camera view, which keeps blue: what the lists are about to hold.]
> Blue pixels show up and insert themselves into the first position in the list,

**32.–32c.** [Describe yellow like we did for pink, and explain it: highlight the ones that insert differently, and everything. For these two scenarios, highlight the pixels I'm talking about and grey out the rest, to focus on what I'm saying. At 32b and 32c, and similar animations after, the section for the pixels we're highlighting is also highlighted on the camera setup on the left, on the geometry itself. Built: at 32, where a pixel's list is still empty, yellow goes straight in. At 32b and 32c the part of the yellow quad that the picked-out pixels see is picked out on the quad in the camera view, a patch a pixel.]
> and when yellow shows up... [32b] for some pixels it inserts in the beginning, where it's sitting in front of blue, [32c] and for others it inserts itself at the end, where it's sitting behind blue.

**33.–33d.** [The pink one should also say something, and show something similar to specializing for yellow: highlight the pixels I'm talking about and grey out the rest. 32e is a bit unnecessary, remove it. Built: Claude read "32e" as 33e, pink's second group (there is no 32e). It is no press any more: at 33d the pixels where pink is in front are picked out and it goes to the beginning, and then, on the same press, those where it is behind everything, and it goes to the end. On the pink quad in the camera view the same two parts are picked out in turn.]
> Similarly for pink: [33d] for some pixels it inserts in the beginning, where it's sitting in front of the others, and for others it inserts itself at the end, where it's sitting behind everything else.

(Beats 33b and 33c were pink's two scenarios, which are yellow's now; 33e was pink's second group. Their numbers are not used again.)

**34.** [Blend, and turn the array into the final image. It should just go together, and the final color appear at once, rather than incremental merging. It should render as highest resolution: not step by step increasing resolution, it fades to the highest resolution quickly, and the grid fades away. I don't want it to look blocky, I want it to look correct.]
> Once we have the sorted list, there is nothing left to merge it together and blend in order to get the final output image.
Suggested: Once we have the sorted list, there is nothing left but to merge it together and blend in order, to get the final output image. (I read "nothing left to" as "nothing left but to")

**35.** [A looped animation of things from 46 up to 52 (beats 30 to 34), but playing like a gif or something. It shouldn't do the pink left and right specialization: pink is added like the others.]
> This is the idea behind most order-independent transparency algorithms. I have to admit, something in this animation is a lie:

**35b.–35e.** [Again navigable: blue, then yellow, then pink, without the yellow specialization. At "rarely what happens", the three inserts play once more with blue, yellow and pink going in mixed, all at the same time (Claude's idea, which I took). The loop goes to its next iteration much faster: it doesn't need to wait for the pixels to settle in the array locations. Built: at 35b the loop's lists first go and come back empty; the mixed insert plays again and again until the next press.]
> I show all of the blue pixels inserting first, [35c] then all the yellow, [35d] and then all the pink. [35e] This is rarely what happens in the GPU.
Suggested: It shows all of the blue pixels going in first, [35c] then all of the yellow, [35d] and then all of the pink. [35e] That is rarely what happens on a GPU.

**36b.–36f.** [Synced with animation. 36b is a beat that shows nothing and is frozen; then blue things appear. I need to navigate each quad's addition to GPU threads: show them how they will all map to GPU threads running at the same time (I like 4D). It won't be the output image anymore, because the threads are working, and we shouldn't even have a color array thing here: it's showing the rasterizer's output, so no array inside the pixels and no "color arrays" title. I also need the camera view as well. Built: at 36b the loop's picture goes and comes back as the camera view, the pixels and the GPU's threads, empty and still.]
> The GPU issues threads for every pixel each quad covers. [36c] The blue quad covers 28 pixels, so the GPU issues 28 threads for it, [36d] yellow covers 40, so it issues 40 threads for it, [36e] and 28 more for the pink one, [36f] and all 96 of them could potentially run at the same time.

**37.–37b.** [Then I will make them focus on a single pixel location, and show something like 4B: focus on a few of the threads. After the count, the camera gets centered vertically (minimal movement), the ray appears, and the stuff gets highlighted and annotated: I want to see the pixel in the camera view, the intersection of the ray and the quads, and other stuff fades away a bit. The pixels just take up space here, so they fade away altogether. At 37b the camera gets smaller and goes to the left, and the threads become larger, placed properly; it runs slower: every other thread fades away, and those three move in place. Instead of lists[x][y] we write GPU Memory, or show something larger like one of those GPU memory things at the beginning, with the list in it. The lines from the ray to the threads curve a bit, have an arrow head, and are dashed; none goes along the ray, which it has nothing to do with. In all the threads visualizations yellow is at the far right, not in the middle: the threads aren't necessarily in the order of front to back at this pixel location, and yellow will insert in the middle.]
> Let's focus on the three threads that map to a single pixel. [37b] These three threads want to insert their color to the same array, because they map to the same pixel.

**37c.–37e.** [Focus on the first GPU thread. These threads will run once and finish, not like a gif. We need to show how they insert into the array. The pseudo code shows it's per location: `list = load(x, y)`, `insert(list, me)`, `store(x, y, list)`. At "reads its array" we show the pixel array getting a mini copy inside the thread. At "inserts itself" it goes to the next line, and the copy moves down and shows the insertion. At "stores it back" the copy is written back.]
> Here the blue thread reads the list, [37d] inserts, [37e] and writes it back.

**38.–38c.** [Animations playing for these. Built: at 38 memory is emptied again first; at 38c the three store one over the other.]
> But there is nothing that stops these threads from reading the empty list, [38b] inserting themselves to the first position, [38c] and storing the result, and what you get left with is a list with a single element inside.

**39.** [Animation: to fill in.]
> This is a classic race condition, when data shared between multiple threads is not protected and the accesses aren't ordered.

**40.–40b.** [Aside: the sticky with a cloud thought appears. The thought is "this is nothing new", not the whole card. The sticky is drawn 2.5 times as fast. At 40b the sticky cloud reads "this is a classic race condition", and the camera setup on the left turns into the castle, flickering inside the aside. Instead of walking through the code step by step, light the connection to memory in random order and make the list inside the GPU memory flicker: 1, 2, sometimes 3 objects. The list is always ordered in that flickering, but which items are in there is random; make it look genuine. The code also gets traced and highlighted for each thread, in a random fashion. Built: as in the first aside, the picture goes into a card. The flicker is a real race played fast: a thread's store puts what it read, with itself, over what is there.]
> "This is nothing new", you might say here. [40b] "This is the exact reason the flickering appears: this is exactly why you're getting flickering, the race condition. And it's nothing new: we have the same thing with CPU threads and the memory there."
Suggested: "This is nothing new", you might say here. [40b] "This race condition is exactly why you're getting the flickering, and we have the same thing with CPU threads and their memory."

**41.** [Animation: to fill in. Built: the aside stays, the castle still flickering in it.]
> Yeah, you're correct, but we fixed that and still had the flickering. How did we fix that?

**42.** [The pseudo code adds a different color thing around the code: beginPixelLock() and endPixelLock(). Built: the aside closes and memory is empty again.]
> We basically added a lock around this process, so that only one thread accesses the array at a time.

**43.** [Add a lock and unlock icon: the original lock thing, with the icons the same size. After the pixel interlocks are there, I want the numbers and arrows to show up as well. Also, when something is disabled or greyed out, I want it to have a lock picture on it. Built: once the icons are there, a large 1, 2, 3 comes in over the three cards, one after the other, with an arrow from each to the next; in the walk that follows the number of the thread whose turn it is stands out and the arrow is drawn over as the turn passes. From here on, wherever the lock is in the picture, a thread's card that is greyed because another thread is in the lock wears a shut padlock (Claude's reading of "something disabled": the threads; nothing else that is greyed gets one).]
> In theory this should've fixed our flickering, because access to the list is limited to only 1 thread at a time.

**44.–44i.** [Continue what we did before, but make each step navigable; no repeat of what happens. When yellow is inserting, an animation pushes pink to the other slot. Built: with yellow at the far right they go from the left, blue, pink, then yellow, so that yellow inserts in the middle.]
> Blue would read, [44b] insert, [44c] write, [44d] pink would read, [44e] insert, [44f] write, [44g] and yellow would read, [44h] insert, [44i] write.

**45.** [Aside: the sticky is thinking "But why does it still fail?". The threads this time have a lock, the memory is still flickering, and the camera setup once again turns into the flickering castle. The code is traced, but in order: first the blue one, then the pink, then the yellow, and then all the way back. Make sure the code that is running is highlighted and in focus. The lines about things getting interesting are said here, on the page with the flickering.]
> But we still get the flickering. This is where things start to get interesting, and more GPU specific. Earlier I admitted an animation was lying to you.

**46.** [After 45 the camera thing stays on the left, just like 44, also when the caches appear and everything. Zooming in on the threads is one smooth motion: not zooming in fully first and then moving a bit to the left. Built: the aside closes onto the picture of 44; the race stops, and the list is no longer picked out in memory until 49 shows it.]
> Well, this picture isn't the whole truth either:

**47.–47b.** [Highlight the three threads with a rect around them or something; then highlight the GPU memory. The dashed rect only remains briefly, while that part is spoken about, and moves to the point talked about next; never two at the same time.]
> a bunch of threads, [47b] and only ONE GPU memory that they all talk to.

**48.** [From 47b to 48 the things morph into their positions and the caches appear; not a fade-out and a fade-in. No L2 cache; the caches are named L1. Pink and yellow have the same L1 cache (we won't name SMs), and something round them shows they belong to the same execution unit. The layout is like NVIDIA's SM pictures: the first of the four on the bench. The caches are wider than the list, and the grids inside them are the same size and in the same place in every one; they need not be representative of a GPU. The grid in memory is expanded by a lot, not only 5 slots; a single row is OK. The caches are briefly highlighted, glowing or something that shows they just came into the picture. Built: a box round blue and its L1 cache, a box round pink and yellow and theirs; under both GPU memory, with a single row of cells from end to end; all of it a little smaller than the cards were, to stand beside the camera view.]
> It was never that simple. Between the cores and the memory sit caches. The idea is simple: the closer the cache is to the cores, the smaller it is, but the faster to access. While this is not exactly how caches are laid out in a GPU, it's a good enough representation to give us some idea of where things are going wrong,
Note: in the draft the sentence stops at "the idea is simple the closer the cache."; the rest of it here is Erfan's line of 24 Dec ("the caches closer to the cores are smaller but faster to access"). To check.

**49.–49b.** [Highlight the list in GPU memory; then copies of it go into the cache levels. When copying to the different cache levels, make sure it has the full colors. The copies are both done at the same time and don't have to follow the lines: just move them into place. The color arrays in the caches everywhere have 0, 1, 2 on them, and something communicates that a list is empty, as against the memory or the cache being empty. Built: every slot of a list carries its number, faint where it is free and dark on an entry, so an empty list is three numbered slots in its frame; where there is no list there are only the cache's or memory's own fainter cells. Even so there is a subtle color difference between an empty list's background and the memory's or the cache's: the list's slots are a dark shade of grey (not a glow).]
> where our list doesn't only exist in GPU memory, [49b] but copies of it sit in the caches.

**50.** [Animation: to fill in. Built: the example starts from an empty list and caches with nothing in them, so the colors and the copies go here.]
> Let's see where things go wrong.

**51.–51k.** [Have animations for highlighting the two when I point to them: not a glow effect, a red dashed circle or something when I'm talking about them. Make sure the thread that is running is highlighted and the others are faded out. The write that isn't making it all the way back to GPU memory: I may need to show something regarding this. Of the ideas on the bench I like the dot dot dot, but closer to the cache, maybe on the vertical line, and more dots. Built: a press a step, through the lock. The thread that is running stands out and the other two are faded, until the next one runs; at the end, while the caches write back, all three are faded. At 51 blue takes the lock and its load line and the list in memory light up (no dot runs to memory first: "51 has a weird request first to memory before it moves to cache, I need that removed"). A read brings the list up from memory by the thread's cache, where a copy of it stays, or out of that cache if it is there. A store goes into the cache and stays there. Each thread is the same three presses, read, insert and write ("51g skips a step where pink writes. navigation doesn't feel like the blue one, same for yellow"): pink's write is 51g2, yellow's 51i2. At 51e a red dashed circle is drawn round each of the two lists (round the one in the cache it takes the cache's whole strip, name and all); at 51e2 only the one in blue's cache keeps its circle; at 51e3 only the one in memory has one. At 51e4 five dots come on from blue's cache down the upright line to the lane, in place of that piece of the line, lighting one after the other towards memory; they stay until that write sets off. Then pink takes the lock. At 51h the box pink and yellow share lights up. The two writes back to memory at the end are a press each.]
> Blue goes first. It asks for the list, [51b] and the list comes up from memory into blue's cache. [51c] Blue adds itself, [51d] and writes the list back. But a write doesn't go straight to memory: it lands in the cache first. [51e] So right now there are two versions of our list. [51e2] The one in blue's cache has blue in it. [51e3] The one in memory is still empty. [51e4] And before the cache gets around to writing its version down to memory, the next thread runs. [51f] Pink asks for the list, and memory hands over the empty one. [51g] Pink adds itself [51g2] and finishes. [51h] Then yellow. Yellow sits in the same unit as pink, so they share a cache, and yellow finds pink's list right there. [51i] It adds itself. [51i2] [51j] In the end the caches write back: blue's list reaches memory, [51k] and the other one lands on top of it. What's left is a list with only yellow and pink. Blue is gone.
Note: this is the suggested version A of 26 Dec as Erfan changed it ("I like the A version A LOT, I still have improvements"); his own earlier lines are in the drafts. In his text 51e is one press. It is four here (51e, 51e2, 51e3, 51e4), so that each list can be highlighted when he points to it. 51g2 takes "and finishes"; 51i2, yellow's write, has no words of its own. To check.

(Beats 53 to 62 were the first telling of what follows 51k: the replay in order, the second scenario, "Incoherent reads and writes", the fix, the CPU's and the GPU's views, the parked CPU line. Erfan, 26 Dec: "I writing new directions after 51k. don't hold onto previous animations or even text". They are in script-drafts.md, and their numbers are not used again.)

Where this part is going (Erfan, 26 Dec): a view with two vertical cards, on the left ordering, on the right coherency, each with a small description; under coherency it writes "readers get the latest writes". It doesn't show up immediately: the text builds up to it, then plays with it and goes back and forth to other things.

**63.–63e.** [I need dashed circle highlights on the places I'm referring to, like pink's empty list in the cache, or when both blue's cache and memory are the same. 63b should start with the blue list already in the cache, and the blue write immediately affects memory instead of moving slowly to it. Pink gets the old empty list (highlight the empty one in the cache) instead of the more updated one in memory (highlight the one in memory); remove the rest of the explanation about pink, it's too many words. Built: the example's lists go, and the picture starts over where blue has stored: its list is in its cache, the other cache holds an older, empty copy, and memory is empty (63). Blue's write is in memory too, at once; then a red dashed circle is drawn round the list in blue's cache and one round the list in memory, which are the same (63b). Those go, and the list in the other cache, pink's, is circled (63c). Pink's read stops at that cache and takes the old list, the circle still on it (63d). Then the circle goes to the list in memory, the one with blue in it (63e). The thread that is running stands out, as in the example.]
> Even if your blue thread wrote to memory faster, that's not enough. [63b] Say blue's write does make it all the way, and memory has the latest list, with blue in it. [63c] Pink's cache could still hold a copy from earlier, where the list is empty. [63d] Pink gets the old empty list [63e] instead of the more updated one in memory. The idea is the same though: somebody is reading a version of the list that wasn't the latest one.
Note: the first sentence is Erfan's of 26 Dec ("I don't like how it starts, it's not a fix. I prefer something like: 'Even if your blue thread wrote to memory faster, that's not enough'"), in place of "Now, you might think the fix is obvious: just get every write to memory faster. But that's not enough." The sentence about pink is his too, of the same day, in place of "Pink gets the old list, adds itself, writes it back, and blue is gone again"; "Pink's cache could still hold a copy from earlier, where the list is empty" is kept before it, as what came before and not "the rest". To check. He asked for better ideas on how to approach this second problem; they follow.

Other ways to open the second problem (suggested, not accepted; beats 63 to 63c, the rest as above):
Suggested A, the other direction: [63] That was a write that stopped short of memory. A read can stop short too. [63b] Say blue's write does make it all the way, and memory has the latest list, with blue in it. [63c] Pink's cache could still hold a copy from earlier, where the list is empty. (it names the two stories as one thing seen from two sides, a write that stops at the cache and a read that stops at the cache, which is what "the idea is the same" then says)
Suggested B, the same run with one thing changed: [63] Let's run that again and change one thing: this time blue's write goes straight to memory. [63b] So memory has the latest list, with blue in it. [63c] But pink's cache could still hold a copy from earlier, where the list is empty.
Suggested C, a question first: [63] So is it enough to get every write into memory in time? [63b] Let's give blue that: its write makes it all the way, and memory has the latest list, with blue in it. [63c] Now look at pink's cache: it could still hold a copy from earlier, where the list is empty.

**64.–64b.** [Here a static animation, with coherency written above, the threads inside working coherently, and under the title "Every read gets the latest write". Before 65 the coherency thing should play and have a similar structure; then, when ordering comes at 65, it is just pushed to the right. So at 64, as soon as coherency comes, the camera setup should probably go away. It becomes a card only when ordering comes, so the animation playing with coherent accesses should be larger on screen, so the viewer can see what coherency means. In it, all of them take on the new value at the same time. Built: at 64 the wrong result and the camera view go, the caches picture comes to the middle of the stage, large, and "Coherency" is written above it. In it the threads start over, working coherently, again and again, each turn quick ("the whole read insert write should be done way quicker for example in 64, in like a single go"): the thread's three lines light together and its color goes from its square straight into the list, and at that moment the list is the new one in its cache, in memory and in the other cache; so the next one gets it, and the list ends with all three. (That is one of four quick turns on bench tab 22; none is picked yet.) At 64b the line is written under the title, and a red dashed circle is drawn round each of the three copies of the list ("64b highlight all three copies of the list when they are in sync"); the circles answer, heavier for a moment, every time all three take a new value.]
> What we want is the opposite of that, and it has a name: coherency. [64b] Coherency means every reader gets the latest write.

**65.–65b.** [Maybe some animation here: focus on ordering, coherency is out of focus temporarily, and an arrow from thread to thread; caches are not shown. The numbers 1 2 3 need to be larger and more visible, and arrows between threads. Under ordering: "Memory operations in a defined order" (first "memory operations in correct order"), because later it is to include atomic operations as well, and acquire and release, and how they define memory operations. When coherency is out of focus it shouldn't play its animation: the rule is that when something is out of focus or greyed out, its animation also pauses. Built: the picture, with its title and line, gets small and becomes a card on the right, loses its colour for now, and holds still; the Ordering card comes in from the left. Its picture is the three threads over memory, no caches, going through the lock one after the other; over each a large badge with its number, in its colour, and an arrow from each badge to the next that is drawn over brightly as the turn passes. At 65b the Coherency card gets its colour back, goes on playing from where it stopped, and is picked out.]
> So the lock was only half of the story. It gave us ordering: it decides whose turn it is. [65b] The other half is coherency.

**66.** [Aside, sticky. Built: the stage goes into a card, and the sticky thinks "So how do we get coherency?".]
> So how do we get coherency?

**67.–67c.** [Remove the vk binding from the HLSL code. Built: at 67 the aside closes onto the two cards. At 67b they step back behind an HLSL card with two declarations (after godbolt.devsh.eu/z/brzKK1, simplified, without their bindings); at 67c `globallycoherent` comes in at the front of both lines and pushes the text.]
> It turns out you just have to ask for it. To tell it that your reads and writes need to be coherent. [67b] In HLSL that is one keyword in front of your texture or buffer: [67c] globallycoherent.
Suggested: It turns out you just have to ask for it: you tell the GPU that your reads and writes need to be coherent. (so that "it" has something to point at, now that the sentence about the GPU is gone)

**68.–68b.** [When SPIR-V comes in, make it more focused than HLSL. Built: a SPIR-V card under the first, with an OpLoad and an OpStore (after godbolt.devsh.eu/z/8eGevx; not valid SPIR-V, for understandability), while the HLSL card steps back; at 68b the Vulkan memory model's operands come onto them.]
> In our case we were working with raw GPU pointers, so there was no declaration to put that keyword on. [68b] We had to do a little SPIR-V black magic instead, and mark every load and every store ourselves.

**69.** [Green checkmark animation, being checked next to the titles. Make the castle not flicker as soon as the second checkmark hits, and then start the camera to orbit it; also use less opacity value so transparency is more visible. Built: the code goes, the cards step apart, and the castle stands between them as the page's MLAB without an interlock draws it (it flickers on a GPU that runs its fragments together), its pieces more see-through than before. A green check is drawn by "Ordering", then by "Coherency"; as the second is done the flickering stops, both checks answer with a small pop, and a moment later the camera starts to go round the castle. The page has no interlock to draw the real fix with, so the steady castle is ordinary blending, sorted for the view it is seen from.]
> Now we have both ordering, and coherency. The flickering is gone, and the castle finally holds still. No more disco castle.
Note: beats 63 to 69 are Claude's suggested version of 26 Dec as Erfan edited it ("Edited your suggestion a bit", then "slight script edits"); his own first text for this part is in the drafts. His edit has no marker at "The other half is coherency": the press 65b is kept there, since it is where coherency comes back into focus. To check. (63d is in his second edit.)

**70.–70e.** [Zoom into coherency again. The transition to 70b is too fast. Built: at 70 the castle and the checks go, the Ordering card goes off to the left, and the Coherency picture comes back to the middle of the stage, large, under its title and line, as at 64b. At 70b that picture gets small and becomes one GPU, and the CPU comes in from the left with PCIe between them, a step after the other (about three and a half seconds); then each of the two has its view of the same four bytes, and an equals sign stands between them. At 70c the CPU writes: two of its bytes change, the GPU's view is still the old one (a red edge, and the sign says they are not equal), and dots wait on the CPU's end of PCIe, as they did under blue's cache. At 70d the write is carried over to the GPU with the word "flush" on it, the GPU's view is the new one, and the sign is an equals sign again. At 70e a small card under them names Vulkan's call, `vkFlushMappedMemoryRanges`, its "Flush" picked out.]
> Now, coherency isn't only about the caches inside the GPU. [70b] The same thing happens one level up, when the CPU and the GPU pass data to each other over PCIe. [70c] The CPU writes something, and the GPU doesn't get to see it yet. [70d] Not until the CPU flushes it across. [70e] That's why APIs like Vulkan have explicit flush commands for incoherent memory allocations.
Note: Claude's suggested version of 26 Dec as Erfan took it, with his own ending ("for incoherent memory allocations"). His first text for it is in the drafts.
Checked: Vulkan's own word is "non-coherent" (memory types without `VK_MEMORY_PROPERTY_HOST_COHERENT_BIT`; the limit is called `nonCoherentAtomSize`). "Incoherent" says the same; "non-coherent" is what a Vulkan programmer will have read.
Suggested, one more sentence at the end (a new claim; checked, see the outline's sources): Vulkan even has our word for it: memory that never needs a flush is called host coherent.
Suggested, a bridge in front of 70, since 69 sounds like an ending: That fixed our castle. But these two words are bigger than one bug.
Fact to weigh at "over PCIe": on a desktop card, which is where PCIe is, the drivers of all three vendors currently give every mappable memory type as host coherent, so there the flush is not needed; it is mostly phones and other shared-memory GPUs that have memory which needs it (the Vulkan Memory Allocator's documentation says so of Windows drivers). His ending, "for incoherent memory allocations", already narrows it to the memory that needs it.

**71.–71e.** [71 to 71b felt sudden; then I realized you didn't let me navigate going back to the full picture and then zooming in on ordering myself. One thread zooms in and morphs, and changes its code to this new thing. The visualization is some shader pseudo code, which the viewer doesn't need to understand; it gets numbered based on the memory operation. On the right we bring the GCN code, or some assembly, and the numbers and the orders of those memory operations being changed and swapped. Use this: five memory operations, all five still there in the assembly, in a different order; nothing is removed. Built: at 71 the whole view, the CPU and the GPU as they stand, gets small into the Coherency card, and the full picture is back as it was at 69: the two cards apart, their checks, and the castle between them, steady, the camera going round it. At 71b the castle and the checks go, the Ordering card grows to the middle of the stage, large, under its title and line, its threads going through the lock one after the other, and the Coherency card goes off to the right. At 71c the middle thread's card grows while the rest of the picture goes, and its code gives way to the new code: his five lines that store to and load from `job`; a small square in that thread's color stays on the card. At 71d its memory operations are numbered from the top, 1 to 5. At 71e that card moves left and a second card comes in on the right with what runs (his listing "for the right-hand panel, in your mock's style", a readable rendering of the real AMD GPU assembly he sent with it, which is in the drafts and in `src/order.js`); the numbers cross over to it one by one, in the order it runs them (2, 4, 1, 3, 5), and a line stays behind each, so the lines cross.]
> [71b] And ordering isn't only about a lock, or making threads take turns. [71c] Sometimes it's about the order in which memory operations happen within a single thread. [71d] We tend to think the memory operations happen in the order we wrote them, [71e] but that's not always the case: your compiler might generate things differently.
Note: Erfan's text of 26 Dec (his second for this part; the first is in the drafts). Press 71, back to the full picture, has no words of its own: he asked to navigate there himself. The presses 71d and 71e are Claude's, where the numbers come and where the other card comes. To check.
Suggested, kept from before (not accepted): at 71e the numbers can be said as they land, "Two. Four. One. Three. Five.", and: "Busy" isn't first any more: the job is read twice before anyone is told it is taken. For this thread alone, nothing has changed. For another thread watching that status, everything has.

**72.–72c.** [Write somewhere "atomics to communicate data". Both should come in, and we could see them next to each other, with Ordering and "atomics to communicate data" written above them. Generate 3D animations for both. For the last examples about ordering: make it a generic producer-consumer ring buffer thing, and on the right show the BVH traversal. (First they were a BVH via a ring buffer and the hashed radiance cache of the artifact "GPU atomics as messengers"; the ring buffer scene of that artifact is the one he does not like.) Built: at 72 the line under "Ordering" gives way to "Atomics to communicate data", written in; the two code cards stay. At 72b the code cards go and the first animation comes in on the left, in 3D: a ring of slots with a write mark and a read mark; two producers on the left, each making a piece of work, taking a ticket at the write mark and storing the piece in that slot; two consumers on the right, each taking a ticket at the read mark, waiting at that slot for a piece, and working it off at its bench. It never ends, and both marks go round and round the ring. At 72c the second comes in on the right: a small bounding volume hierarchy over a handful of blocks, with its own ring in front of it; three threads, in the video's three colors, each take a node from the ring, go to that node's box, which lights up, and put its two children back into the ring; at a leaf the block itself lights up. Each has its name under it.]
> [72] This behaviour is of particular interest in scenarios when we use atomics to communicate data, [72b] for example in a producer-consumer setup, when some threads produce work for others to consume in a ring buffer managed by atomics. [72c]
Note: Erfan's text of 26 Dec (his second for it; the first, with the BVH and the radiance cache named, is in the drafts). His text has no words for the BVH traversal: the press 72c is where it comes in. To check: words for it, or both on 72b.
Suggested for 72c, his own earlier words: [72c] like when traversing a BVH.
Fact check (he asked for one on the first text; sources in the outline):
- "Atomics to communicate data" holds. An atomic changes one word; what it tells the other thread is that something else is ready, and that something else is written with ordinary stores. Those stores have to be done, and visible, before the atomic says so, which is exactly what a compiler moving memory operations around can break. On a CPU the cure is to tag the atomic: release where it is written, acquire where it is read. Then everything stored before the release is there for whoever does the acquire; a relaxed atomic promises nothing about its neighbours.
- A producer-consumer ring buffer managed by atomics is the textbook case of it, and a good one for this sentence: the producer stores the piece of work in its slot and then moves the write count; the consumer reads the count and then the slot. If the two stores trade places, a consumer can take a slot that is not written yet.
- Traversing a BVH through such a queue is real and shipped: Nanite's "persistent threads" culling does node and cluster culling in one dispatch, its threads taking nodes from a queue in shared memory and adding the children that pass, with atomic counters. There every thread is producer and consumer at once. Two cautions. Epic call it a job queue; whether its indices wrap, which is what makes a queue a ring buffer, I could not confirm. And Epic warn that it leans on scheduling the shading language does not promise (Unreal turns it off on Apple silicon).
- HLSL's `Interlocked` functions take no memory order. SPIR-V's atomic instructions do (memory semantics: acquire, release and so on), which is where his earlier "SPIR-V black magic" comes back in.
- (The hashed radiance cache, in the first text, is real too, NVIDIA's SHaRC, but it was not an example of reordering biting: its atomics carry the whole message. It is out of the text now.)

**73.** [Now aside. Built: the stage goes into a card, where both animations keep running, and the sticky thinks "It deserves its own video" (Claude's pick of his words for the cloud).]
> I feel like it deserves its own video, so I'll go into it in a later video.

**74.–74b.** [Also I need my previous video's thumbnail, and snippets of comments appearing while I'm speaking at the start (https://www.youtube.com/watch?v=mHIJVclRZ18). Built: at 74 the aside closes, everything goes, and the previous video's thumbnail comes up in the middle; comment cards come in round it one after the other. At 74b more of them come. The thumbnail is his last video's, from YouTube ("Nobody questions this"). The cards have no words yet: Claude does not make comments up, and cannot grab them ("can't you grab screenshots of the comments and put them here?": YouTube answers this session with its "confirm you're not a bot" check). To fill in: Erfan's own screenshots of the comments he wants shown, in `assets/comments/`; they come in on the cards in the order of their names.]
> Before I end this video, I want to say I was surprised by all the lovely comments made on my last video. [74b] It truly meant a lot, and I have to admit, it felt really good.

**75.–75c.** [Visualization of my YouTube thumbnail as a thread, and a lot of sticky figures next to it, while I say "available" and "visible". Then: the setup here should have my YouTube icon, not the video thumbnail, and it should be similar to the threads setup in the video. Built: the last picture is laid out like the video's threads. At 75 the comments go; his thread's card comes in on the left, with his YouTube icon where a thread has its square and three lines of code under it, and a block of memory under it, with a line from the card down to it; the thumbnail gets small and goes to his card, by the line he is at: it is the thing his thread is working on. His first two lines light in turn. At 75b his last line, store(video), lights, the video goes down his line into memory, and "available" is written, in the color and the type of the SPIR-V card's MakePointerAvailable. At 75c a crowd of stick figures comes in beside his card, where the other threads' cards would stand, each with a line down to memory, along which dashes run; "visible" is written, as MakePointerVisible was. Claude's own in this picture, to check: the three lines of code (`video = unpack(complex)`, `insert(video, myStory)`, `store(video)`: his sentence, in the shape of the threads' load, insert, store) and the name on the block of memory, "YouTube".]
> But the main satisfaction came from unpacking something complex while sharing my story, [75b] and making it available for everyone to see, [75c] so it's out there and visible to you all. Thank you all, and see you in the next video.
Note: Erfan's text of 26 Dec, as he changed it that day (first: "I would wake up every morning and check my comments, because it felt so good", and "making it available"; both in the drafts). The presses 75b and 75c are his. The last sentence has no press of its own: nothing is asked to change for it. To check.

## Not in the script: the flow

The video's outline, from Erfan's outlines. Reorder, cut or add lines here; nothing below is read into the notes.

1. **Cold open.** The castle, the camera orbiting it, flickering (MLAB), and the chained scan; no words. The castle carries on in its card until 9b. (beat 1)
2. **Intro.** The same conversation with two people; it applies to other algorithms; the common theme; the goals. (beats 2 to 8h)
3. **Transparency: the traditional way.** (beats 9b, 20 to 24)
   - The left card enlarges, the other examples fade, the castle remains. The camera orbits it. No flickering and no MLAB yet: that was only in the cold open.
   - What we mean by transparency. A simple ask, challenging to get right.
   - Drawn in a wrong order: you can't tell inside from outside. (the random order animation)
   - So: sort back to front, by distance from the camera. (the sorted back to front animation; only back to front is said, no underblending)
   - Not sorted every frame: the weird looks again. (freeze, and look from the other way around)
4. **That's not the only problem with sorting objects.** (beats 25 to 75c)
   - The Lego pieces move up, each on its own, and 3 quads (pink, yellow, blue) come in, evenly spaced. Drawn back to front, everything looks fine; the final image on the right.
   - The quads go into each other and form a cross: there is no one correct order. A pixel here sees pink, yellow, blue; a pixel there, blue, yellow, pink. The ray steps as the colors are named.
   - Blended as they come in they look wrong in either order (blue, yellow, pink; pink, yellow, blue): this comes right after the crossing, before the rays (beats 27b to 27h). Then the two rays (28 to 28f). So what do we do when every pixel needs its own order? The rays' hits are numbered in their order (29), and move to their places in the array once it shows up (30). Each pixel keeps a list, sorted in the order to blend. Blue goes into the first position; yellow goes to the beginning for the pixels where it is in front of blue and to the end where it is behind; similarly for pink. Then the list is merged and blended in order into the final output image. (beats 27b to 34)
   - All of that again and again, like a gif: this is the idea behind most order-independent transparency algorithms. (beat 35)
   - Something in this animation is a lie: all of blue first, then all the yellow, then all the pink, which is rarely what happens in the GPU: there they go in mixed, all at the same time. (beats 35b to 35e)
   - The GPU issues threads for every pixel each quad covers. The blue quad covers 28 pixels, so 28 threads; yellow covers 40, so 40; 28 more for the pink one; and all 96 could potentially run at the same time. Then the three threads that map to a single pixel: the blue one reads the list, inserts, and writes it back. (beats 36 to 37e)
   - Nothing stops the three from reading the empty list, inserting themselves first, and storing: a list with a single element is left. A classic race condition. (beats 38 to 39)
   - Aside: "this is nothing new", and it is the exact reason for the flickering. But we fixed that and still had the flickering. (beats 40 to 41)
   - How we fixed it: a lock around this process, so that only one thread accesses the array at a time. (beat 42)
   - In theory the lock should have fixed the flickering: blue would read, insert, write, then pink, then yellow. (beats 43 to 44i)
   - But we still get the flickering. Aside: "But why does it still fail?" This is where things start to get interesting, and more GPU specific; an animation lied earlier. (beat 45)
   - This picture isn't the whole truth either (the camera view stays on the left, like 44): a bunch of threads and only one GPU memory that they all talk to. Between the cores and the memory sit caches; not exactly how a GPU lays them out, but enough to see where things go wrong: the list doesn't only exist in GPU memory, copies of it sit in the caches. (beats 46 to 49b)
   - Where things go wrong: blue goes first, asks for the list, and it comes up from memory into blue's cache. Blue adds itself and writes the list back, but a write lands in the cache first. So there are two versions of the list: the one in blue's cache has blue in it, the one in memory is still empty. Before the cache writes its version down to memory the next thread runs: pink asks for the list, memory hands over the empty one, pink adds itself and finishes. Yellow sits in the same unit as pink, so they share a cache, and it finds pink's list there and adds itself. In the end the caches write back: blue's list reaches memory, and the other one lands on top of it. Only yellow and pink are left; blue is gone. (beats 50 to 51k)
   - Even if the blue thread wrote to memory faster, that's not enough: say blue's write makes it all the way; pink's cache could still hold a copy from earlier, where the list is empty; pink gets the old empty list instead of the more updated one in memory. The idea is the same: somebody reads a version that wasn't the latest. (beats 63 to 63e)
   - What we want is the opposite, and it has a name: coherency: every reader gets the latest write. (the title above, the threads working coherently, the line under the title; beats 64, 64b)
   - The lock was only half of the story: it gave us ordering, it decides whose turn it is (focus on the ordering card: arrows from thread to thread, no caches). The other half is coherency. Aside: so how do we get coherency? (beats 65 to 66)
   - You just have to ask for it: tell it that your reads and writes need to be coherent. In HLSL, one keyword in front of your texture or buffer: globallycoherent. With raw GPU pointers there was no declaration to put it on: a little SPIR-V black magic, marking every load and store. (beats 67 to 68b)
   - Now we have both ordering and coherency (green checks by the titles): the flickering is gone, and the castle finally holds still, the camera going round it. No more disco castle. (beat 69)
   - Details on both. Coherency (zoom into it again) isn't only about the caches inside the GPU: the same thing happens one level up, when the CPU and the GPU pass data to each other over PCIe. The CPU writes something, the GPU doesn't get to see it until the CPU flushes it across; that's why APIs like Vulkan have explicit flush commands for incoherent memory allocations. (beats 70 to 70e)
   - Back to the full picture, then into ordering: it isn't only about a lock or making threads take turns. Sometimes it's about the order of memory operations within a single thread (one thread zooms in, its code changes to the example). We tend to think they happen in the order we wrote them; not always: the compiler might generate things differently (numbered 1 to 5; what runs is 2, 4, 1, 3, 5). (beats 71 to 71e)
   - This is of particular interest when we use atomics to communicate data ("atomics to communicate data" written above): for example in a producer-consumer setup, when some threads produce work for others to consume in a ring buffer managed by atomics (two 3D animations next to each other: a generic producer-consumer ring buffer, and the BVH traversal on the right). Aside: it deserves its own video, a later one. (beats 72 to 73)
   - Before the end: surprised by all the lovely comments on the last video (its thumbnail, snippets of comments); it truly meant a lot, and it felt really good. But the main satisfaction came from unpacking something complex while sharing my story and making it available for everyone to see, so it's out there and visible to you all (a setup like the video's threads: his YouTube icon as the thread, memory, a lot of sticky figures next to it). Thank you all, and see you in the next video. (beats 74 to 75c)
   - No merging, no blending. The array is assumed to hold any number of elements, even though that isn't true; the visualization won't go past 5.
   - The Lego flicker is made already. It really happens on Erfan's hardware: WebGPU and WebGL have no fragment shader interlock.
   - The Lego demo is Erfan's artifact "MLAB without an interlock" (live WebGPU; slug bb735cd4-a6a8-44ca-8b2e-d8dd53abccb8).
5. **How fragments map to threads.** (to write)
   - Because the order changes per pixel, these algorithms store and sort per pixel.
   - When each object is drawn, its fragments get scheduled on the GPU's threads. Shown: them moving from the pixels to the threads.
   - The threads that belong to the same pixel read and write the same array.
   - Things fade, and the focus goes to a single pixel and its piece of memory. By now the viewer knows this is one of many, all potentially running in parallel.
   - Open: is "fragment" the right word, or "screen pixel"?
   - The goal of 4 and 5: the viewer knows this happens per pixel; that each fragment could run in parallel; that the 4 objects drawn on one location are 4 different threads (people think the pipeline runs once: it doesn't), all accessing one array just to keep it sorted. And why it has to be sorted in the first place is built up to.
6. **The flicker, and the guess.** (to write)
   - Questions to the viewer: there is flickering going on, and you might guess why.
   - The guess: all these threads are fighting for the same piece of data. ("Order" may not be the right word for it.) For example, they read the same empty array, each inserts its own, and each tries to write it back. That's called a race condition. Shown: that this could happen.
   - And this might be the reason for the flickering.
7. **No: we made sure that doesn't happen.** (to write)
   - A hardware feature (name to choose) makes sure the fragments don't access the array all at once: a lock.
8. **Still flickering. Why?** The setup goes left, titled "order": only half of the story. A question mark on the right, then the whole window. (to write)
9. **The wrong mental model.** The array doesn't live in one place: GPU memory is hierarchical, with cache levels and threads in groups. (to write)
10. **Why caches.** The same reason as on the CPU: faster access to memory. (to write)
11. **"CPUs are the same way, and I wouldn't have this problem there."** (to write)
12. **Coherency.** A write that is only in the cache and not broadcast, or a read of stale data. (to write)
13. **Memory order.** From the goals. (to write)
14. **Atomics.** Patterns that synchronize and communicate other data, and where they break. From the goals. (to write)
15. **Onto the other examples.** The prefix sum and the rest. (to write)
