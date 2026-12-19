# GPU memory video: script

Each numbered beat is one key press in presentation mode (<kbd>→</kbd> next, <kbd>←</kbd> back, <kbd>Space</kbd> pauses every animation, <kbd>R</kbd> replays the beat). A press does one small thing; what it starts plays on its own, and what loops keeps looping until the next press. A marker like `[2b]` in the narration is where that press falls. The beat's first press falls on its first word.

How to read a beat:

- `[...]` under the number is the picture. `Proposed:` inside it marks a picture that is not in Erfan's draft.
- `>` is the narration, in Erfan's words. `(to be written: ...)` is a note from the draft where the words don't exist yet.
- `Suggested:` is a wording offered and not accepted. It becomes part of the script only when Erfan moves it into the `>` line.

The drafts, word for word, are in script-drafts.md.

## Cold open: before the first word

**1.** [Plays by itself and loops until the first press. No names, no labels, no explanation. Left, large: four quads in four colours, one behind the other, each see-through, so the colours blend where they overlap. A ray leaves the eye through one pixel and crosses all four, a dot where it meets each. The four dots leave the quads and fly into a row of threads, each thread taking its dot's colour. Under the row, the pixel's array of four entries: each thread reads it, finds its place and inserts itself, the entries behind it moving over. When all four are in, the pixel fills with the blended colour, and it starts over with the dots landing on the threads in another order. Right, a smaller card: the chained scan. A row of numbers in two blocks. Both blocks scan their own numbers at the same time. In a second pass underneath, the next block waits, reading again and again, until the block before it has written its total, then adds that total to its own results.]
> (no narration)

## Part 1: the same conversation, twice

**2.–2c.** [Proposed: the transparency picture shrinks into a card on the left and the scan card stays on the right, both the same size now, side by side across the top, still looping. A stick figure, me, comes in under them, in the middle. Next press, two more figures come in, one under each card: the two co-workers. Next press, a trail of small circles rises from each co-worker's head to the card above, the way a thought bubble hangs over a head: each has a problem of their own.]
> Recently at work I had to have the same conversation with [2b] two of my co-workers, about [2c] two seemingly unrelated things,

Suggested: Recently at work, I was helping [2b] two people on my team with [2c] two problems that had nothing to do with each other. Or so it seemed. (Says who they are to you, and "or so it seemed" opens the question the next line answers.)

Suggested, if "leading" should be heard: Recently at work, [2b] two people I lead came to me with [2c] two problems that had nothing to do with each other. Or so it seemed.

**3.–3c.** [Proposed: a speech bubble opens between me and each co-worker, and the same scribble writes itself in both at once, line for line, over and over: the same conversation. Next press, in each card the array the threads read and write gets the same outline, the rest of the card dimming a little, and "GPU memory" writes in between the cards, a line from it to each outline. Next press, a readout over each co-worker's head: "?!", its marks popping in one at a time and starting over.]
> and it was about how their algorithms worked with [3b] GPU memory, and [3c] (to be written: something about learning something unexpected. They didn't know about memory coherency, but I don't want to say it out loud yet; I want to make them curious.)

Suggested: Because I ended up having almost the same conversation with both of them. It came down to how their algorithms were using [3b] GPU memory, and to [3c] something about that memory that neither of them saw coming. (Finishes the open line without naming coherency; "neither of them saw coming" leaves the viewer wanting to know what.)

**4.–4b.** [Proposed: the transparency card comes forward: it grows, the other card and the figures dimming, and its name writes in over it: "order-independent transparency". Next press, a small picture of what he saw comes in inside the card: the four quads seen from the front, and where they overlap, pixels flickering from one wrong colour to another, without rest.]
> One was about order-independent transparency, [4b] and how he experienced a weird-looking bug with intensely flickering pixels,

Suggested: One was about order-independent transparency, [4b] and a weird bug he had run into: pixels flickering intensely. (Shorter; the bug comes first and its look last, where the picture shows it.)

**5.** [Proposed: the transparency card goes back to its place and the scan card comes forward the same way, its name writing in over it: "global prefix sum".]
> and the other was about implementing a global prefix sum on the GPU.

**6.** [Aside: everything on screen shrinks, keeping its shape, into a card on the left and keeps running. On the way the scan card goes back to its place, so both cards are the same size again. Proposed: my figure steps out of the card and walks over to the right half.]
> If you're not sure what those are yet, don't worry: the details of those algorithms matter less here. I'll walk you through each of them.

Suggested: If you're not sure what those are yet, don't worry. I'll walk you through each of them, and the details matter less here. (Same words in another order: the reassurance first, and "matter less here" leads into the next line, which says what matters.)

**7.–7b.** [On the right, a bullet writes in: "excuse to learn about GPU memory". Proposed: next press, a second bullet under it, "problems that don't look like problems"; its words follow the line once it is written.]
> I just found them to be a great excuse to make a video about GPU memory, [7b] and how people usually get surprised when they figure out … (to be written: they are surprised, but they also run into problems that don't appear to be problems at all.)

Suggested: I just found them to be a great excuse to make a video about GPU memory, [7b] and about how it catches people off guard, with problems that don't look like problems at all. (Finishes the open line with both halves of the note: the surprise, and the problems that hide.)

**8.–8e.** [Proposed: the aside ends: the bullets and my figure go and the card grows back to fill the stage, the two cards side by side, the co-workers and their bubbles gone, the two arrays outlined as at 3b. Next press, a strip of memory cells inside the outline of a chip comes in under the cards: the hardware. Next press, a line rises from the strip to the outlined array in each card, and from then on, whenever a thread in a card reads or writes its array, a cell on the strip blinks with it. Next press, "performance" writes in between the cards; the press after, "correctness" under it.]
> I'm particularly excited about this topic, because it's one of those moments where learning more about [8b] the hardware [8c] applies practically to the programs you write, and [8d] the performance and [8e] correctness of them.

Suggested: I'm particularly excited about this one, because it's one of those cases where knowing more about [8b] the hardware [8c] pays off directly in the programs you write: in [8d] how fast they run, and in [8e] whether they are correct. ("Moments" becomes "cases", and the two nouns at the end become two things the viewer cares about.)
