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
> Because I ended up having almost the same conversation with both of them. It came down to how their algorithms were using [3b] GPU memory, and to [3c] something about that memory that neither of them saw coming and caught them off guard.

**4.–4b.** [Proposed: the transparency card comes forward: it grows, the other card and the people dimming, and its name writes in at its top: "order-independent transparency". Next press, what he saw comes in inside the card, over the eye: the little screen, large, two dashed lines joining the two. On it the four quads from the front, and where they overlap, pixels flickering from one wrong colour to another, without rest. Once the card goes back to its place, the flicker calms down to a pixel now and then.]
> One was about order-independent transparency, [4b] and a weird flickering bug he had run into.

**5.** [Proposed: the transparency card goes back to its place and the scan card comes forward the same way, its name writing in at its top: "global prefix sum".]
> The other was about getting consistent correct result with global prefix sum on the GPU.

> I'm not here to teach you how these two algorithms work in detail, that's not the goal. you could apply these learning to any other algorithm that .... 

[TODO: naming examples and showing their animations here to see it applies to more]

> the common theme in this video is a lot of threads running in parallel trying to communicate with eachother through gpu memory.

**7.–7b.** [On the right, a bullet writes in: "excuse to learn about GPU memory". Proposed: next press, a second bullet under it: "problems that don't look like problems".]

**8.–8e.** [Proposed: the aside ends: the bullets and my figure fade and the card grows back to fill the stage, the two cards side by side, the co-workers and their bubbles gone, the two outlines still on. Next press, a memory module comes up under the cards, a strip of sixteen cells with "GPU memory" on it: the hardware. Next press, a line runs down from each outline to the strip, and from then on, whenever a thread in a card reads or writes its memory, the cells under it on the strip blink with it. Next press, "performance" writes in between the two lines; the press after, "correctness" under it.]
> I'm particularly excited about this one, because it's one of those cases where knowing more about [8b] the hardware [8c] pays off directly in the programs you write: in [8d] how fast they run, and in [8e] whether they are correct at all.

> My goal in this video is to show you a better mental model of how you as a programmer should think about GPU memory and ensure safe memory communication that doesn't break like ours did.
> In our way, I'm going to show you what memory order and memory coherency means, 
> also show you patterns where you use atomic operations to synchronize and communicate other data and where they could break.


## Part 2: order-independent transparency

**9.** [Proposed: the scan card, the memory module and the words go; the transparency card grows to fill the stage, its name going too, and keeps looping.]
> Before we get into any details, let's start with the more visual of the examples, because it's the easier one to build an intuition for: the order-independent transparency. 

Ideas for a gentler way into this part (Claude's, not in the script; take any or none):

- Two quads before four. With two, swapping the order already changes the overlap's colour, and there is less to hold in your head. The other two can join once the idea has landed.
- Say once, with numbers, why the order matters: half-see-through blue over yellow is mostly blue; yellow over blue is mostly yellow. The one drawn last is on top, whatever its distance.
- Give the trick a picture people know: a waiting list at the pixel. Nobody paints; each object signs the list, which is kept sorted near to far. When everyone has signed, the pixel paints the list from far to near, once. Two phases, collect and then resolve, each with its own pause.
- Play one whole walk-through slowly, objects one at a time with no threads, right up to the resolve, and stop on the finished pixel. Only then ask: "but on a GPU, these objects aren't drawn one at a time, are they?" That is where the threads come in, and coherency becomes the next question instead of a rush.
- A short recap before moving on: "don't draw, take notes; keep them sorted; draw once at the end".
