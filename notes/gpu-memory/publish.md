# Publishing the GPU memory video

Texts to paste, and what is settled. Erfan, 26 Dec, with the recording done: "let's tackle things one by one": the title and the thumbnail's text first, then the description, then the socials. The link to the video: TODO (after the upload).

## What is left

As of 26 Dec, after the titles were settled. Erfan asked: "what's left on todo".

- [x] Titles for the A/B test (below).
- [x] Thumbnail text: GPU MEMORY CASTLE. Six designs made here as a start.
- [ ] Thumbnail, final: Erfan designs it in another chat ("I'll design the title later in another chat": read as the thumbnail, since the titles are settled in the same message; to confirm).
- [ ] Description: the draft below, for Erfan to go through. It still needs the chapters' times from the final cut, the music credit, and the blog link.
- [ ] LinkedIn and X: the two texts, once Erfan has picked the clip; the link goes in the first comment or reply.
- [ ] After the upload: the video's link into this file and into the socials' first comment.
- [ ] Blog post: the video at the top, the description's opening, the chapters.
- [ ] Housekeeping: push the local commits (Erfan's word); the video page's artifact is set to public (is that meant?); `www.youtube.com` and `yt3.ggpht.com` are still on the environment's allowed hosts from the comments attempt (keep or remove?).

## Titles: settled. Thumbnail text: settled

Erfan, 26 Dec: "I'm thinking "GPU Memory Castle" like a little play on words", and then: "I'm thinking GPU Memory Castle to be a thumnail thing still need ideas on title which needs to be better I think. maybe both should be the same and that's ok? I was thinking the actual title should be more descriptive of what's in there and the thumbnail should cause curiousity".

- **Thumbnail text: GPU MEMORY CASTLE.** Settled.
- **Titles, for the A/B test. Settled** (Erfan, 26 Dec: "I'll go with these two titles for A/B test"):
  - How to Think About GPU Memory: Ordering and Coherency
  - What a Flickering Bug Taught Me About GPU Memory

  They came from four that Claude offered; the other two were "A Lock Didn't Fix Our Race Condition: GPU Memory Explained" (Claude's pick) and "Why GPU Threads Read Stale Data, and How to Fix It". The title is not the thumbnail's words: the two are shown side by side, so the same words twice tell the viewer one thing instead of two.
- No "Lego" in either (see the license section).

Before his idea, six pairings of a title with its own thumbnail text were on the table: "The GPU Bug a Lock Couldn't Fix" / LOCKED. STILL BROKEN.; "The Lie in Every Picture of GPU Memory" / THIS IS A LIE; "Your GPU Threads Don't See the Same Memory" / SAME LIST?; "One Keyword Fixed Our Flickering GPU Bug" / ONE WORD; "I Fixed the Race Condition. It Still Flickered." / BUT WHY?!; "The Accidental Disco Castle (a GPU Memory Bug)" / NOT A FEATURE.

## Thumbnails: six designs to choose from

On a design canvas: https://claude.ai/artifact/SdhFn9qbupojTxRiEyGFpp (each can be opened, its words and pieces changed there, and saved with the download button above it: PNG 1x gives 1280 x 720). The same six as files: `thumbnails/out/`, with a sheet of all of them. All say GPU MEMORY CASTLE, in the last thumbnail's type (Anton, off-white, the last word orange) on its dark ground; since the words only name the thing, each picture carries the question.

1. **Locked, still broken.** The words on the left, the flickering castle on the right, a big padlock on it.
2. **Broken half, fixed half.** The castle cut down the middle: flickering on the left with a cross, right on the right with a check.
3. **On its caches and memory.** The castle stands on two caches and a row of memory; the list in one cache is circled, and it is not the list memory has.
4. **The stick figure wonders.** Erfan's figure, a thought cloud with "?!", the flickering castle.
5. **Three threads, one pixel.** Blue, pink and yellow threads, a dashed arrow from each to one circled spot on the castle, which flickers inside the circle.
6. **Memory, in memory cells.** The word MEMORY set in six cells like a list, one circled; the castle beside it.

How they are made (`thumbnails/`): `castle.cjs` renders the castle with the page's own WebGPU renderer at 2560 x 1440, on black and on white; `matte.cjs` cuts it out of the pair with its real transparency; `figure.cjs` draws the stick figure with the page's own strokes; `designs.cjs` holds the six designs as markup, `gen.cjs` makes local pages of them (`shot.cjs` takes their pictures) and `dc.cjs` the canvas's artboards.

The flickering castle is put together, not captured: this session has no graphics card, and without one the race does not show. Blocks of pixels take either the right picture or the one blended in a random order. A frame from Erfan's own machine could take its place.

Chosen: none here. Erfan designs the final one in another chat; these six are there to start from.

## The castle, its license, and the word "Lego"

Erfan: "I need to mention the license for the castle lego thing, can I actually use that in the video If I have attribution? what about in the thumbnail?"

Yes to both. What was checked (26 Dec, from search results; ldraw.org and lego.com could not be opened from this session, so the wording is from copies of the pages):

- The castle was designed in Erfan's other Claude chat, the one that made the artifact "MLAB without an interlock": a script places its 870 pieces (towers, walls, roofs, rose window, moat). It is not a copy of a LEGO set; the ready-made models of real sets were left out on purpose. (That chat's own account, pasted by Erfan on 26 Dec; in the drafts. Claude had written "your own model" here before.) Only the shapes of the parts come from elsewhere: the LDraw Parts Library, from the GitHub mirror gkjohnson/ldraw-parts-library; the castle uses 40 different parts.
- That chat rechecked the license tag of every part file behind its models, 186 in all: each carries LDraw's "CCAL 2.0" tag, which is CC BY 2.0. (The library as a whole is under CC BY 2.0 and CC BY 4.0, as its Contributor Agreement says.) CC BY allows any use, commercial too, with credit.
- LDraw's own readme (`CAreadme.txt`) says pictures rendered from the parts are not treated as derivative works, and that where credit is due, "an attribution to 'The LDraw Parts Library'" is accepted in place of a full list of authors.
- So one credit line in the description covers the video and the thumbnail. A thumbnail cannot carry a credit; the description under it is the place.
- The trademark is a separate matter from the license. The LEGO Group asks that its logo is not used, that the word is not made a brand of yours (not in a title, not large on a picture), and suggests a line saying it is not involved. Saying "Lego" in passing in the narration is ordinary use.
- This is a reading of the published terms, not legal advice.

The two lines for the description:

```text
The castle is an original model made for this video, built from parts of the LDraw Parts Library (https://www.ldraw.org), licensed under CC BY 2.0.
LEGO® is a trademark of the LEGO Group of companies, which does not sponsor, authorize or endorse this video.
```

Sources: https://sources.debian.org/src/ldraw-parts/2502%2Bds-2/CAreadme.txt (a copy of the readme), https://www.ldraw.org/docs-main/licenses/legal-info.html, https://www.ldraw.org/docs-main/licenses/ldraw-org-contributor-agreement.html, https://www.lego.com/legal/notices-and-policies/fair-play

## YouTube description: draft, for Erfan to go through

Claude's draft, from the words of the script. The chapters' names are suggestions after the video's own sections (the last video's were Erfan's, from the final cut); their times, the blog link and the music line wait for the final cut.

```text
Recently at work, our translucent objects started flickering. It looked like a classic race condition, so we added a lock. The flickering stayed.

The reason was surprising: it had to do with how the algorithm interacts with GPU memory. This video follows that bug, from the idea behind order-independent transparency to the two things a correct GPU program needs from memory: ordering and coherency.

What you'll learn here doesn't only apply to transparency. It applies to any algorithm on the GPU in which multiple threads communicate through memory.

For a more formal definition of these concepts, see the Vulkan Memory Model:
https://docs.vulkan.org/spec/latest/appendices/memorymodel.html

Chapters
0:00 Intro & Motivation
TODO Transparency & Sorting
TODO When Sorting Fails
TODO A List Per Pixel
TODO Pixels Become Threads
TODO The Race Condition
TODO Adding a Lock
TODO But Why Does It Still Flicker?
TODO Caches
TODO Coherency
TODO Ordering & Coherency
TODO The Fix
TODO Beyond the GPU
TODO Wrap up

Blog post: TODO

Credits
The castle is an original model made for this video, built from parts of the LDraw Parts Library (https://www.ldraw.org), licensed under CC BY 2.0.
LEGO® is a trademark of the LEGO Group of companies, which does not sponsor, authorize or endorse this video.
Music: TODO
```

Links that could go under the Vulkan one, if wanted (checked 26 Dec): the SPIR-V extension the model comes with, https://github.khronos.org/SPIRV-Registry/extensions/KHR/SPV_KHR_vulkan_memory_model.html; Microsoft's page that documents `globallycoherent`, https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/sm5-object-rwtexture2d; the Vulkan tutorial's chapter on memory models, https://docs.vulkan.org/tutorial/latest/Advanced_Vulkan_Compute/03_Memory_Models/01_introduction.html

## LinkedIn, X and the clip

To write, after the description. The link goes in the first comment or reply, not in the post.

## The blog post

To write, after the upload: the video at the top, the description's opening, and the chapters.
