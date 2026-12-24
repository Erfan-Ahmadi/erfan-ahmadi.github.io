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

**30.** [Then move them to their place in the array, once the array shows up. When the image transforms into the array thing, the small writing above it says "color arrays". A subtle 0, 1, 2 is written in these color lists: in the slots, and on the entries too (design B on the bench). Built: the screen grows and the 3D view makes way, an empty list comes into every pixel, the rays' numbered dots go into their two pixels' lists, and then the objects and the rays go.]
> The solution is simple: instead of blending objects as they come in, for each pixel we keep a list, and we make sure that list is sorted in the order we need to blend, and not in the order they get drawn. Let me show you what I mean.

(Beats 29b to 29h became 27b to 27h; their old numbers are not used again.)

**31.** [Animation of what is said. Built: the two lists filled from the rays are cleared first, so that no stale data shows.]
> Blue pixels show up and insert themselves into the first position in the list,

**32.–32c.** [Describe yellow like we did for pink, and explain it: highlight the ones that insert differently, and everything. For these two scenarios, highlight the pixels I'm talking about and grey out the rest, to focus on what I'm saying. Built: at 32, where a pixel's list is still empty, yellow goes straight in.]
> and when yellow shows up... [32b] for some pixels it inserts in the beginning, where it's sitting in front of blue, [32c] and for others it inserts itself at the end, where it's sitting behind blue.

**33.–33e.** [The pink one should also say something, and show something similar to specializing for yellow: highlight the pixels I'm talking about and grey out the rest.]
> Similarly for pink: [33d] for some pixels it inserts in the beginning, where it's sitting in front of the others, [33e] and for others it inserts itself at the end, where it's sitting behind everything else.

(Beats 33b and 33c were pink's two scenarios, which are yellow's now; their numbers are not used again.)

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

**43.** [Add a lock and unlock icon: the original lock thing, with the icons the same size.]
> In theory this should've fixed our flickering, because access to the list is limited to only 1 thread at a time.

**44.–44i.** [Continue what we did before, but make each step navigable; no repeat of what happens. When yellow is inserting, an animation pushes pink to the other slot. Built: with yellow at the far right they go from the left, blue, pink, then yellow, so that yellow inserts in the middle.]
> Blue would read, [44b] insert, [44c] write, [44d] pink would read, [44e] insert, [44f] write, [44g] and yellow would read, [44h] insert, [44i] write.

**45.** [Aside: the sticky is thinking "But why?!". The threads this time have a lock, the memory is still flickering, and the camera setup once again turns into the flickering castle. The code is traced, but in order: first the blue one, then the pink, then the yellow, and then all the way back.]
> But we still get the flickering.

**46.** [Everything except the threads and the memory they connect to fades away. Built: the race stops, and the list is no longer picked out in memory until 49 shows it.]
> This is where things start to get interesting, and GPU specific.

**47.–47b.** [Highlight the three threads with a rect around them or something; then highlight the GPU memory.]
> Well, the whole setup with a bunch of threads [47b] and the GPU memory is not the whole truth.

**48.** [Name them L2 and L1 caches. Blue and pink have the same SM (we won't name SMs), so they have the same L1 cache, and something round them shows they belong to the same execution unit. The layout is like NVIDIA's SM pictures: the first of the four on the bench. The caches are wider than the list, and the grids inside them are the same size and in the same place in every one; they need not be representative of a GPU. Built: the cards get smaller and go into two boxes, blue and pink in one, yellow in the other, each box with its L1 cache along its bottom; under both the L2 cache, under that GPU memory.]
> GPUs and cores within them have multiple cache levels; the caches closer to the cores are smaller but faster to access.

**49.–49b.** [Show (fade in) the empty list in GPU memory; then copy it into the caches.]
> Now your list doesn't live just in a single place: [49b] copies of it could live in each cache level.

**50.** [Animation: to fill in.]
> Let's see how that becomes problematic here.

**51.** [Animation: to fill in.]
> (to be written: some examples to show this better)

**52.** [Animation: to fill in.]
> You didn't have to worry about this on the CPU as a programmer, because CPUs make sure your loads and stores are coherent. But when programming on a GPU, you need to handle that yourself, or at least care about it...
Other ways to say beats 46 to 52 (suggested, not accepted; the `>` lines above are the originals and stay). Erfan asked for more than one-line rephrases: each of these is one whole way of telling the same thing, with its presses. Where one says more than the original, it says so.

Suggested A, closest to the original, in shorter sentences: This is where things start to get interesting, and GPU specific. [47] Look at the picture we've been using: a bunch of threads on top, [47b] and one GPU memory under them. That's not the whole truth. [48] The GPU has caches, and so does every core inside it: several levels of them. The closer a cache is to a core, the smaller it is, and the faster it is to reach. [49] So your list isn't in just one place any more. [49b] There can be a copy of it at every one of those cache levels. [50] Let's see why that's a problem for us. [52] On a CPU you never had to think about this. The CPU makes sure your loads and stores are coherent: a load never gets an old copy. On a GPU nobody does that for you. You have to handle it yourself, or at least care about it. ("a load never gets an old copy" says what coherent means, which the original doesn't)

Suggested B, the picture was lying, as the animation was at beat 35: This is where things start to get interesting, and GPU specific. [47] Earlier I admitted an animation was lying to you. This picture has been lying too: a bunch of threads, [47b] and one GPU memory they all talk to. It was never that simple. [48] Between the threads and memory sit caches, level after level: every core has its own, and the GPU has bigger ones behind them. The closer to a core, the smaller the cache, and the faster. [49] So ask where your list lives, [49b] and the honest answer is: in several places at once. Every cache level can hold its own copy. [50] And that is exactly what bites us here. [52] If you come from the CPU, you have never met this, because a CPU quietly keeps your loads and stores coherent for you. A GPU doesn't. There it is yours to handle, or at least yours to know about.

Suggested C, from the load and the store, and why there are caches at all: This is where things start to get interesting, and GPU specific. [47] Every one of these threads loads the list and stores it. [47b] And we've drawn that as a straight line into GPU memory. That's not the whole truth. [48] Memory is big, and far from the cores, and slow to reach. So in between there are caches: a small, fast one next to every core, larger ones behind those. [49] Which means the list [49b] isn't one list in one place. Each of those caches can be holding its own copy. [50] Let's see how that goes wrong for our three threads. [52] You never had to think about any of this on a CPU: there, the hardware makes sure your loads and stores are coherent. On a GPU that job is yours. You handle it yourself, or at the very least you know it's there. (says why caches exist, and starts from load and store, which the original brings in only at the end)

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
4. **That's not the only problem with sorting objects.** (beats 25 to 52; what comes after them is to write)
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
   - But we still get the flickering. Aside: "But why?!" (beat 45)
   - This is where things start to get interesting, and GPU specific: the setup with a bunch of threads and the GPU memory is not the whole truth. There are multiple cache levels, smaller and faster the closer to the cores, and copies of your list could live in each. (beats 46 to 49b)
   - How that becomes problematic here: examples (to be written). Then: on the CPU you didn't have to worry about this, because CPUs keep your loads and stores coherent; on a GPU you handle it yourself, or at least care about it. (beats 50 to 52; what comes after is to write)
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
