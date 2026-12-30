"""Blender 5.1, Z up, +X facing, -Y near side. Build, pose and bake Celia.
One drawing unit spans 1/282 of the rest height, measurements in celiaStep.
The armature uses analytic planar IK with an additive depth axis for rotation.
"""
import argparse
import ctypes
from math import sin, cos, pi, sqrt, atan2, exp
from pathlib import Path
import json
import sys
import time
import bpy
import numpy as np
from mathutils import Matrix, Vector

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("out", type=Path)
parser.add_argument("--preview",action="store_true")
parser.add_argument("--detail",action="store_true",help="Close view of the first poses")
parser.add_argument("--rig",action="store_true", help="Save only the Blender file")
parser.add_argument("--takes", type=Path, help="Read revised 183 poses from a local copy of Celia.blend")
opts = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
if opts.detail:opts.preview=True
if opts.takes and opts.rig:parser.error("--takes reads the rig, --rig writes it")
out=opts.out.resolve()
out.mkdir(exist_ok=True,parents=True)
ref=here.parents[1]/"assets/hero/celiaStep.png"
scene=bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
t0=time.time()
def log(*args):
    print("%.1fs"%(time.time()-t0),*args,flush=True)

verts=[]
faces=[]
bindings=[]
materials=[]
skeleton={}
def part(name,origin,end,parent=None):
    skeleton[name]=(Vector(origin),Vector(end),parent)
    return name

def point(co,bind):
    verts.append(co)
    bindings.append(bind if type(bind) is dict else {bind:1})
    return len(verts)-1

def bands(bind,mat,loops):
    # Rings run anticlockwise when looking back down the centreline.
    old=None
    n=len(loops[0])
    for j,row in enumerate(loops):
        inds=[point(p,bind(j) if callable(bind) else bind) for p in row]
        if old is None:
            for k in range(1,n-1):
                faces.append((inds[0],inds[k+1],inds[k]));materials.append(mat)
        else:
            for k in range(n):
                a,b,c,d=old[k-1],old[k],inds[k],inds[k-1]
                faces.extend(((a,b,c),(c,d,a)));materials.extend((mat,mat))
        old=inds
    for k in range(1,n-1):
        faces.append((inds[0],inds[k],inds[k+1]));materials.append(mat)

def lathe(bind,mat,x,y,rows,n=12):
    # Each row supplies height, forward and lateral radii, optional X and Y shift.
    loops=[]
    for row in rows:
        z,a,b,c,d=(*row,0,0)[:5]
        loops.append([(x+c+a*cos(2*pi*i/n),y+d+b*sin(2*pi*i/n),z) for i in range(n)])
    bands(bind,mat,loops)
def oval(bind,mat,x,y,z,w,d,h,n=12,r=8):
    lathe(bind,mat,x,y,[(z+h*sin(t),w*cos(t),d*cos(t)) for t in
          [(i/r-.5)*3.09 for i in range(r+1)]],n)
def rope(bind,mat,path,n=7):
    loops=[]
    for i,(x,y,z,r) in enumerate(path):
        v=Vector((x,y,z))
        direction=(Vector(path[min(len(path)-1,i+1)][:3])-Vector(path[max(0,i-1)][:3])).normalized()
        a=Vector((0,1,0)).cross(direction).normalized()
        b=direction.cross(a)
        loops.append([tuple(v+(a*cos(2*pi*k/n)+b*sin(2*pi*k/n))*r) for k in range(n)])
    bands(bind,mat,loops)

brass,pale,velvet,glint,braid,plume,silk,scarlet,skin,portrait,ink,jewel,blush=range(13)
paint=[
 ("Sun gold","ee9f26"),("Ivory gold","ffd986"),("Damson","673366"),("Vine","9c5c8b"),
 ("Mulberry","4b2142"),("Crown","fff1fa"),("Merlot","98192b"),("Vermilion","ef4747"),
 ("Ochre","e18b49"),("Profile","fdad62"),("Oxblood","431e2c"),("Topaz","86f7fa"),("Silken threads","78345f")]

hip=part('Pelvis',(0,0,154),(0,0,172))
spine=part('Spine',(0,0,154),(0,0,220),hip)
neck=part('Neck',(5,0,209),(6,0,224),spine)
head=part('Head',(6,0,224),(6,0,270),neck)
# A shallow back arch and a raised sternum silhouette, layered gorget and hip wraps.
oval(hip,velvet,-2,0,155,19,25,15)
lathe(spine,pale,0,0,[(154,16,21),(162,15,20),(173,13.6,17.6,-1),(181,14,18,-1),
 (191,17,20),(201,18,23,1),(207,17,24,1),(212,14,21,3),(215,10,17,4),(217,9,11,4)],18)
for l in range(3):
    z=167+6*l
    lathe(spine,brass,-.6,0,[(z,14.7,19),(z+2,15.2,19.75),(z+3,14.9,19)],14)
lathe(neck,skin,5,0,[(210,10,10),(220,8,9),(231,9,9,2)])
lathe(spine,brass,5,0,[(212,13,16),(216,10,12),(220,10.5,12),(221,9.6,11)])
oval(spine,brass,19,0,202,5,5,8)
oval(spine,jewel,22,0,203,3.6,3.7,5)
lathe(hip,silk,0,0,[(153,20,27),(158,20.8,26.7),(162,19.7,26),(166,17,22)])
for z in [154,160,165]:
    lathe(hip,scarlet,0,0,[(z,20-(z-154)*.18,27-(z-154)*.32),(z+1.2,21-(z-154)*.18,27.5-(z-154)*.32),
                 (z+2.5,20-(z-154)*.18,27-(z-154)*.32)])
oval(hip,brass,19,0,159,4,8,6)
oval(hip,silk,-16,-11,159,9,11,8)

# Sculpted profile. The face carries the original painting by orthographic UV.
# Hair behind the face and the ivory streak are separate geometry.
lathe(head,portrait,6,0,[(222,2,4,13),(224,8,8,10),(228,12,11,6),(230,14,12,4.6),
 (231,15,13,5),(232,15,13,4),(234,16,14,5),(237,16,15,4),(238.5,18.9,15,4),(242,18,15.3,2),(246,17.5,16,3),
 (251,18,17,2),(255,19,17),(261,18,16,-1),(265,15,14,-2),(270,6,7,-3)],24)
oval(head,braid,-5,0,256,25,22,23,18,12)
oval(head,braid,1,0,264,20,21,15,18,10)
oval(head,braid,-13,0,242,15,15,18)
for s in [-1,1]:
    rope(head,braid,[(-5,s*14,240,3),(-12,s*16,235,6),(-18,s*19,230,5),
                     (-26,s*20,225,4),(-36,s*20,224,1)])
    rope(head,plume,[(-6,s*21,253,2.4),(-16,s*23,257,1.7),(-21,s*20,263,.3)])
    rope(head,plume,[(-8,s*21,251,1.9),(-17,s*22,252,2.1),(-22,s*21,256,.3)])
for s in [-1,1]:
    oval(head,skin,-5,15*s,239,4.5,3.3,6)
    oval(head,brass,-5,17*s,234,2.7,2.1,3.6)
    oval(head,jewel,-4,18*s,231,1.4,1.2,2)
    for i in range(3):
        rope(head,plume,[(21,s*10,260+i,1.2),(17,s*15,264+i,2.5),
             (11,s*18,264-i*1.5,3),(4,s*20,259-i*2,3),(-6,s*22,253-i*2,3.2),
             (-15,s*21,250-i*2,2),(-24,s*18,253-i*3,.2)])
    for i in range(3):
        j=i*5
        rope(head,braid,[(20-j,s*11,261+i,2.4),(15-j,s*13,269+i,4),
                       (5-j,s*14,274+i,4),(-8-j,s*15,275+i,3),(-18-j,s*14,271+i,1)])
    oval(head,brass,20,s*10,261,3,3.5,4)
    oval(head,jewel,22,s*11,261,1.5,2.5,2.5)

for i,side in enumerate(['R','L']):
    sy=-1 if i==0 else 1
    y=sy*13
    thigh=part('Thigh.'+side,(0,y,154),(0,y,85),hip)
    shin=part('Shin.'+side,(0,y,85),(0,y,20),thigh)
    foot=part('Boot.'+side,(0,y,20),(23,y,11),shin)
    lathe(thigh,velvet,0,y,[(78,5,6),(82,10,9),(87,11,10),(95,11.2,10,1.6),
         (108,14,12,2),(124,17.6,14,2),(137,18,14,.1),(146,18,14,-1.4),(153,16,13,-1),(160,11,10)],16)
    oval(thigh,velvet,0,y,85,11.3,10.2,11)
    oval(thigh,velvet,0,y,152,17,13,12)
    rope(thigh,glint,[(-5,y+sy*13,149,1),(-6,y+sy*14,134,1.5),
                      (-4,y+sy*13,121,1),(-3,y+sy*11,108,.5),(0,y+sy*10,92,.2)])
    lathe(shin,velvet,0,y,[(65,11,10),(73,12,10),(84,10.6,9.8)])
    lathe(shin,brass,0,y,[(16,10,9),(23,9,8),(33,8,7.8,-.6),(40,9,8,-1.2),
                    (52,11.8,10,-1.5),(61,12.6,11,-1.4),(69,12.6,11),(73,12.5,11)],14)
    for z,w in [(23,9.7),(29,9),(60,13.3),(71,13.5)]:
        lathe(shin,brass,-.6,y,[(z-2,w,w-.9),(z,w+.7,w),(z+2,w,w-.8)])
    rope(shin,pale,[(9,y,25,.7),(8,y,34,1.2),(11,y,56,1.7),(13,y,70,1)])
    for n in range(3):
        oval(shin,pale,7-n*6,y+sy*10,74,1.5,1.4,1.6,n=6,r=4)
    oval(foot,brass,0,y,20,10,9,9)
    lathe(foot,brass,0,y,[(3,21,10,10),(7,21,10,10),(11,19,10,8),(14,15,9,5),
                         (18,12,9,3),(21,9.6,9,1)])
    lathe(foot,ink,0,y,[(0,20,9,10),(2,21.5,10,10),(4,21.5,10,10)])
    lathe(foot,brass,0,y,[(2.5,21.8,10,10),(4,22,10,10),(5,21.6,10,10)])
    oval(foot,pale,1,y+sy*8.6,19,4,2,4)
    oval(foot,brass,21,y,9,11,10,5.6)

    y=sy*25
    arm=part('Arm.'+side,(0,y,203),(0,y,160),spine)
    fore=part('Forearm.'+side,(0,y,160),(0,y,121),arm)
    hand=part('Hand.'+side,(0,y,121),(0,y,109),fore)
    oval(spine,pale,13,sy*10,195,13,13,13)
    rope(spine,brass,[(14,sy*8,210,1.3),(12,sy*14,208,2),(8,sy*19,207,1.8),(-2,sy*21,200,1)])
    rope(spine,brass,[(14,sy*9,168,1),(14,sy*13,180,1.3),(13,sy*18,185,1)])
    lathe(arm,pale,0,y,[(155,6,7),(160,8,8),(167,8,8),(179,10,9.5),
                       (188,10,10),(202,10,10)])
    oval(arm,pale,0,y,203,13,13,14,16)
    oval(arm,brass,0,y+sy*6,203,12.5,9.5,13.5)
    oval(arm,pale,0,y+sy*8,203.5,11,9,12)
    for z,w in [(165,8.6),(173,10),(188,10.6)]:
        lathe(arm,brass,0,y,[(z-1,w,w),(z,w+.6,w+.6),(z+1,w,w)])
    oval(fore,brass,0,y,160,8.5,8.5,8.5)
    lathe(fore,pale,0,y,[(122,6.3,7),(140,9,8),(150,9,9),(158,8,8)])
    lathe(fore,brass,0,y,[(120,8,7),(123,7.5,7.5),(138,10,9),(140,9,8)])
    for z,w in [(122,8.2),(137,10.3)]:
        lathe(fore,brass,0,y,[(z-2,w,w),(z,w+.5,w),(z+1,w,w)])
    oval(hand,brass,0,y,113,9.7,8.5,10)
    for n in range(4):
        oval(hand,brass,7-n*4,y+sy*3,109,3.4,6.6,6.8)
    oval(hand,brass,6,y+sy*4,115,4.8,6.5,6.7)

# Three pairs of articulated ribbon links and a crown of braided curls.
# Vertex groups interpolate across adjacent links, with separate chain timing.
chains={}
def chain(label,anchor,step,parent,links=5):
    names=[]
    for i in range(links):
        start=Vector(anchor)+Vector(step)*i
        names.append(part(label+'.'+str(i),start,start+Vector(step),parent))
        parent=names[-1]
    chains[label]=names
    def weight(t):
        u=max(0,min(t*links-.5,links-1))
        i=int(u)
        q=u-i
        return {names[i]:1-q,names[i+1]:q} if q else {names[i]:1.}
    return weight
for k in range(3):
    anchor=(-11,-10+10*k,262-6*k)
    coat=chain('Braid'+str(k),anchor,(-22,0,-5),head)
    for j in range(4):
        # Twist two tapering strands over each other for each lock.
        a=k*.87+j*1.51
        for s in [0,1]:
            path=[]
            for i in range(49):
                t=i/48
                x=-9-(108+11*sin(a)-8*k)*t
                y=anchor[1]+(j-1.5)*2-cos(pi*t)*2+sin(t*13+a)*3-3*sin(t*pi)
                z=267-j*10+sin(t*pi)*8-(9+6*j+6*k)*t-9*t**4+sin(t*11+a)*4
                z+=2*sin(2*pi*t*5.5+a)+7*sin(19*t+k*3+j*.5)*t**3
                theta=(6+k*.4)*2*pi*t+a+s*pi
                r=(5.9+.8*cos(a))*(1-t**7)+.45
                path.append((x,y+.65*r*cos(theta),z+.65*r*sin(theta),r))
            rope(lambda i:coat(i/48),braid if not (s and k==0 and j%3==0) else blush,path,8)
            if k==0 and s:
                rope(lambda i:coat(i/48),blush,[(x,y-r*.83,z+r*.45,r*.23) for x,y,z,r in path],5)
for j in range(3):
    anchor=(-17,-18+j*14,160)
    train=chain('Train'+str(j),anchor,(-26,0,-9),hip)
    loops=[]
    stripe=[]
    for i in range(35):
        t=i/34
        x=-16-(119-8*j)*t
        y=anchor[1]+sin(t*8+j)*3-5*sin(pi*t)
        z=158-(42+j*12)*t+sin(t*10+3.4+j*.65)*8+5*sin(t*6+j)+sin(t*14+j*2)*t**2*2.4
        w=(8+11*t+1*sin(t*8+j))*(1-t**3.4)+.42
        roll=.38*sin(2*pi*t-1+j)+.16*sin(10*t+j)
        loops.append([(x+w*.15*cos(a),y+2*sin(a)+w*cos(a)*roll,z+w*cos(a)) for a in [k*pi/5 for k in range(10)]])
        stripe.append((x+w*.12,y-1.4+w*.84*roll,z+w*.84,.13+.15*w))
    bands(lambda i:train(i/34),[scarlet,silk,silk][j],loops)
    rope(lambda i:train(i/34),scarlet if j else silk,stripe,6)
    if not j:
        hem=[(x,y-1,z,.14+.48*r) for x,y,z,r in stripe]
        rope(lambda i:train(i/34),pale,hem,6)
        rope(lambda i:train(i/34),silk,[(x-r*3,y-r*.26,z-r*5,.12+.5*r) for x,y,z,r in stripe],5)

# Consolidate into a single skinned mesh. The same bones drive in-editor
# playback, the atlas, and the motion data. No external assets in the blend.
log("Sculpt",len(verts),"verts",len(faces),"triangles")
mesh=bpy.data.meshes.new("Miramar • runner")
mesh.from_pydata(verts,[],faces)
mesh.update()
body=bpy.data.objects.new("Celia",mesh)
scene.collection.objects.link(body)
def rgba(s):
    return [pow(int(s[i:i+2],16)/255,2.2) for i in (0,2,4)]+[1.]
for ix,(name,col) in enumerate(paint):
    mat=bpy.data.materials.new(name)
    if not mat.use_nodes:mat.use_nodes=True
    mat.diffuse_color=rgba(col)
    nodes=mat.node_tree.nodes
    shader=nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=mat.diffuse_color
    shader.inputs['Roughness'].default_value=.28 if ix<2 else .53
    shader.inputs['Metallic'].default_value=.65 if ix<2 else .03
    if ix==portrait:
        tex=nodes.new('ShaderNodeTexImage')
        tex.image=bpy.data.images.load(str(ref))
        tex.image.pack()
        tex.location=(-350,380)
        mat.node_tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
    mesh.materials.append(mat)
mesh.polygons.foreach_set('material_index',np.array(materials,dtype='i'))
mesh.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
uv=mesh.uv_layers.new(name="Celia Step • profile")
pixels=np.array([(195.5+x,319-z) for (x,y,z) in verts],dtype='f')
uv.data.foreach_set("uv",np.ascontiguousarray((pixels/np.float32([1254,-1254])+np.float32([0,1]))[np.array(faces).ravel()]).ravel())
rigdata=bpy.data.armatures.new("Saltwood")
rig=bpy.data.objects.new("Saltwood • travel study",rigdata)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
for name,(a,b,parent) in skeleton.items():
    bone=rigdata.edit_bones.new(name)
    bone.head=a
    bone.tail=b
    if parent:bone.parent=rigdata.edit_bones[parent]
    bone.use_deform=True
bpy.ops.object.mode_set(mode='OBJECT')
rigdata.display_type='STICK'
body.parent=rig
mod=body.modifiers.new('Costume','ARMATURE')
mod.object=rig
for name in skeleton:
    group=body.vertex_groups.new(name=name)
    weights={}
    for i,bind in enumerate(bindings):
        if name in bind:weights.setdefault(bind[name],[]).append(i)
    for weight,ids in weights.items():group.add(ids,weight,'REPLACE')
rest={name:rigdata.bones[name].matrix_local.copy() for name in skeleton}
cam=bpy.data.cameras.new("Salt road")
cam.type='ORTHO'
cam.ortho_scale=256*282/183
camera=bpy.data.objects.new("Orthographic witness",cam)
scene.collection.objects.link(camera)
camera.location=(0,-620,(206-112)*282/183)
camera.rotation_euler=(pi/2,0,0)
cam.clip_end=2000
scene.camera=camera
scene.render.resolution_x=1024
scene.render.resolution_y=896
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.fps=120
scene.frame_start=1
scene.frame_end=512
for j,(loc,energy,col) in enumerate([((120,-250,460),4.2,(1,.9,.75)),((-400,200,280),3.2,(.66,.74,1)),((0,-220,40),1.15,(.96,.74,.75))]):
    sun=bpy.data.lights.new(['Key','Rim','Fill'][j],type='SUN')
    sun.energy=energy
    sun.color=col
    lamp=bpy.data.objects.new(sun.name,sun)
    scene.collection.objects.link(lamp)
    lamp.location=loc
    lamp.rotation_euler=(Vector((0,0,150))-Vector(loc)).to_track_quat('-Z','Y').to_euler()

def mix(a,b,w):
    return a+(b-a)*w
def ease(t):
    x=min(1,max(0,t))
    return x*x*(3-2*x)
def rot(angle,axis='Y'):
    return Matrix.Rotation(angle,4,axis)
def stay(name,dest,orient):
    return Matrix.Translation(dest)@orient@Matrix.Translation(-skeleton[name][0])
def hinge(a,b,l1,l2):
    # Knee points forward. Every support pose is kept within natural reach.
    dx,dz=b.x-a.x,b.z-a.z
    d=sqrt(dx*dx+dz*dz)
    along=(l1*l1-l2*l2+d*d)/(2*d)
    swing=sqrt(max(0,l1*l1-along*along))
    return Vector((a.x+(along*dx-swing*dz)/d,a.y,a.z+(along*dz+swing*dx)/d))

def step(cycle,running,height):
    period=2
    step=(96 if running else 64)*282/height
    contact=.43 if running else 1.02
    toeOff=(cycle-contact)/(period-contact)
    heel=step*contact*(.68 if running else .465)
    x=heel-step*cycle+step*period*ease(toeOff)
    # The heel rises first. The last few moments of support pivot about
    # the end of the boot, keeping the toe fixed as weight departs.
    turn=0 if running else .31*ease((cycle-.82)/.21)*(1-ease(toeOff/.31))
    x+=30*(1-cos(turn))+20*sin(turn)
    if toeOff<=0:return x,20*cos(turn)+30*sin(turn),turn
    phase=pi*toeOff
    up=sin(phase)**2*(1.24+.53*cos(phase))*(51 if running else 15)
    if running:x-=sin(2*phase)*sin(phase)*(31+cos(phase)*22)
    toe=(.99 if running else .61)*sin(2*phase)*(.75+.26*cos(phase))+.31*up/68
    if toe<0:toe*=.24
    toe=turn+toe*ease(toeOff*7)*ease((1-toeOff)*7)
    sole=20*cos(toe)+max(30*sin(toe),-10*sin(toe))
    return x,max(20+up,sole),toe

def movement(kind,t,height):
    # Takeoff and landing terminate at a moving right foot. The jump trajectory
    # is supplied by the game. Stop enters from heel strike, braking through
    # a lowered pelvis before the shoulders and the trailing silk settle.
    jump=kind=='jump'
    stop=kind=='stop'
    run=kind!='walk'
    beat=t*2*pi if not (stop or jump) else 0
    drift=sin(pi*t)**2 if jump else 0
    braking=ease(t/.27)*(1-ease((t-.27)/.65)) if stop else 0.
    settle=ease(t/.68) if stop else 0.
    stride=cos(beat)
    tx=0
    if jump:
        torso=.36-.39*drift+.03*ease((t-.72)/.28)
        z=143+5*drift-10*ease((t-.89)/.11)
    elif stop:
        torso=.36*(1-settle)-.27*braking
        z=143-19*braking+9*settle
        tx=6*braking
    elif run:
        torso=.36+.025*sin(2*beat)
        z=145-6*cos(2*beat-1.24)
    else:
        torso=.044+.021*cos(2*beat-.6)
        # Shorter in-game height has a longer relative stride.
        z=146.25+2.35*(height-147)/36-5.55*cos(2*beat-.25)
    pelvisTurn=.18*stride*(1-settle)
    target={}
    for i,side in enumerate(['R','L']):
        sy=-1 if i==0 else 1
        x,ankle,angle=step((beat/pi+i)%2,run,height)
        if jump:
            lift=ease(t/.41)*(1-ease((t-.55)/.45))
            x=mix(x,27 if not i else -86,lift)
            ankle=mix(ankle,68 if not i else 101,lift)
            angle=mix(angle,.44 if not i else 1.34,lift)
            if i:
                q=ease((t-.67)/.33)
                x=mix(x,-34,q)
                ankle=mix(ankle,20,q)
                angle=mix(angle,0,q)
        if stop:
            q=ease(t/.55)
            if not i:
                x-=8.28*(1-exp(-38*t*.52))*282/height
            else:
                x=mix(x,-25,q)
                ankle=mix(ankle,20,q)
                angle=mix(angle,0,q)
        xFront=tx-sy*13*sin(pelvisTurn)
        # Gather the off-ground leg before it reaches full extension.
        # A soft constraint on the free ankle avoids driving abrupt stops
        # into the pelvis on the last few frames before heel strike.
        reach=sqrt(max(0,133.55**2-(x-xFront)**2))
        phase=(beat/pi+i)%2
        if not stop and not jump and phase>(.43 if run else 1.02):
            q=(phase-(.43 if run else 1.02))/(1.57 if run else .98)
            ankle+=max(0,z-reach-ankle+2.2*sin(pi*q))
        z=min(z,ankle+reach)
        target[side]=(x,ankle,angle)
    base=Vector((tx,0,z))
    H=stay(hip,base,rot(pelvisTurn,'Z'))
    shoulderTurn=-.24*stride*(1-settle)-.12
    torsoMatrix=rot(torso)@rot(shoulderTurn,'Z')
    S=stay(spine,base,torsoMatrix)
    anchor=S@skeleton[neck][0]
    N=stay(neck,anchor,rot(torso*.69))
    throat=N@skeleton[head][0]
    nod=.085*torso+.023*sin(beat*2-.65)-.17*drift-.20*braking
    F=stay(head,throat,rot(nod))
    D={hip:H,spine:S,neck:N,head:F}
    for i,side in enumerate(['R','L']):
        sy=-1 if i==0 else 1
        x,ankle,angle=target[side]
        root=H@skeleton['Thigh.'+side][0]
        foot=Vector((x,root.y,ankle))
        knee=hinge(root,foot,69,65)
        for key,o,v in [('Thigh.',root,knee),('Shin.',knee,foot)]:
            diff=v-o
            D[key+side]=stay(key+side,o,rot(atan2(-diff.x,-diff.z)))
        D['Boot.'+side]=stay('Boot.'+side,foot,rot(angle))
        # Elbows drift behind wrist reversal. Both arms avoid the breastplate.
        swing=sy*cos(beat-.34 if not run else beat+.24)
        upper=swing*(.52 if not run else 1.08)-(.16 if not run else .54)
        lower=upper+(.36+.15*swing if not run else 1.60+.26*swing)
        if jump:
            upper=mix(upper,-.87 if not i else 1.84,drift)
            lower=mix(lower,-.54 if not i else 2.5,drift)
            reach=ease((t-.58)/.39)
            upper+=reach*(.62 if not i else -.22)
            lower+=reach*.15
        if stop:
            upper=mix(upper,-.45 if not i else .35,settle)+.52*braking
            lower=mix(lower,.04 if not i else .77,settle)+.45*braking
        pivot=S@skeleton['Arm.'+side][0]
        arm=D['Arm.'+side]=stay('Arm.'+side,pivot,rot(-upper)@rot(sy*.10,'X'))
        elbow=arm@skeleton['Forearm.'+side][0]
        fore=D['Forearm.'+side]=stay('Forearm.'+side,elbow,rot(-lower))
        D['Hand.'+side]=stay('Hand.'+side,fore@skeleton['Hand.'+side][0],rot(-lower+.06))
    for label,names in chains.items():
        idx=int(label[-1])
        hair=label.startswith('Braid')
        world=F if hair else H
        for i,name in enumerate(names):
            p=world@skeleton[name][0]
            phase=beat*2-i*.88+idx*.87
            drag=sin(phase+.75)*.105+sin(phase*.5)*.062
            slope=(-.22 if hair else -.31)+(.35 if hair else .48)*(run-settle)
            slope+=drag*(1-settle*.8)
            if jump:slope+=.44*sin(2*pi*t-.44*i-1)*sin(pi*t)
            if stop:slope-=.29*sin(t*pi*2-.35*i)*sin(pi*t)
            world=D[name]=stay(name,p,rot(slope)@rot(.05*sin(phase),'Z'))
    return D


def bake_pose(D,frame=None):
    for name,(a,b,parent) in skeleton.items():
        pb=rig.pose.bones[name]
        # D maps bind coordinates to posed coordinates in armature space.
        delta=D[parent].inverted()@D[name] if parent else D[name]
        local=rest[name].inverted()@delta@rest[name]
        pb.matrix_basis=local
        if frame:
            pb.keyframe_insert(data_path="rotation_quaternion",frame=frame,group=name)
            if not parent:pb.keyframe_insert(data_path="location",frame=frame,group=name)
    bpy.context.view_layer.update()

def motion_data(kind,t,D,height):
    k=height/282
    def uv(p):
        return [round(128+p.x*k,3),round(206-p.z*k,3)]
    def socket(name,tip=False):
        return uv(D[name]@skeleton[name][1 if tip else 0])
    d={"hip":socket(hip),"head":socket(head,True),"chest":socket(spine,True)}
    for side in ["R","L"]:
        d["ankle"+side]=socket("Boot."+side)
        d["grip"+side]=socket("Hand."+side,True)
        d["knee"+side]=socket("Shin."+side)
        d["elbow"+side]=socket("Forearm."+side)
        d["shoulder"+side]=socket("Arm."+side)
        sole=D["Boot."+side]@Vector((0,13 if side=="L" else -13,0))
        if kind in ('walk','run'):
            phase=(t*2+(1 if side=='L' else 0))%2
            planted=phase<=(.82 if kind=='walk' else .43)
        elif kind=='stop':
            planted=side=='R' or t>=.55
        else:
            planted=t==1 or (side=='R' and t==0)
        d["sole"+side]=uv(sole)+[int(planted)]
    return d

clips=['walk','run','stop','jump']
def rigfile():
    rig.animation_data_create()
    for j,kind in enumerate(clips):
        scene.timeline_markers.new(kind.title(),frame=j*128+1)
        for i in range(128):
            bake_pose(movement(kind,i/(128 if j<2 else 127),183),i+1)
        action=rig.animation_data.action
        action.name='Celia • '+kind.title()
        rig.animation_data.action=None
        track=rig.animation_data.nla_tracks.new()
        track.name=kind.title()
        strip=track.strips.new(kind.title(),j*128+1,action)
        strip.extrapolation='NOTHING'
        log("Keyed",kind)
    scene.frame_set(13)
    rig.select_set(False)
    body.select_set(True)
    bpy.context.view_layer.objects.active=body
    scene.render.engine='CYCLES'
    scene.cycles.samples=12
    scene.cycles.device='CPU'
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=="VIEW_3D":
                s=area.spaces.active
                s.region_3d.view_perspective='CAMERA'
                s.clip_end=2500
                s.overlay.show_overlays=False
                s.shading.color_type='MATERIAL'
                s.shading.light='STUDIO'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Celia.blend'),compress=True)

def render():
    global body,rig,scene
    if opts.takes:
        # Read edited actions from the atelier scene without overwriting the
        # artist's file. Validate the index buffers before calling the ink pass.
        bpy.ops.wm.open_mainfile(filepath=str(opts.takes.resolve()),load_ui=False,use_scripts=False)
        scene=bpy.context.scene
        body=scene.objects['Celia']
        rig=body.parent
        if len(body.data.vertices)!=len(verts) or len(body.data.polygons)!=len(faces):
            raise ValueError("This path supports pose edits only. Keep the original topology.")
    ptr=ctypes.c_void_p
    integer=ctypes.c_int
    library=ctypes.CDLL(str(out/'ink.so'))
    library.profile.argtypes=[ctypes.c_char_p]
    library.sheet.argtypes=[ctypes.c_char_p,ptr,integer,integer]
    library.paint.argtypes=[ptr,integer,integer,integer,ptr,ptr,ptr,ptr,ptr]
    library.paint.restype=None
    if library.profile(bytes(ref)):raise RuntimeError("cannot read Celia's source painting")
    tri=np.asarray(faces,dtype='i')
    mat=np.asarray(materials,dtype='i')
    pos=np.empty((len(verts),3),dtype='f')
    normals=np.empty_like(pos)
    graph=bpy.context.evaluated_depsgraph_get()
    for height in ([183] if opts.preview or opts.takes else [183,147]):
        stride=16 if not opts.preview else 5
        rows=32 if not opts.preview else 4
        sheet=np.zeros((rows*224,stride*256,4),dtype=np.uint8)
        frame=np.empty((224,256,4),dtype=np.uint8)
        tracks={}
        for j,kind in enumerate(clips):
            track=[]
            for i in range(5 if opts.preview else 128):
                tick=([0,16,32,48,64] if j<2 else [0,30,64,98,127])[i] if opts.preview else i
                t=tick/(128 if j<2 else 127)
                if opts.takes:
                    scene.frame_set(j*128+tick+1)
                    D={name:rig.pose.bones[name].matrix@rest[name].inverted() for name in skeleton}
                else:
                    D=movement(kind,t,height)
                    bake_pose(D)
                skinned=body.evaluated_get(graph).data
                if len(skinned.vertices)!=len(verts):
                    raise ValueError("The ink pass requires the original vertex count.")
                skinned.vertices.foreach_get('co',pos.ravel())
                skinned.vertices.foreach_get('normal',normals.ravel())
                frame.fill(0)
                if opts.detail:
                    trackBone=D[head]@skeleton[head][0] if j<2 else D[spine]@Vector((0,0,181))
                    center=np.array(tuple(trackBone),dtype='f')
                    pos[:] = (pos-center)*4.5+np.float32([0,0,126])
                library.paint(frame.ctypes.data,height,len(verts),len(faces),tri.ctypes.data,
                      mat.ctypes.data,pos.ctypes.data,normals.ctypes.data,pixels.ctypes.data)
                y=(j*rows//4+i//stride)*224
                x=i%stride*256
                sheet[y:y+224,x:x+256]=frame
                row=motion_data(kind,t,D,height)
                Y,X=np.nonzero(frame[:,:,3])
                row['box']=[int(X.min()),int(Y.min()),int(X.max())+1,int(Y.max())+1]
                track.append(row)
            tracks[kind]=track
            log('Baked',height,kind)
        path=out/("detail" if opts.detail else "proof" if opts.preview else f"celia-{height}")
        if not library.sheet(bytes(path.with_suffix('.png')),sheet.ctypes.data,stride*256,rows*224):
            raise RuntimeError("PNG write failed")
        path.with_suffix('.json').write_text(json.dumps(dict(size=height,origin=[128,206],cell=[256,224],
                         columns=stride,clips=tracks),separators=(',',':')))
if not opts.rig:render()
if not opts.preview and not opts.takes:rigfile()
log("Done")
