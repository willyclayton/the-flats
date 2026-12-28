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
palette = dict(chair='c2a15a',gold='ffbf14',white='f5f2e6',navy='10294a',orange='ff5814',silver='bfc5c6',
               steel='525b60',dark='1b2530',cement='b3aba0',brick='974f3c',glass='315163',
               cream='e6dfce',wood='78503b',black='17181b',bronze='b39b60',light='fff5da')

# Metric tiles. UV projection for linked blocks happens after scaling in models.js.
def bake(key):
    rng=random.Random(31)
    size=256 if key=='brick' else 128 if key in ('cement','cream') else 64
    im=bpy.data.images.new(key,size,size,alpha=False)
    rgb=[c/255 for c in bytes.fromhex(palette[key])]
    pixels=[]
    tones=[rng.uniform(.79,1.13) for _ in range(192)]
    for j in range(size):
        grain=rng.uniform(.92,1)
        for i in range(size):
            u,v=i/size,j/size
            c=rgb
            drip=(.5+.5*sin(tau*(7*u+.08*sin(3*tau*u))))**8
            shade=1-.12*drip*(.5+.5*cos(tau*v))
            if key=='brick':
                row=int(v*16)
                col=(u*6+.5*(row%2))%6
                shade*=tones[row*6+int(col)]
                if j%16<2 or col%1<.05: c=[.66,.596,.52]
                elif j%16==2 or col%1<.08: shade*=.68
            elif key in ('cream','cement'):
                shade*=grain*(.7 if j%16==0 or i==0 else 1)
                if (i%64-32)**2+(j%64-32)**2<5: shade*=.54
            else:
                shade*=grain
                if key in ('steel','silver','navy') and rng.random()<.012:
                    c=[.74,.71,.68]
            shade*=rng.uniform(.88,1.05)
            pixels.extend((*[min(1,shade*t) for t in c],1))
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
        if key=='glass':
            bs.inputs['Alpha'].default_value=.42
            m.surface_render_method='BLENDED'
        if key=='light':
            bs.inputs['Emission Color'].default_value=(1,.92,.69,1)
            bs.inputs['Emission Strength'].default_value=.65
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

# goals(name, first year, first year without, form, half width, distance of the bar from midfield, top)
# Goal line to 1926 and end line since, 18 ft 6 in wide to 1958 and from 1991, 23 ft 4 in between: the
# college rules. Forms from photographs: braced timber 1915-16, H 1925, 1929, 1958, single stem 1971 and 1985.
# Each is carried on to the next one seen; the stadium's card says so.
def goals(name,start,end,kind,w,y0,top=9.15):
    kit(name,start,end,340)
    for s in (-1,1):
        y=s*y0
        if kind=='timber':
            box('white',0,y,3.05,2*w+1.1,.14,.16)
            for side in [-w,w]:
                box('white',side,y,3.05,.14,.14,6.1)
                k=1 if side>0 else -1
                beam('white',(side,y,1.95),(side-k*1.1,y,3.05),.09,.09)
            continue
        color='white' if kind=='H' else 'gold'
        beam(color,(-w,y,3.05),(w,y,3.05),.115,n=12)
        for side in [-w,w]:
            beam(color,(side,y,0 if kind=='H' else 3.05),(side,y,6.3 if kind=='H' else top),.095,n=10)
        if kind=='H': continue
        foot=y+s*1.0
        beam(color,(0,foot,0),(0,foot,2.22),.19,n=12)
        beam('navy',(0,foot,0),(0,foot,1.88),.39,n=12)
        pts=[(0,foot-s*(1-cos(i*pi/12)),2.07+.98*sin(i*pi/12)) for i in range(7)]
        for a,b in zip(pts,pts[1:]): beam(color,a,b,.176,n=10)

# The first three are drawn by gatech/js/early.js now: leave them out of models.json, or the posts stand twice.
# The app also moves the goals of 1947-2001 on to the measured field (`move` in models.json): put that back after a new export.
goals('goal-timber',1913,1925,'timber',2.82,45.72)
goals('goal-H',1925,1927,'H',2.82,45.72)
goals('goal-H-1927',1927,1947,'H',2.82,54.86)
goals('goal-H-1947',1947,1959,'H',2.82,54.86)
goals('goal-H-1959',1959,1971,'H',3.556,54.86)
goals('goal-stem-1971',1971,1991,'single',3.556,54.86)
goals('goal-single',1991,2002,'single',2.82,54.86)
goals('goal-modern',2002,2020,'single',2.82,54.86)
goals('goal-tall',2020,99999,'single',2.82,54.86,12.2)
kit('team-area',2002,reach=165)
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

# (the sideline walls: gatech/js/fronts.js)

# (on the walk behind the west stand's top row, the upper level set back: floors at 13.5 and 16.05 m)
kit('west-suites',2003,reach=134,focus=[-70,15,0])
for h,u in [(13.2,-66.15),(15.75,-67.75)]:
    for j in range(23):
        y=(j-11)*4.8-.3
        # Matte recess, ceiling lamps, table, chair backs, mullions.
        box('dark',u-.24,y,h+1.34,.05,4.77,1.56)
        box('light',u-.18,y,h+1.98,.06,2.35,.048)
        box('wood',u-.1,y,h+.98,.17,4.52,.082)
        for i in [-1.65,-.55,.55,1.65]:
            box('steel',u-.15,y+i,h+1.16,.10,.55,.52)
        box('glass',u,y,h+1.35,.038,4.77,1.52)
        for k in [-2.4,0,2.4]: box('silver',u+.06,y+k,h+1.35,.08,.061,1.62)

kit('board-truss',2009,reach=165,focus=[0,19,78],turn=.154,east=40)      # (its run on the east deck is not on the photographs)
for x in [-13,-6.5,0,6.5,13]:
    for k in range(4):
        a=14+k*4
        beam('steel',(x, -78.15,a),(x,-79.65,a+4),.15,.15)
        beam('steel',(x,-79.65,a),(x,-78.15,a+4),.15,.15)
    box('steel',x,-79.65,22,.24,.24,16)
for z in [15,21,29]:
    box('steel',0,-79,z,28,1.82,.15)
    rail((-14,-79.9),(14,-79.9),z)
for s in [-1,1]:
    for i in range(33):
        y=-64+i*4+(-2.3 if s<0 else -.55)
        x=s*(69.45 if s<0 else 53.45)
        z=22.15 if s<0 else 9.9
        box('bronze' if i%4==0 else 'navy',x,y,z,.08,3.96,.81)
        box('white',x-s*.05,y,z,.025,.09,.66)

kit('reflectors',2003,reach=156)
for x,ys,z,h,rows in [(93,[-18,20,57.5],32.6,10.8,6),(250.4,[-20,23,57],24.4,6.2,4)]:
    mid=Vector((x-177.1,0,z+h-.3))
    normal=Vector((180.5-x,0,1-z-h)).normalized()
    up=Vector((-normal.z,0,normal.x))
    for y in ys:
        mid.y=14.45-y
        for i in range(12):
            for j in range(rows):
                pt=mid+Vector((0,i-5.5,0))+up*((j-(rows-1)/2)*(7/6 if rows==6 else 1.25))
                beam('steel',pt+normal*.31,pt+normal*.64,.71,n=8)
                beam('light',pt+normal*.64,pt+normal*.68,.584,n=8)

# Street bays. The curved voussoirs share one mesh per finish.
def arch(x,y,z,r,w,d,m,angle=0,segments=18):
    def point(u,h):
        return x+cos(angle)*u,y+sin(angle)*u,z+h
    for i in range(segments):
        a,b=pi*i/segments,pi*(i+1)/segments
        beam(m,point(r*cos(a),r*sin(a)),point(r*cos(b),r*sin(b)),w,d)

# (Techwood Drive's front, the Beech and Anclien gates and the north deck's underside: gatech/js/fronts.js, concourse.js)
kit('street-north',2003,reach=110,focus=[0,10,-89],turn=.154)
for i in range(15):
    x=(i-7)*8-1.5
    box('dark',x,88.85,4.54,8,.14,13.3)
    for h in [5.84,10.75]:
        box('cement',x,89.31,h,8,1.25,.85)
        box('silver',x,89.97,h+.35,8,.09,.115)
    box('cement',x-3.64,89.25,4.71,.67,1.2,13)
    for h in [1.12,6.2]:
        for k in range(9):
            box('steel',x,89.09,h+.42*k,7.2,.26,.11)
        for t in [-2,0,2]:
            box('steel',x+t,89.24,h+1.8,.097,.18,4)
# (North Avenue's front was four kits here until 28 December 2026: it is drawn whole in gatech/js/northAvenue.js, and the kits,
# set off the field of 1925, stood a second time in the middle of the street)
kit('postwar-gallery',1947,1966.9,143,focus=[-69,15,-15])
for j in range(15):
    y=-54.8+j*129.5/14
    box('cement',-74.98,y,9.9,.79,.76,12.2)
    beam('cement',(-75,y,13),(-68,y,15.7),.61,.59)
# (the open gallery itself, its roof and the round lamp platforms are drawn in stadium.js)
for y in [-25.8,9.2,44.2]:
    for k in range(29):
        box('steel',-74.25,y,20.6+.46*k,.14,.55,.061)
# Sloping spandrels around the mapped capsule cores.
for name,x,y,r,half,start in [('north',-74,93.7,3.5,2.5,6),('south',-77.5,-64.3,5,4,9)]:
    kit('postwar-'+name,1947,99999,112,focus=[x,10,-y])
    ring=[]
    for sign in [1,-1]:
        for i in range(13):
            a=i*pi/12
            ring.append((x+sign*(r+.25)*cos(a),y+sign*(half+(r+.25)*sin(a))))
    n=len(ring)
    for j in range(n*2):
        a,b=ring[j%n],ring[(j+1)%n]
        z=lambda i:start+(12.7-start)*i/(2*n)
        for h,m,w in [(0,'cement',.54),(.97,'steel',.071)]:
            beam(m,(*a,z(j)+h),(*b,z(j+1)+h),w,w)
        beam('steel',(*a,z(j)),(*a,z(j)+1),.06)
        if j<n: beam('cement',(*a,3),(*a,12.72),.24,.26)

for name,year,x,y,length,bays,d,low,high in [
        ('east',1962,50.4,9.7,127,16,20.4,9.75,21.85),
        ('west',1967,-73.2,7.95,135.5,12,-19.4,22,30.5)]:
    kit('postwar-'+name,year,99999,135,focus=[x,17,-y])
    for b in range(bays):
        a=y-length/2+length*b/bays
        end=a+length/bays
        for j in range(1,9):
            f=j/9
            u=x+d*f
            h=low+(high-low)*f-1.1
            box('steel',u,(a+end)/2,h,.135,end-a,.31)
            box('silver',u,(a+end)/2,h-.15,.33,end-a,.044)
            if j in (3,8):
                beam('steel',(u,a,h-3.7),(u,(a+end)/2,h),.16,.16)
                beam('steel',(u,end,h-3.7),(u,(a+end)/2,h),.16,.16)

# EXPORT
for entry in manifest:
    entry['from']=entry.pop('fromYear')
    name=Path(entry['file']).stem
    if os.getenv('ONLY') and not name.startswith(os.environ['ONLY']): continue
    bpy.ops.object.select_all(action='DESELECT')
    for obj in bpy.data.collections[name].objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out/entry['file']),use_selection=True,export_format='GLB',
        export_yup=True,export_draco_mesh_compression_enable=False,export_cameras=False,export_lights=False)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'models/Grant-details.blend'),compress=True)
(out/'models.json').write_text(json.dumps(manifest,indent=2)+'\n')
