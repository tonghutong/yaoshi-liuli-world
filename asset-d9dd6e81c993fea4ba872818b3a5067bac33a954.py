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
 coll=b.finish(-7.39,-.1,.13);clone(coll,'药师灯轮 · 东',7.39,-.1,.13,1,.21)
 for s in (-1,1):clone(coll,'药师灯轮 · 内院'+str(s),s*10.8,11.0,.48,.695,.43)
def net():
 b=B('宝网与铃铎')
 for y,x,l,h in [(-6.15,-12.28,8.31,7.36),(1.55,10.66,8.02,6.17)]:
  for k in range(2):
   def chain(t):return (x+l*t,y-.24*sin(pi*t),h-(1.34+k*.49)*sin(pi*t))
   pts=[chain(i/44) for i in range(45)]
   b.path('net',pts,.009,5)
   for i in range(1,66):
    u,v,a=chain(i/66)
    r=.026 if i%3 else .038
    b.lathe('gold' if i%2 else 'ice',u,v,[(.002,a-r),(r,a),(.002,a+r)],5)
   if k:
    for i in range(1,8):
     u,v,a=chain(i/8);z=a-.14-.32*(i%2)
     b.rod('gold',(u,v,a+.49*sin(pi*i/8)),(u,v,z),.007,5)
     bell(b,u,v,z,.77+.35*(i%2))
     for j in range(1,6):
      at=z+j*.1;b.lathe('net',u,v,[(0,at-.025),(.022,at),(0,at+.025)],5)
 b.finish()
def court():
 b=B('金绳界道 · 双彩琉璃地')
 b.box('pave',(0,1,-.18),(9.6,56,.36))
 b.box('water',(0,1,-.48),(328,328,.36))
 for s in (-1,1):
  b.box('pave',(s*14.8,-5,-.115),(17,28,.47))
  for x,z in [(4.78,.01),(6.29,.135),(6.52,.14)]:
   b.box('rim',(s*x,-6.02,z),(.098,27.99,.063))
  for x in (3.15,3.265):
   b.box('cord',(s*x,-6,.014),(.032,27.95,.018))
  for j in range(-47,19):
   x=s*3.207;y=j*.425
   b.box('cord',(x,y,.013),(.075,.075,.019),pi/4)
  for x in (3.54,3.65,4.57):
   b.box('rim',(s*x,-6,.006),(.024,27.95,.012))
  for j in range(3):
   b.box('stone',(s*5.55,-4.46+6.2*j,-.065),(1.65,2.52,.18))
  for j in range(9):
   y=j*3-18
   b.box('gold',(s*4.78,y,.037),(.095,.16,.046))
 b.box('pave',(0,20,-.053),(52,24,1.046))
 for j in range(4):
  b.box('stone',(0,7.15+.36*j,.055+.121*j),(10.6+j*.1,.41,.121))
  b.box('rim',(0,6.95+.36*j,.111+.121*j),(10.64+j*.1,.032,.035))
 b.box('pave',(0,37,-.55),(94,34,1.7))
 b.finish()
 for s in (-1,1):
  b=B('外廊 '+str(s));X=18.4*s
  for k in range(20):
   y=-17+k*2
   for d in (-1.63,1.63):
    b.rod('pillar',(X+d,y,.12),(X+d,y,3.45),.105,10);b.rod('gold',(X+d,y,2.96),(X+d,y,3.04),.12,10)
   if k!=19:
    b.box('beam',(X,y+1,3.08),(4.15,.17,.18));b.box('jade',(X,y+1,3.29),(4.82,.23,.11))
    b.box('window',(X+s*1.68,y+1,1.83),(.07,1.62,1.72))
    for z in [1.1,1.68,2.18,2.56]:b.box('beam',(X+1.61*s,y+1,z),(.105,1.86,.062))
  for d in (-1,1):
   b.box('beam',(X+d*1.68,2,3.33),(.19,38,.26))
   b.box('tile',(X+d*2.8,2,3.64),(.10,39,.151))
   for j in range(7):
    a=j/7;q=(j+1)/7
    def P(t,y):return (X+2.8*t*d,y,3.61+1.16*(1-t)**1.64)
    b.mesh('roof',[P(a,-17.5),P(q,-17.5),P(q,21.5),P(a,21.5)],[(0,1,2,3)])
   for k in range(147):b.path('tile',[P(j/6,k*.266-17.5) for j in range(7)],.026,4)
  b.box('gold',(X,2,4.78),(.19,39,.12))
  b.finish()
def trees():
 arr=json.loads(Path('check/trees.json').read_text())
 for k,(x,y,s,d,an) in enumerate([(-8.11,-6.32,1.74,0,-.11),(13.21,-3.88,1.41,1,3.14),(-11.1,6.93,1.33,2,-.16)]):
  vs,st,lv,ro=arr[d]
  b=B('宝花树 '+str(k))
  for mat,F in zip(['stem','leaves','rock'],[st,lv,ro]):
   used=sorted(set(i for f in F for i in f));mp={a:i for i,a in enumerate(used)}
   b.mesh(mat,[vs[i] for i in used],[tuple(mp[i] for i in f) for f in F])
  c=b.finish(x,y,.15,s,an)
  clone(c,'后苑宝树 '+str(k),(-14.5,16.8,15.7)[k],(16.6,10.4,22)[k],.49,1.14,(-.4,2.71,2.64)[k])
  if k==0:clone(c,'远庭宝树',-21.7,26,.42,2.89,1.)
  if k!=0:clone(c,'南庭 '+str(k),(-10 if k==1 else 10),-24.02,.08,1.49,(.36 if k==1 else 2.86))
def banner():
 b=B('幢幡')
 for s in (-1,1):
  for j in range(2):
   x=s*(13.26+j*1.16);y=-1+j*3.94
   b.rod('bronze',(x,y,0),(x,y,5.75),.032,7)
   b.rod('gold',(x-.68,y,5.41),(x+.68,y,5.41),.027,7)
   b.lathe('gold',x,y,[(.01,5.64),(.105,5.79),(.002,6.12)],8)
   def pt(u,v):return (x+u+.15*sin(11*v+j)*v,y-.12+v*.2*cos(v*9+j)+.032*sin(u*20+v*4),5.36-3.38*v-.16*(1-abs(2*u))*v**5)
   for a,l,m in [(-.5,-.469,'gold'),(-.469,.469,'fabric'),(.469,.50,'gold')]:
    b.mesh(m,[pt(u,r/16) for r in range(17) for u in [a,l]],[(q,q+1,q+3,q+2) for q in range(0,32,2)])
   for i in range(4):
    p=i*.208+.081
    b.path('gold',[(xx,yy-.042,zz) for xx,yy,zz in [pt(0,p),pt(.278,p+.076),pt(0,p+.152),pt(-.278,p+.076),pt(0,p)]],.015,4)
 b.finish()
court();lamp();net();trees();banner()
b=B('金堂 · 七间');hall(b);b.box('window',(0,-3.05,2.41),(2.42,.15,3.12));
for i in range(-4,5): b.box('pillar',(i*.201,-3.18,2.41),(.026,.073,3.17))
for j in [1.1,1.27,2.7,3.53,3.67]: b.box('gold',(0,-3.2,j),(2.33,.04,.025))
h=b.finish(0,18.37,.476)
clone(h,'西院阁',-20.54,26.15,.48,.793,.29)
clone(h,'东院阁',30.8,23.94,.5,.62,-.38)
clone(h,'外院 · 南阁',0,-30.18,.01,.64,pi)
b=B('外院 · 入境')
b.box('pave',(0,-25.64,-.19),(32,12,.369))
for d in (-1,1):
 for i in range(13):
  x=d*(4.7+i*.824)
  b.rod('stone',(x,-20.15,0),(x,-20.15,.85),.065,8)
  b.lathe('gold',x,-20.15,[(.075,.794),(.091,.89),(.012,.988)],8)
 for z in [.23,.71]:
  b.rod('jade',(d*4.72,-20.15,z),(d*14.62,-20.15,z),.042)
 b.box('cord',(d*3.193,-22.9,.018),(.035,5.8,.016))
b.finish()
b=B('多宝塔');tower(b);b.finish(22.15,31.4,1.35,1.071,-.186)
b=B('远台');b.box('stone',(22.15,31.4,.71),(16,16,1.28));b.finish()
# Configure the editable file's camera and lighting.
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(-.72,-18.24,2.24));cam=bpy.context.object;cam.name='金绳道 · 主镜头';sc.camera=cam;cam.data.lens=25.5;cam.data.clip_end=450
aim(cam,(0,17,6.4))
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

