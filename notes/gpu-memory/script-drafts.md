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
