# Publishing the GPU memory video

Texts to paste, and what is settled. Erfan, 26 Dec, with the recording done: "let's tackle things one by one": the title and the thumbnail's text first, then the description, then the socials. The link to the video: TODO (after the upload).

## Title and thumbnail text: to settle

Six pairings, each a different angle and a different picture. The thumbnail's text never repeats the title. No "Lego" in either (see the license section).

| # | Angle | Title | Thumbnail text | Picture |
|---|---|---|---|---|
| 1 | The fix that failed | The GPU Bug a Lock Couldn't Fix | LOCKED. STILL BROKEN. | The flickering castle with a big padlock on it |
| 2 | The hidden lie | The Lie in Every Picture of GPU Memory | THIS IS A LIE | Three threads wired straight to one memory box, inside a red dashed circle |
| 3 | Two versions | Your GPU Threads Don't See the Same Memory | SAME LIST? | The same list twice, in a cache and in memory, with different contents, each circled |
| 4 | One keyword | One Keyword Fixed Our Flickering GPU Bug | ONE WORD | `globallycoherent` in code type; the castle half broken, half fixed |
| 5 | First person | I Fixed the Race Condition. It Still Flickered. | BUT WHY?! | Erfan's stick figure with the thought cloud, the castle behind |
| 6 | Playful | The Accidental Disco Castle (a GPU Memory Bug) | NOT A FEATURE | The castle in full disco colors |

Claude's pick: 1, with 3's title as the A/B title. A lock that doesn't fix a race contradicts what every programmer expects, and the picture says it without the title. 3 gives the test a different angle: the insight, not the story.

Other titles considered: "We Added a Lock. The GPU Bug Stayed."; "Why a Lock Isn't Enough on the GPU"; "The Hidden Assumption Behind Every GPU Lock" (the last video's pattern); "How GPU Memory Really Works, Told by One Bug".

Settled: nothing yet.

## The castle, its license, and the word "Lego"

Erfan: "I need to mention the license for the castle lego thing, can I actually use that in the video If I have attribution? what about in the thumbnail?"

Yes to both. What was checked (26 Dec, from search results; ldraw.org and lego.com could not be opened from this session, so the wording is from copies of the pages):

- The castle is Erfan's own model (`lego/castle.json`: 870 pieces of 42 different parts). Only the shapes of the parts come from elsewhere: the LDraw Parts Library.
- The library is licensed under CC BY 2.0 and CC BY 4.0, as its Contributor Agreement says. Both allow any use, commercial too, with credit.
- LDraw's own readme (`CAreadme.txt`) says pictures rendered from the parts are not treated as derivative works, and that where credit is due, "an attribution to 'The LDraw Parts Library'" is accepted in place of a full list of authors.
- So one credit line in the description covers the video and the thumbnail. A thumbnail cannot carry a credit; the description under it is the place.
- The trademark is a separate matter from the license. The LEGO Group asks that its logo is not used, that the word is not made a brand of yours (not in a title, not large on a picture), and suggests a line saying it is not involved. Saying "Lego" in passing in the narration is ordinary use.
- This is a reading of the published terms, not legal advice.

The two lines for the description:

```text
The castle is my own model, built from parts of the LDraw Parts Library (https://www.ldraw.org), licensed under CC BY 2.0 and CC BY 4.0.
LEGO® is a trademark of the LEGO Group of companies, which does not sponsor, authorize or endorse this video.
```

Sources: https://sources.debian.org/src/ldraw-parts/2502%2Bds-2/CAreadme.txt (a copy of the readme), https://www.ldraw.org/docs-main/licenses/legal-info.html, https://www.ldraw.org/docs-main/licenses/ldraw-org-contributor-agreement.html, https://www.lego.com/legal/notices-and-policies/fair-play

## YouTube description: draft, to go through with Erfan after the title

Claude's draft, from the words of the script. The chapters and the music line wait for the final cut.

```text
Recently at work, our translucent objects started flickering. It looked like a classic race condition, so we added a lock. The flickering stayed.

The reason was surprising: it had to do with how the algorithm interacts with GPU memory. This video follows that bug, from the idea behind order-independent transparency to the two things a correct GPU program needs from memory: ordering and coherency.

What you'll learn here doesn't only apply to transparency. It applies to any algorithm on the GPU in which multiple threads communicate through memory.

For a more formal definition of these concepts, see the Vulkan Memory Model:
https://docs.vulkan.org/spec/latest/appendices/memorymodel.html

Chapters
TODO: names and times from the final cut
0:00 Intro

TODO: blog post link

Credits
The castle is my own model, built from parts of the LDraw Parts Library (https://www.ldraw.org), licensed under CC BY 2.0 and CC BY 4.0.
LEGO® is a trademark of the LEGO Group of companies, which does not sponsor, authorize or endorse this video.
TODO: music
```

Links that could go under the Vulkan one, if wanted (checked 26 Dec): the SPIR-V extension the model comes with, https://github.khronos.org/SPIRV-Registry/extensions/KHR/SPV_KHR_vulkan_memory_model.html; Microsoft's page that documents `globallycoherent`, https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/sm5-object-rwtexture2d; the Vulkan tutorial's chapter on memory models, https://docs.vulkan.org/tutorial/latest/Advanced_Vulkan_Compute/03_Memory_Models/01_introduction.html

## LinkedIn, X and the clip

To write, after the description. The link goes in the first comment or reply, not in the post.

## The blog post

To write, after the upload: the video at the top, the description's opening, and the chapters.
