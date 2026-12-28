# Publishing the GPU memory video

Texts to paste, and what is settled. Erfan, 26 Dec, with the recording done: "let's tackle things one by one": the title and the thumbnail's text first, then the description, then the socials. The video: https://youtu.be/bl_o9icG4Kg

## What is left

As of 26 Dec, with the video up.

- [x] Titles for the A/B test (below).
- [x] Thumbnails for the A/B test: Erfan's own two (below).
- [x] Description: posted by Erfan, without a music line.
- [ ] LinkedIn and X: the texts are drafted (below), with the description's first line; Erfan picks the clip. The link goes in the first comment or reply.
- [x] The video is up: https://youtu.be/bl_o9icG4Kg. Its link is in this file, in the socials' first comment and reply, and in the blog post.
- [x] Blog post: on the site since 26 Dec (pull request 15).
- [ ] Housekeeping: the video page's artifact is set to public (is that meant?); `www.youtube.com` and `yt3.ggpht.com` are still on the environment's allowed hosts from the comments attempt (keep or remove?).

## Titles: settled. Thumbnail text: settled

Erfan, 26 Dec: "I'm thinking "GPU Memory Castle" like a little play on words", and then: "I'm thinking GPU Memory Castle to be a thumnail thing still need ideas on title which needs to be better I think. maybe both should be the same and that's ok? I was thinking the actual title should be more descriptive of what's in there and the thumbnail should cause curiousity".

- **Thumbnail text: GPU MEMORY CASTLE.** Settled.
- **Titles, for the A/B test. Settled** (Erfan, 26 Dec: "I'll go with these two titles for A/B test"):
  - How to Think About GPU Memory: Ordering and Coherency
  - What a Flickering Bug Taught Me About GPU Memory

  They came from four that Claude offered; the other two were "A Lock Didn't Fix Our Race Condition: GPU Memory Explained" (Claude's pick) and "Why GPU Threads Read Stale Data, and How to Fix It". The title is not the thumbnail's words: the two are shown side by side, so the same words twice tell the viewer one thing instead of two.
- No "Lego" in either (see the license section).

Before his idea, six pairings of a title with its own thumbnail text were on the table: "The GPU Bug a Lock Couldn't Fix" / LOCKED. STILL BROKEN.; "The Lie in Every Picture of GPU Memory" / THIS IS A LIE; "Your GPU Threads Don't See the Same Memory" / SAME LIST?; "One Keyword Fixed Our Flickering GPU Bug" / ONE WORD; "I Fixed the Race Condition. It Still Flickered." / BUT WHY?!; "The Accidental Disco Castle (a GPU Memory Bug)" / NOT A FEATURE.

## Thumbnails: final

Erfan's own, made in another chat (26 Dec: "these are my thumbnails for A/B testing use the second one with disco in the name for my website/blog"). In `thumbnails/final/`, as he sent them (2000 x 1125, WebP):

- **A, `a-split.webp`:** GPU MEMORY CASTLE, the last word yellow; the castle breaks into pixels on red at the left and is whole on green at the right.
- **B, `b-disco.webp`:** GPU MEMORY CASTLE with DISCO written in by hand between the last two words, in pink; the castle in full flicker on purple. It was the website's picture until 28 Dec.
- **C, `c-question.webp`** (28 Dec: "can you replace my thumbnail in blog with the new thumbnail I put?"): WHAT DOES THIS HAVE TO DO WITH GPU MEMORY?, the last two words in light green, a row of memory cells under them, the castle on dark blue with slices of it shifted. **This one is the website's now**, everywhere: the card, the player and link previews.

The site's card is 16:10, and a 16:9 picture cut to that loses its sides, and with them the ends of its words. So the website's picture has a version for the card with its ground carried on above and below (`thumbnails/card.py`).

## The six designs made here before that

On a design canvas: https://claude.ai/artifact/SdhFn9qbupojTxRiEyGFpp (each can be opened, its words and pieces changed there, and saved with the download button above it: PNG 1x gives 1280 x 720). The same six as files: `thumbnails/out/`, with a sheet of all of them. All say GPU MEMORY CASTLE, in the last thumbnail's type (Anton, off-white, the last word orange) on its dark ground; since the words only name the thing, each picture carries the question.

1. **Locked, still broken.** The words on the left, the flickering castle on the right, a big padlock on it.
2. **Broken half, fixed half.** The castle cut down the middle: flickering on the left with a cross, right on the right with a check.
3. **On its caches and memory.** The castle stands on two caches and a row of memory; the list in one cache is circled, and it is not the list memory has.
4. **The stick figure wonders.** Erfan's figure, a thought cloud with "?!", the flickering castle.
5. **Three threads, one pixel.** Blue, pink and yellow threads, a dashed arrow from each to one circled spot on the castle, which flickers inside the circle.
6. **Memory, in memory cells.** The word MEMORY set in six cells like a list, one circled; the castle beside it.

How they are made (`thumbnails/`): `castle.cjs` renders the castle with the page's own WebGPU renderer at 2560 x 1440, on black and on white; `matte.cjs` cuts it out of the pair with its real transparency; `figure.cjs` draws the stick figure with the page's own strokes; `designs.cjs` holds the six designs as markup, `gen.cjs` makes local pages of them (`shot.cjs` takes their pictures) and `dc.cjs` the canvas's artboards.

The flickering castle is put together, not captured: this session has no graphics card, and without one the race does not show. Blocks of pixels take either the right picture or the one blended in a random order. A frame from Erfan's own machine could take its place.

Chosen: none of these; Erfan made his own (above).

## The castle, its license, and the word "Lego"

Erfan: "I need to mention the license for the castle lego thing, can I actually use that in the video If I have attribution? what about in the thumbnail?"

Yes to both. What was checked (26 Dec, from search results; ldraw.org and lego.com could not be opened from this session, so the wording is from copies of the pages):

- The castle was designed in Erfan's other Claude chat, the one that made the artifact "MLAB without an interlock": a script places its 870 pieces (towers, walls, roofs, rose window, moat). It is not a copy of a LEGO set; the ready-made models of real sets were left out on purpose. (That chat's own account, pasted by Erfan on 26 Dec; in the drafts. Claude had written "your own model" here before.) Only the shapes of the parts come from elsewhere: the LDraw Parts Library, from the GitHub mirror gkjohnson/ldraw-parts-library; the castle uses 40 different parts.
- That chat rechecked the license tag of every part file behind its models, 186 in all: each carries LDraw's "CCAL 2.0" tag, which is CC BY 2.0. (The library as a whole is under CC BY 2.0 and CC BY 4.0, as its Contributor Agreement says.) CC BY allows any use, commercial too, with credit.
- LDraw's own readme (`CAreadme.txt`) says pictures rendered from the parts are not treated as derivative works, and that where credit is due, "an attribution to 'The LDraw Parts Library'" is accepted in place of a full list of authors.
- So one credit line in the description covers the video and the thumbnail. A thumbnail cannot carry a credit; the description under it is the place.
- The trademark is a separate matter from the license. The LEGO Group asks that its logo is not used, that the word is not made a brand of yours (not in a title, not large on a picture), and suggests a line saying it is not involved. Saying "Lego" in passing in the narration is ordinary use.
- This is a reading of the published terms, not legal advice.

The line for the description, which is the credit the license asks for:

```text
The castle is an original model made for this video, built from parts of the LDraw Parts Library (https://www.ldraw.org), licensed under CC BY 2.0.
```

The trademark line the LEGO Group suggests stood under it until Erfan took it out (26 Dec: "remove the lego trademark"). It is a courtesy, not part of the parts' license.

Sources: https://sources.debian.org/src/ldraw-parts/2502%2Bds-2/CAreadme.txt (a copy of the readme), https://www.ldraw.org/docs-main/licenses/legal-info.html, https://www.ldraw.org/docs-main/licenses/ldraw-org-contributor-agreement.html, https://www.lego.com/legal/notices-and-policies/fair-play

## YouTube description

Erfan's text and chapters (26 Dec, in the drafts). Changed in them: capital letters, "Independant", "the GPU memory" to "GPU memory", a question mark, and `CPU<->GPU`, since YouTube takes no `<` or `>` in a description. That one first became "CPU ⇄ GPU Transfers", and the arrow made YouTube drop all the chapters (Erfan, 27 Dec: "ok it was the cpu gpu thing"): plain words in chapter names. The chapters keep YouTube's rules: the first at 0:00, in order, none shorter than ten seconds. The credit is the one the parts' license asks for.

```text
When a flickering bug leads us to learn more about GPU memory

This video follows that bug, from the idea behind order-independent transparency to the two things a correct GPU program needs from memory: ordering and coherency.

What you'll learn here doesn't only apply to transparency. It applies to any algorithm on the GPU in which multiple threads communicate through memory.

For a more formal definition of these concepts, see the Vulkan Memory Model:
https://docs.vulkan.org/spec/latest/appendices/memorymodel.html

Chapters
0:00 Intro
1:08 The Challenge
3:18 Order-Independent Transparency
4:55 GPU Threads in Parallel
5:45 Race Condition and Locks
7:30 Coherency
10:25 Ordering and Coherency
10:40 How Do We Get Coherency?
11:30 CPU and GPU Transfers
12:00 More About Ordering
13:00 Final Words

Credits
The castle is a model built from parts of the LDraw Parts Library (https://www.ldraw.org), licensed under CC BY 2.0.
```

As posted, the chapters stand above the Vulkan link, and Erfan's own footer follows the credits (Writing, LinkedIn, Graphics consulting & training at DevSH).

Links that could go under the Vulkan one, if wanted (checked 26 Dec): the SPIR-V extension the model comes with, https://github.khronos.org/SPIRV-Registry/extensions/KHR/SPV_KHR_vulkan_memory_model.html; Microsoft's page that documents `globallycoherent`, https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/sm5-object-rwtexture2d; the Vulkan tutorial's chapter on memory models, https://docs.vulkan.org/tutorial/latest/Advanced_Vulkan_Compute/03_Memory_Models/01_introduction.html

## LinkedIn, X and the clip

Drafts: the description's first line (Erfan: "same hook line for twitter and linkedin"), then its own words. The link goes in the first comment or reply, not in the post.

LinkedIn, with the clip attached:

```text
When a flickering bug leads us to learn more about GPU memory

I made a video that follows that bug, from the idea behind order-independent transparency to the two things a correct GPU program needs from memory: ordering and coherency.

What you'll learn there doesn't only apply to transparency. It applies to any algorithm on the GPU in which multiple threads communicate through memory.

Full video in the first comment.
```

First comment: `https://youtu.be/bl_o9icG4Kg`

X, with the same clip (the whole text: Erfan has no length limit there):

```text
When a flickering bug leads us to learn more about GPU memory

I made a video that follows that bug, from the idea behind order-independent transparency to the two things a correct GPU program needs from memory: ordering and coherency.

What you'll learn there doesn't only apply to transparency. It applies to any algorithm on the GPU in which multiple threads communicate through memory.

Full video in the reply.
```

Reply to it with: `Full video: https://youtu.be/bl_o9icG4Kg`

An idea for a second line in both, since the clip shows exactly that: "We added a lock. It still flickered."

The clip, a suggestion: from "You might say here: 'This is nothing new...'" (beat 40) to "But why?" (beat 45b). It has the race, the lock, and the flickering that stays, and it stops on the question the video answers. By the chapters it is inside "Race Condition and Locks" and ends around 7:30. Erfan picks.

## The blog post

`src/content/posts/2026-12-26-how-to-think-about-gpu-memory/index.mdx`: the video at the top, the description's text (its first line is the post's own description), the Vulkan Memory Model link, the chapters with their times linked, and the LDraw credit; thumbnail B on the card, the player and link previews. The title is the video's own, and the address is `/blog/how-to-think-about-gpu-memory/`, which cannot change once the post is out.

The site's players show the post's own picture since this post (`src/components/YouTube.astro`): YouTube's would switch between A and B while the test runs.
