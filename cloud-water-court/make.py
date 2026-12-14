from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from geometry import *
# All distances in metres. Viewer starts at negative Y, looking into the positive Y court.
def bell(b,x,y,z,s=1):
 b.lathe('bronze',x,y,[(r*s,z+h*s) for r,h in [(0,.04),(.054,.035),(.076,.0),(.083,-.115),(.097,-.152),(.116,-.163),(.116,-.178),(.097,-.18),(.074,-.15)]],12)
 b.rod('gold',(x,y,z-.06*s),(x,y,z-.224*s),.012*s,6)
 b.lathe('gold',x,y,[(0,z-.208*s),(.025*s,z-.226*s),(0,z-.258*s)],8)
def lamp():
 b=B('药师灯轮 · 西')
 b.lathe('stone',0,0,[(.67,0),(.67,.14),(.62,.2),(.56,.22),(.56,.31),(.48,.36),(.01,.36)],8)
 b.lathe('gold',0,0,[(.675,.11),(.675,.142),(.55,.19)],8)
 b.lathe('bronze',0,0,[(.41,.365),(.4,.42),(.34,.45),(.32,.5),(.21,.53),(.17,.68),(.12,.76),(.102,1.1),(.14,1.28),(.17,1.46),(.13,1.56),(.077,1.65),(.064,4.83),(.09,4.91),(.025,5.08),(0,5.23)],16)
 for j in range(7):
  z=1.88+j*.442;r=1.055-.101*j
  b.lathe('gold',0,0,[(.069,z-.278),(.126,z-.16),(.13,z-.103),(.205,z-.065),(.136,z+.045),(.068,z+.15)],12)
  k=9 if j<3 else 7 if j<6 else 5
  for i in range(k):
   a=i*tau/k+j*.39;u,v=cos(a),sin(a);x,y=r*u,r*v
   b.path('bronze',[(u*r*q,v*r*q,z+h) for q,h in [(0,-.24),(.4,-.05),(.78,-.012),(.93,.04),(1,.102)]],.021,5)
   b.lathe('gold',x,y,[(0,z+.07),(.046,z+.103),(.098,z+.123),(.11,z+.154),(.09,z+.146),(.061,z+.14),(0,z+.14)],9)
   b.lathe('flame',x,y,[(.001,z+.131),(.043,z+.198),(.031,z+.244),(.003,z+.319)],7)
   if j in (0,2) and i%3==0:
    b.rod('gold',(x,y,z+.065),(x,y,z-.11),.009,5);bell(b,x,y,z-.12,.7)
 coll=b.finish(-14.8,20,.52,.76)
 clone(coll,'药师灯轮 · 东',2.75,20,.52,.76,.21)
from jewelcanopy import canopy

def terrace(b,x,y,w,d,h):
 b.box('beam',(x,y,h*.5-.17),(w,d,h+.34))
 b.box('stone',(x,y,h-.12),(w+.16,d+.16,.24))
 b.box('rim',(x,y,h-.173),(w+.234,d+.23,.028))
 b.box('pave',(x,y,h-.031),(w+.265,d+.265,.064))
 for s in (-1,1):
  b.box('cord',(x+(w*.5-.32)*s,y,h+.009),(.021,d-.6,.02))
  b.box('cord',(x,y+(d*.5-.32)*s,h+.009),(w-.61,.021,.02))

def bridge():
 b=B('曲水桥 · 五孔')
 # Follow a continuous bend in plan, sweeping between the eastern embankment and the hall
 def pt(t,u=0,h=0):
  x=-7.15+30*t; y=19-8*t-5.01*sin(pi*t); g= -8-5.01*pi*cos(pi*t)
  d=sqrt(900+g*g)
  return (x-u*g/d,y+u*30/d,.52+1.49*sin(pi*t)**2+h)
 def panel(m,a,bv,low,high,count=86):
  vv=[]
  for i in range(count+1):
   t=i/count
   vv+=[pt(t,a,low),pt(t,bv,high)]
  b.mesh(m,vv,[(i,i+1,i+3,i+2) for i in range(0,count*2,2)])
 panel('pave',-1.69,1.69,-.02,-.02)
 panel('ink',1.73,-1.73,-.355,-.355)
 for s in (-1,1):
  panel('tile',s*1.69,s*1.69,.057,-.38)
  panel('rim',s*1.69,s*1.49,.055,.055)
  panel('stone',s*1.49,s*1.49,.055,-.025)
  for u,z,r,mat in [(1.7,-.038,.031,'rim'),(1.7,-.28,.037,'jade'),(1.36,.0,.023,'cord'),(1.25,-.002,.009,'cord'),(1.57,.29,.028,'jade'),(1.57,.614,.043,'stone'),(1.57,.655,.012,'rim')]:
   b.path(mat,[pt(i/94,u*s,z) for i in range(95)],r,6)
  for k in range(25):
   t=k/24
   x,y,z=pt(t,1.57*s);r=.078 if k%4 else .107
   b.lathe('stone',x,y,[(r*1.45,z+.04),(r*1.45,z+.17),(r,z+.21),(r,z+.635),(r*1.28,z+.668),(r*1.26,z+.73),(r*.7,z+.75)],8)
   b.lathe('gold',x,y,[(r*.64,z+.745),(r*1.16,z+.808),(r*.92,z+.876),(0,z+.95)],8)
   if k%4==0:b.lathe('light',x,y,[(.01,z+.88),(.048,z+.93),(.021,z+1.006),(.0,z+1.047)],8)
   if k==24:continue
   for j in range(1,5):
    u=(k+j/5)/24
    b.rod('stone',pt(u,1.57*s,.24),pt(u,1.57*s,.64),.018,5)
 for a,c in zip([0,.14,.335,.665,.86],[.14,.335,.665,.86,1]):
  vv=[[],[]]; arches=[]
  for j in range(33):
   v=(1-cos(j*pi/32))/2
   t=a+(c-a)*v;zz=-.42
   rise=(pt((c+a)*.5)[2]-.515-zz)*sin(j*pi/32)**1.2
   for k,s in enumerate([-1,1]):
    x,y,z=pt(t,1.595*s)
    vv[k].extend([(x,y,z-.303),(x,y,zz+rise)])
   arches.extend([vv[k][-1] for k in [0,1]])
  for k in range(2):
   b.path('jade',vv[k][1::2],.079,6)
   b.mesh('stone',vv[k],[(i,i+1,i+3,i+2) for i in range(0,64,2)])
  b.mesh('beam',arches,[(i,i+1,i+3,i+2) for i in range(0,64,2)])
 b.finish()

def crag(b,x,y,w,d,H):
 # Veined river-worn basalt along the edge of the island
 rng=random.Random(round(x*74+y*19))
 for j in range(20):
  a=j*2.399963
  t=(j/20)**.55; r=(.44-.19*t)*rng.uniform(.73,1.32)
  u=x+cos(a)*t*w;v=y+sin(a)*t*d
  h=H*rng.uniform(.7,1.32)*(1-t*.84)
  vv=[]
  for dz,k in [(-.35,1),(.14,.93),(.62,.71),(.96,.41),(1,.08)]:
   for i in range(8):
    g=i*pi/4+a
    p=k*r*rng.uniform(.72,1.2)
    vv.append((u+w*(cos(g)*p-.086*dz),v+d*sin(g)*p,dz*h+rng.uniform(-.08,.08)*h))
  b.mesh('rock',vv,[(j*8+i,j*8+(i+1)%8,(j+1)*8+(i+1)%8,(j+1)*8+i) for j in range(4) for i in range(8)]+[tuple(range(32,40))])

def pavilion():
 b=B('水榭')
 b.box('ink',(0,0,1.96),(8.7,5.13,3.92))
 for s in [-1,1]:
  b.box('window',(0,s*2.58,2.04),(8.64,.04,2.64))
  b.box('window',(s*4.36,0,2.04),(.04,5.1,2.64))
  for x in range(-6,7):
   b.box('pillar',(x*.734,s*2.72,1.95),(.16 if x%3==0 else .035,.19,3.9))
  for y in range(-4,5):b.box('pillar',(s*4.46,y*.645,1.95),(.15,.099,3.9))
  for j in range(-17,18): b.box('beam',(j*.249,s*2.648,2.09),(.067,.096,2.71))
  for z in [.68,1.19,2.69,2.98,3.41,3.71]:
   b.box('beam',(0,s*2.8,z),(9.37,.17,.084))
   b.box('beam',(s*4.46,0,z),(.17,5.61,.084))
 b.box('beam',(0,0,4.04),(10.6,6.38,.45))
 for j in range(4):
  def p(t,u):
   x,y=[(6.08,-3.85),(6.08,3.85),(-6.08,3.85),(-6.08,-3.85)][j]
   if j%2: x*=1-2*u
   else:y*=1-2*u
   return (x*(1-.58*t),y*(1-t),4.28+2.66*t**1.77+.93*(1-t)**1.65*(abs(1-2*u)**4))
  vv=[p(k/6,i/20) for k in range(7) for i in range(21)]
  b.mesh('roof',vv,[(k,k+1,k+22,k+21) for k in range(126) if k%21<20])
  b.path('jade',vv[:21],.092,6)
  b.path('gold',vv[::21],.048,6)
  for i in range(1,20):b.path('tile',vv[i::21],.026,4)
 b.path('gold',[(-2.82,0,7.56),(-2.61,0,7.02),(2.61,0,7.02),(2.82,0,7.56)],.087,6)
 return b.finish(-23.8,33,.32,.69,.23)

def galleries():
 # The outer court is a walkable circuit, with open railings for the long views.
 b=B('听泉廊 · 环湖')
 for x1,y1,x2,y2,rise in [(-41,21,-38,27,.28),(-37,-7,-35,-16,.61),(-26,-27,-7,-42,1.33),(20,-42,34,-26,1.01),(29,1.8,34,-16,.94),(38,22,39,35,.91),(18,48,20.4,48,.27)]:
  dx=x2-x1;dy=y2-y1;l=math.hypot(dx,dy);a=math.atan2(dy,dx)
  m=max(3,int(l/1.77))
  def pt(t,u,z):
   return (x1+t*dx-u*dy/l,y1+t*dy+u*dx/l,.462+z+rise*sin(pi*t)**2)
  for j in range(m):
   t=j/m;q=(j+1)/m
   for mat,low,high,z in [('pave',-1.31,1.31,0),('beam',1.31,-1.31,-.26)]:
    b.mesh(mat,[pt(t,low,z),pt(q,low,z),pt(q,high,z),pt(t,high,z)],[(0,1,2,3)])
   for s in [-1,1]:
    u=1.31*s
    b.mesh('stone',[pt(t,u,0),pt(q,u,0),pt(q,u,-.26),pt(t,u,-.26)],[(0,1,2,3)])
    for z,mat,w in [(.64,'jade',.044),(.28,'beam',.035),(.014,'cord',.017)]:
     b.rod(mat,pt(t,u*.943,z),pt(q,u*.943,z),w,5)
    b.rod('stone',pt(t,u*.943,0),pt(t,u*.943,.748),.093,6)
    b.rod('gold',pt(t,u*.943,.74),pt(t,u*.943,.873),.09,6,.011)
    if j%3==1:
     x,y,z=pt(t,u*.74,-.14)
     b.rod('stone',(x,y,-.13),(x,y,z),.195,8,.159)
     b.box('beam',(x,y,z-.12),(.65,.62,.19),a)
 b.finish()
def world():
 b=B('琉璃海')
 b.mesh('water',[(-625,-625,0),(625,-625,0),(625,625,0),(-625,625,0)],[(0,1,2,3)]);b.finish()
 b=B('七宝洲')
 for p in [(-6,29,26,20,.52),(-6,40.01,13,2.4,.47),(26.52,47,14,15,1.08),(32,12,22,22,.52),(-31,35,30,18,.32),(48.9,45,30,23,.41),(1.5,52,35,22,.4),(7,-47,30,21,.46),(-46,7,22,30,.5),(-36,-24,24,18,.37),(44,-24,22,21,.52)]:
  terrace(b,*p)
 b.finish()
 b=B('青金石岸')
 for p in [(-9.65,-11.1,2.9,1.92,.77),(-18.9,20.4,2.3,2.5,1.04),(5.57,21.32,2.8,2.3,.91),(24.15,2.78,3,3,1.7),(-32,18,5,7,3.2),(36,26,5,5,2.1),(16,-38,5,5,2.44),(-35,-14,5,4,2.88),(-39,-31,6,4,2.4),(-9,-38,5,3,1.9),(22,-47,4,6,2.98),(36,-16,4,4,1.52),(-44,24,8,5,3.),(56,-17,6,7,3.16),(-35,10,3,4,1.68),(44,6,5,8,2.54),(46,34,6,4,1.44),(-1,-55,8,6,1.54),(33,-33,7,6,2.89)]:
  crag(b,*p)
 b.finish()
 b=B('琉璃古树');canopy(b)
 b.finish(-9.65,-11.1,0)
 b=B('岸柳')
 # Sparse, wind-swept groves seen at a distance
 tmp=B('树原型');canopy(tmp)
 for m,(vv,fs) in tmp.data.items():
  if m in ['stem','leaves']:
   b.mesh(m,vv,fs if m=='stem' else fs[::2])
 grove=b.finish(23.81,2.82,.44,.67,2.09)
 for i,p in enumerate([(-18.85,20.38,.55,.6,.43),(5.7,21.2,.44,.43,2.81),(-31,26,1.37,1.37,.23),(16,-38,1.2,1.26,2.52),(-35,-14,1.63,1.42,1.01)]):
  clone(grove,'宝林 '+str(i),*p)
 p=pavilion()
 for i,(x,y,z,s,a) in enumerate([(-34,30,.32,.74,.32),(-30,39,.32,1.17,.43),(-10,48,.4,.923,.28),(3,48,.40,1.18,-.13),(12.4,44,.4,.632,-.4),(32,6,.52,.78,-1.33),(30,18,.52,.7,-1.35),(38.,39,.41,.821,-.31),(48,46,.41,1.04,-.22),(53,35,.41,.76,-.61),(-42,12,.5,1.21,1.56),(-42,0,.5,.89,1.56),(-35,-23,.37,1.53,2.63),(41,-22,.52,1.33,-2.23),(-42,-28,.37,.71,2.72),(-4,-45,.46,.652,pi),(16,-49,.46,.76,-2.85),(48,-29,.52,.78,-2.28)]):
  clone(p,'远阁 '+str(i),x,y,z,s,a)

world();bridge();lamp();galleries()
b=B('金堂 · 七间');hall(b);b.box('window',(0,-3.05,2.41),(2.42,.15,3.12));
for i in range(-4,5): b.box('pillar',(i*.201,-3.18,2.41),(.026,.073,3.17))
for j in [1.1,1.27,2.7,3.53,3.67]: b.box('gold',(0,-3.2,j),(2.33,.04,.025))
h=b.finish(-6,29,.52,.824,.064)
b=B('多宝塔');tower(b);b.finish(6,-45,.46,1.044,pi-.24)
b=B('五层宝塔');tower(b,True);b.finish(26.52,47,1.08,.716,-.316)
# Configure the editable file's camera and lighting.
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(-2.5,-26.5,2.35));cam=bpy.context.object;cam.name='云水庭 · 主镜头';sc.camera=cam;cam.data.lens=27.82;cam.data.clip_end=450
aim(cam,(.66,0,3.803))
for typ,pos,color,power in [('SUN',(-23,12,29),(.81,.9,1.),2.45),('AREA',(5,-9,18),(.60,.82,1),7800),('AREA',(-5,6,9),(.28,.65,1),3200)]:
 bpy.ops.object.light_add(type=typ,location=pos);a=bpy.context.object;a.data.energy=power;a.data.color=color;aim(a,(0,6,0))
 if typ=='AREA':a.data.shape='DISK';a.data.size=14
world=bpy.data.worlds.new('靛蓝天光');sc.world=world;world.color=(.076,.164,.43)
sc.render.resolution_x=1600;sc.render.resolution_y=900;sc.render.resolution_percentage=100
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=True
sc.view_settings.view_transform='AgX'
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   area.spaces.active.region_3d.view_perspective='CAMERA'
   area.spaces.active.shading.color_type='MATERIAL'
   area.spaces.active.overlay.show_overlays=False
print('TRIANGLES',sum(len(o.data.loop_triangles) for o in sc.objects if o.type=='MESH'))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'LapisCourt.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'Court.glb'),export_format='GLB',export_yup=True,export_apply=False,export_cameras=False,export_lights=False,export_tangents=False,export_texcoords=False)


