# Light

**Colour by distance from the source**

```js
const ramp=[[0,[26,4,10]],[.16,[74,10,18]],[.34,[150,26,20]],[.52,[222,66,22]],[.7,[255,134,36]],[.86,[255,205,96]],[1,[255,246,214]]];
const heat=(x,y)=>.84-Math.hypot(x-lx,y-ly)/640;     // look this up in the ramp
```

**Ignition**: grow a radius from the source. Inside it, use the ramp. Outside, use cool grey. Make a thin band at the edge hotter.

**Bloom on canvas**: draw the subject on its own canvas, then

1. Copy it to a quarter-size canvas with `filter='brightness(.8) contrast(1.7)'`, which keeps only the bright parts.
2. Blur that at three sizes, about 2.5, 9 and 32 px.
3. Add each back with `globalCompositeOperation='lighter'` at roughly .2, .26 and .5 opacity.

If the centre turns into a white blob, lower the heat first, then the bloom.

**Air**: a wide soft glow behind the subject, slow dust, and embers that rise and fade. Finish with a vignette and very light grain to stop banding.

**Three-colour looks**

| Mood | Background | Main | Accent |
|---|---|---|---|
| Fire, power | navy black | orange | gold |
| Tech, calm | charcoal | off-white | one warm accent |
| Mystery | black green | teal | pale mint |
| Luxury | warm black | bronze | cream |
