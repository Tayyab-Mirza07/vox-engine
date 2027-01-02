"""Three-engined 1971 airliner from above (no branding) -> public/dbcooper2/props/jet.png. Reuses the helpers of scripts/mh370b/props.py."""
import sys, os
src = open('scripts/mh370b/props.py').read(); a = src.index("if name.startswith('jet'):"); sys.argv = ['x', 'jet-top', '900']; head = src[:a]; tail = 'w = bpy.data.worlds.new' + src.split('w = bpy.data.worlds.new')[1]
exec(head)
tube('fus', [(23, .05, -.3), (22.4, .7, -.2), (21, 1.35, 0), (18.6, 1.85, .1), (15, 1.95, .1), (-10, 1.95, .1), (-15, 1.6, .5), (-19, .9, 1.0), (-22, .25, 1.4)], WHITE, 48)
for s in (1, -1):
    foil('w', [(6.6, s * 1.4, -1, 10.6, .8), (2.4, s * 5, -.8, 7.6, .55), (-6.8, s * 16.2, .1, 2.6, .2), (-7.4, s * 16.8, .1, 1.3, .08)], WHITE)
    foil('le', [(6.75, s * 1.5, -.9, .45, .45), (2.55, s * 5, -.7, .4, .4), (-6.7, s * 16.2, .15, .3, .15)], METAL)
    foil('h', [(-20.6, s * .1, 6.0, 4.2, .3), (-24.6, s * 5.4, 6.1, 1.8, .12)], WHITE)
    e = (-9.2, s * 3.0, .9); tube('nac', [(2.7, .62, 0), (2.9, .82, 0), (1.5, .95, 0), (-1.6, .85, 0), (-2.8, .55, 0)], WHITE, 32, e); cyl(.66, .1, (e[0] + 2.5, e[1], e[2]), DARK, (0, math.pi / 2, 0)); box('pyl', (3.2, 1.2, .25), (e[0] - .2, s * 2.1, .9), WHITE, .08)
    box('rs', (33, .05, .3), (2, s * 1.97, .1), RED, 0)
foil('fin', [(-12.4, 0, 1.8, 8.6, .55), (-19.6, 0, 6.1, 5.0, .4)], RED); tube('n2', [(-10.2, .7, 2.5), (-10.6, .85, 2.5), (-13, .8, 2.2)], RED, 24)
cam((-1.5, 0, 100), (-1.5, 0, 0), 56); light((30, 40, 60), 90000, 25, (1, .97, .9)); light((-40, -50, 40), 22000, 30, (.5, .65, 1))
exec(tail.replace('public/mh370b/props/{name}.png', 'public/dbcooper2/props/jet.png'))
