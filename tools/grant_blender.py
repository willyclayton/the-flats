"""Run with blender -b -t 6 -P tools/grant_blender.py -- model.json stadium.blend [preview.png]."""
import bpy
import json
import math
import sys
from pathlib import Path
from mathutils import Vector

src, dst, *preview = sys.argv[sys.argv.index('--') + 1:]
with open(src) as f:
    model = json.load(f)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1911, 2026
scene.unit_settings.system = 'METRIC'
mats = {}
groups = {}


def material(tone):
    if tone not in mats:
        mat = bpy.data.materials.new(f'#{tone:06x}')
        mat.use_nodes = True
        rgb = tuple(((tone >> k & 255)/255)**2.2 for k in (16, 8, 0)) + (1,)
        mat.diffuse_color = rgb
        shader = mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = rgb
        shader.inputs['Roughness'].default_value = 0.24 if tone == 0x263947 else 0.74
        if tone in (0xe1e0da, 0x586067):
            shader.inputs['Metallic'].default_value = 0.5
        mats[tone] = mat
    return mats[tone]


def place(obj, group, y, g):
    if group not in groups:
        groups[group] = bpy.data.collections.new(group)
        scene.collection.children.link(groups[group])
    groups[group].objects.link(obj)
    obj['first_season'], obj['removed'] = y, g
    for t, hidden in [(y-1, True), (y, False), (math.ceil(g), True)]:
        if t > scene.frame_end:
            continue
        obj.hide_viewport = obj.hide_render = hidden
        for key in ['hide_viewport', 'hide_render']:
            obj.keyframe_insert(key, frame=t)
    for curve in obj.animation_data.action.fcurves:
        for point in curve.keyframe_points:
            point.interpolation = 'CONSTANT'


def mesh(name, verts, faces, tones, group, y=1911, g=99999):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    slots = {}
    for tone in tones:
        if tone not in slots:
            slots[tone] = len(slots)
            data.materials.append(material(tone))
    data.polygons.foreach_set('material_index', [slots[t] for t in tones])
    data.validate()
    data.update()
    obj = bpy.data.objects.new(name, data)
    place(obj, group, y, g)
    return obj


# Embed the original linked meshes once. Collection instances give each kit a
# single set of visibility keys and preserve instancing when scrubbing years.
root = Path(__file__).resolve().parent.parent
kits = json.loads((root/'gatech/models/models.json').read_text())
kits = [k for k in kits if k.get('mode')=='add']
with bpy.data.libraries.load(str(root/'models/Grant-details.blend')) as (_, loaded):
    loaded.collections = [Path(k['file']).stem for k in kits]
for k, collection in zip(kits, loaded.collections):
    year = k['from']
    center = next((e['c'] for e in model['fields'] if year < e['g']), [model['cx'],model['cz']])
    item = bpy.data.objects.new(collection.name, None)
    item.instance_type = 'COLLECTION'
    item.instance_collection = collection
    item.empty_display_size = .2
    # Flat grade in the standalone scene, matching tools/grant_model.mjs.
    item.location = (center[0]-model['cx'], model['cz']-center[1],
                     -.4 if 'sill' in k else 0 if 'coping' in k else .3)
    item.rotation_euler.z = -math.radians(k.get('turn',0))
    place(item, 'Details / '+str(year), year, k['to'])


for p in model['parts']:
    if p['part']=='Bench planks' and p['y']>=2002:
        # The linked kits carry the modern seats. Retain the 2002 transition.
        if p['y']>=2003:
            continue
        p['g']=2003
    mesh(p['part'] or p['name'], p['xyz'], p['faces'], p['tones'], str(p['y'])+' / '+p['name'], p['y'], p['g'])


def rectangle(x, y, z, w, h):
    return [(x+i*w/2, y+j*h/2, z) for i, j in [(-1,-1),(1,-1),(1,1),(-1,1)]]


def flat(name, rects, colors, start=1911, end=99999):
    mesh(name, [v for rect in rects for v in rect], [tuple(range(i,i+4)) for i in range(0,4*len(rects),4)],
         colors, 'Pitch', start, end)


flat('Grade', [rectangle(0,0,0,1800,1800)], [0x77796b])
flat('Infield', [rectangle(0,0,0.28,63,112)], [0x426a3b],1913)
for era in model['fields'] + [dict(c=[model['cx'],model['cz']], y=2003, g=2020), dict(c=[model["cx"],model["cz"]], y=2020, g=99999, synthetic="#43692f")]:
    x, y = era['c'][0]-model['cx'], model['cz']-era['c'][1]
    a, b = era['y'], era['g']
    synthetic = era.get('synthetic')
    tones = [int(synthetic[1:],16)]*24 if synthetic else [0x41753f,0x497e43]*12
    flat('Synthetic turf' if synthetic else 'Grass', [rectangle(x,y+i*4.572+2.286,0.34,48.77,4.572) for i in range(-12,12)],
         tones,a,b)
    lines = [rectangle(x,y+i*4.572,0.36,48.77,0.13) for i in range(-10,11)]
    for sign in [-1,1]:
        lines += [rectangle(x+sign*24.38,y,0.36,0.2,109.73),rectangle(x,y+sign*54.86,0.36,48.77,0.2)]
        if a>=2003:
            lines += [rectangle(x+sign*j,y+i*0.9144,0.36,0.62,0.11)
                      for j in [6.1,23.65] for i in range(-49,50) if i%5]
    flat('Gridiron',lines,[0xfaf8f0]*len(lines),a,b)


def label(body, x, y, size, rot):
    font = bpy.data.curves.new(body,'FONT')
    font.body, font.size = body, size
    font.align_x = font.align_y = 'CENTER'
    font.materials.append(material(0xe8ce87 if size>3 else 0xffffff))
    obj = bpy.data.objects.new(body,font)
    obj.location = (x,y,0.38)
    obj.rotation_euler.z = rot
    place(obj,'Pitch',2003,99999)


flat('Navy end zones',[rectangle(0,s*50.29,.35,48.77,9.14) for s in (-1,1)],
     [0x112b48]*2,2025)
flat('White perimeter',[rectangle(s*25.04,0,.35,1.34,112.52) for s in (-1,1)]+
     [rectangle(0,s*55.54,.35,48.76,1.36) for s in (-1,1)], [0xfaf9ed]*4,2025)
label('GT',0,0,10,math.pi/2)
for sign in [-1,1]:
    label('GEORGIA TECH',0,50.3*sign,4.2,0 if sign>0 else math.pi)
    for i in range(-4,5):
        label(str(50-10*abs(i)),sign*15.5,i*9.144,2.3,sign*math.pi/2)
for year, name in [(1911,'Sanborn'),(1913,'Grading'),(1915,'Timber canopy'),(1925,'Horseshoe'),
                   (1947,'West stand'),(1929,'Public address'),(1958,'North'),(1962,'East deck'),(1967,'Alumni Addition'),
                   (1971,'Artificial turf'),(1986,'East aluminium'),(1992,'Bill Moore'),(1995,'Grass'),(2020,'Legion NXT'),(2002,'Lower bowl'),(2003,'North deck'),(2009,'Video board'),(2024,'NE cut · approximate')]:
    scene.timeline_markers.new(name,frame=year)
for name, loc, at, lens in [
        ('Aerial',(130,235,193),(0,4,8),36),
        ('Under west stand',(-42,-38,3),(-57,-12,5),24),
        ('West sideline',(26,0,2),(-56,0,15),22),
        ('North end',(0,52,2),(0,-29,9),22),
        ('South end',(0,-52,2),(0,29,9),22),
        ('North Avenue 1925',(18,-171,5),(0,-122,5),27)]:
    data = bpy.data.cameras.new(name)
    cam = bpy.data.objects.new(name,data)
    scene.collection.objects.link(cam)
    cam.location = loc
    cam.rotation_euler = (Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    data.lens = lens
    if name=='Aerial':
        scene.camera = cam
# Inspection lighting for the buried fabric, not a claim about historic fixtures.
for i, y in enumerate([-34,-20,-6,8,22,36,50]):
    light = bpy.data.lights.new('Inspection light','POINT')
    light.energy, light.shadow_soft_size = 650, 0.5
    light.color = (1,0.84,0.66)
    obj = bpy.data.objects.new('Under west '+str(i),light)
    obj.location = (-48,y,5.1)
    place(obj,'Inspection lighting',1947,99999)
scene.world = bpy.data.worlds.new('Daylight')
scene.world.color = (0.5,0.62,0.8)
sun = bpy.data.lights.new('Afternoon','SUN')
sun.energy, sun.angle = 3.5, 0.045
lamp = bpy.data.objects.new('Afternoon',sun)
scene.collection.objects.link(lamp)
lamp.rotation_euler = (0.47,-0.53,-0.15)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 16
scene.cycles.use_denoising = False
scene.render.resolution_x, scene.render.resolution_y = 1280, 920
scene.render.resolution_percentage = 100
scene.render.film_transparent = False
scene.frame_set(2026)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective = 'CAMERA'
        area.spaces.active.shading.color_type = 'MATERIAL'
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=dst, compress=True)
if preview:
    scene.render.filepath = preview[0]
    bpy.ops.render.render(write_still=True)
