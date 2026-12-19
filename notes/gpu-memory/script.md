# GPU memory video: script

Each numbered beat is one key press in presentation mode (<kbd>→</kbd> next, <kbd>←</kbd> back, <kbd>Space</kbd> pauses every animation, <kbd>R</kbd> replays the beat). A press does one small thing; what it starts plays on its own, and what loops keeps looping until the next press. A marker like `[2b]` in the narration is where that press falls. The beat's first press falls on its first word.

How to read a beat:

- `[...]` under the number is the picture. `Proposed:` inside it marks a picture that is not in Erfan's draft.
- `>` is the narration, in Erfan's words. `(to be written: ...)` is a note from the draft where the words don't exist yet.
- `Suggested:` is a wording offered and not accepted. It becomes part of the script only when Erfan moves it into the `>` line.

The drafts, word for word, are in script-drafts.md.

## Cold open: before the first word

**1.** [Plays by itself and loops until the first press. No names, no labels, no explanation. Left, large: a ray leaves the eye through one pixel of a small screen. Four quads in four colours, one behind the other along it, fade in one at a time, each with its number at its corner: the order it is drawn in. Each is see-through, so the colours blend where they overlap. As each comes in, a dot shows where the ray crosses it, carrying the quad's number, and flies down into a row of four threads, the first drawn to the first thread. Under the row, the pixel's array of four entries: each thread in turn reads it, a marker walking along the entries, finds its place by depth and inserts itself, the entries behind it moving over. When all four are in, the array resolves into the pixel, which fills with the blended colour, on the screen too; then everything fades and it starts over in another order, and the array and the colour come out the same. Right, a smaller card: the chained scan. Eight numbers in two blocks. Both blocks scan their own numbers at the same time, the first one slower, as a network: round after round, every number adds the one 1 place before it, then the one 2 places before it, the links of each round coming in together and staying behind in grey. In a second pass underneath, the first block's sums come down as they are and it writes its total into one cell of memory at the bottom; the next block, done first, waits, reading that cell again and again, until the total is there, then adds it to each of its own sums.]
> (no narration)

## Part 1: the same conversation, twice

**2.–2c.** [Proposed: the transparency picture shrinks into a card on the left and the scan card moves up beside it, both the same size now, side by side across the top, still looping. A stick figure, me, draws itself in under them, in the middle. Next press, two more figures draw themselves in, one under each card, a little greyer than me: the two co-workers. Next press, a trail of small circles rises from each co-worker's head to the card above, the way a thought bubble hangs over a head: each has a problem of their own.]
> Recently at work, I was helping [2b] two people on my team with [2c] two problems that had nothing to do with each other. Or so it seemed.

**3.–3c.** [Proposed: a speech bubble opens between me and each co-worker, both pointing at me, and the same scribble writes itself in both at once, line for line, over and over: the same conversation. Next press, in each card the memory its threads read and write gets the same orange outline (the pixel's array on the left, the one cell the two blocks share on the right), the rest of the card dimming a little, and "GPU memory" writes in under the cards, between them, a line from it to each outline. Next press, "?!" pops up beside each co-worker's head, more marks popping in one at a time and starting over.]
> Because I ended up having almost the same conversation with both of them. It came down to how their algorithms were using [3b] GPU memory, and to [3c] something about that memory that neither of them saw coming.

**4.–4b.** [Proposed: the transparency card comes forward: it grows, the other card and the people dimming, and its name writes in at its top: "order-independent transparency". Next press, what he saw comes in inside the card, over the eye: the little screen, large, two dashed lines joining the two. On it the four quads from the front, and where they overlap, pixels flickering from one wrong colour to another, without rest. Once the card goes back to its place, the flicker calms down to a pixel now and then.]
> One was about order-independent transparency, [4b] and a weird bug he had run into: pixels flickering intensely.

**5.** [Proposed: the transparency card goes back to its place and the scan card comes forward the same way, its name writing in at its top: "global prefix sum".]
> The other was about implementing a global prefix sum on the GPU.

**6.** [Aside: everything on screen shrinks, keeping its shape, into a card on the left and keeps running. On the way the scan card goes back to its place, so both cards are the same size again. Proposed: my figure leaves the card and moves over to the right half, growing as it goes.]
> If you're not sure what those are yet, don't worry. I'll walk you through each of them, and the details matter less here.

**7.–7b.** [On the right, a bullet writes in: "excuse to learn about GPU memory". Proposed: next press, a second bullet under it: "problems that don't look like problems".]
> I just found them to be a great excuse to make a video about GPU memory, [7b] and about how it catches people off guard, with problems that don't look like problems at all.

**8.–8e.** [Proposed: the aside ends: the bullets and my figure fade and the card grows back to fill the stage, the two cards side by side, the co-workers and their bubbles gone, the two outlines still on. Next press, a memory module comes up under the cards, a strip of sixteen cells with "GPU memory" on it: the hardware. Next press, a line runs down from each outline to the strip, and from then on, whenever a thread in a card reads or writes its memory, the cells under it on the strip blink with it. Next press, "performance" writes in between the two lines; the press after, "correctness" under it.]
> I'm particularly excited about this one, because it's one of those cases where knowing more about [8b] the hardware [8c] pays off directly in the programs you write: in [8d] how fast they run, and in [8e] whether they are correct.

## Part 2: order-independent transparency

**9.** [Proposed: the scan card, the memory module and the words go; the transparency card grows to fill the stage, its name going too, and keeps looping.]
> Before we go into any details, let's just choose the more visual example, for better intuition and understandability: order-independent transparency.

Suggested: Before we get into any details, let's start with the more visual of the two, because it's the easier one to build an intuition for: order-independent transparency. (The reason said once, and the name lands last.)

**10.** [Proposed: the threads, the array and the pixel go, and the loop stops: the eye, its little screen and the four quads, one behind the other, each see-through. On the right, the screen as the camera sees it: the four quads from the front, overlapping.]
> This is basically about rendering a bunch of semi-transparent objects.

**11.–11b.** [Numbers come in on the quads, 1 on the farthest to 4 on the nearest: they are sorted by distance. Next press, the quads fade out and come back in that order, one at a time (Erfan: "they will appear in that order"), and as each comes in it is blended onto the screen, on top of what is already there.]
> Usually you would sort them from front to back, or back to front, with respect to the camera's view, [11b] and blend each one on top of another.

Suggested: Usually, you'd sort them by their distance from the camera, back to front or front to back, [11b] and blend them one on top of another, in that order. ("With respect to the camera's view" said in plain words, and "in that order" ties it to what is on screen.)

**12.–12b.** [Erfan: the same scene copied down, with different order numbers, and different colours appear. Here: two copies of the scene and its screen come in under it, all three smaller, each with other numbers on its quads: another order. Next press, each copy draws its quads in its own order, and on each copy's screen different colours appear where the quads overlap. Proposed: the one drawn last always wins.]
> If that order in traditional blending breaks, [12b] you'll see a different result. We don't want that. We don't want the final colour to be affected by the order in which you draw each object.

Suggested: But with traditional blending, if that order ever breaks, [12b] you get a different picture. And we don't want that: the order we happen to draw things in shouldn't change what ends up on the screen. (The problem said once, as the thing to fix.)

**13.–13c.** [Erfan: focus on the first one, remove the duplicates, then many different orders, each fading in. Here: the first copy comes forward, the other two dimming. Next press, the two copies leave and the first grows back to fill the stage. Next press, its quads fade out and come back in a new order, numbered, one at a time, then in another, over and over, and its screen comes out the same every time.]
> That's what [13b] order-independent transparency is about: [13c] no matter what order your geometry is being drawn in, you will get the same result.

Suggested: That's exactly what [13b] order-independent transparency is for: [13c] draw your geometry in any order, and you still get the same picture.

**14.** [Proposed: the loop holds on its last frame; the little screen by the eye grows, and the one pixel the ray goes through is outlined.]
> That requires a special trick, though.

**15.–15d.** [Proposed: the nearest quad fades in on its own, and its point sets off along the ray toward the pixel. Next press, it stops short of the screen. Next press, under the pixel, an empty array of four entries opens, and the point goes into its first entry instead. Next press, the pixel pulses: still empty.]
> Instead of drawing to your render target like you usually do, you say: OK, [15b] wait a minute, I don't want to be on the screen yet. [15c] Let's keep track that this wants to be drawn at this location, and let's move on. [15d] Don't draw anything to the screen yet.

Suggested: Instead of drawing to your render target like you usually would, you say: [15b] wait a minute, I don't want to be on the screen yet. [15c] Just keep track that this wants to show up at this pixel, and move on. [15d] Nothing is drawn to the screen yet. ("Let's", "let's" and "yet" said once each.)

**16.** [Proposed: everything goes back: the quads gone, the array empty, the pixel empty. Erfan: an arrow along the array, near at one end and far at the other. Here: it writes in under the array, "near" at its left end and "far" at its right: the entries are kept in order of distance.]
> Let's see that in action, to show you what I mean.

Suggested: Let's see it in action. (The second half says the first again.)

**17.–17b.** [The yellow quad fades in first, its number 1 on it, and its point drops into the array's first entry. Next press, the pixel on the screen pulses, still empty: nothing was drawn.]
> The first object decides it wants to show yellow. It writes to an array, [17b] and doesn't output anything.

Suggested: The first object to be drawn wants to show yellow here. It writes yellow into the array, [17b] and draws nothing on the screen.

**18.–18b.** [The blue quad, nearer than the yellow, fades in with its number 2, and its point comes down over the array. Next press, the yellow moves one entry along toward "far", and the blue takes the first entry.]
> The next object sees that it's in front of the yellow, [18b] and so it needs to push yellow up.

Suggested: The next object sees that it's in front of the yellow, [18b] so it pushes the yellow one place further back. ("Up" becomes "further back", the way the near-to-far arrow points; the meaning is the same.)

(to be continued)

Ideas for a gentler way into this part (Claude's, not in the script; take any or none):

- Two quads before four. With two, swapping the order already changes the overlap's colour, and there is less to hold in your head. The other two can join once the idea has landed.
- Say once, with numbers, why the order matters: half-see-through blue over yellow is mostly blue; yellow over blue is mostly yellow. The one drawn last is on top, whatever its distance.
- Give the trick a picture people know: a waiting list at the pixel. Nobody paints; each object signs the list, which is kept sorted near to far. When everyone has signed, the pixel paints the list from far to near, once. Two phases, collect and then resolve, each with its own pause.
- Play one whole walk-through slowly, objects one at a time with no threads, right up to the resolve, and stop on the finished pixel. Only then ask: "but on a GPU, these objects aren't drawn one at a time, are they?" That is where the threads come in, and coherency becomes the next question instead of a rush.
- A short recap before moving on: "don't draw, take notes; keep them sorted; draw once at the end".
