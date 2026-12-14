import bpy,json,math,random,os,sys
from math import sin,cos,pi,sqrt
from pathlib import Path
from mathutils import Vector
from collections import defaultdict
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
sys.path.insert(0,str(ROOT))
from tahoto import tower
from tanghall import hall
tau=pi*2
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
colors={'silk':'357cd1','vein':'a6effc','roof':'14357f','tile':'4887d8','ink':'101e42','jade':'48abc4','beam':'17537d','pillar':'1f447c','red':'993e3f','gold':'eab65d','stone':'6186b4','ice':'beebff','window':'ffe2ad','light':'fff4cb','stem':'133999','leaves':'37bee9','rock':'203873','blue':'2171b6','fabric':'3669b7','pave':'214683','water':'103275','flame':'fff4d0','net':'d9b170','bronze':'c08c45','cord':'daa865','rim':'77c2e5'}
def lin(v):return [pow(int(v[i:i+2],16)/255,2.2) for i in [0,2,4]]+[1]
mats={}
for k,val in colors.items():
 m=bpy.data.materials.new(k);m.diffuse_color=lin(val)
 m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=lin(val)
 bs.inputs['Metallic'].default_value=.74 if k in ('cord','gold','bronze','net') else .24
 bs.inputs['Roughness'].default_value=.125 if k in ('water','pave','leaves','stem') else .24
 if k in ('window','flame','light'):
  bs.inputs['Emission Color'].default_value=lin(val)
  bs.inputs['Emission Strength'].default_value=3 if k=='flame' else .9
 if k in ('water','pave','stem','leaves','jade'):
  bs.inputs['Coat Weight'].default_value=.54
  bs.inputs['Coat Roughness'].default_value=.11
 mats[k]=m
class B:
 def __init__(self,name):
  self.data=defaultdict(lambda:([],[]));self.name=name
 def mesh(self,mat,verts,faces,smooth=False):
  vs,fs=self.data[mat];k=len(vs);vs.extend(verts)
  fs.extend(tuple(i+k for i in f) for f in faces)
 def box(self,mat,c,d,angle=0):
  x,y,z=c;w,h,s=[a/2 for a in d];u,v=cos(angle),sin(angle)
  self.mesh(mat,[(x+i*u-j*v,y+i*v+j*u,z+k) for k in (-s,s) for i,j in [(-w,-h),(w,-h),(w,h),(-w,h)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
 def rod(self,mat,a,b,r,n=8,r2=None):
  p=Vector(a);q=Vector(b);d=(q-p).normalized()
  if (p-q).length<1e-5:return
  u=d.cross(Vector((0,0,1)) if abs(d.z)<.92 else Vector((0,1,0))).normalized()
  v=d.cross(u)
  s=r if r2 is None else r2
  vs=[tuple(o+radius*(u*cos(i*tau/n)+v*sin(i*tau/n))) for o,radius in ((p,r),(q,s)) for i in range(n)]
  self.mesh(mat,vs,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))])
 def lathe(self,mat,x,y,profile,n=24):
  self.mesh(mat,[(x+r*cos(i*tau/n),y+r*sin(i*tau/n),z) for r,z in profile for i in range(n)],[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)],True)
 def path(self,mat,pts,r,n=5):
  pts=[Vector(p) for p in pts];vs=[];u=Vector((0,0,1))
  for j,p in enumerate(pts):
   d=(pts[min(j+1,len(pts)-1)]-pts[max(0,j-1)]).normalized()
   if abs(d.dot(u))>.98:u=Vector((0,1,0)) if abs(d.y)<.8 else Vector((1,0,0))
   v=d.cross(u).normalized();u=v.cross(d)
   for i in range(n):vs.append(tuple(p+r*(u*cos(i*tau/n)+v*sin(i*tau/n))))
  self.mesh(mat,vs,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(pts)-1) for i in range(n)])
 def finish(self,x=0,y=0,z=0,size=1,angle=0):
  coll=bpy.data.collections.new(self.name);sc.collection.children.link(coll)
  for mat,(vs,fs) in self.data.items():
   if not fs:continue
   me=bpy.data.meshes.new(self.name+' · '+mat);me.from_pydata(vs,[],fs);me.update();me.materials.append(mats[mat])
   if mat in ('stem','leaves','bronze','net'):me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
   o=bpy.data.objects.new(me.name,me);coll.objects.link(o);o.location=(x,y,z);o.scale=(size,)*3;o.rotation_euler.z=angle
  return coll
def clone(coll,name,x,y,z,size=1,angle=0):
 c=bpy.data.collections.new(name);sc.collection.children.link(c)
 for o in coll.objects:
  a=o.copy();a.name=name+' · '+o.data.materials[0].name;c.objects.link(a);a.location=(x,y,z);a.scale=(size,)*3;a.rotation_euler.z=angle


