"""Zyntriax Z in Blender (headless). Same traced outline as the Fusion model, but with real
bevels, a glossy enamel material carrying the logo's top-to-bottom gradient, and studio light.

  blender -b -P z_logo.py -- --out DIR [--frames 0-71] [--samples 48] [--size 1200] [--save scene.blend]

Renders the 72-frame turntable (camera -50..+50 deg, same framing as public/zspin) as
transparent PNGs z000.png..z071.png, so it drops straight into ZSpin.
"""
import argparse, math, os, sys
import bpy, bmesh
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--frames', default='0-71')
ap.add_argument('--samples', type=int, default=48)
ap.add_argument('--size', type=int, default=1200)
ap.add_argument('--save', default='')
args = ap.parse_args(argv)

# ---------- geometry: traced from logo.png (crop px, y down) ----------
Q = [[46,32],[30,52],[30,55],[110,55],[111,60],[91,82],[76,83],[28,138],[28,155],[141,155],[158,133],[75,133],[74,128],[95,105],[107,105],[152,55],[157,47],[156,32]]
UPPER = [Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], [70, 105], Q[14], Q[15], Q[16], Q[17]]
LOWER = [Q[6], Q[7], Q[8], Q[9], Q[10], Q[11], Q[12], Q[13], [115, 83]]
S = 8.0
CX, CY = (28 + 158) / 2, (32 + 155) / 2  # centre the mark on the origin

def P(x, y):
    return ((x - CX) / S, (CY - y) / S)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def prism(name, poly, z0, depth):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((x, y, z0)) for x, y in (P(*p) for p in poly)]
    face = bm.faces.new(verts)
    bmesh.ops.recalc_face_normals(bm, faces=[face])
    if face.normal.z > 0:  # bottom cap must face -z before extruding up
        face.normal_flip()
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    top = [v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top, vec=(0, 0, depth))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    bev = ob.modifiers.new('bevel', 'BEVEL')
    bev.width = 0.07; bev.segments = 5; bev.limit_method = 'ANGLE'; bev.harden_normals = True
    ob.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    for poly_ in me.polygons:
        poly_.use_smooth = True
    return ob

lower = prism('Z_lower', LOWER, 0.0, 1.7)
upper = prism('Z_upper', UPPER, 0.0, 2.2)
# Blender is Z-up: stand the mark up so it faces -Y (local x,y,z -> world x,-z,y)
mark = bpy.data.objects.new('mark', None); scene.collection.objects.link(mark)
mark.rotation_euler = (math.radians(90), 0, 0)
for ob in (lower, upper):
    ob.parent = mark

# ---------- material: glossy enamel, gradient top->bottom, darker side walls ----------
anchor = bpy.data.objects.new('grad_anchor', None)
scene.collection.objects.link(anchor)
mat = bpy.data.materials.new('Zyntriax Blue')
mat.use_nodes = True
nt = mat.node_tree; N = nt.nodes; L = nt.links
N.clear()
out = N.new('ShaderNodeOutputMaterial')
bsdf = N.new('ShaderNodeBsdfPrincipled')
tc = N.new('ShaderNodeTexCoord'); tc.object = anchor
sep = N.new('ShaderNodeSeparateXYZ')
mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -7.7; mr.inputs['From Max'].default_value = 7.7
ramp = N.new('ShaderNodeValToRGB')
cr = ramp.color_ramp
cr.elements[0].position = 0.0; cr.elements[0].color = (0.002, 0.05, 0.30, 1)   # deep navy-blue (bottom)
cr.elements[1].position = 1.0; cr.elements[1].color = (0.002, 0.13, 0.70, 1)    # royal blue (top)
mid = cr.elements.new(0.55); mid.color = (0.002, 0.09, 0.50, 1)
geo = N.new('ShaderNodeNewGeometry')
sepn = N.new('ShaderNodeSeparateXYZ')
absz = N.new('ShaderNodeMath'); absz.operation = 'ABSOLUTE'
side = N.new('ShaderNodeMapRange'); side.inputs['From Min'].default_value = 0.35; side.inputs['From Max'].default_value = 0.85
mixc = N.new('ShaderNodeMix'); mixc.data_type = 'RGBA'
A_COL, B_COL, OUT_COL = mixc.inputs[6], mixc.inputs[7], mixc.outputs[2]  # colour sockets (names are shared with float/vector)
A_COL.default_value = (0.002, 0.012, 0.07, 1)  # navy side walls (factor 0)
L.new(tc.outputs['Object'], sep.inputs[0]); L.new(sep.outputs['Z'], mr.inputs['Value']); L.new(mr.outputs['Result'], ramp.inputs['Fac'])
L.new(geo.outputs['Normal'], sepn.inputs[0]); L.new(sepn.outputs['Y'], absz.inputs[0]); L.new(absz.outputs[0], side.inputs['Value'])
L.new(side.outputs['Result'], mixc.inputs['Factor'])  # 1 on faces toward camera, 0 on walls
L.new(ramp.outputs['Color'], B_COL)                    # faces get the top->bottom gradient
L.new(OUT_COL, bsdf.inputs['Base Color'])
bsdf.inputs['Metallic'].default_value = 0.15
bsdf.inputs['Roughness'].default_value = 0.32
bsdf.inputs['Coat Weight'].default_value = 0.5
bsdf.inputs['Coat Roughness'].default_value = 0.06
L.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
for ob in (lower, upper):
    ob.data.materials.append(mat)

# ---------- lights: big soft key upper-left, cool rim behind-right, low fill, top strip ----------
def area(name, loc, size, power, color=(1, 1, 1), shape='RECTANGLE', size_y=None):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = power; ld.color = color; ld.shape = shape
    ld.size = size; ld.size_y = size_y or size
    ob = bpy.data.objects.new(name, ld); scene.collection.objects.link(ob)
    ob.location = loc
    d = Vector((0, 0, 0)) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob

area('key', (-22, -30, 18), 18, 16000, (0.92, 0.95, 1.0))
area('fill', (24, -22, -10), 22, 3600, (0.85, 0.9, 1.0))
area('rim', (16, 18, 22), 10, 6000, (0.6, 0.75, 1.0))
area('top', (0, -6, 30), 30, 2500, size_y=4)

world = bpy.data.worlds.new('w'); scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.01, 0.015, 0.03, 1); bg.inputs['Strength'].default_value = 1.0

# ---------- camera (same orbit as the Fusion turntable) ----------
cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 92.6  # ~22 deg FOV on 36mm
cam = bpy.data.objects.new('cam', cam_d); scene.collection.objects.link(cam); scene.camera = cam
target = Vector((0, -1.1, -0.3))
R = 68.0

def place(i):
    a = math.radians(-50 + 100 * i / 71)
    cam.location = target + Vector((R * math.sin(a), -R * math.cos(a), 6))
    cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()

# ---------- render settings ----------
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = args.size
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'

if args.save:
    place(30)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.save))

a, b = (int(v) for v in args.frames.split('-'))
args.out = os.path.abspath(args.out)
os.makedirs(args.out, exist_ok=True)
for i in range(a, b + 1):
    place(i)
    scene.render.filepath = os.path.join(args.out, 'z%03d.png' % i)
    bpy.ops.render.render(write_still=True)
    print('rendered', i, flush=True)
