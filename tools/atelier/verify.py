"""Run after the bake with Celia.blend open in Blender. No files modified."""
import json
import math
from pathlib import Path
import bpy
from mathutils import Vector
root=Path(bpy.data.filepath).parent
scene=bpy.context.scene
rig=next(obj for obj in scene.objects if obj.type=='ARMATURE')
assert len(rig.pose.bones)==46
assert len(rig.animation_data.nla_tracks)==4
assert len(bpy.data.actions)==4
assert any(i.packed_file for i in bpy.data.images)
for h in (183,147):
    d=json.loads((root/f'celia-{h}.json').read_text())
    assert d['cell']==[256,224]
    assert d['origin']==[128,206]
    for j,(kind,seq) in enumerate(d['clips'].items()):
        assert kind==['walk','run','stop','jump'][j]
        assert len(seq)==128
        highest=0
        for i,values in enumerate(seq):
            l,t,r,b=values['box']
            assert 0<l<r<256 and 0<t<b<=207,(kind,i,values['box'])
            if h==183:
                # NLA strips in this file store the full-size takes.
                scene.frame_set(1+j*128+i)
                for key,bone,tip in [('hip','Pelvis',False), ('head','Head',True),
                    ('chest','Spine',True),('gripR','Hand.R',True),
                    ('gripL','Hand.L',True),('ankleR','Boot.R',False),('ankleL','Boot.L',False)]:
                    posed=rig.pose.bones[bone]
                    p=posed.tail if tip else posed.head
                    error=math.dist(values[key],[128+p.x*h/282,206-p.z*h/282])
                    assert error<.01,(kind,i,key,error)
            for side in 'RL':
                x,y,locked=values['sole'+side]
                if locked:
                    assert abs(y-206)<.26
                a,b,prior=seq[i-1]['sole'+side]
                if i and locked and prior:
                    delta=1 if kind=='walk' else 1.5 if kind=='run' else 0
                    if kind=='stop':
                        delta=8.28*(math.exp(-38*.52*(i-1)/127)-math.exp(-38*.52*i/127))
                    highest=max(highest,abs(x-a+delta))
        print(h,kind,'peak support slip',round(highest,4))
        assert highest<.01
print('PASS motion data, projected Blender playback, both contact sets, silhouette bounds')
