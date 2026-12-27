# Making a video

How Erfan and Claude make a YouTube video for the channel. Read this before working on one. The rules in `CLAUDE.md` under "Working with Erfan" apply here too.

Two videos were made this way:

| Video | Files | What to look at |
|---|---|---|
| GPU-Driven Anything (October 2026) | `notes/video/`, `src/content/posts/2026-10-24-gpu-driven-anything/gpu-push-back.html` | One interactive page that is also the post's demo, with presentation mode inside it. |
| The Hidden Assumption in Every Volume Renderer (November 2026) | `notes/volumetrics/` | A test bench of separate scenes built from `src/`, presentation mode on top, a notes window, and tools that render the video from a narration recording. Its `README.md` describes all of it. |

## The order of work

Erfan, 24 Dec: "from now on when I'm writing script + animation directions you'll add it to the presentation mode with proper animations and transitions."

1. **Script and directions.** Erfan writes the narration, with the animation directions in brackets after the phrase they belong to.
2. **Into the script and into the video, in one go.** The draft goes into `script-drafts.md` and the beats into `script.md` (see "Narration"). Then every press becomes a beat of presentation mode, with the animation Erfan described and a proper transition from the beat before it. No waiting for a go-ahead, and no stop on the bench first. A press Erfan gave no animation for is still a beat, so the video's presses are the script's: it changes nothing until Erfan says what it shows.
3. **The bench** is for what is still open: ways to compare when Erfan asks for ideas, or a picture that needs trying before it has a place in the script. What is settled lives in the video.
4. **Recording.** Erfan records in the page, in presentation mode. Nothing is cut in from elsewhere: whatever the video shows has to be drawn in the page itself, live (Erfan, 24 Dec: "i won't cut anything myself everything I will record will be visible here").
5. **Release.** Description, chapters, social texts, clip, thumbnail, blog post.

## Working in parallel

Before starting, think about what to do first so that Erfan is never waiting on a long build.

- When Erfan sends a draft, the script comes first: the draft into `script-drafts.md`, the beats into `script.md`, and what needs Erfan's eye said in the chat (a suggestion, a choice made for him). Then the beats, straight away. Erfan works on the words while Claude builds.
- The script is never blocked by the animation. Read `script.md` again before changing it, and keep Erfan's edits.
- Show the page early and often: a rough beat Erfan can react to beats a polished one an hour later.

## Files

A video gets its own folder, `notes/<slug>/`, kept out of the blog: nothing in `src/content` links to it until the post is written.

- `README.md`: what the page is, how to build it, the scenes, the keys.
- The page itself: one self-contained HTML file. If it is built from parts, the sources are in `src/` and only they are edited, never the built page.
- `script-drafts.md`: Erfan's drafts, word for word. Never edited, only added to.
- `script.md`: the working script.
- `publish.md`: the release texts.
- `outline.md`: the video's flow, section by section: what the viewer should leave each with, where it is (to write, scripted, on the bench, in the video), what was set up and not paid off yet, open questions for Erfan, and Claude's ideas, marked as ideas. Erfan jumps around and sends outlines of what is coming: they go into `script-drafts.md` word for word and into this map, which is brought up to date whenever the script or the page changes. Read it first in a new session.

Whether a new video reuses the volumetrics engine (`build.mjs`, the engine in `src/app.js`, `src/present.js`, `tools/`) or starts as a fresh page is decided per video, with Erfan.

## Visualizations

- The page opens on the bench, never on the video: a row of scenes, each a place to try one animation, with its own buttons and settings under the stage. Scenes don't have to be in the video's order or run into each other, and a prototype may never make it into the video. The video is a mode of the same page (<kbd>V</kbd>), as in the volumetrics page.
- A part of the script Erfan has given directions for goes straight into the video's beats (see "The order of work"). Its pieces can also be scenes on the bench, to try settings on.
- When it is open how to show something, build the ways side by side in one scene so Erfan can compare them, and write down which one the video uses.
- The page is captured full screen for a YouTube video (Erfan, 24 Dec). What a beat is about sits where the eye goes, in or near the middle and large enough to read, with the rest arranged around it. Nothing the viewer has to read or follow sits where YouTube puts its own things over the picture: the strip along the bottom (progress bar, controls, captions), the strip along the top (the title), and the corners (the channel's mark bottom right, the cards top right). Claude's working margins on the 1920 × 1080 stage: the bottom 130 and the top 70 stay clear of anything that matters. Check every new layout against this before showing it.
- Every element on screen has to help the viewer understand something. No labels, readouts, legends or decorations that the narration at that moment doesn't need. When in doubt, leave it out and say so.
- Something is always moving. Even while Erfan talks over a picture that isn't changing, something on it changes or repeats until the next press: the particles wobble, the camera keeps going round, the animation that was just shown plays again and again, a value sweeps back and forth. A frame that sits perfectly still is a mistake unless Erfan asked for a hold.
- That motion is the subject's own, not decoration: it shows again what the narration is about at that moment. A loop restarts cleanly, and it must not pull the eye away from the thing being explained.
- Motion in the manner of manim: formulas write in and reshape into each other, things move to where they are needed instead of cutting.
- A colour keeps one meaning for the whole video (in volumetrics: red takes light away, green adds it).
- Focus means the rest loses its colour (Erfan, 26 Dec: "when I say focus on something try to decolor other things as well"). When a direction says to focus on or highlight something, what is focused on keeps its colours and is lit, and everything else on the stage is decoloured and steps back. And a dashed frame round something is there only while that thing is being spoken about: one frame at a time, which moves to the next point ("there is 2 at the same time right now which is wrong").
- What is out of focus does not move (Erfan, 26 Dec: "rule is when something is out of focus or greyed out it's animation will also pause"). A picture that is greyed out, or stands back behind something, holds still where it was, and goes on from there when it is back in focus. Give each such picture a clock of its own that can be held; do not let a shared loop keep it running under the grey.
- What is locked out wears a lock (Erfan, 26 Dec: "when something is disabled/greyed out, I want it to have a lock picture on it"). Read for the GPU memory video as: a thread that is greyed because another thread is in the lock gets a shut padlock on its card, wherever the lock is in the picture. Things greyed only because the focus is elsewhere do not get one; that reading is Claude's, to check with him if it comes up again.
- The picture and the data say the same thing (Erfan, 26 Dec: the camera setup "should remain and be consistent with what's there on the color array"). When a view of the scene stands beside the data made from it, the view shows what the data holds at that moment, and what is picked out in the data is picked out in the view too, on the geometry itself.
- Before showing anything: open the page in the pre-installed Chromium, take screenshots of what changed, look at them, and fix what is off. Then republish the artifact and say what to look at. Republish often, not only at milestones.

## The cold open

Every video starts before the first word: a picture that plays by itself and loops, with no names, no labels and no explanation, there to make the viewer curious. It is beat 1 and has no narration. It usually shows the thing the video will take apart, already working.

## Reusing what exists

Erfan's earlier pages are a kit of parts, and the videos should look like one channel:

- From GPU-Driven Anything (`gpu-push-back.html`): the rows of thread blocks, the memory cells and the values flying between them, the cards, the code panels, the aside.
- From volumetrics (`notes/volumetrics/src/`): the stick figure and its readout, the asides with the figure, text that writes in and reshapes, the plots.

## Narration

Read this first. Erfan, 23 Dec: "you added a lot of stuff I didn't even say… it's always too much to read and review."

- **Rephrase and reorder. Nothing else.** A suggested line says what Erfan's line says, in better words or in a better place. It adds no meaning Erfan hasn't asked for: no new claim, example, promise, question, framing or sentence.
- **Ideas never go into `script.md`,** not as `Suggested:` lines, not at the end of the file. They go in the chat, briefly, and in `outline.md` under Ideas. They enter the script when Erfan writes them.
- **No proposed animations.** A beat's brackets hold only what Erfan said about its animation, in Erfan's words. Where Erfan has said nothing, the brackets say `[Animation: to fill in.]`. When the page has to do something at such a press for the next animation to work (clear the stage, bring in what the next beat fills), a few words after it say so, starting with `Built:`, and Claude names it in the chat as a choice made for Erfan. An idea for a picture is an idea: chat or `outline.md`, never the script. Prototypes Erfan hasn't asked for stay on the bench.
- **The flow sits at the end of `script.md`,** under "Not in the script: the flow": a short numbered list of the video's sections for Erfan to read and reorder. Keep it current, and take its order over `outline.md`'s.
- **Little to review.** At most one suggestion for a line, and only for a line that needs one. No variants unless Erfan asks for options. Replies short: what changed, and what needs an answer.
- **When Erfan asks for more** (24 Dec: "I need more than single line rephrases. Maybe different approaches of saying the paragraphs, new words or a new way of saying the meaning behind that"): for the part he asks about, two or three whole versions, each a different approach, written out in full with their presses, under the original lines in `script.md` and in the chat. The originals always stay. A version that says more than the original says where.
- **Flow, not only wording** (26 Dec: "your suggestions so far was mainly rephrasing but I need more ... use better words and order in which I say things and suggest better ways to connect ideas together ... I don't want to present this and that and this and that. I want to present this, so then that, so then this"). When a part does not hold together, the help he wants is with the story: what question the part answers, which step forces the next, what is set up earlier and paid off here, where a name should come (after the need for it), what to cut. Offer that as a chain of steps with the sentence that hands each one over to the next, in the chat and in `outline.md` under Ideas. It still goes into `script.md` and the video only when he takes it; and a claim that is new (not his) is marked as such, and checked.


Erfan writes the transcript, what is in Erfan's head, and the animation guides in brackets. The sentences are Erfan's. Claude doesn't change what any of them means.

- Keep every draft exactly as written in `script-drafts.md`.
- In `script.md`, the `>` line of a beat holds Erfan's sentence. A wording change is a suggestion: it goes under that line, starting with `Suggested:`, in full and with its press markers, followed by a few words in brackets on what it fixes. Erfan accepts it by moving it into the `>` line, or deletes it. Only `>` lines are narration; nothing reads a `Suggested:` line into the notes window.
- Where the draft has a note instead of words ("say this better"), the note stays in the `>` line as `(to be written: ...)`, and the words are offered as a suggestion.
- What a suggestion may do:
  - remove repetition, a word or a point said twice;
  - use a better phrase or more natural English;
  - say the same thing in a way that makes the viewer more curious, such as the question before its answer.
- What it may not do: change the meaning, add a claim, an example or a joke Erfan didn't make, drop a point, or reorder the argument. An idea about the content itself is a separate note, marked as an idea, never slipped into a suggested line.
- The model for how a suggestion should sound is Grant Sanderson (3Blue1Brown):
  - Talk to one viewer, as "you" and "we", at a calm pace.
  - Raise the question the viewer is about to have, then answer it.
  - Name a thing after the viewer has seen it.
  - One idea per sentence, in plain words, and sentences that sound right read aloud.
- A line that is already good gets no suggestion. Don't suggest for the sake of it.
- Spelling and plain grammar slips are fixed directly in `script.md` and listed, since they don't touch the wording.
- The first few minutes have one job: to make the viewer as curious and as eager to learn as possible. Read every line of an intro against that: a line about the video itself (what it will cover, what it won't) has to earn its place, and a line that gives away what a later part reveals doesn't.
- Videos are personal and story-led, not purely technical. They open with Erfan's own way into the subject and lead with what makes the viewer curious (the volumetrics hook is the example: wanting to render clouds for years, then the scary formula nobody explained). If a draft opens dry, say so and suggest; the story is Erfan's to tell.
- Erfan also edits `script.md` directly. Read the current file before changing it, and keep those edits.

## The script's format

```markdown
**12.** [What is on screen, and what moves.]
> What Erfan says.
```

- Each numbered beat is one key press, and a press does one small thing: an object appears, something fades away, a new thing slides in, a thing moves. Erfan presses in time with the words while recording, so the picture stays in sync with the voice. That is why the steps are this small.
- When in doubt, split. Two changes go on one press only when Erfan's guide says they come together, or when they are one gesture to the eye (a brace and its label).
- The animation a press starts plays on its own, and what loops keeps looping until the next press.
- The steps of one idea share a number and take letters (`12`, `12b`, `12c`). A beat added later takes a letter too (`25d`), so the numbers of the others never change. A removed beat leaves a gap.
- Where a press falls inside a sentence, its marker goes at that word in the narration (`[12b]`), so the notes window shows when to press.
- A beat can be silent or a `PAUSE`.
- The stage direction describes the picture as it is built now, so the script and the page always agree.
- A picture that is not in Erfan's draft is marked `Proposed:` inside the stage direction, until Erfan has seen it and kept it.
- In a draft, Erfan's guide in brackets comes after the phrase it belongs to. In the script, its press goes at the start of that phrase.

## Presentation mode

- <kbd>V</kbd> or a Present button starts it. <kbd>→</kbd> next beat, <kbd>←</kbd> back, <kbd>Space</kbd> pauses every animation, <kbd>R</kbd> replays the beat, <kbd>Esc</kbd> leaves.
- Every press can be stepped back, however small. Stepping back shows a beat the way it ends.
- A press is taken at once, also while the previous animation is still playing: that one jumps to its end and the next starts, so a fast sentence never waits for the picture.
- `#present` opens in it, `#present-15b` at beat 15b.
- Nothing is on the stage but the video: no beat numbers, no controls, no pause mark. The page opens ready for a take: nothing over the stage, and a resting pointer hides (GPU memory video, 26 Dec: "make sure the default doesn't show all the overlays (where we are in the page in the lower left corner) and it's ready for recording"). <kbd>I</kbd> puts a small beat counter over the page's lower left corner, for pointing at what needs fixing (the beat's number, where it is among them all, its name, the seconds since the press) and for seeing how the page keeps up (frames a second, late frames); it is not on the canvas, so a rendered video never has it.
- The stage is drawn with no more pixels than the video has (1920 x 1080 for a 1080p video) and no more than the screen shows: a recording cannot hold more, and drawing more is time a take needs. A shadow's blur is given in stage units and scaled, so the picture is the same at every size of window.
- A notes window, the presenter view (<kbd>M</kbd> in the GPU memory page, <kbd>N</kbd> in both), follows the beats with the narration from `script.md`: this beat's words large, where the next press falls, the line after it, and a timer. It is a second window, out of the capture. Where a second window can't open (the artifact viewer), the same notes open in a panel under the stage.
- On a phone or a tablet the video is stepped by touch: the right half of the screen is the next press, the left half the one before. The notes open in a panel there (Erfan, 24 Dec, for the GPU memory page).
- The video's scenes have settings of their own, fixed in the code, so what is being tried on the bench never changes a take.

## Recording

- Capturing the screen was laggy on Erfan's machine. Volumetrics has a fast-drawing mode (<kbd>Q</kbd>) for that.
- The better way is to render: `notes/volumetrics/tools/` transcribes the narration recording, aligns its words to the script's press markers, and draws the presentation frame by frame into a 1920 × 1080, 60 fps file. Its `README.md` has the steps and a prompt for an agent on the PC that renders.

## Release

Judge each of these as someone who has never heard of the video: would they click, and would they keep watching?

- YouTube title (and an A/B title), and a description that opens with the story or the question, not a summary. Then the chapters, with Erfan's names and times from the final cut, and the credits.
- Chapters on YouTube: the first at 0:00, at least three, going up, none shorter than ten seconds (the last one too, against the video's end). **Plain words in their names, no symbols.** In the GPU memory video one name had an arrow, "CPU ⇄ GPU Transfers", and YouTube showed the chapters for a moment and then dropped all of them; without the arrow they came back. `<` and `>` are not allowed in a description at all.
- LinkedIn and X posts with a short clip. The link goes in the first comment or reply, not in the post.
- A suggestion for the clip: a stretch that ends on a question or a surprise.
- Thumbnail ideas as a Design artifact, several to choose from.
- The blog post: the video at the top with `<YouTube />`, the description's opening, and the chapters.

## Commits

- One change per commit, named by the video and the beat: `Volumetrics video: 42 keeps the full beam; a point walks it`.
- Commit locally as the work goes. Push only when Erfan says "push".
