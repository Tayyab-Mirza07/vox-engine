# Movement: the 12 principles, in code

The principles were set out by Disney animators Frank Thomas and Ollie Johnston in *The Illusion of Life* (1981). The wording and code here are original.

```js
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const pr=(t,start,dur)=>cl((t-start)/dur);          // progress 0..1
const lerp=(a,b,k)=>a+(b-a)*k;
const ease=k=>k*k*(3-2*k);                           // slow in, slow out
const settle=(t,amp,freq,damp)=>t<0?0:amp*Math.exp(-damp*t)*Math.sin(freq*t);
```

1. **Squash and stretch**: stretch along the motion, squash on contact, keep the volume. `sy=1+s; sx=1/(1+s)`, with s up to about 0.2.
2. **Anticipation**: move the other way first. `x=-20*ease(pr(t,0,.4))+320*ease(pr(t,.4,.6))`
3. **Staging**: one idea at a time, readable as a silhouette.
4. **Pose to pose**: set key poses at fixed times, ease between them. Use straight-ahead simulation for fire, dust and sparks.
5. **Follow through and overlap**: sample the same motion later for outer parts. `shoulder=w(t); wrist=w(t-.08); tip=w(t-.17)`
6. **Slow in, slow out**: ease every move. Never a bare `t*speed`.
7. **Arcs**: rotate joints or follow curves, no straight slides for living things.
8. **Secondary action**: breath, blink, dust. Quieter than the main action.
9. **Timing**: heavy is slow. A large wing: about 0.55 s down, 0.9 s up.
10. **Exaggeration**: go 10 to 20% past real for natural subjects, more for cartoons.
11. **Solid drawing**: layers overlap, shade one side, keep volume from every pose.
12. **Appeal**: a clear shape and one memorable feature.

**Bend from speed**: soft parts bend against the motion. `bend=cl(velocity(t-.12)*.06*distanceFromRoot,-.34,.34)`
