"""blender -b -t 4 --python-exit-code 1 -P tools/stadium_detail.py
Build linked mesh kits, one collection per GLB. Blender axes east, north, up.
"""
import bpy, math, json, os, random
from mathutils import Vector
from math import pi, sin, cos, tau
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
root = Path.cwd()
out = root/'gatech/models'
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
manifest, meshes, mats = [], {}, {}
palette = dict(gold='ffbf14',white='f5f2e6',navy='10294a',orange='ff5814',silver='bfc5c6',
               steel='525b60',dark='1b2530',cement='b3aba0',brick='974f3c',glass='315163',
               cream='e6dfce',wood='78503b',black='17181b',bronze='b39b60',light='fff5da')

def bake(key):
    rng=random.Random(31)
    im=bpy.data.images.new(key,64,64,alpha=False)
    rgb=[c/255 for c in bytes.fromhex(palette[key])]
    pixels=[]
    for j in range(64):
        grain=rng.uniform(.93,1)
        for i in range(64):
            v=grain*rng.uniform(.89,1)
            pixels.extend((*[v*c for c in rgb],1))
    im.pixels[:]=pixels
    im.pack()
    return im


def material(key):
    if key not in mats:
        m=bpy.data.materials.new(key)
        m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF')
        tex=m.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image=bake(key)
        m.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
        m.use_backface_culling=True
        bs.inputs['Metallic'].default_value=.48 if key in ('silver','steel') else 0
        bs.inputs['Roughness'].default_value=.21 if key=='glass' else .48 if key in ('silver','gold') else .82
        mats[key]=m
    return mats[key]

def kit(name,start,end=99999,reach=145,**args):
    global coll
    coll=bpy.data.collections.new(name)
    scene.collection.children.link(coll)
    manifest.append(dict(file=name+'.glb',mode='add',fromYear=start,to=end,distance=reach,**args))

def part(shape,verts,faces,mat,loc,size,rot=0):
    key=(shape,mat)
    if key not in meshes:
        me=bpy.data.meshes.new(shape+' '+mat)
        me.from_pydata(verts,[],faces)
        me.update()
        me.materials.append(material(mat))
        uv=me.uv_layers.new()
        for face in me.polygons:
            axis=max(range(3),key=lambda i:abs(face.normal[i]))
            for i in face.loop_indices:
                v=me.vertices[me.loops[i].vertex_index].co
                uv.data[i].uv=(v[(axis+1)%3]+.5,v[(axis+2)%3]+.5)
        meshes[key]=me
    obj=bpy.data.objects.new(shape+' '+mat,meshes[key])
    coll.objects.link(obj)
    obj.location=loc
    obj.scale=size
    obj.rotation_euler.z=rot
    return obj

cube=[(x,y,z) for z in (-.5,.5) for y in (-.5,.5) for x in (-.5,.5)]
sides=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[1,3,7,5],[3,2,6,7],[2,0,4,6]]
def box(m,x,y,z,w,d,h,a=0):
    return part('Block',cube,sides,m,(x,y,z),(w,d,h),a)
def beam(m,a,b,w,d=None,n=6):
    u,v=Vector(a),Vector(b)
    if d:
        obj=box(m,*((u+v)/2),w,d,(u-v).length)
    else:
        verts=[(.5*cos(tau*i/n),.5*sin(tau*i/n),z) for z in [-.5,.5] for i in range(n)]
        faces=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[list(reversed(range(n))),list(range(n,2*n))]
        obj=part('Tube'+str(n),verts,faces,m,(u+v)/2,(w,w,(u-v).length))
    obj.rotation_euler=(v-u).to_track_quat('Z','Y').to_euler()
    return obj
def rail(a,b,z,length=2.2,h=1,mat='silver'):
    a,b=Vector((*a,z)),Vector((*b,z))
    count=math.ceil((b-a).length/length)
    for i in range(count+1):
        p=a.lerp(b,i/count)
        beam(mat,p,p+Vector((0,0,h)),.055)
    for t in [.48,1]:
        r=Vector((0,0,h*t))
        beam(mat,a+r,b+r,.055)

def goals(name,start,end,kind):
    kit(name,start,end,340)
    for s in (-1,1):
        y=s*(45.72 if kind=='H' else 54.86)
        w=2.82 if kind=='single' else 3.56
        color='white' if kind=='H' else 'gold'
        beam(color,(-w,y,3.05),(w,y,3.05),.115,n=12)
        for side in [-w,w]:
            beam(color,(side,y,0 if kind=='H' else 3.05),(side,y,6.3 if kind=='H' else 9.15),.095,n=10)
        if kind=='H': continue
        foot=y+s*1.0
        beam(color,(0,foot,0),(0,foot,2.22),.19,n=12)
        beam('navy',(0,foot,0),(0,foot,1.88),.39,n=12)
        if kind=='fork':
            for x in [-1.3,1.3]: beam(color,(0,foot,2),(x,y,3.05),.14)
        else:
            pts=[(0,foot-s*(1-cos(i*pi/12)),2.07+.98*sin(i*pi/12)) for i in range(7)]
            for a,b in zip(pts,pts[1:]): beam(color,a,b,.176,n=10)

goals('goal-H',1925,1945,'H')
goals('goal-H-postwar',1952,1961,'H')
goals('goal-fork',1974,1975,'fork')
goals('goal-single',1985,2003,'single')
goals('goal-modern',2003,99999,'single')
kit('team-area',2003,reach=165)
for s in [-1,1]:
    for y in [-54.86,-45.72,45.72,54.86]:
        box('orange',s*24.48,y,.23,.105,.105,.46)
    for y in [-15,-7.5,0,7.5,15]:
        x=s*28
        for k in [-1,0,1]: box('silver',x+k*.112,y,.47,.108,5.2,.052)
        for j in [-2.3,0,2.3]:
            box('steel',x,y+j,.23,.105,.085,.46)
            box('silver',x,y+j,.07,.62,.095,.085)
    for i in range(-10,11):
        box('white',s*26.35,i*2.05,.065,.09,1.12,.015)
    # Fit protective padding to the straight lower-bowl fronts.
    for j in range(36):
        box('navy',s*31.91,(j-17.5)*3,.57,.15,2.98,1.16)
    rail((s*31.92,-54),(s*31.92,54),1.15,2.6,.69)

# EXPORT
for entry in manifest:
    entry['from']=entry.pop('fromYear')
    name=Path(entry['file']).stem
    bpy.ops.object.select_all(action='DESELECT')
    for obj in bpy.data.collections[name].objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out/entry['file']),use_selection=True,export_format='GLB',
        export_yup=True,export_draco_mesh_compression_enable=False,export_cameras=False,export_lights=False)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'models/Grant-details.blend'),compress=True)
(out/'models.json').write_text(json.dumps(manifest,indent=2)+'\n')
