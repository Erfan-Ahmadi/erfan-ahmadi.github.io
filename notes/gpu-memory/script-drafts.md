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
