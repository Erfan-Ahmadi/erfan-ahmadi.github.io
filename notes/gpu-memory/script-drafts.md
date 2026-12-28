# GPU memory video: original drafts

Erfan's drafts exactly as written, kept for reference. The working version is in script.md.

## The cold open and the intro (first draft)

```text
here we go ( btw you can use a lot of components from my gpu driven animations) : 

static animation before I begin speaking (i usually try to show something that makes them curious at the beginning with no explanation):

1. order independant transparency algortihm (I'm thinking just 4 easy quads with 4 distinct colors back to back with alpha < 1 blending, and then a ray that shows a single pixel and intesects with those quads then those points of intersection move to a linear grid of threads with the appropriate colors reading and modifiying a 4 count array and inserting themselves in the right place
2. then on the card on the right it's chained scan algorithm, 2 parallel scans in their own blocks then the next block waits and adds the previous results in a next pass in the bottom.


recently at work I had to have the same conversations with 2 of my co-workers about 2 unseemingly related things (I want to say it better here, these people I was leading, I was helping them out, I had to have similar conversations with them, even though it seemed two unrelated thigns) and it was about how their algorithms worked with gpu memory and (something about learning something unexpected, (they didn't know about memory coherency or somthing but I don't want to say it out loud yet, I want to make them curious)
One was about order independant transparency and  how he experienced a weird looking bug with intensive flickering pixel and an other was about implementing global prefix sum on the gpu. if you're not sure what those are yet [aside], don't worry the details of those algorithms matter less here. I'll walk you through each of them. I just found them to be a great excuse to make a video about gpu memory [bullet point appear: excuse to learn about GPU memory], (and how people usually get bit/surprised when  they figure out ... (I need to say something better here, that they are surprised but also encounter problems that don't appear to be problems at all)

I'm particulartly excited about this topic, because it's one of those moments, where learning more about the hardware applies practically to the programs your write and the performance and correctness of them.

( also feel free to use my sticky figures from volumetric vid)
```

## Order-independent transparency (first draft, sent with the bench)

```text
before we go into any details let's just choose the more visual example for better intuition and understandability.. the order independant transparecny
this is basically about rendering a bunch of semi-transparency objects. usually you would sort them from front to back or back to front with resepct to camera's view (they will appear in that order)
and blend each one on top of another, if that order in traditional blending breaks, you'll see different result. (show the same scene copied down but different order numbers and  different colors appear)

we don't want that. we don't the final color to be affected by the order in which you draw each object. that's what the order independant transparency is about  (animation: focus on the first one, remove the duplicated, do multiple different orders and fade in) no matter what order your geometry is being drawn, you will get the same result. 
...That requires a special trick though. 
instead of drawing to your render target like you usually do, you  say ok wait a minute I don't want to be on screen yet. let's keep track that this wants to be drawn at this location and let's move on, don't draw anything to the screen yet. 
Let's see that in action to show you what I mean.
first object decides it wants to show yellow, it writes to an array, and doesn't output anything.
the next object sees that it's in front of the yellow and so it needs to push yellow up
(we need an arrow in the buffer that shows Near Far on the edges/corners also I need to find a better way to describe the OIT in a way simpler way maybe giving the audience some time to digest the material or be less in a hurry to get to coherency...)
```

## The outline up to coherency (sent after Part 2's first draft)

```text
ok I'm gonna jump around a bit. and give you an outloook of where an what is going to be presented.
I'm gonna take a bit more time explaining OIT and why it's needed and how it works, so that they understand how fragments map to threads -> show them flickers and give them enough to guess that there is a memory race happening when threads aren't synced (If you've wrote multi-threaded code before, you know that this isn't how things should be done, accessing memory and doing things need synchronization and locks, so only 1 thread touches this array at once) --> that's a great guess, but it's not what happens here. we have made sure that all of these four fragments run serially, using a hardware feature called fragment shader interlock (or better name most people are familiar with), we don't want to go into details of it, just know that object 1 reads and writes, then object 2 reads and writes and inserts itself..., etc... ---> but we still see flickering.. why? ---> the setup goes to the left and is titled "order" we have made sure fragments run in order which is only half of the story (or some phrase) --> right side filled with question mark, there is still a missing piece of the puzzle that explains this flickering. question mark right side takes whole window. --> and it's about realizing we had the wrong mental model of how gpu memory works, there isn't a single location that the array lives in. gpu memory is hierarchical with multiple cache levels (the simple thread to memory model expands and morphs into adding new caches and threads going into groups) --> the caches exist for the same reason it exists on the cpu. to access memory, esp frequently accessed ones faster --> but why would I care? cpus are the same way? I would certainly not have this problem on the cpu --> coherency, you might write but your write is only in cache and not broadcasted, or you might read stale data (Exact way of teaching this, I have  no idea yet, but the outline and the flow should be more or less like this up to this point)
Just letting you know that this is the outline I'm going with and keep these in mind and maybe you could take some actions on it, give me ideas for better understandability for audience. generate visualizations, even the ones I didn't ask for  and  spit some ideas. 
also somehow keeping track of future plans and what roughly goes next into our flow (there is still other things to write after that, which I'll do)
```

## Part 1 reworked, and the start of Part 2 (edited in script.md, pushed as a4e4890)

Erfan's lines as he typed them into script.md, press markers and all. The same edit took out the aside's line ("If you're not sure what those are yet…"), the "great excuse" line of beat 7, and Part 2's beats 10 to 18b, whose first draft is above.

```text
(beat 3)
> Because I ended up having almost the same conversation with both of them. It came down to how their algorithms were using [3b] GPU memory, and to [3c] something about that memory that neither of them saw coming and caught them off guard.

(beat 4)
> One was about order-independent transparency, [4b] and a weird flickering bug he had run into.

(beat 5)
> The other was about getting consistent correct result with global prefix sum on the GPU.

(after beat 5)
> I'm not here to teach you how these two algorithms work in detail, that's not the goal. you could apply these learning to any other algorithm that .... 
[TODO: naming examples and showing their animations here to see it applies to more]
> the common theme in this video is a lot of threads running in parallel trying to communicate with eachother through gpu memory.

(beat 8 and after it)
> I'm particularly excited about this one, because it's one of those cases where knowing more about [8b] the hardware [8c] pays off directly in the programs you write: in [8d] how fast they run, and in [8e] whether they are correct at all.
> My goal in this video is to show you a better mental model of how you as a programmer should think about GPU memory and ensure safe memory communication that doesn't break like ours did.
> In our way, I'm going to show you what memory order and memory coherency means, 
> also show you patterns where you use atomic operations to synchronize and communicate other data and where they could break.

(beat 9)
> Before we get into any details, let's start with the more visual of the examples, because it's the easier one to build an intuition for: the order-independent transparency. 
```

Sent with it:

```text
ok I pushed an edit to the script, please update and clean them up. and put the original ones in the drafts.
I decided to take more time on the order independant transparency, I think we should focus on 1 example and then map that knowledge to others, I shouldn't rush this, I also added some more introductory text. what do you think about the flow of the text there? do you have any additions/ideas or maybe redundancies you've noticed? (remember goal, esp for the first few minutes is to make them as curious and eager to learn as possible)
```

## Corrections to Part 1's wording (from the chat, after the notes on its flow)

Erfan's reply to two lines Claude had suggested (quoted with `>`), as written:

```text
>  The other couldn't get a global prefix sum on the GPU to give the same, correct result every time. Two bugs that didn't look like bugs at all.
no use my own wording here because the tests were fine, but the code wasn't I'm not gonna lie here

> I'm not going to teach you these two algorithms in detail. But we will take one of them apart properly, the more visual one, because it's the easier one to build an intuition for: order-independent transparency. Then we'll map what we learn onto the others.
I'm not going to teach you these two algorithms in too much detail. (I'm not going into FSIL or rasterization or anything like that, I'll skip most parts and get to the point of fragments reading and writing to memory,  so that holds true and you don't need to correct it)

find a better way for the transition.

about the examples, I'll find them and fill them later, not a priority right now
```

## The transparency section, thought out loud (dictated, 23 Dec)

```text
Okay, so I'm thinking about the next section about MLab and overall transparency. So the theme that I have in mind, which I'm also going to include in the code open, is basically some Lego structure with the Lego pieces have some transparency values, right? So you can see through them basically. And what I'm going to basically how I'm going to approach it is traditionally in computer graphics, how you would render them is sort them from back to front or front to back. And I'm just going to say back to front because I don't want to go into underblending and things like that. And then render them one by one. And the hardware is going to blend them in order as they come in, as they get rendered. So there is that. And I'm going to basically show some visualization of like Lego pieces appearing in order and showing them basically be rendered. And say that but this approach would require you to basically sort every frame. If I change the camera location, it's going to look weird, and then show them how weird it's going to look. Basically, something probably going to look as if it's inside out. And then I'm going to show them that sorting every frame is not the main problem. Show them a simpler case of basically 4 pieces of glass or whatever, like pieces of I don't know, some colored pieces of glass like going through each other, and then show that the order will change. So a fragment here is like red first, and then green, and then blue, and then yellow. But here you draw blue first, and then yellow, and then green, and show them with a visualization, and show them that basically that a screen thing that you have, that the ray passes through it. It's great, but I think we also need a sync to view of the screen on the right, which shows we need a sync to view of a screen which shows all the little arrays in it, and tell them, yeah, in order to do that, you don't need to, you have to skip rendering them, like actually outputting them to hardware, but you need to accumulate them in a buffer like this, where for each screen pixel, you hold an array, and maybe show them that like adding something would like insert in different locations. And so I'm not going to like merging, I'm not going to go into like blending. I'm going to assume that this array is, you know, an array that could potentially hold infinite amount of elements, even if that's not true. That's not the point here. But I don't think my visualization is going to go more than 5, basically. I've also made all the Lego stuff, all the flickering for that Lego stuff, which actually happens on my hardware, because, well, WebGPU and WebGL don't have fragment shared interlock, so you kind of don't do that, and you get the effect that you want just for showing the results.
```

## The transparency section, continued: pixels, fragments and threads (dictated, 23 Dec)

```text
And here is your artifact. So the flow is I show them traditional blending, show them where it breaks, show them that the order changes per pixel. So in order to do that, like order independent transparency algorithms need to store and sort the object per pixel, right? So every fragment and every sort of, okay, I think I have another idea. I'm also going to showcase a little bit about how the fragments could map to threads, right? So I would say when your like when each object gets drawn, all the fragments go into their go get scheduled in the threads and something like that, and that like kind of visualize that how they like move like from those pixels to the GPU threads, right? And show that for the fragments, for the threads that correspond to the same pixel location, they are reading and writing to the same array. And that's what I want to show them. And we're going to start focusing, kind of like fading things away a little bit and focus on a single fragment and sort of move through there. And make them focus on a single fragment and how they're reading or writing to the same piece of memory. And now, but by this point, they know that this is only for a single fragment and that all the fragments are potentially running in parallel. And so I kind of need a bunch of different ideas and visualizations on how to make this happen, as well as how to visualize like mapping this fragments to threads. Maybe fragment is not a good name or general name that people are familiar with. Maybe I should use like terms like screen pixels or whatever, I don't know. But I basically need visualizations, especially for how we show like different pixels and what happens to them and how the order in those pixels are different. And yeah, we could like show them with array, with the thing that you just created, like with the eye thing and the screen above it, like in front of it. But I need some more ideas. I think the thing that you created is good, but maybe we need to go in another direction so it's more understandable.
```

## What sections 4 and 5 are for (dictated, 23 Dec)

```text
So the whole goal is to get the viewers to a point where they know that this thing is happening per pixel, and that each kind of fragment could potentially run in parallel, and that in our case, the 4 drawn objects on a single location map to 4 different threads, because sometimes people confuse the rasterization pipeline and think to themselves that it only runs once, but it doesn't. So we kind of need to show them that, hey, these are potentially 4 running threads, and they're accessing an array just to keep that thing sorted. And we need to build up to the motivation of why we need that sorted in the first place.
```

## The guess, and why it isn't that (dictated, 23 Dec)

```text
Once we get there, we start questioning them to say like, hey, there is flickering going and you might guess blah, blah, blah, blah. And it's about like how these are like reading and writing and these threads are not ordered. Order, maybe not a good word, but it's just that all these threads are fighting for the same piece of data. For example, they might read the same empty array, insert their own, and then try to write it back. And that's called a race condition. We need to show them that this could happen. And this might be the reason that the flickering is going on, right? And then we need to tell them, no, well, we made sure that this thing doesn't happen. And with a hardware feature that we call blah, blah, blah, blah, we make sure that the fragments don't access this array all at once through a lock.
```

## The transparency section: narration and animation direction (24 Dec)

```text
Ok I want you to bring that artifact here in a tab: https://claude.ai/artifact/Q9YCBmNM7JR2mPQV1FpUF9

Here we go about the transparency and animation direction:

We enlarge the left card and the other examples fade away and the castle thing remains when I say we're choosing order independant transparency.

I want a single senetence to describe what we're trying to do with it (while the camera is orbitting around the castle):

(no flickering yet or mlab yet, that was only in the cold open)
When we say transparency we simply mean we want to render stuff that you can partly see what's behind them like these colored glass pieces of legos here. It looks like a simple ask. but it's usually challenging to get right. For example traditionally in computer graphics if you drew these lego pieces in a wrong order (the random order animation in that artifact) you would get a weird look where you can't tell the inside and outside of something. that's why one way to fix this was to sort them from back to front depending on how far something is from the camera. (the sorted back to front animation). If they didn't do the sorting everyframe, then you would again get these weird looks (freeze and go look from the other way around).
But that's not the only problem with sorting objects, let me show you  a simpler scenario (move the lego pieces in a cool animation upwards and bring our 3 (pink, yellow, blue) quads evenly spaced into the scene, like 3d fade in fade out, but lego pieces individually moved up)
here everything looks fine (I want to eventualy to go towards something similar to 2C but you need to work on it more, camera instead of eye, the image  plane and everything else is cluttered, but we should start with evenly spaced and drawn one at a time from back to front with respect to camera, maybe showing the final image  on the right similar to 2B synced with the camera view, but higher res not pixelated, maybe also the image plane transitions and duplicates and morphs into that image output on the right), but as soon as your objects start intesecting or going inside eachother (the 3 quads go into eachother and form a cross shape thing), there is no 1 Correct order. a pixel here sees pink first, then yellow, then blue
but a pixel here sees blue first, then yellow, then pink (the ray moves forward step by step as I name colors, similar to 2C but steps controlled by me)
```

## Into presentation mode, the castle in the cold open, and the quads (24 Dec, four messages)

```text
I want you to reflect what I wrote in the actual presentation  mode with proper navigation, also in 13 camera view I'd like the pixel to have grid which you removed and for simplcity I want the intersected version to all meet in the same place.
and the cold open should have the castle camera orbitting around it. and then carried on until we zoom into it and follows what I directed in the last message
```

```text
so from now on when I'm writing script + animation directions you'll add it to the presentation mode with proper animations and transitions.
```

```text
> For those castle beats, do you want me to copy the Lego renderer into this page so presses drive it (my pick), or will you record them in the Lego artifact and cut them in?
yea copy only the parts that matter and I want to show, it'll be basically webgl/webgpu inside the presentation but no camera control. i won't cut anything myself everything I will record will be visible here
```

```text
push whatever you have
```

## Beat 6, edited by Erfan in script.md (pushed 24 Dec, as 1137c06)

```text
> And it isn't just these two. The conversations I had with them applies to any algorithm where many threads read and write the same memory.
```

## A list for every pixel (24 Dec)

```text
So what do we do when every pixel needs to blend the colors in a different order?
the solution is simple, instead of blending objects as they come in (each objects fades in, synced in both views, screen and the 3d view), for each pixel we keep a list and we make sure that list is sorted in the order we need to blend. blue pixels show up and insert to their position in the list (animation), yellow shows up and inserts it's color to the correct position in the list, and when pink shows up... for some pixels it inserts in the beginning where it's sitting in front of others, and for others it inserts itself at the end where it's sitting behind everything else. (for these two scenarios highlight the pixels I'm talking about and grey out the rest to focus on what I'm saying)
```

## Animation note on beats 22 and 23 (24 Dec)

```text
animation note, when random order or sorted order legos are playing they need to be played with 1.5x the speed and the orbit needs to freeze until they'r edone
```

## Beat 25 again, and a beat counter (24 Dec, two messages)

```text
the lego fade out needs to happen 2x faster, and the quads need to show up first one by one, and not look as if they're part of two different scenes, and once they do a grid shows up fullscreen and we move away seeing the camera (which we were viewing from a moment ago)
```

```text
also I need beat and scene counter and info on the lower left corner just like my other volumetrics video so I can communicate fixes better to you.
```

## Animation note on beat 22, counter 26 / 45 (24 Dec)

```text
legos coming in needs to happen 2x faster inn 26/45
```

```text
and also 27/45
```

## Animation note on beat 25, counter 29 / 45 (24 Dec)

```text
in 29/45 I was thinking coming from top to bottom (because legos faded away to the top)
```

## Blended as they come in, the labels, and the final blend (24 Dec)

```text
39 I need to navigate as the come in. 
I need to say:
"if you blend them as they come in they'll look wrong no matter the order they come in, blue, yellow, pink or pink yellow bluw. (above the image on the right, write in small: output image and when it transforms into the array thing write, color arrays)


Once we have the sorted list, there is nothing left to merge it togehter and blend in order to get the final output image. (blend and turn the array into final image)
```

## Erfan's pushed edit: "take some suggestions" (24 Dec, commit 7b54079)

The lines at beats 22 and 24, as he left them:

```text
For example, traditionally in computer graphics, if you drew these Lego pieces in the wrong order, you'd get a weird look, where you can't tell the inside of something from its outside.

And if you didn't sort every frame, you'd get these weird looks again. But that's not the only problem with sorting objects. 
```

## Animation notes on the blend, counter 52 / 52, and the loop after it (24 Dec)

```text
in 52 the merging is weird, it should just go together and the final color appear at once rather than incremental mergin, also in the same process becomes higher res and shows with grids
```

```text
now a looped animation of things from 46 up to 52 but playing like a gif or something
```

## After the lists: threads (24 Dec)

```text
this is the idea behind most order independant transparency algorithms.
but we have missed something important. pixel shader runs a thread for each quad's pixel (I need to explain and show this better, give me ideas), so all blue quad pixels run in parallel to all the yellow quad pixels and the pink quad pixels.
(then I will make them focus on a single pixel location and show something like 4B, I don't like 4A C but I like 4D as well, maybe show them  how they will all map to GPU threads running at the same time, and then focus on a few to show 4B, but I also need help with script and what to say exactly so it's understandable)
```

## The threads lines, a second try, and notes on 52 and 55 to 58 (24 Dec)

```text
Hmmm lemme try again:
But we have missed something important. who fills in those list? the pixel shader doesn't run once, the gpu issues a thread for every pixel a quad covers. (I don't like the word copy here)
So when the blue quad gets one thread for each pixel it covers, then .... and the...
all could potentially run at the sae time.

I still don't feel good about it, let's try different ways to approach this

no like 52 should render as highest resolution and the increased grid will fade away, I don't want it to look blocky I want it to look correct. in  55, it won;t be the output image anymore because the threads are working, also I need the camera view as well and when we say we want to focus on a single pixel I also want to see it in that view as well when the intersection of the ray and the quads around that point gets highlighted and other stuff fades away a but
```

```text
57->58 when threads are picked should run slower, every other thread fades away and those three move in place
```

## Note on the camera view at the focus, counter 57 / 58 (24 Dec, with a screenshot of the ray and its three hits)

```text
the rect highlights here not needed
```

## The threads lines, third round: B, a press for each quad (24 Dec)

```text
ok 56,  I need to navigate each quads addition to gpu threads.
about the text lets go with B. but I don't like, who fills? the pixel shader.. the question doesn't cause any curiousity and the question + answer is too quick that it doesn't even make sense
But we have missed something important here, who fills in these lists?
The blue quad covers 28 pixel, so the gpu issues 28 threads for it, 40 for the yellow quad, and 28 more for thhe pink one, and all 96 of them could potentially run at the same time. (synced with animation)
do you have better idea to start this section?
```

## The picked threads: run once, show the insert, the thread thing in the middle (24 Dec)

Written when the cards were press 58; they are a later press now.

```text
also in 58, it's like a gif but these threads will run once and finish. also we need to show how they insert into the array. 
(focus on the first gpu thread. )
Every thread, reads it's array (the pseudo code better to show it's reading list = lists[x][y] or something to show it's per location or maybe a better pseudo code which is more understandabile) (here we will show the pixel array getting a mini copy inside the thread)
inserts itself to the right  position (goes to next line and the copy moves down and shows insertion) and then stores it back into memory. (the copy will be written back)
also the color array just takes up space here when we're focusing on a single pixel. once you fade it away, transition fade the other elements away and transition it so that the thread thing sits in focus near the middle of screen)
```

## Note on the camera view after the focus, counter 59 (24 Dec)

```text
I don't want the camera setup to go away after 59, I want it to stay for now
```

## Notes on 58 to 59: the color array's fade, and where the camera sits (24 Dec)

```text
58->59 the color array fades away weird
```

```text
it should fade away alltoghether and the camera to move down and get centered
hmm now that I think about it, the camera is weirdly placed, maybe it should be a bit smaller here and be on the bottom and  centered
```

## Notes on 52 and 53 (24 Dec)

```text
52 blending into final image and getting highres is werid, it's like step by step increasing resolution, I want it to fade to highest resolution quickly
```

```text
53 gif shouldn't do the pink left and right specialization, it should be added like the others
```

```text
in 56 we shoudn't even have a color array thing, it's showing rasterizer output, remove the array thingy inside the pixels and remove "color array" title for it
```

## A rule for every layout: fullscreen for YouTube (24 Dec)

```text
remember this is supposed to be fullscreen captured for a youtube video, things in focus should be placed properly and some things shoudn't sit behind the ui overlays of youtube
```

```text
add the above to the rules and whatever
```

## Erfan's pushed edit: "some script edits" (24 Dec, commit a6087ab)

The lines at beats 36 and 36b to 36e, as he left them:

```text
But we have missed something important here, gpu issues threads for every pixel each quad coverts

The blue quad covers 28 pixels, so the GPU issues 28 threads for it, [36c] yellow covers 40 so it issues 40 threads for it, [36d] and 28 more for the pink one, [36e] and all 96 of them could potentially run at the same time.
```

## After 58: the camera, the threads, GPU memory (24 Dec)

```text
after 58, the camera gets centered vertically (minimal movement) the ray appears and the stuff gets highlightyed and annotated.
then it gets smaller and to the left and the threads will become larger, like they do now. placed properly, and instead of lists[x][y] we write GPU Memory or show something larger like one of those gpu memory things at the beginning and the list in it
```

## The pseudo code on the cards (24 Dec)

```text
any better suggestions for the pseudo code?
```

```text
list = load(x, y)
insert(list, me)
store(x, y, list)

let's go with this
```

## Note on the draw loop, counter 30 (24 Dec)

```text
in 30 when they appear you highlight them, they should also fade in and appear in the camera view
```

## The order of the crossing part, and the rays into the lists (24 Dec, with a screenshot of 38 / 63: the two rays and their hits)

```text
continue the rays here and show the order and then move them to their place in the array once the array shows up
AND 39 TO 45  SHOULD COME BEFORE 32 and the rays, just to show the audience that no  matter the order of blending, this will look wrong
```

## Erfan's pushed edit: "edits" (24 Dec, commit b225330), with a request

```text
pull my edits and resolve my request
```

The lines at beats 30 and 31, as he left them, and the request he wrote into the script at 32:

```text
The solution is simple: instead of blending objects as they come in, for each pixel we keep a list, and we make sure that list is sorted in the order we need to blend and not in the order they get drawn. Let me show you what I mean.

Blue pixels show up and insert to themselves to the first position in the list,

Request for claude: let's describe yellow like we did for pink and explain it and highlight the ones that insert differently and everything. remove this comment, update the animations and text and keep pink simple (something like: similarly for pink ...).
```

## Note on 55 (24 Dec)

```text
55 needs a beat that shows nothing and is frozen, and then  blue things appear
```

## Note on the cards with the small camera view (24 Dec, with a screenshot)

```text
maybe a minor seperator line or better margings for camera and the threads here. also some sizes don't appear to have shrunk with the camera, for example outlines and those circle points
```

## Note on the lists (24 Dec, with a screenshot of the color arrays, two pixels filled)

```text
can we try writing a subtle 0, 1, 2 in these color list things?
```

```text
give me a few different designs in a tab and then I'll let you know how to bring it in presentations
```

## The numbers' design, and stale data in the lists (24 Dec, with a screenshot of 47: blue in, the two ray pixels still full)

```text
I like B let's use that
also you have stale data showing here
```

## The lie in the animation, before 36 (24 Dec)

```text
(again navigatable blue->yellow->pink without the yellow specializatio)
> I have to admit, something in this animation is a lie, I show all of the blue pixels inserting first, then all the yellow and then all the pink. this is rarely what happens in the gpu. [next beat] The gpu issues threads  for every pixel each quad covers
I think this a good thing to say and add before 36. you got ideas/suggestions to improve it?
```

## The mixed insert (24 Dec)

```text
> One idea for the picture: at "rarely what happens", play the three inserts once more with blue, yellow and pink going in mixed, all at the same time.
yea that's good idea let's try that
```

## The race, the aside, the lock (24 Dec)

```text
what's "> (to be written) [37b] (to be written)" I think we covered that?
```

```text
ok I got it let's go with this:

* Let's focus on the three threads that map to a single pixel
* These three threads want to insert their color to the same array, because the map to the same pixel.
* Here the blue thread reads the list, inserts and writes it back.
* But there is nothing that stops these threads from reading the empty list, inserting themselves to the first position and storing the result, and what you get left with is a list with a single element inside. (animations playing for these)
*  This is a classic race conidition when data shared between multiple threads is not protected and the accesses aren't ordered.
* Aside -> the sticky with cloud thought appears. "This is nothing new", here you might say. here this is the exact reason the flickering appears (the camera setup on the left turns into the castle flickering inside the aside and the animation of different race condition accessing the data unprotected and inserting as if a gif), this is exactly why you're getting flickering. the race condition, and it's nothing new, we have the same thing with cpu threads and the memory there. 
* Yea you're correct, but we fixed that and still had the flickering. how we fixed that?
* We basically added a lock around this process, so that only one thread accesses the array at a time. so blue reads, inserts, writes ... yellow reads inserts, writes, and pink  reads inserts writes (show these happening) and the pseudo code adds a different color thing around the code beginPixelLock() and endPixelLock().
* This is where things get interesting and gpu specific....
```

```text
in 74 do one where one of them has read the other inserts but ends up with 2 in the end.
also I need the thought to be "this is nothing new" not the whole card
push after edits
```

```text
> Should "But we have missed something important here:" stay at 58, or go now that the lie comes first?
yes please
```

```text
push again once edits are done
```

```text
the sticky animation in 72 should be drawn 2.5x the current speed
also I changed my mind about the animations in 73,  instead of walking through the code step by step, light the connection to memory in random order and make the list inside the gpu memory flicker. like 1, 2, sometimes 3 objects (the order is going to be always ordered in that flickering but which items are in there is random, make it look genuine)
```

```text
add a lock and unlock icon in 79, and write:
in theory this should've fixed our flickering, because access to the list is limited to only 1 thread at a time.
blue would read ... (continue what we did before but make step navigatable)
```

```text
also for all the threads visualizations can we move yellow from the middle to the far right, I want them to see the threads aren't necessarily in the order of front to back in this pixel location and yellow will insert in the middle
```

```text
after 79.
but we still get the flickering. (aside, the sticky is thinking "But why?!") and the threads this time are having a lock and the memory is still flickering and the camera setup once again turns into the flickering castle
```

```text
in 51 the pink one should also say something and show something similar to specializing for yellow
```

```text
in 57 the loop should go to next iteration much faster, doesn't need to wait for pixels to settle in the array locations
```

```text
(with a screenshot of the focus on one pixel: the lines from the ray's three points to the three threads)
the lines look weirdly placed, make them curve a bit and have an arrow head. one seems to go along the ray when it doesn't have anything to do with it. maybe dash them too
```

```text
74->75 the sticky cloud reads "this is a classic race condition"
```

```text
looking for more ideas with the locks, open a new tab. maybe a single icon for a thread and locks unlock as each thread reads. something easily understandable
```

```text
what's the point of 77 to 81? why am I seeing repeat of what happens?
```

```text
(with a screenshot of the second aside: the castle on the left, the three threads with their locks on the right)
in all the flickering views where you've got the flickering on the left and threads on the right, the camera shouldn't move or orbit.
```

```text
I liked C but it's misleading, as if it's locking the memory but that's not right, I also lliked A but that's not how locks work. I don't like the key at all. I don't like B as well because I want it to sit inside the threads not in the memory so it's less misleading
```

```text
in 40b the code will also get traced and highlighted for each thread in a random fashion as well
```

```text
(with a close screenshot of the three cards and their lock icons)
continue, I think I like the original lock thing 
just make sure the icons are same sized and don't have these weird overlap sections to them
```

```text
in 88 code will be traced but in order, first the blue one then the pink then the yellow and then all the way back
```

```text
in 86 when yellow is inserting it should have an animation to push pink the other slot
```

## After "But why?!": not the whole truth, the caches (24 Dec)

```text
after "but why?"

(everything except the threads and memory it connects to fades away)

This is things start to get interesting and gpu specific

Suggest better way to write this (basically showing this mindset was wrong all along and then showing the fuller version):
well the whole setup with a bunch of threads (highlight the three threads with a rect around it or something) and the gpu memory (highlight the gpu memory) is not the whole truth. GPUs and cores within them have multiple cache levels, the caches closer to the cores are smaller but faster to access. 
now your list (show/fadein empty list in gpu memory) doesn't live just in a single place, copies of it (copy into caches) could live in each cache level.
let's see how that becomes problematic here
... I make some examples to show this better
then tell them you didn't have to worry about this on cpu as a programmer because the cpus make sure your loads and stores are coherent, but when programming on a gpu, you need to handle that yourself. or at least care about it...

GPUs have multiple cache hierarchies and you
```

```text
You have ideas to improve the script? 
Also remember the m key should behave like my other volumetrics video that opens a new presenter view with transcripts. 
Also make things work when I'm viewing on mobile like seeing the presentation and navigating back and forward with touching left or right side of screen
```

```text
Before all that I need suggestions on better phrasing the last part I added so it's more understandable
```

```text
Let's name them L2 and L1 caches and make the blue and pink have the same sm thing ( we won't name sms but they'll have the same l1 cache)
```

```text
Make the caches wider than the list. See how nvidia sm visualizations are and do a similar layout. Actually do 4 different ideas of the layout and show it to me in a new tab before deciding. 
Also the ones sharing the cache should have something around them (showing they belong to the same execution unit or sm)
```

```text
I like the first version let's use that but the grids inside the caches are placed and sized differently. It's ok if they are similar length and not representative of gpu. It's not like a full gpu memory can hold only a few color arrays anyways...
```

```text
Ok make sure my scripts has the original + your suggested versions. I need more than single line rephrases. Maybe different approaches of saying today paragraphs new words or new way of saying the meaning behind that
```

```text
Push when you're done
```

## The caches, his own version, and the example (25 Dec)

```text
This is wehere things start to get interesting and more GPU specific.
Earlier I admitted an animation was lying to you, well. this picture isn't the whole truth either.
when a bunch of threads and only ONE GPU memory is what they all talk to. I was never that simple. between the cores and the the memory sit caches, the idea is simple the closer the cache. while this is not exactly how caches are laid out in a gpu, it's good enough of a representation to give us some idea of where things are going wrong, where our list (highlight in gpu memory) doesn't only existin gpu memory, but copies of it sit in caches (copies into cache levels)
let's see where things go wrong.

blue reads the list, the list is brought into cache, it inserts the color blue in the list, and writes it back to the cache, but before the write has a chance to make it all the way back to memory, the next thread runs, reads the stale value, inserts pink and finishes, here yellow shares the same cache as pink so it reads the list, inserts yellow, and what you end up with is a list with only yellow and pink.

I hope by now you've seen where things went wrong. we made sure all threads run in order. (animation playing again runing in order) because of our special lock, but we still had the same flickering problem, because, some writes didn't have the time to make it all the way back to gpu memory and some reads could read stale old data.

So how do we fix this? what can we do about this? (sticky figure, aside, "What can I do about it?")

edit: let's remove l2 cache, make pink and yellow have the same l1 cache. also you  can expand the grids in memory by a lot, why is it only 5 slots here. also when you'rec copying to different cache levels make sure it has the full colors
```

```text
make gpu memory single row it's ok
```

```text
I don't like the slow movement to the gpu of the blue list don't do tha
```

```text
also push
```

```text
91->92 is like a fade-in fade-out effect, but I want the stuff to morph into their position and caches appearing, and also the dashes rect around the 2 parts only remain briefly when I'm speaking on them and moves to the point I'm talking about next, there is 2 at the same time right now which is wrong
```

```text
105 has two parts when two l1 caches make to memory, I want them to be navigatable individually
```

## After the example: the other side of the coin, the fix, CPU and GPU (26 Dec)

```text
53 when I say run in order, show numbers and highlight the threads one at a time. 
I hope by now you've seen where things went wrong. We made sure all threads run in order, because of our special lock, but we still had the same flickering problem, because some writes didn't have the time to make it all the way back to GPU memory in time, we get flickering.

and it's not always about writes making it in time., sometimes the gpu memory has a completely valid and updated value. but instead of reading that, the thread reads it's own stale value in cache, so in this scenario. pink reads an empty list in it's cache instead of reading the one witht the blue in it. (make the visualization)

but both of these problems are two sides of the same coin, when your caches aren't syncronized (highlight and focus on caches having different values inside the caches, when I say focus on something try to decolor other things as well). or more technical term is the writes and reads are incoherent (Write above, Incoherent reads and writes)

Then what can we do about it... aside

It's really easy, and most gpu languages give you the tools to do so. for example in hlsl, you add a simple globally coherent keyword to your texture descriptors. (https://godbolt.devsh.eu/z/brzKK1 really simple psuedo code, doesn't have to represent it exactly, but a card with properly syntax highlighted hlsl and globally coherent with distinct color fades in and pushed the text. (so it's line 1 3 first and then coherent gets added)
for us who are working with 64-bit gpu pointers, we had to do a little bit of a hardcore spirv programming (https://godbolt.devsh.eu/z/8eGevx show spirv code turning oploads into vulkan memory model make available visible ones here, don't write valid spirv, just for understandability as if you're working with enums)

and this doesn't only apply to threads and the caches inside your gpu. (the whole gpu setup shrinks and becomes a single unit of GPU with the gpu memory in it, the cpu and pcie come from the left side). it's about the cpu's view of something and gpu view of something (how can I visualize "view" of cpu and gpu without mentioning ram or vram because that's not always the case, it's simply address spaces and not where things are resident, make me 4 different setups in a tab to see) stay in agreement, which is important when you're trying to communicate data between them.
```

## The coherency part: what it has to teach, and the flow he is missing (26 Dec)

```text
I feel like I can't find the right flow, to keep things interesting for the coherency part which was what everything was building up to.
Here is what I want to teach:

* See how non coherency works (the write and the read)
* Tell them this is called non coherency
* Show them that it also applies to cpu-gpu communication
* See that you can do something about it in graphics apis
* Show ordering and coherency side by side that they were the two things fixing the flickering together.
* Tell them for those cuda programmers out there, cohrency is not something you have to explicitly be worried about, your writes and reads it's guaranteed to be coherent as long as it happens in the correct order. (need visualization for it). the same applies to cpu programming.
* But let's not underestimate how doing things in the correct order can be tricky. When you look at your code and think everything is happening in the order in which you the programmer wrote them. but your compiler has other plans (code vs assembly, I'll have something ready to show where the order of stores and loads differ), that is a really important thing that deserves it's own video.. blah  blah, maybe showed them some usecases

btw I decided to keep atomics and acqurie release out of this video. and only show them a glimpse of a later video
your suggestions so far was mainly rephrasing but I need more, I need you to help me 3b1b style this shit, use better words and order in which I say things and suggest better ways to connect ideas together.
I can't find the right flow that keeps things interesting between these. I don't want to present, this and that and this and that. I want to present. this so then that so then this....
```

```text
don't check the intro and treat as ground truth. I'm going back there and might change things.
```

## Notes on the caches part (26 Dec, later)

```text
in 45 make sure the code is running is highlighted and in focus
in 48 make sure the caches are briefly highlighted glowing or something that shows they just came into the picture
in 49b make sure the copies are both done at the same time and doesn't have to follow the lines, just move them into place.
the color arrays in the caches everywhere should have the, 0, 1, 2 on them and something that communicates it's an empty list vs the memory or cache is empty
in 61b use the D version where the view is inside them
```

```text
in the cpu gpu data don't do the color array thing it doesn't make sense. instead make a generic data
```

```text
you're using a lot of claude orange colors, use other colors for that,highlights and the pixel interlock stuff and anything else. give me 6 different colors to choose from
```

```text
or maybe also add a color theme picker or something to choose from
```

```text
let's go with mint
```

```text
let's make sure even there is subtle color difference between empty list background and memory and cache background
```

```text
hmmm the bg difference is a glow I don't like it and the numbers seem more blurry, just make a dark shade of grey or something
```

## A better flow into the caches, and the example that feels off (26 Dec)

```text
Ok  I think I have a better flow in mind:
But why turns into "But why does it still fail?"

> This is where things start to get interesting, and more GPU specific. Earlier I admitted an animation was lying to you.
is said on the page with flickering.

> Well, this picture isn't the whole truth either
this is said with 46 (also the animation is weird when zooming in on the thread thing, it first zooms in fully and then moves a bit to left. it should be smooth and one motion

I like up to 50

[Now I need a better way to say what's below, maybe I need to show where things are going wrong in a better way, I don't know what's wrong but feels off and not that understandable. like when the write isn't making it all the way back to gpu memory]
 Blue reads the list, [51b] the list is brought into the cache, [51c] it inserts the color blue in the list, [51d] and writes it back to the cache. [51e] But before the write has a chance to make it all the way back to memory (I may need to show something regarding this), the next thread runs, [51f] reads the empty list, [51g] inserts pink and finishes. [51h] when yellow  run, for some reason it shares the same cache as pink, so it reads the list, [51i] inserts yellow, [51j] and what you end up with is a list with only yellow and pink.
```

```text
btw when the caches appear and everythinig I still want the camera thing on the left just like 44. after 45
```

## The example, his version of the telling; the pending write, narrowed down (26 Dec)

```text
about the ideas in 21 I like the spinning and the dot thing, we're getting closer. let's do more visualizations and remove the other 2, also I don't want to wait to see that, just do the part about the animation we're iterating on. about the text.
I like the A version A LOT, I still have improvements but it goes slower and step by step which is really nice. (also make sure the threads running is in highlight and others are faded out.

[51] Blue goes first. It asks for the list, [51b] and the list comes up from memory into blue's cache. [51c] Blue adds itself, [51d] and writes the list back. But a write doesn't go straight to memory: it lands in the cache first. [51e] So right now there are two versions of our list. The one in blue's cache has blue in it. The one in memory is still empty (have animations for highlighting the two when I point to them). And before the cache gets around to writing its version down to memory, the next thread runs. [51f] Pink asks for the list. and memory hands over the empty one. [51g] Pink adds itself and finishes. [51h] Then yellow. Yellow sits in the same unit as pink, so they share a cache, and yellow finds pink's list right there. [51i] It adds itself. [51j] In the end the caches write back: blue's list reaches memory, [51k] and the other one lands on top of it. What's left is a list with only yellow and pink. Blue is gone.
```

```text
I like the dot dot dot but closer to the cache maybe on the vertical line and more dots
```

## New directions after 51k: ordering and coherency, two cards (26 Dec)

```text
ok I writing new directions after 51k. don't hold onto previous animations or even text
what I want to get to is a view with two vertical cards, on the left ordering, on the right coherency. with small description, under coherency it writes "readers get the latest writes". but it doesn't show up immediately, I'm going to build up to it, and then play with it, go back and forth to other things.
----
[help me write these better as well and suggest improvements]
There is another way where things could go wrong though. when your gpu memory has the latest write by blue. but a closer copy of it exists in the local cache, where the list is empty. here pink reads from it's own stale cache which still gives you the wrong result.

We don't want these sort of problems. where the reader of data reads an older version of it. We want coherency! (first time I'm saying this maybe I need to approach it better, but coherency shows up in the title above). Coherency means each reader always reads the latest value.

So by now you've understood that ordering is only half of the story (ordering comes from the left and now you have the two vertical cards), the other half is about reads SEEING the latest write. It's about coherency. (aside sticky) but how do we get coherency?

It's not that hard! all you have to do is let the gpu know you want your reads and writes to be coherent. 
for example in hlsl you do that by ...  [fill in blanks]
or in our scenario where we worked directly with gpu pointers, we had to a little bit of spirv black magic to get our reads and writes to be coherent.

Now that we have both ordering and coherency (green checkmark animation being checked next to the titles)
we get rid of the flickering  (say something interesting or more funny about getting rid of this ... )

let's first work on the transcript and give me  ideas and then go work on the animations
---
```

## After 51k: Erfan's edit of the suggested version (26 Dec)

```text
Edited your suggestion a bit:

[63] Now, you might think the fix is obvious: just get every write to memory faster. But that's not enough. [63b] Say blue's write does make it all the way, and memory has the latest list, with blue in it. [63c] Pink's cache could still hold a copy from earlier, and in that copy the list is empty. Pink gets the old list, [63e] adds itself, writes it back, and blue is gone again.

The idea is the same though, somebody is reading a version of the list that wasn't the latest one. [64] What we want is the opposite of that, and it has a name: coherency. [64b] Coherency means every reader gets the latest write. 

(here a static animaiation, with coherency written above, the threads inside working coherently and under the title "Every reads gets the latest write")

[65] So the lock was only half of the story. It gave us ordering: it decides whose turn it is (maybe some animation here, focus on ordering coherency is out of focus temporarily and arrow from thread to thread, caches are not shows). The other half is coherency.

[66] So how do we get coherency?

[67] It turns out you just have to ask for it. The GPU won't keep every copy in step unless you tell it that your reads and writes need to be coherent. [67b] In HLSL that is one keyword in front of your texture or buffer: [67c] globallycoherent.

[68] In our case we were working with raw GPU pointers, so there was no declaration to put that keyword on. [68b] We had to do a little SPIR-V black magic instead, and mark every load and every store ourselves.

[69] Now we have both ordering, and coherency. the flickering is gone, and the castle finally holds still.
```

```text
51e,I don't need glow effect I need a red dashed circle or something when I'm talking about them

at the end make the castle not flicker as soon as the second checkmark hits and then start the camera to orbit it, also use less opacity value so transparency is more visible
```

```text
instead of threads take turns, write "memory operations in correct order" because I want it to later include atomic operations as well and acquire release and how they define memory operations
```

```text
you got any better idea instead of threads take turns?
```

```text
in 65, the numbers 1 2 3 need to be larger and more visible and arrows between threads
```

```text
remove the vk binding from hlsl code
```

```text
when spirv comes in make it more focused than hlsl
```

```text
before 65, the coherency thing should play and have similar structure, then when 65 ordering comes it's just pushed to the right. so in 64 as soon as coherency comes the camera setup should probably go away
```

```text
"and the castle finally holds still." / "No more disco castle.
both   :D

> Do you keep "memory operations in correct order", or take one of the three alternatives I gave above?
write again I lost it
```

```text
I like memory operations in a defined order.
```

```text
in 45 there is a slight bug when all of the threads are enabled for a split second when looping back to enabling first thread
in 64 I liked the version where all of them at the same time take on the new value
```

```text
also in 64 coherency is in a card, it becomes a card only when ordering comes, so the animation playing with coherent accesses should be larger on screen so the viewer can see what coherency means
```

## Slight script edits; the second problem's opening; circles where he refers to things (26 Dec)

```text
slight script edits:

> It turns out you just have to ask for it. To tell it that your reads and writes need to be coherent. [67b] In HLSL that is one keyword in front of your texture or buffer: [67c] globallycoherent.
I editted above in place

> Now, you might think the fix is obvious: just get every write to memory faster. But that's not enough. [63b] Say blue's write does make it all the way, and memory has the latest list, with blue in it. [63c] Pink's cache could still hold a copy from earlier, where list is empty. [63d] Pink gets the old list, [63e] adds itself, writes it back, and blue is gone again. The idea is the same though: somebody is reading a version of the list that wasn't the latest one.
I don't like how it starts, it's not a fix. I prefere something like. "Even if your blue thread wrote to memory faster, that's not enough" but give me better ideas on how to approach this second problem.
also I need dashed circle highlights on places where i'm refering to.like pinks empty list in cache or when both blue cache and memory is the same...
```

## Faster turns in the loops; the example's steps (26 Dec)

```text
In some visualization the whole read insert write should be done way quicker for example in 64, in like a single go. but it feels too slow at times, reading, the data moving there, the code tracing inserting and writing back... 

where they feel slow: the animation loops where it's playing it back to back. give me 4 different versions of a faster write for these static loopy animations

 (51 has a weird request first to memory before it moves to cache, I need that removed)
51g skips a step where pink writes. navigation doesn't feel like the blue one, same for yellow
63b the blue write immediately affects memory instead of moving slowly to it
```

```text
63b should start with the blue list already in cache
```

```text
Pink gets the old empty list (highlight the empty in cache) instead of the more updated one in memory (highlight the one in memory). (remove the rest of the explanantion it's too much words. about pink
```

```text
should read larger here in 64 and more space from title
```
(with a screenshot of beat 64: the title "Coherency" and, close under it, the line "Every read gets the latest write")

```text
64b highlight all three copies of the list when they are in sync
```

```text
in 65 when coherency is out of focus it shouldn't play it's animation. rule is when something is out of focus or greyed out it's animation will also pause
```

```text
push.
ok continuing, adding details to both coherency and ordering (help me write and flow it better):

Now coherency (zoom into coherency again) isn't just about caches inside the gpu. it also matter when cpu and gpu are communicating data through PCIe. where cpu sometimes needs to "flush" data to the "gpu" that's why apis like vulkan have explicit flush commands.

and ordering (zoom into ordering) is not just about using a lock or serializing threads touching the same pixel.
(I need to make this part really interesting, need ideas about what to say exactly, but I know it's something along the lines of "
sometimes when looking at your code you assume the order your memory operations happen is the order in which you wrote them in the code. that's not always true..." and the visualization is some shader pseudo code which viewer don't need to understand, gets numbered based on the memory operation but on the right we bring the gcn code or some assembly and the numbers and the orders of those memory operation being changed and swapped, the example I'm working on and is incoming)
```

````text
use thisfive memory operations, all five still there in the assembly, in a different order. Nothing is removed.
Source

```
job.status = BUSY;        // 1  store
float x    = job.input;   // 2  load
job.result = x * 2;       // 3  store
int n      = job.runs;    // 4  load
job.runs   = n + 1;       // 5  store
```

What runs (real AMD GPU assembly, setup lines left out)

```
global_load_dword   v0, v[2:3], off offset:4     ; 2  load  job.input
global_load_dword   v1, v[2:3], off offset:16    ; 4  load  job.runs
s_waitcnt vmcnt(1)
v_add_f32_e32       v0, v0, v0                   ;    x * 2
s_waitcnt vmcnt(0)
v_add_nc_u32_e32    v1, 1, v1                    ;    n + 1
global_store_dword  v[2:3], v4, off              ; 1  store job.status
global_store_dword  v[2:3], v0, off offset:8     ; 3  store job.result
global_store_dword  v[2:3], v1, off offset:16    ; 5  store job.runs
```

For the right-hand panel, in your mock's style

```
load    r0, [job.input]       ; 2
load    r1, [job.runs]        ; 4
add     r0, r0, r0
add     r1, r1, 1
store   [job.status], BUSY    ; 1
store   [job.result], r0      ; 3
store   [job.runs], r1        ; 5
```

So the order goes from 1, 2, 3, 4, 5 to 2, 4, 1, 3, 5.
````

```text
transition to 70b is too fast
```

```text
transition to 71 is too fast as well, don't know what's going on something feels buggy
```

```text
> Now, coherency isn't only about the caches inside the GPU. [70b] The same thing happens one level up, when the CPU and the GPU pass data to each other over PCIe. [70c] The CPU writes something, and the GPU doesn't get to see it yet. [70d] Not until the CPU flushes it across. [70e] That's why APIs like Vulkan have explicit flush commands for incoherent memory allocations.

And ordering isn't only about a lock or making threads take turns.
sometimes it's about the order in which memory operations happen within a single thread (one thread zooms in and morphs and changes code to this new thing). We tend to think the memory operations happen in the order we wrote them, but that's not always the case, your compiler might generate things dfiferently. this behaviour is of particular interest in scenarios when we use atomic to communicate data (write somewhere " atomics to communicatee data", like when traversing a BVH via a ring buffer or spatially hashing and caching the radiance for path tracing (both should come in and we could see them next to eachother with Ordering and atomics to communicate data is written above them). (now aside) I feel like it deserves it's own video so I'll go into it in a later video later. (generate 3d animations for both, you can you the radiance cache thing from here https://claude.ai/artifact/2ZM3j2SN4eP1iWPGRTqeWA#radiance, but I don't like the ring buffer thing here. also please fact check me I don't know these algorithms in detail)

animation edit: 71 to 71b felt suddent then i realized you didn't let me navigate going back to full picture and then zooming in ordering myself
```

```text
now:
"Before I end this video. I want to say I was surprised by all the lovely comments made on my last video. It truly meant a lot and I have to admit, I would wake up every morning and check my comments, because it felt so good." but the main satisfaction came from unpacking something complex while sharing my story and making it available so it's out there and visible to you all (visualization of my youtube thumbnail as a thread and a lot of sticky figures next to it while I say available and visible) also I need my prev video thumbnail and snippets of comments appearing while I'm speaking at the start https://www.youtube.com/watch?v=mHIJVclRZ18

Thanks you all, and see you in the next video.
```

```text
70e to 71 seems to quick again, something is weird and different, doesn't look like other transitions timing
```

```text
in 29->30  the camera setup becomes empty after the colors move to per pixel array. it should remain and be consistent with what's there on the color array.
32b and 32c and similar animations after I want the section for the pixels we're highlighting also highlight on the camera setup on the left on the geometry itself
```

```text
32e is a bit unnecessary remove it.
```

```text
43 after the pixel interlocks are there I want the numbers and arrows to show up as well
```

```text
also when  something is disabled/greyed out, I want it to have a lock picture on it
```

```text
can't you grab screenshots of the comments and put them here?
```

```text
for the last examples about ordering. make it generic producer consumer ring buffer thing and on the right show the bvh traversal.
 and changes to text:
This behaviour is of particular interest in scenarios when we use atomics to communicate data, for example in a producer-consumer setup when some threads produce work for others to consume in a ring buffer managed by atomics

> Before I end this video, I want to say I was surprised by all the lovely comments made on my last video. [74b] It truly meant a lot, and I have to admit It felt really good.


> But the main satisfaction came from unpacking something complex while sharing my story, [75b] and making it available for everyone to see, [75c] so it's out there and visible to you all. Thank you all, and see you in the next video.
the setup here should have my youtube icon not video thumnail. and it should be similar to the threads setup in the video
```

```text
> The page is now ready to take real comment screenshots (tried with throwaway test pictures, since removed). Finishing the checks and committing.
ok let's try again, ask before trying
```

```text
yes let's do the comments thing
```

```text
use my claude web?
```

```text
Ok I've got my claude web handling that. I'll hand it to you once ready. choose 4-5 wholesome ones, the rest is ok to be .... like they are now.

another edit: IDK why the ringbuffer is in 3d, it's confusing make it in 2d
```

```text
here are the comment screenshots https://claude.ai/artifact/KPgRMpUGVRUXqfkeGLnv6h
```

```text
I'm going from the start and changing things up ( I decided the chained scan is redundant here, never comes back):

remove chained scan from cold open, instead do the ordering thing on the right and don't make it two cards. remove the people or the conversations  I had and things like that.

Recently at work, we ran into an issue where our translucent object were constantly flickering.
And the reason was surprising, it had to with how the algorithm interacts with GPU memory, so I thought this is great excuse to make a video. not only about the ideas behind order independant transparency. but also how as a programmer you should think about the GPU memory to write safe, correct GPU programs (this is two bullet points in the aside)
What you'll learn here doesn't only apply to order independant transparency though. It applies to any algorithm on the GPU in which (zoom into aside and make the memory thing the threads are reading writing to a bit more generic) multiple threads are communicating through memory.

then (back to aside) :
I'm particularly excited about this one, because it's one of those cases where knowing more about the hardware pays off directly in the programs you write
(mental model of hardware --> better programs as I speak arrow appears in the same aside)
```

```text
then skip most things
and 

(for everything I write suggest better ways to approach and write in the script.md)

Before I show you the bug, let's see what the challenge and problem we're trying to solve is first.

When we say transparency, we simply mean we want to render stuff that you can partly see what's behind them, like these colored glass pieces of legos here.

then the rest look ok. I would just add text in some places like:
26: Wrong Order
27: Sort from front to back (btw after sort don't start orbitting)
28: Sort from front to back every frame

then:

Let me show you a simpler scenario
(navigatable) here blue render, then yellow blends on top, the pink blends on top, perfectly fine and the output image (highlight the output image) looks correct, it's actually as if pink is on top of everything else.

If you blend them as they come in, they'll look wrong no matter the order they come in: 27cblue, 27dyellow, 27epink, or 27fpink, 27gyellow, 27hblue. ▶ 28
you can  see (highlight the output image again) whatever you draw last will appear as if it's on top of everything else.

the reason is simple, a pixel here... then continue like before

in 30 (screenshot attached here) keep the dots on the camera and their numbers
```

(With that message: a screenshot of beat 30, the camera view with its two rays on the left and the per-pixel lists on the right, two of them picked out.)

```text
> for some pixels it inserts in the beginning, where it's sitting in front of the others, and for others it inserts itself at the end, where it's sitting behind everything else.
this is fine but after it I need another beat to show and highlight 3 different pixels with different order. and say:
> now you end up with a different color order for every pixel

after this:
>  get the final output image.
write. this is what we want!

remove the animation (currently 35e) playing on 35eThis is rarely what happens in the GPU

>  blue quad covers 28 pixels, so the GPU issues 28 threads for it
here covers -> issues need to be navigatable individually

there should be a pause so the viewers can see it play at least once and then say >  I have to admit, something in this animation is a lie:
```

```text
small edits and narration:
> Let's focus on the three threads here (the dashed lines and the threads highlighted and the dots, but not the ray).
> It's because they all want to write to the same list we have for a single pixel (then show the ray as I'm saying it)
```

```text
changing some notes:
> But there is nothing that stops these threads from reading the empty list, ▶ 38binserting themselves to the first position, 38cand storing the result, and what you get left with is a list with a single element inside.
but all these threads want to do that at the same time. they could read the same empty list, insert themselves to the first position and try to write back the result, leaving us with a list of only a single element inside

remove this, it's redundant:
> This is a classic race condition, when data shared between multiple threads is not protected and the accesses aren't ordered.
```

```text
> This is nothing new", you might say here. 40b"This is the exact reason the flickering appears: this is exactly why you're getting flickering, the race condition. And it's nothing new: we have the same thing with CPU threads and the memory there." ▶ 41

edit:
you might say here, "this is nothing new" "this is a classic race condition you're having there. We have the same thing in CPU

> Yes you're right, but that's not the full story here. We fixed that and still had the flickering bug. lemme show you.

> we added a lock around this process so only one thread access this list at at a time.

> In theory this should've fixed our flickering, because access to the list is limited to only 1 thread at a time
the animation for above with the number should appear the same time as the locks

> But we still get the flickering. This is where things start to get interesting, and more GPU specific. Earlier I admitted an animation was lying to you.
for animations, I want to show the flickering and in a next navigation move that to an aside. it's first "We still get the flickering" (show the stuff) "But Why?" *the aside, then a pause and then "This is where things start to get interesting, and more GPU specific"

remove "Earlier I admitted an animation was lying to you." instead write:
Because this picture here isn't the whole truth. where ...
```

```text
make 6b even more generic, no colors, just threads firing up with gpu memory. mental model arrow to better programs should be left to right.
change "sort from back to front every frame" to just "sort from back to front"
```

```text
6->6b transition is weird, also write next to the threads "Threads" and pack them closer
keep the l1 caches higlighted until end of 48


> And before the cache gets around to writing its version down to memory, the next thread runs
here the text is fine but before the dot dot dot add the loading circle thing as well, it's more visible

> so they share a cache
highlight the shared cache and make it focused briefly

> the end the caches write back: blue's list reaches memory, ▶ 51kand the other one lands on top of it. What's left is a list with only yellow and pink. Blue is gone.
instead write: eventually the caches write back and the result, no matter what it is, is wrong... (I don't want to explicitly mention what happens first)
```

```text
> Pink gets the old empty list ▶ 63einstead of the more updated one in memory
here next to the highlights write "Most Recent" 
and the other "Old Empty List" and don't rehighlight but make the highlights focused (others greyed out) when I'm talking on them
```

```text
here I need a bit more work: 
> The idea is the same though: somebody is reading a version of the list that wasn't the latest one.
The idea is the same though, a thread reading an outdated version of the list. (write and the cross over with red cross and then  morph into "Coherency, the title" when I say coherency for the first time

----

> for example in a producer-consumer setup, when some threads produce work for others to consume in a ring buffer managed by atomics. 
> you could see this pattern when traversing a bvh for example (I don't want to ring buffers, when the bvh thing appears I want it to be synced and use the same ring buffer on the left, not some 3d thing)

--
in 74 remove ahmad ahmadi's comment and add 3 more wholesome ones
```

```text
actually replace it with another, I just realize you put more than 3 comments already
```

```text
change "Thank you all" to "Thanks for watching"
```

```text
push first, now I'm going one final pass over the transcript.

 while I'm doing that make sure to optimize viewing the dataset as I'd be recording and playing at the same time. and my video is going to be 1080p so maybe that's helpful to optimize it somehow
```

```text
If you blend them as they come in, they'll look wrong no matter the order they come in: 
remove the they come in at the end. 
also make my transcript window better with in place editing
```

```text
>  for some pixels it inserts in the beginning, where it's sitting in front of the others, and for others it inserts itself at the end, where it's sitting behind everything else.
make the two parts for pink navigatable as well and edit transcript to:

>  for some pixels it inserts in the beginning and for others it inserts itself at the end


> Once we have the sorted list 
needs to stay and highlight the whole color list thing, and then navigate to merging
```

```text
> there is nothing left to merge it together and blend in order to get the final output image. 
change to 
> we merge it together and blend in order to get the final output image.
```

```text
when "this is what we want!" comes in, I should also say "this is what we want in the transcript
```

```text
> It's because they all want to write to ▶ 37bthe same list we have for a single pixel.
just instead say
> It's because they all map to the same pixel and want to insert to the same list
```

```text
We fixed that
to
We fixed this

accesses this list at a time
to 
tries to insert at a time
```

```text
But we still get the flickering
to 
But we still get the flickering bug
```

```text
and only ONE GPU memory that they all talk to.
to 
and only ONE GPU memory is all that they talk to.
```

```text
It was never that simple. Between the cores
to 
It was never that simple.  because Between the cores

and show the caches as soon as I say (sit caches) not earlier
```

```text
The one in blue's cache has blue in it. ▶ 51e3The one in memory is still empty.
instead of making a single highlight (because you go back from two highlight to one again. instead make the thing I'm talking on in focus and grey the others out. similar to 63d

in 63d and similar scenes you have a bug where the other highlight is weird and has only 1/4th of it shown
```

```text
about  yellow, we're talking about "same unit" so highlight (dashed rect around the unit) for that beat
```

```text
Pink AGAIN gets the old empty list  (adds again)
```

```text
To tell it that
change to 
To tell the gpu that..
```

```text
In HLSL for example (add for example)
```

```text
I feel like it deserves its own video
to 
I feel like this deserves its own video
```

```text
also make sure the default doesn't show all the overlays (where we are in the page in the lower left corner) and it's ready for recording
```

```text
ok recording is done. now I'm trying to do the compositing + music + uploading. I need your help with:

* Title and thumbnail (I need to generate 6 completely different design and title, let's settle on title and what goes on the thumbnail as text)
* Video description (put a todo for timestamps, a description, etc.. and also I want to say, for more formal definition of the concepts, see vulkan memory model and link to it, also I need to mention the license for the castle lego thing, can I actually use that in the video If I have attribution? what about in the thumbnail?)
* Then I will find a short extract for socials (linkedin and twitter) and have something similar to description for their texts and the link to video in the comments and everything.

let's tackle things one by one. we can think about thumbnail and text and title and once settled you can begin generating ideas while I'm working on compositing and editting. then we go into the others
```

```text
I'm thinking "GPU Memory Castle" like a little play on words

> The castle is your own model;
the other chat wrote: Let me check the exact source files before I answer, since this matters for your video.

I didn't get it from anywhere: I designed the castle myself for this demo. I wrote a script that places all 870 pieces (towers, walls, roofs, rose window, moat), and it isn't a copy of a LEGO set.

The brick shapes aren't mine. They come from the LDraw Parts Library, a community-made collection of digital LEGO parts, which I downloaded from [a GitHub mirror](https://github.com/gkjohnson/ldraw-parts-library). The castle uses 40 different parts from it.

I just rechecked the licence on every part file behind all five models, 186 in total. Each one carries LDraw's "CCAL 2.0" tag. That tag means CC BY 2.0, so the credit line I gave you still covers everything. [ldraw](https://www.ldraw.org/docs-main/licenses/legal-info.html)

The same mirror also had ready-made models of real LEGO sets, including a castle. I left those out because the set designs belong to the LEGO Group, and you wanted something clearly free to use.
```

```text
but I'm thinking GPU Memory Castle to be a thumnail thing still need ideas on title which needs to be better I think. maybe both should be the same and that's ok? I was thinking the actual title should be more descriptive of what's in there and the thumbnail should cause curiousity
```

```text
I'll design the title later in another chat.
I'll go with these two titles for A/B test:
How to Think About GPU Memory: Ordering and Coherency
What a Flickering Bug Taught Me About GPU Memory
what's left on todo
```

(With two pictures, his thumbnails: GPU MEMORY CASTLE with the castle breaking into pixels on red and whole on green; and GPU MEMORY ^DISCO CASTLE on purple. They are in `thumbnails/final/`.)

```text
these are my thumbnails for A/B testing use the second one with disco in the name for my website/blog (also this is a todo to make it a blog post)

remove blog post from description. I'm working  on it. remove the lego trademark.
```

```text
the description reads like this:
when a flickering bug leads us to learn more about the gpu memory (same hook line for twitter and linkedin) 

This video follows that bug, from the idea behind order-independent transparency to the two things a correct GPU program needs from memory: ordering and coherency.

What you'll learn here doesn't only apply to transparency. It applies to any algorithm on the GPU in which multiple threads communicate through memory.

For a more formal definition of these concepts, see the Vulkan Memory Model:
https://docs.vulkan.org/spec/latest/appendices/memorymodel.html

now about the chapters:
0 is intro
1:08 the challenge
3:18 Order-Independant Transparency
4:55 GPU Threads in Parallel
5:45 Race Condition and Locks
7:30 Coherency
10:25 Ordering and Coherency
10:40 How do we get coherency
11:30 CPU<->GPU Transfers
12:00 More about ordering 
13:00 Final words
```

```text
this  is the link. post it and open pr to my blog https://youtu.be/bl_o9icG4Kg
also I don't have X word limit
```

```text
ok it was the cpu gpu thing, thanks
```

```text
is this a good title ? What Order-Independant Transparency Teaches Us About GPU Memory
```

```text
ok give me 3-4 ideas
```

(With a picture, a new thumbnail: WHAT DOES THIS HAVE TO DO WITH GPU MEMORY?, the castle on dark blue with slices of it shifted, a row of memory cells under the words. It is `thumbnails/final/c-question.webp`.)

```text
can you replace my thumbnail in blog with the new thumbnail I put?
push, open pr and give me link to merge
```
