"""usage: <py> scripts/kaali3d/face_test.py OUTDIR scale% samples name,name..."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from heads import *
OUT, SC, SPP, WHO = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4].split(',')
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, SC
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.03, .05, .08, 1)
def area(loc, at, c, p, size): d = bpy.data.lights.new('a', 'AREA'); d.color = c; d.energy = p; d.size = size; o = link(bpy.data.objects.new('a', d)); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
cam = link(bpy.data.objects.new('c', bpy.data.cameras.new('c'))); sc.camera = cam; cam.data.lens = 70
sk = skin_mat('sk'); h = Head('n', {}, (.42, .235, .15), sk); c = Vector(B([0, h.ey - .15, h.ez]))
em = eye_mat('e'); [o.data.materials.__setitem__(0, em) for o in h.eyes]
h.brows(h.hairm); h.hair(hair_mat('h'), n=1500, kids=8, rad=.00006)
area(c + Vector((-.5, -.7, .35)), c, (1, .85, .7), 9, .35); area(c + Vector((.6, .3, .3)), c, (.5, .7, 1), 8, .4)
P = {'calm': ({}, (0, 0)), 'jaw': ({'JawDrop': 1}, (0, 0)), 'fear': ({'LeftInnerBrowUp': 1, 'RightInnerBrowUp': 1, 'LeftUpperLidOpen': 1, 'RightUpperLidOpen': 1, 'JawDrop': .3}, (.3, 0)), 'closed': ({'LeftUpperLidClosed': 1, 'RightUpperLidClosed': 1}, (0, 0)), 'side': ({}, (0, 0)), 'eye': ({}, (0, 0)), 'nose': ({}, (0, 0)), 'mouth': ({'JawDrop': 1}, (0, 0)), 'smile': ({'MouthLeftPullUp': 1, 'MouthRightPullUp': 1, 'LeftCheekUp': .6, 'RightCheekUp': .6, 'UpperLipUp': .5}, (0, 0))}
for n in WHO:
    h.pose(P[n][0], P[n][1]); cam.location = c + Vector((0, -.95, .0)) if n != 'side' else c + Vector((-.75, -.55, 0)); cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = {'eye': 300, 'nose': 260, 'mouth': 260, 'smile': 200}.get(n, 70); cam.rotation_euler.x += {'eye': .05, 'nose': -.0, 'mouth': -.05}.get(n, 0); sc.render.filepath = f'{OUT}/t_{n}.png'; bpy.ops.render.render(write_still=True)
