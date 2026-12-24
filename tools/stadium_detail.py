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

goals('goal-timber',1913,1925,'timber',2.82,45.72)
goals('goal-H',1925,1927,'H',2.82,45.72)
goals('goal-H-1927',1927,1947,'H',2.82,54.86)
goals('goal-H-1947',1947,1959,'H',2.82,54.86)
goals('goal-H-1959',1959,1971,'H',3.556,54.86)
goals('goal-stem-1971',1971,1991,'single',3.556,54.86)
goals('goal-single',1991,2002,'single',2.82,54.86)
goals('goal-modern',2002,2020,'single',2.82,54.86)
goals('goal-tall',2020,99999,'single',2.82,54.86,12.2)
kit('border',2025,reach=345,turn=.154)
for s in [-1,1]:
    box('white',s*25.04,0,.075,1.34,112.52,.044)
    box('white',0,s*55.54,.075,48.76,1.36,.044)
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

# The sideline walls: red brick under a pale coping (photographs of 2006, 2008, 2012 and 2019).
# In front of the stands' first rows as the county's photograph of 2018 has them: east x 210.4 (the lower
# stand of 2002), west x 140.6 (the stand of 1947, z -50 to 77.5).
for name,year,x,mid,length,turn in [('wall-east',2002,33.21,.25,119,.154),('wall-west',2003,-36.41,.7,127,0)]:
    kit(name,year,reach=165,**({'turn':turn} if turn else {}))
    s=1 if x>0 else -1
    n=round(length/2)
    for j in range(n):
        box('brick',x,mid+(j-(n-1)/2)*length/n,.5,.15,length/n,1.12)
    box('cream',x+s*.02,mid,1.1,.26,length,.12)
    rail((x+s*.07,mid-length/2+2),(x+s*.07,mid+length/2-2),1.15,2.6,.69)

# Benches on the rows of a stand, along its front line (kit coordinates: east, north), as stadium.js
# sweeps it: the rows' depths and heights from the same numbers (data/stadium.js, STADIUM in
# data/history.js), the aisles and stair mouths where its shader paints them.
def rows_of(rows,tread,riser,y0,front,walks={},steeper=None):
    out,o,y=[],0,y0+front
    for r in range(rows):
        o+=walks.get(r,0)
        y+=steeper[1] if steeper and r>=steeper[0] else riser
        out.append((o,y-.3))            # (a kit's origin is 0.3 m above the model's field level)
        o+=tread
    return out

def benches(line,inner,tread,prof,aisle=14,mark=None,off=0,vom=None,mit=(0,0),chairs=None,frames=False,clip=None,aisles=None,mouths=()):
    P=[Vector(p) for p in line]
    seg=[]
    for a,b in zip(P,P[1:]):
        d=(b-a).normalized()
        seg.append(Vector((-d.y,d.x)))
    if seg[0].dot((P[0]+P[-1])/2-Vector(inner))<0: seg=[-n for n in seg]
    N=[]
    for i in range(len(P)):
        a,b=seg[max(0,i-1)],seg[min(len(seg)-1,i)]
        n=(a+b).normalized()
        N.append(n/max(.2,n.dot(a)))
    S=[0]
    for a,b in zip(P,P[1:]): S.append(S[-1]+(b-a).length)
    total=S[-1]
    zero=total/2
    if mark:
        best=1e9
        for i,(a,b) in enumerate(zip(P,P[1:])):
            t=max(0,min(1,(Vector(mark)-a).dot(b-a)/(b-a).length_squared))
            gap=(a.lerp(b,t)-Vector(mark)).length
            if gap<best: best,zero=gap,S[i]+(b-a).length*t
    zero-=off
    # measured aisles and stair mouths (data/stadium.js, data/history.js: `aisles`, `voms.at`): each a point
    # brought to the line; a mouth is (point, first row, rows, width)
    def sof(q):
        best,out=1e9,0
        for i,(a,b) in enumerate(zip(P,P[1:])):
            t=max(0,min(1,(Vector(q)-a).dot(b-a)/(b-a).length_squared))
            gap=(a.lerp(b,t)-Vector(q)).length
            if gap<best: best,out=gap,S[i]+(b-a).length*t
        return out
    A=[sof(q) for q in aisles] if aisles is not None else None
    M=[(sof(q),r0,n,w) for q,r0,n,w in mouths]
    def at(u,d):
        i=max(0,min(len(P)-2,max(k for k in range(len(P)-1) if S[k]<=u or k==0)))
        if u<0 or u>total:                      # (a mitred end runs on straight)
            e=(P[i+1]-P[i]).normalized()
            return (P[0]+e*u if u<0 else P[-1]+e*(u-total))+seg[i]*d
        t=(u-S[i])/(S[i+1]-S[i])
        return (P[i]+N[i]*d).lerp(P[i+1]+N[i+1]*d,t)
    def run(m,a,b,d,z,w,h,side=0):
        for i in range(len(P)-1):
            lo=max(a,S[i] if i else -1e9)
            hi=min(b,S[i+1] if i<len(P)-2 else 1e9)
            if hi-lo<.05: continue
            u,v=at(lo+1e-4,d),at(hi-1e-4,d)
            c=(u+v)/2
            box(m,c.x,c.y,z,(v-u).length,w,h,math.atan2(v.y-u.y,v.x-u.x))
    for r,(o,z) in enumerate(prof):
        d=o+.68*tread
        spans=[(-mit[0]*d+.1,total+mit[1]*d-.1)]
        def cut(c,radius):
            prev=spans[:]
            spans.clear()
            for a,b in prev:
                if a<c-radius: spans.append((a,min(b,c-radius)))
                if b>c+radius: spans.append((max(a,c+radius),b))
        if A is None:
            for k in range(-30,31):
                cut(zero+(k+.5)*aisle,.71)
                if vom and vom[0]<=r<vom[0]+vom[1]: cut(zero+k*vom[2],1.81)
        else:
            for a in A: cut(a,.71)
        for u,r0,n,w in M:
            if r0<=r<r0+n: cut(u,w/2+.4)
        for a,b in spans:
            while clip and b-a>.5 and not clip(at(b,d)): b-=.3
            while clip and b-a>.5 and not clip(at(a,d)): a+=.3
            if b-a<.5: continue
            run('silver',a,b,d,z+.343,.295,.065)
            run('steel',a,b,d,z+.187,.075,.25)
            if chairs and abs((a+b)/2-chairs[0])<chairs[1]:
                e=(at(b,d)-at(a,d)).normalized()
                angle=math.atan2(e.y,e.x)
                for k in range(math.floor((b-a)/.58)):
                    q=at(a+.29+k*.58,d+.16)
                    box('chair',q.x,q.y,z+.575,.536,.084,.442,angle)
                    q=at(a+.29+k*.58,d-.02)
                    box('chair',q.x,q.y,z+.397,.535,.348,.06,angle)
    if vom and frames:
        o,z=prof[vom[0]]
        z-=prof[vom[0]][1]-prof[vom[0]-1][1]
        for k in range(-30,31):
            u=zero+k*vom[2]
            if u<2 or u>total-2: continue
            e=(at(u+.5,o)-at(u-.5,o)).normalized()
            angle=math.atan2(e.y,e.x)
            q=at(u,o+1.86)
            box('dark',q.x,q.y,z+2.44,3.08,1.88,.135,angle)
            for sign in (-1,1):
                for i in range(5):
                    q=at(u+sign*1.62,o+.22+i*.54)
                    box('steel',q.x,q.y,z+2.95,.052,.052,.77,angle)
                q=at(u+sign*1.62,o+1.4)
                box('silver',q.x,q.y,z+3.32,.07,2.58,.07,angle)

def row_kit(name,year,end,focus,turn,*args,**kw):
    kit('seats-'+name,year,end,102,focus=focus,**({'turn':turn} if turn else {}))
    benches(*args,**kw)
# The west stand of 1947 (aluminium benches from 2003) and the two old decks: in the map's own axes, as
# their pieces in data/stadium.js. Kit coordinates: east and north of today's midfield (177.1, 14.45).
K=lambda x,z:(x-177.1,14.45-z)
KZ=lambda x,zs:[K(x,z) for z in zs]
KX=lambda z,xs:[K(x,z) for x in xs]
row_kit('west',2003,99999,[-56,8,0],0,[K(140.6,-50),K(140.6,77.5)],(0,0),.76,
        rows_of(37,.76,.32,.1,.6,{25:1.3},(25,.4)),aisles=KZ(140.6,[-37.8,-26.1,-14.4,-2.7,9,20.7,32.4,44.1,55.8,67.5]),
        mouths=[(K(140.6,z),25,6,3) for z in (-37.8,-14.4,9,32.4,55.8)])
WU=[-42.5,-23.5,-4.5,14.5,33.5,52.5,71.5]
row_kit('west-upper',2003,99999,[-78,28,0],0,[K(107.3,-51),K(107.3,84.5)],(0,0),.62,
        rows_of(26,.62,.37,22.4,1.1),aisles=KZ(107.3,WU),mouths=[(K(107.3,z),7,6,3) for z in WU])
EU=[-40.1,-25.6,-11,8.6,22.4,42,56.6,71.1]
row_kit('east-upper',2003,99999,[63,18,0],0,[K(230.9,78.5),K(230.9,-48.5)],(0,0),.67,
        rows_of(30,.67,.44,10.15,1.1),aisles=KZ(230.9,EU),mouths=[(K(230.9,z),10,6,3) for z in EU])
# The stands of 2002-03, in the pitch's axes (STADIUM in data/history.js).
row_kit('east',2002,99999,[42,3,0],.154,[(33.3,-59.35),(33.3,59.85)],(0,0),.9,
        rows_of(19,.9,.29,0,.1),mit=(1,1),chairs=(59.35,23.45),
        aisles=KZ(215,[-35.5,-25,-14.3,-9,-1.1,13.9,29.5,37.9,43.3,53.9,64.8]),
        mouths=[(K(215,-1.1),5,4,2.4),(K(215,13.9),2,7,3.4),(K(215,29.5),5,4,2.4)])
row_kit('south',2002,99999,[0,3,-67],.154,[(-31.9,-59.35),(33.3,-59.35)],(0,0),.9,
        rows_of(16,.9,.31,0,.2),mit=(.33,1),aisles=KX(76,[153.1,165.4,181.9,198.4]),
        mouths=[(K(165.4,76),2,8,2),(K(181.9,76),6,4,2),(K(198.4,76),6,4,2)])
row_kit('north',2002,99999,[0,6,73],.154,[(33.3,59.85),(-36.3,59.85)],(0,0),.9,
        rows_of(28,.9,.28,0,.9,{20:1.7},steeper=(17,.5)),mit=(1,1),aisles=KX(-50,[150.9,164.6,178.6,191.6,202.5]),
        mouths=[(K(150.6,-50),20,6,4.2),(K(178.4,-50),20,6,4.2),(K(204.8,-50),0,8,3.7)])
for start,end,east in [(2003,2024,218),(2024,99999,186)]:
    row_kit('north-'+str(start),start,end,[-10,25,106],.154,[K(east,-75.9),K(136,-75.9),K(119.6,-67.75),K(116.9,-66.4)],(0,0),.82,
            rows_of(36,.82,.48,16.56,1.1,{7:1.7}),mit=(0,.33),aisles=KX(-75.9,[x for x in (136,148.6,161.2,175.2,189.2,204.2) if x<east-3]),
            mouths=[(K(x,-75.9),7,4,4.2) for x in (136.2,161.3,189.2,204.7) if x<east-3]+[(K(117,-66.4),7,4,4.2)],
            # (the wing's back corner is cut off: the same line as the stand's rim)
            clip=lambda q:21*(q.x+177.1-95)+17.5*(14.45-q.y+85)>12)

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

kit('board-truss',2009,reach=165,focus=[0,19,78],turn=.154)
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

kit('street-east',2003,reach=104,focus=[69,8,0],turn=.154)
for j in range(16):
    y=-.55+(j-7.5)*7.9375
    for sign in [-1,1]:
        t=y+sign*3.38
        box('brick',71.6,t,6.2,.82,1.12,16.9)
        for h in [4.25,13.6,14.55]:
            box('cream',71.68,t,h,.83,1.24,.21)
        beam('cream',(72.66,y,15),(72.66,y+sign*4,22),.18,.19)
        box('steel',71.34,y+sign*1.21,6.67,.16,.09,6)
    for h in [5.6,8.65,9.7]:
        box('steel',71.35,y,h,.18,5,.12)
    box('brick',71.36,y,2.03,.35,5.63,4.42)
    box('cream',71.49,y,13.4,.6,6,.33)
    box('cream',71.49,y,14.65,.62,6,.27)
kit('street-beech',2012,reach=74,focus=[69,7,46],turn=.154)
for y in [-50,-46,-42]:
    box('cream',72.26,y,8.23,.46,4,7.2)
    box('dark',72.52,y,6.51,.12,3.47,3.7)
    for i in range(-8,9):
        h=math.sqrt(1.71**2-(i*.2)**2)
        box('glass',72.54,y+i*.2,8.35+h/2,.15,.21,h)
    arch(72.65,y,8.35,1.75,.15,.17,'cream',pi/2)
    for i in [-1.7,-.57,.57,1.7]:
        box('cream',72.68,y+i,8.96,.13,.054,1.25 if abs(i)<1 else .21)
        box('steel',72.65,y+i,6.55,.19,.108,3.63)
    box('cream',72.65,y,8.35,.32,3.7,.13)
    box('cream',72.74,y,11.75,2.7,4,.21)
    box('light',73.35,y,11.59,.31,.38,.12)

kit('street-anclien',2013,reach=80,focus=[32,6,80],turn=.154)
for i in range(7):
    x=22+i*4
    box('brick',x,-80,5.1,.82,.82,6.2)
    box('cream',x,-80,8.25,.95,.95,.16)
    if i==6: break
    for k in range(18):
        box('steel',x+.47+.18*k,-80,6.31,.043,.065,3.43)
    for h in [4.82,5.24,7.45,7.9]:
        box('steel',x+2,-80,h,3.2,.11,.075)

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
# Under the north upper deck's straight run (x 136 to 218, to 186 from 2024): its front edge at 90.35 m
# north of midfield, the underside from 15.9 m there to 31.5 m at the back, 34 m behind.
for year,end,bays in [(2003,2024,10),(2024,99999,6)]:
    kit('street-soffit-'+str(year),year,end,110,focus=[-20,12,-106],turn=.154)
    for b in range(bays):
        x=-37+8.2*b
        for j in range(12):
            y=91+j*3
            z=15.6+(y-90.35)*15.6/34
            box('steel',x,y,z,8.05,.17,.55)
            box('silver',x,y,z-.27,8.05,.33,.058)
            if j%4==2:
                box('light',x,y,z-.39,2,.27,.12)
        for y,h in [(102.9,21),(121.3,29.4)]:
            beam('steel',(x-4,y,h-4),(x,y,h),.23,.18)
            beam('steel',(x+4,y,h-4),(x,y,h),.23,.18)
            box('steel',x,y,h,8.2,.45,.58)

# North Avenue. The spring and parapet refer to different terrain datums.
front=[[153,136.6],[202.5,136.6]]
kit('avenue-portals',1925,1985.95,113,focus=[0,7,112],sill=front)
for i in range(11):
    x=-23.75+i*4.5
    arch(x,-112.54,3.65,1.93,.175,.16,'cream')
    for j in range(-18,19):
        h=math.sqrt(1.85**2-(j*.1)**2)
        box('cement',x+j*.1,-112.18,3.65+h/2,.101,.28,h)
    box('cream',x,-112.11,3.64,3.72,1.86,.19)
    for s in [-1,1]:
        box('cream',x+1.99*s,-111.66,1.8,.3,2.04,3.6)
    box('dark',x,-110.59,1.83,3.78,.12,3.76)
    for j in range(-6,7):
        box('steel',x+j*.285,-110.91,1.64,.035,.051,3.27)
    box('steel',x,-110.92,3.28,3.7,.06,.07)
kit('avenue-parapet',1925,1985.95,139,focus=[0,8,112],coping=front)
box('cream',-1.25,-112.18,8.5,49.6,.91,.22)
for mid in [-10.25,7.75]:
    box('cream',mid,-112.23,8.26,3.6,.92,1.39)
    box('cream',mid,-112.23,8.98,3.05,.98,.31)
for x in [-21.5,-17,-3.5,1,14.5,19]:
    beam('steel',(x,-112.72,5.89),(x,-112.72,13.4),.088)
    for z in [6.1,8.11,13.42]:
        beam('bronze',(x,-112.72,z),(x,-112.72,z+.15),.14)
for name,x,z,w in [('west',150,134,6),('east',205.75,133,6.5)]:
    kit('avenue-'+name,1925,1985.95,114,focus=[x-179,7,z-24.7],coping=[[x-w/2,z],[x+w/2,z]])
    x,y=x-179,24.7-z-4
    for s in [-1,1]:
        u=x+s*.71
        arch(u,y-.17,7.62,.658,.126,.22,'cream')
        for dx in [-.59,0,.59]:
            box('steel',u+dx,y-.17,6.65,.038,.08,2.02)
            beam('steel',(u+dx,y-.13,7),(u+dx,y-.88,6.06),.045)
        for h in [5.6,6.15,6.98,7.63]:
            box('steel',u,y-.18,h,1.23,.09,.044)
        box('cream',x+s*(w/2-.22),y+.09,10.23,.31,.39,.82)
    for i in range(24):
        u=x+(i-11.5)*w/24
        beam('brick',(u,y+.22,9.65),(u,y+3.83,9.2),.31,n=8)
    for h in [1.22,5.45,9.63]:
        box('cream',x,y-.12,h,3.08 if h<9 else w,.31,.123)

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
