# GPU memory video: script

Each numbered beat is one key press in presentation mode (<kbd>→</kbd> next, <kbd>←</kbd> back, <kbd>Space</kbd> pauses every animation, <kbd>R</kbd> replays the beat). A press does one small thing; what it starts plays on its own, and what loops keeps looping until the next press. A marker like `[2b]` in the narration is where that press falls. The beat's first press falls on its first word.

How to read a beat:

- `[...]` after the number is the animation, in Erfan's words. `[Animation: to fill in.]` is a place for Erfan to describe one.
- `>` is the narration, in Erfan's words. `(to be written: ...)` is a note from the draft where the words don't exist yet.
- `Suggested:` is a wording offered and not accepted. It becomes part of the script only when Erfan moves it into the `>` line.

The drafts, word for word, are in script-drafts.md.

## Cold open: before the first word

**1.** [Plays by itself, before the first word, with no explanation. Left: order-independent transparency. Four quads in four colours, one behind the other, see-through, fading in numbered in the order they are drawn. A ray through one pixel crosses them, and the points where it does go to a row of threads, which read and change an array of four entries, each inserting itself in the right place. Right, on a card: the chained scan, as a network. Two blocks scan in parallel, then the next block waits and adds the previous results in a pass underneath.]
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
> And it isn't just these two. The conversations I had with them applies to any algorithm where many threads read and write the same memory.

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

**22.** [The random order animation in that artifact.]
> For example, traditionally in computer graphics, if you drew these Lego pieces in a wrong order, you would get a weird look where you can't tell the inside and outside of something.
Suggested: For example, traditionally in computer graphics, if you drew these Lego pieces in the wrong order, you'd get a weird look, where you can't tell the inside of something from its outside. ("tell the inside and outside" reads as unfinished)

**23.** [The sorted back to front animation.]
> That's why one way to fix this was to sort them from back to front, depending on how far something is from the camera.

**24.** [Freeze, and go look from the other way around.]
> If they didn't do the sorting every frame, then you would again get these weird looks. But that's not the only problem with sorting objects.
Suggested: And if you didn't sort every frame, you'd get these weird looks again. But that's not the only problem with sorting objects. ("they" becomes "you", as in the lines before)

**25.** [Move the Lego pieces upwards in a cool animation, and bring our 3 quads (pink, yellow, blue), evenly spaced, into the scene: like a 3D fade in, fade out, but the Lego pieces individually moved up.]
> Let me show you a simpler scenario.

**26.** [Eventually towards something similar to way 2C on the bench, worked on more: a camera instead of the eye; the image plane and everything else is cluttered. Start with the quads evenly spaced, and drawn one at a time from back to front with respect to the camera. Maybe the final image on the right, similar to 2B, synced with the camera view, but higher-res, not pixelated. Maybe the image plane also transitions, duplicates and morphs into that output image on the right.]
> Here everything looks fine,

**27.** [The 3 quads go into each other and form a cross shape thing.]
> but as soon as your objects start intersecting, or going inside each other, there is no one correct order.

**28.–28f.** [The ray moves forward step by step as I name the colors, similar to 2C, but the steps controlled by me.]
> A pixel here sees pink first, [28b] then yellow, [28c] then blue. [28d] But a pixel here sees blue first, [28e] then yellow, [28f] then pink.

## Not in the script: the flow

The video's outline, from Erfan's outlines. Reorder, cut or add lines here; nothing below is read into the notes.

1. **Cold open.** Transparency and the chained scan, no words. The Lego structure of section 3 goes in here too. (beat 1)
2. **Intro.** The same conversation with two people; it applies to other algorithms; the common theme; the goals. (beats 2 to 8h)
3. **Transparency: the traditional way.** (beats 9b, 20 to 24)
   - The left card enlarges, the other examples fade, the castle remains. The camera orbits it. No flickering and no MLAB yet: that was only in the cold open.
   - What we mean by transparency. A simple ask, challenging to get right.
   - Drawn in a wrong order: you can't tell inside from outside. (the random order animation)
   - So: sort back to front, by distance from the camera. (the sorted back to front animation; only back to front is said, no underblending)
   - Not sorted every frame: the weird looks again. (freeze, and look from the other way around)
4. **That's not the only problem with sorting objects.** (beats 25 to 28f; what comes after them is to write)
   - The Lego pieces move up, each on its own, and 3 quads (pink, yellow, blue) come in, evenly spaced. Drawn back to front, everything looks fine; the final image on the right.
   - The quads go into each other and form a cross: there is no one correct order. A pixel here sees pink, yellow, blue; a pixel there, blue, yellow, pink. The ray steps as the colors are named.
   - To write, from the plan of 23 Dec: the screen that the ray passes through, and on the right a synced view of the screen with all the little arrays in it.
   - To write: skip outputting to the hardware, and accumulate in a buffer where each screen pixel holds an array. Maybe shown: adding something inserts at different places.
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
