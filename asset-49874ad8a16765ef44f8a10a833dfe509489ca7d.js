import * as T from './vendor/three.js';
import {softView} from './lite.js';
import {mountains} from './peaks.js';
const stage=document.getElementById('stage');
const inExport=new URLSearchParams(location.search).has('still');
let canvas=document.createElement('canvas');
let gl=canvas.getContext("webgl2",{antialias:false,preserveDrawingBuffer:inExport,powerPreference:'high-performance',alpha:false});

const ext=gl&&gl.getExtension('WEBGL_debug_renderer_info');
const slow=!gl||ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
if(!inExport&&gl&&slow){
 gl.getExtension('WEBGL_lose_context')?.loseContext();
 gl=null;canvas=document.createElement('canvas');
}
const renderer=gl?new T.WebGLRenderer({canvas,context:gl}):null;
canvas.tabIndex=0;canvas.setAttribute('aria-label','琉璃庭院');
let W=1280,H=720;
stage.appendChild(canvas);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,16/9,.14,460),reflect=cam.clone();
const vtx=`varying vec3 N,P;
varying vec4 Q;
uniform mat4 lightView;
uniform float time,age,impulse,force,regrow;
uniform vec3 contact;
uniform vec2 push;
uniform int id;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 N=mat3(modelMatrix)*normal;
 vec3 origin=modelMatrix[3].xyz;
 vec3 rel=P-origin;
 float ds=length(P-contact);
 float elapsed=max(0.,impulse-.065*ds);
 float spring=force*exp(-.4*ds)*exp(-elapsed*1.65)*sin(elapsed*7.2);
 float moment=time*.72+P.x*.81+P.z*.47;
 if(id==16||id==17||id==23||id==24){
  float distanceFromTrunk=length(rel.xz);
  float distant=smoothstep(1.28,5.2,rel.y);
  float hold=age-abs(origin.x+9.65)*.053;
  if(regrow<9.&&length(origin.xz-contact.xz)<10.3)hold=mix(min(hold,5.6),min(hold,.94+regrow*.82),smoothstep(0.,.72,regrow));
  float open=smoothstep(-.35,2.92,hold-.16*rel.y);
  float fill=mix(.8,1.,open);
  float stretch=mix(.86,1.,open);
  float fan=mix(1.,stretch,smoothstep(.6,1.7,rel.y));
  P.xz=origin.xz+rel.xz*fan;P.y=origin.y+rel.y*fill;
  float leaf=id==17||id==24?1.:0.;
  float flex=distant*(.015+.02*leaf)+.004*leaf;
  P.x+=sin(moment*.71)*flex;
  P.y+=cos(moment+rel.y)*flex*.7;
  P.z+=.8*flex*sin(moment*1.21+1.6);
  P.xz+=push*(.12+.086*leaf)*spring;P.y+=spring*.13;
 }else if(id==19){
  float fall=1.-smoothstep(2.,5.4,P.y);
  P.z+=fall*(.071*sin(moment*1.57+P.y*2.7)+.17*spring);
  P.x+=fall*.033*cos(moment+P.y*2.); 
 }else if(id==14||id==12&&P.y>3.88&&abs(P.z)>.5){
  P.x+=sin(time*.63+P.x*.49)*.015+spring*.07;
 }
 Q=lightView*vec4(P,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const [asset,score,surface,skyTex]=await Promise.all([fetch('Court.glb.gz').then(async r=>{const v=new Uint8Array(await r.arrayBuffer());return v[0]===31&&v[1]===139?new Response(new Blob([v]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():v.buffer}),fetch('score.json').then(r=>r.json()),fetch('surface.frag').then(r=>r.text()),new T.TextureLoader().loadAsync('clouds.jpg')]);
const tune=new Audio('music.m4a');tune.hidden=true;stage.appendChild(tune);tune.addEventListener('play',()=>canvas.setAttribute('aria-label','琉璃庭院，原曲播放中'));tune.addEventListener('pause',()=>canvas.setAttribute('aria-label','琉璃庭院'));tune.preload='auto';tune.volume=.84;
const colorHex={silk:'357cd1',vein:'a6effc',roof:'163b8b',tile:'3d6fb3',ink:'121f40',jade:'4db0cd',beam:'277192',pillar:'204584',red:'673d48',gold:'dcb57b',stone:'608ac2',ice:'bbeaff',window:'ffddb3',light:'fff4cb',stem:'133999',leaves:'37bee9',rock:'203873',blue:'2171b6',fabric:'3669b7',pave:'214683',water:'103275',flame:'fff4d0',net:'d9b170',bronze:'c08c45',cord:'daa865',rim:'77c2e5'};
const [mirror,primary]=[new T.WebGLRenderTarget(W*.5,H*.5),new T.WebGLRenderTarget(W,H,{samples:4})];
const light=new T.OrthographicCamera(-37,37,37,-37,.1,162);light.position.set(-36,54,-15.4);light.lookAt(0,0,-10);light.updateMatrixWorld(true);
const shadow=new T.WebGLRenderTarget(2048,2048);shadow.depthTexture=new T.DepthTexture(2048,2048);
const c={time:{value:0},age:{value:0},playing:{value:0},impulse:{value:999},force:{value:0},push:{value:new T.Vector2(.72,.59)},contact:{value:new T.Vector3(0,0,0)},regrow:{value:999},mirrored:{value:null},res:{value:new T.Vector2(W,H)},t:{value:0},beat:{value:0},energy:{value:0},reverseView:{value:0},depthTex:{value:shadow.depthTexture},lightView:{value:new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)}};
const ids=['pave','water','rim','cord','stone','gold','pillar','beam','jade','window','tile','roof','bronze','flame','net','ice','stem','leaves','rock','fabric','ink','red','light','silk','vein'];
const flat=[],targets=[],mats=ids.map((name,i)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...c,id:{value:i},tint:{value:new T.Color('#'+colorHex[name]).convertLinearToSRGB()}},vertexShader:vtx,fragmentShader:surface}));
function model(buf){
 let dv=new DataView(buf),len=dv.getUint32(12,true),start=28+len;
 let gl=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)));
 function attribute(k){
  const a=gl.accessors[k],v=gl.bufferViews[a.bufferView],z=({SCALAR:1,VEC3:3})[a.type];
  const data=new ({5126:Float32Array,5123:Uint16Array,5125:Uint32Array})[a.componentType](buf,start+(v.byteOffset||0)+(a.byteOffset||0),a.count*z);
  return new T.BufferAttribute(data,z);
 }
 let groups=gl.meshes.map(m=>m.primitives.map(p=>{
  const id=ids.indexOf(gl.materials[p.material].name);
  if(id<0)throw Error('material '+gl.materials[p.material].name);
  const g=new T.BufferGeometry();g.setAttribute('position',attribute(p.attributes.POSITION));g.setAttribute('normal',attribute(p.attributes.NORMAL));g.setIndex(attribute(p.indices));return [g,id];
 }));
 for(let n of gl.nodes){
  if(n.mesh===undefined)continue;
  for(let [g,id] of groups[n.mesh]){
   const m=new T.Mesh(g,mats[id]);m.name=n.name;
   if(n.translation)m.position.fromArray(n.translation);if(n.rotation)m.quaternion.fromArray(n.rotation);if(n.scale)m.scale.fromArray(n.scale);
   if(id===1)flat.push(m);
   sc.add(m);targets.push(m);m.userData.kind=id;m.updateMatrixWorld();
  }
 }
}
model(asset);
if(gl){sc.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});renderer.setRenderTarget(shadow);renderer.render(sc,light);sc.overrideMaterial=null;}
const cpu=gl?null:softView(T,canvas,targets,cam,c,skyTex.image);
const plane=new T.PlaneGeometry(2,2);
const vert=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.99999,1.);}`;
const skyStep=gl?mountains(T,sc,skyTex):()=>{};
primary.depthTexture=new T.DepthTexture(W,H);
const out=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.1,2);ortho.position.z=1;
const post=new T.Mesh(plane,new T.ShaderMaterial({uniforms:{screen:{value:primary.texture},res:c.res,zz:{value:primary.depthTexture},start:c.age},depthTest:false,depthWrite:false,vertexShader:vert,fragmentShader:`
varying vec2 v;uniform sampler2D screen,zz;uniform float start;uniform vec2 res;
void main(){
 vec3 a=texture2D(screen,v).rgb;
 vec3 flare=vec3(0.); float d=texture2D(zz,v).x;float ao=0.;
 for(int i=0;i<12;i++){
   float t=float(i)+.25,z=t*2.39996;
   vec3 k=texture2D(screen,v+vec2(cos(z),sin(z))*(.6+t*t*.161)/res).rgb;
   float s=texture2D(zz,v+vec2(cos(z),sin(z))*t*.91/res).x;ao+=smoothstep(.000035,.00037,d-s)*(1.-smoothstep(.00062,.0022,d-s));flare+=k*smoothstep(.573,.96,dot(k,vec3(.556,.398,.046)));
 }
 a*=1.-ao*.022; a+=flare*.043; a=pow(max(a,vec3(.001)),vec3(1.053,1.05,1.00))*vec3(.982,1.02,1.034);
 float vign=1.-.213*smoothstep(.17,.82,length((v-.5)*vec2(1.3,1.)));
 a*=vign; a+=.005*(fract(sin(dot(floor(gl_FragCoord.xy),vec2(42.1,17.5)))*1387.)-.5);
 gl_FragColor=vec4(a,1.);
}`}));post.frustumCulled=false;out.add(post);

const ease=T.MathUtils.smootherstep,clamp=T.MathUtils.clamp;
const initial=()=>({az:-.1187,el:-.0545,r:26.73});let cur=initial(),dest=initial();
let t0=performance.now(),last=t0,tSun=-500,clickAt=-999,treeAt=-999,lastInput=-2;
let starting=true,manual=false,manualAt=0,pointerMoved=false,fading=0,lastMirror=-1;
let prevX=-100,prevY=0,vx=0,vy=0;
const limited=matchMedia('(prefers-reduced-motion: reduce)').matches;
let touchFast=0;
function size(fast=0){
 const a=innerWidth/innerHeight;
 const cap=inExport?2800:slow?(fast?620:1152):fast?1250:1850;
 const scale=Math.min(cap/Math.max(innerWidth,innerHeight),devicePixelRatio||1,2);
 const w=2*Math.floor(innerWidth*scale/2),h=2*Math.floor(innerHeight*scale/2);
 if(W!==w||H!==h||canvas.width!==w||canvas.height!==h){
 W=w;H=h;if(gl)renderer.setSize(w,h,false);else{canvas.width=W;canvas.height=H;}c.res.value.set(w,h);
 primary.setSize(w,h);mirror.setSize(w>>1,h>>1);lastMirror=-1;
 }
 cam.fov=T.MathUtils.radToDeg(2*Math.atan(.36397*clamp(1.64/a,1,3.76)));
 cam.aspect=a;cam.updateProjectionMatrix();reflect.fov=cam.fov;reflect.aspect=a;reflect.updateProjectionMatrix();
}
function place(age){
 const r=cur.r;
 const ca=Math.cos(cur.az),sa=Math.sin(cur.az);
 let dx=.66+r*sa*Math.cos(cur.el),dz=r*ca*Math.cos(cur.el),elev=3.806+r*Math.sin(cur.el);
 const back=ease(-dz,5.,15.)*ease(23.-Math.abs(dx+4),3.,9.);
 const banks=ease(Math.abs(dx),16.,23.);
 const south=ease(dz,31.,37.);
 const close=ease(10.-Math.hypot(dx+9.65,dz-11.1),2.4,8.);
 const lift=Math.max(1.025,14.7*back,10.6*banks,12.*south,9.95*close);
 elev=.5*(elev+lift+Math.hypot(elev-lift,.47));
 // As the eye climbs, look across the water to the opposite shore.
 const travel=28.*ease((elev-3.)/r,.062,.795);
 const lookY=3.806+travel*.145+back*3.17,lookX=.66-sa*travel,lookZ=-ca*travel;
 cam.position.set(dx,elev,dz);cam.lookAt(lookX,lookY,lookZ);cam.updateMatrixWorld();
 reflect.position.set(dx,-elev,dz);reflect.lookAt(lookX,-lookY,lookZ);reflect.updateMatrixWorld();
 if(inExport&&cur.match){
  const a=19.74,x=a*Math.sin(-.019)*Math.cos(-.103),y=4.59+a*Math.sin(-.103),z=a*Math.cos(-.019)*Math.cos(-.103);
  for(const eye of [cam,reflect]){
   const sign=eye===cam?1:-1;
   eye.position.set(x,y*sign,z);eye.lookAt(0,4.57*sign,0);eye.fov=2*Math.atan(.399)*180/Math.PI;eye.updateProjectionMatrix();eye.updateMatrixWorld();
  }
 }
}

function renderAt(sec,forced=false){
 let now=performance.now(),dt=clamp((now-last)/1e3,.001,.13);last=now;
 let age=forced?sec:(now-t0)*.001;
 if(!forced&&limited)age+=6;
 const s=forced?sec:tune.currentTime;
 if(!forced&&points.size===0){let k=Math.exp(-dt*6.9);dest.az+=vx*(1.-k)/6.9;dest.el=clamp(dest.el+vy*(1.-k)/6.9,-.16,1.05);vx*=k;vy*=k;}
 let f=1.-Math.exp(-dt*(points.size?22:10.6));
 for(let key in cur)cur[key]+=f*(dest[key]-cur[key]);
 const moving=points.size>0||Math.abs(cur.az-dest.az)+Math.abs(cur.el-dest.el)+.09*Math.abs(cur.r-dest.r)>.004;
 if(moving!==!!touchFast){touchFast=Number(moving);size(touchFast)}
 c.t.value=s;c.age.value=age;c.time.value=age;c.impulse.value=age-clickAt;c.regrow.value=age-treeAt;
 fading=forced?1.:T.MathUtils.lerp(fading,tune.paused?0.:1.,1.-Math.exp(-dt*3.42));c.playing.value=fading;
 let k=(131.875+s)*score.rate,idx=Math.floor(k),env=d=>T.MathUtils.lerp(d[idx],d[idx+1],k-idx);
 c.beat.value=env(score.bEnv);c.energy.value=env(score.hEnv);
 place(age);skyStep(age);if(cpu){cpu(age);return;}
 if(moving||forced||age<5.5||age-lastMirror>(slow?.52:.043)||lastMirror<0){
 c.mirrored.value=null;c.reverseView.value=1.;for(let m of flat)m.visible=false;
 renderer.setRenderTarget(mirror);renderer.render(sc,reflect);
 for(let m of flat)m.visible=true;lastMirror=age;
 }
 c.mirrored.value=mirror.texture;c.reverseView.value=0.;
 renderer.setRenderTarget(primary);renderer.render(sc,cam);renderer.setRenderTarget(null);renderer.render(out,ortho);
 return [cam.position.x,cam.position.y,cam.position.z,s];
}
const points=new Map(),ray=new T.Raycaster(),ndc=new T.Vector2();
function nearest(x,y){
 ndc.set(x/innerWidth*2-1,1-y/innerHeight*2);
 ray.setFromCamera(ndc,cam);return ray.intersectObjects(targets,false)[0];
}
function play(restart=false){
 if(restart||tune.ended)tune.currentTime=0;
 tune.play().catch(()=>{});
}
function press(e,p){
 const hit=nearest(e.clientX,e.clientY);
 if(!hit){if(tune.paused)play();else tune.pause();return;}
 const {object,point}=hit,kind=object.userData.kind;
 const ms=(performance.now()-t0)*.001+(limited?6:0);
 clickAt=ms;c.contact.value.copy(point);c.force.value=clamp(.92+e.pressure*.47+Math.hypot(p.mx,p.my)*.046,.9,1.6);
 c.push.value.set(p.mx||.57,p.my||.3).normalize().rotateAround(new T.Vector2(),-cur.az);
 if(kind===16||kind===17||kind===18||kind===23||kind===24){treeAt=ms;}
 if(tune.paused)play();
 else if(kind===13||kind===12||kind===9||kind===22)tune.pause();
 canvas.dataset.touch=ids[kind];lastMirror=-1;
}
function pinchDistance(){
 let [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y);
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button>0)return;
 canvas.setPointerCapture(e.pointerId);vx=vy=0;
 points.set(e.pointerId,{x:e.clientX,y:e.clientY,mx:0,my:0,time:performance.now(),touch:true});
 if(points.size>1)for(let p of points.values())p.touch=false;
});
canvas.addEventListener('pointermove',e=>{
 let p=points.get(e.pointerId);if(!p)return;
 let dx=e.clientX-p.x,dy=e.clientY-p.y,prior=points.size===2?pinchDistance():0;
 p.x=e.clientX;p.y=e.clientY;p.mx+=dx;p.my+=dy;
 let now=performance.now(),dt=clamp((now-p.time)/1e3,.016,.14);p.time=now;
 if(Math.hypot(p.mx,p.my)>5)p.touch=false;
 if(prior){dest.r=clamp(dest.r*prior/Math.max(5,pinchDistance()),8.7,34.5);return}
 if(!p.touch){
  const w=Math.max(650,innerWidth),h=Math.max(450,innerHeight);
  let ax=-dx*4.5/w,ay=dy*2.42/h;
  dest.az+=ax;dest.el=clamp(dest.el+ay,-.16,1.05);
  vx=.48*vx+.52*clamp(ax/dt,-1.52,1.52);vy=.48*vy+.52*clamp(ay/dt,-.69,.69);
 }
});
function release(e){
 const p=points.get(e.pointerId);if(!p)return;
 points.delete(e.pointerId);
 if(p.touch&&e.type==='pointerup')press(e,p);
 if(performance.now()-p.time>124)vx=vy=0;
}
for(let name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release);
canvas.addEventListener('wheel',e=>{e.preventDefault();dest.r=clamp(dest.r*Math.exp(clamp(e.deltaY*(e.deltaMode===1?.025:.00105),-.5,.5)),7.85,34.5)},{passive:false});
function home(){dest=initial();dest.az+=Math.round(cur.az/(Math.PI*2))*Math.PI*2;vx=vy=0;}
canvas.addEventListener('dblclick',home);
window.addEventListener('keydown',e=>{
 if(e.key===' '){if(tune.paused)play();else tune.pause()}
 else if(e.key==='ArrowLeft')dest.az-=.2;
 else if(e.key==='ArrowRight')dest.az+=.2;
 else if(e.key==='ArrowUp')dest.el=clamp(dest.el+.12,-.16,1.05);
 else if(e.key==='ArrowDown')dest.el=clamp(dest.el-.12,-.16,1.05);
 else if(e.key==='+'||e.key==='=')dest.r=Math.max(7.85,dest.r-1.7);
 else if(e.key==='-')dest.r=Math.min(34.5,dest.r+1.7);
 else if(e.key.toLowerCase()==='r'||e.key==='Home')home();
 else return;e.preventDefault()
});
window.addEventListener('resize',()=>size());
window.addEventListener('blur',()=>{points.clear();vx=vy=0});
let lastLoop=-500;function loop(stamp){const gap=points.size||touchFast?0:(!gl?58:slow?56:16);if(!document.hidden&&stamp-lastLoop>=gap){renderAt(0);lastLoop=stamp;}requestAnimationFrame(loop);}
size();renderAt(0);t0=performance.now();last=t0;
document.getElementById('loading').className='off';window.readyToRender=true;
if(inExport){let params=new URLSearchParams(location.search);
 dest=cur={az:+(params.get('az')||-.1187),el:+(params.get('el')||-.0545),r:+(params.get('r')||26.73)};
 renderAt(+(params.get('still')||6),true);
 document.getElementById('loading').style.display='none';window.renderAt=(s,a=initial())=>{dest=cur={...initial(),...a};size();return renderAt(s,true)};window.audioCheck=tune;window.inspectPoint=(u,v)=>nearest(u*innerWidth,v*innerHeight)?.object.name;}
else requestAnimationFrame(loop);


