// Software rendering path for devices without a GPU context. Uses the same indexed
// meshes, perspective camera and picked 3D positions. No external image resources.
export function softView(T,canvas,targets,cam,c){
 const ctx=canvas.getContext('2d',{alpha:false}), vp=new T.Matrix4();
 const {sin,cos,max,min,abs,floor,sqrt,exp}=Math;
 const clip=a=>a<0?0:a>1?1:a;
 function ease(x){x=clip(x);return x*x*(3-2*x)}
 const models=targets.map(m=>{
   const g=m.geometry,id=m.userData.kind,p=g.attributes.position.array,n=g.attributes.normal.array;
   const idx=g.index.array,w=m.matrixWorld.elements,col=m.material.uniforms.tint.value;
   const a=new Float32Array(p.length),lit=new Float32Array(p.length/3);
   let R=col.r*255,G=col.g*255,B=col.b*255;
   if(id===9){R=239;G=197;B=141}
   if(id===13){R=255;G=239;B=176}
   if(id===10){R=61;G=121;B=202}
   if(id===0){R=24;G=66;B=137}
   if(id===1){R=9;G=36;B=97}
   if(id===21){R=94;G=55;B=75}
   const inv=1/Math.hypot(w[0],w[1],w[2]);
   for(let i=0,j=0;i<a.length;i+=3,j++){
    let x=p[i],y=p[i+1],z=p[i+2];
    a[i]=w[0]*x+w[4]*y+w[8]*z+w[12];
    a[i+1]=w[1]*x+w[5]*y+w[9]*z+w[13];
    a[i+2]=w[2]*x+w[6]*y+w[10]*z+w[14];
    x=n[i];y=n[i+1];z=n[i+2];
    const u=(w[0]*x+w[4]*y+w[8]*z)*inv,v=(w[1]*x+w[5]*y+w[9]*z)*inv,q=(w[2]*x+w[6]*y+w[10]*z)*inv;
    const light=max(.0,-.54*u+.75*v+.37*q),shine=max(0,-.26*u+.53*v+.8*q);
    let L=.52+.42*light+.08*v+.27*shine**9;
    if(id===0||id===1||id===3)L=.92;
    if(id===9||id===13||id===22)L=1.08;
    if(id===16)L+=.18*Math.pow(clip(.52+.48*sin(12*x+8*y+9*z+1.67*sin(4*x+7*y))),4);
    if(id===16||id===17)L+=.24*abs(u)+.18*shine+.091*sin(a[i]*14+a[i+1]*16);
    if(id===12||id===5||id===14)L+=.08+.19*light;
    lit[j]=L;
   }
   g.computeBoundingSphere();
   return {a,idx,lit,id,R,G,B,bounds:g.boundingSphere.clone().applyMatrix4(m.matrixWorld),x:w[12],z:w[14],v:new Float32Array(a.length)};
 });
 let W=0,H=0,hw=0,hh=0,fx=1,fy=1,depth,base,mat,picture,key='',last=-1;
 const frustum=new T.Frustum(), tmp=new Float32Array(18);
 const rgb=(r,g,b)=>(min(255,r)|min(255,g)<<8|min(255,b)<<16|0xff000000);
 function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,color,kind){
  const left=max(0,Math.ceil(min(ax,bx,cx))),right=min(W-1,floor(max(ax,bx,cx))),
  top=max(0,Math.ceil(min(ay,by,cy))),end=min(H-1,floor(max(ay,by,cy)));
  if(left>right||top>end)return;
  bx-=ax;by-=ay;cx-=ax;cy-=ay;
  const det=bx*cy-by*cx;if(abs(det)<.06)return;
  const du=cy/det,dv=-by/det,eu=-cx/det,ev=bx/det;
  bz-=az;cz-=az;
  let u0=(left-ax)*du+(top-ay)*eu,v0=(left-ax)*dv+(top-ay)*ev;
  for(let y=top;y<=end;y++){
    let u=u0,v=v0,j=y*W+left;
    for(let x=left;x<=right;x++,j++,u+=du,v+=dv){
     if(u<-.000005||v<-.000005||u+v>1.000005)continue;
     const d=az+u*bz+v*cz;
     if(d<=depth[j])continue;
     depth[j]=d;base[j]=color;mat[j]=kind;
    }
    u0+=eu;v0+=ev;
  }
 }
 function draw(m,age,reg){
  if(!frustum.intersectsSphere(m.bounds))return;
  const {a,idx,lit,id,R,G,B,v}=m,M=cam.matrixWorldInverse.elements;
  const isTree=id===16||id===17;
  const growAt=reg<6&&Math.hypot(m.x-c.contact.value.x,m.z-c.contact.value.z)<6?min(5.6,age)+(min(age,.94+reg*.82)-min(5.6,age))*ease(reg/.72):age;
  for(let i=0;i<a.length;i+=3){
   let x=a[i],y=a[i+1],z=a[i+2];
   if(isTree&&growAt<5.5){
    const k=ease((growAt-.14*y-abs(m.x+8.11)*.028+.34)/3.2);
    const s=1-.4*(1-k)*ease(y-1.);
    x=m.x+(x-m.x)*s;z=m.z+(z-m.z)*s;y=.14+(y-.14)*(.58+.42*k);
   }
   const d=-(M[2]*x+M[6]*y+M[10]*z+M[14]);
   const u=fx*(M[0]*x+M[4]*y+M[8]*z+M[12]);
   const w=-fy*(M[1]*x+M[5]*y+M[9]*z+M[13]);
   if(d>.145){v[i]=hw+u/d;v[i+1]=hh+w/d;v[i+2]=1/d}
   else{v[i]=u;v[i+1]=w;v[i+2]=d-.146}
  }
  const fog=.37*ease((cam.position.distanceTo(m.bounds.center)-13)/52);
  for(let i=0;i<idx.length;i+=3){
   const j=idx[i],k=idx[i+1],l=idx[i+2],a=j*3,b=k*3,d=l*3;
   const A=v[a+2],Bz=v[b+2],C=v[d+2];
   if(A<=0&&Bz<=0&&C<=0)continue;
   const L=(lit[j]+lit[k]+lit[l])*.33333*(1-fog);
   const color=rgb(R*L+fog*64,G*L+fog*123,B*L+fog*211);
   if(A>0&&Bz>0&&C>0){
    triangle(v[a],v[a+1],A,v[b],v[b+1],Bz,v[d],v[d+1],C,color,id);
   }else{
    // Clip geometry spanning the near plane before dividing by view depth.
    let count=0;
    for(let e=0;e<3;e++){
     let s=e===0?a:e===1?b:d,t=e===0?b:e===1?d:a,js=v[s+2],jt=v[t+2];
     if(js>0){tmp[count++]=v[s];tmp[count++]=v[s+1];tmp[count++]=js}
     if((js>0)===(jt>0))continue;
     const f=js>0?s:t,h=js>0?t:s,z0=1/v[f+2],z1=v[h+2]+.146,r=(.145-z1)/(z0-z1);
     tmp[count++]=hw+(r*(v[f]-hw)*z0+(1-r)*v[h])/.145;
     tmp[count++]=hh+(r*(v[f+1]-hh)*z0+(1-r)*v[h+1])/.145;
     tmp[count++]=1/.145;
    }
    for(let j=3;j+5<count;j+=3)triangle(tmp[0],tmp[1],tmp[2],tmp[j],tmp[j+1],tmp[j+2],tmp[j+3],tmp[j+4],tmp[j+5],color,id);
   }
  }
 }
 function sky(){
   depth.fill(0);mat.fill(255);
   const V=cam.matrixWorld.elements,az=Math.atan2(V[8],V[10]),horizon=hh-fy*V[9]/V[5];
   for(let x=0;x<W;x++){
    const a=az+Math.atan((x-hw)/fx), q=Math.hypot(fx,x-hw);
    let k1=horizon-q*(.32+.044*sin(9*a)+.035*sin(28*a)+.012*sin(86*a)+.01*cos(143*a)+.004*cos(285*a));
    let k2=horizon-q*(.235+.055*cos(8*a)+.024*cos(29*a)+.01*sin(61*a)+.004*sin(304*a));
    let k3=horizon-q*(.147+.035*cos(9*a)+.016*sin(38*a)+.008*cos(171*a));
    for(let y=0,p=x;y<H;y++,p+=W){
     const g=clip((horizon-y)/q);
     let s=clip(1.-1.42*g);
     let r=5+104*s*s,b=76+170*s,m=24+135*s;
     if(y>=k1){let f=clip((y-horizon)/(.18*q)+2.0);r=38+58*f;m=96+67*f;b=177+51*f}
     if(y>=k2){let f=clip((y-horizon)/(.137*q)+1.82);r=29+63*f;m=78+84*f;b=153+74*f}
     if(y>=k3){let f=clip((y-horizon)/(.16*q)+1.19);r=17+52*f;m=54+79*f;b=120+87*f}
     if(y>horizon){let f=clip((y-horizon)/(.24*q));r=45-35*f;m=103-70*f;b=179-94*f}
     base[p]=rgb(r,m,b);
    }
   }
 }
 return function paint(time){
  const age=c.age.value,reg=c.regrow?.value??100,sec=c.t.value;
  const V=cam.matrixWorld.elements;
  const phase=age<5.5||reg<5.5;
  const stamp=[canvas.width,canvas.height,V[12].toFixed(3),V[13].toFixed(3),V[14].toFixed(3),V[9].toFixed(4)].join(':');
  if(stamp===key&&!phase&&time-last<.048)return;
  last=time;
  if(W!==canvas.width||H!==canvas.height){
   W=canvas.width;H=canvas.height;hw=W*.5;hh=H*.5;
   depth=new Float32Array(W*H);mat=new Uint8Array(W*H);base=new Int32Array(W*H);
   picture=ctx.createImageData(W,H);
  }
  fx=cam.projectionMatrix.elements[0]*hw;fy=cam.projectionMatrix.elements[5]*hh;
  if(phase||stamp!==key){
   vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   frustum.setFromProjectionMatrix(vp);sky();
   for(const m of models)draw(m,age,reg);
   key=phase?'':stamp;
  }
  const out=new Int32Array(picture.data.buffer),hit=c.contact.value,imp=c.impulse.value,fp=c.force.value;
  const song=c.playing?.value||0;
  const waves=(t,d)=>ease((sec-t+.1)/.49)*(1-ease((sec-t-.59*d)/(.51*d)))*song;
  let west=waves(1.94,2.53),east=waves(4.51,2.6),main=waves(12.13,3.62);
  const ripple=imp<3.85&&fp>.01;
  for(let y=0,i=0;y<H;y++){
   let v=(hh-y)/fy,wy=v*V[5]-V[9],z=1+2*wy*V[9];
   const my=floor(hh-fy*(v-2*wy*V[5])/z);
   let water=1.8*sin(y*.53+time*2)+1.31*sin(y*.19-time);
   for(let x=0;x<W;x++,i++){
    const color=base[i],id=mat[i];
    let r=color&255,g=(color>>>8)&255,b=(color>>>16)&255;
    const ground=id===0||id===1;
    if(ground||(ripple&&id!==255)){
     const u=(x-hw)/fx,t=1/depth[i],
       px=V[12]+(V[0]*u+V[4]*v-V[8])*t,py=V[13]+wy*t,pz=V[14]+(V[2]*u+V[6]*v-V[10])*t;
     if(ground){
      const mx=floor(hw+(x-hw)/z+(id===1?water:0)),yy=my+(id===1?floor(water):0);
      const q=mx>=0&&mx<W&&yy>=0&&yy<H?base[yy*W+mx]:0x8b571b;
      const amount=id===1?.48:.33;
      r+=((q&255)-r)*amount;g+=(((q>>8)&255)-g)*amount;b+=(((q>>16)&255)-b)*amount;
      if(id===0){
       const tx=px/1.597,tz=pz/1.71;
       if(abs(tx-Math.round(tx))<.009||abs(tz-Math.round(tz))<.009){r+=6;g+=13;b+=19}
       const grain=sin(1.38*px+1.17*pz+sin(2.65*px-pz*.78));g+=grain*4;b+=grain*10;
       if(abs(px)>3.69&&abs(px)<4.58){r+=9;g+=25;b+=28}
      }
     }
     if(ripple){
      const dx=px-hit.x,dy=py-hit.y,dz=pz-hit.z,rho=sqrt(dx*dx+dy*dy+dz*dz);
      const delta=imp-.14*rho;
      if(delta>0&&delta<1.1){
       const bloom=fp*ease(delta/.18)*(1-ease((delta-.2)/.8))/(1+.21*rho);
       r+=42*bloom;g+=107*bloom;b+=139*bloom;
      }
     }
    }
    if(id===12||id===13||id===5||id===17){
     const hum=(x<hw?west:east)*.91+.2*sin(.55*time+y*.05)+.1;
     if(id===17){g+=hum*55;b+=hum*43}else{r+=hum*31;g+=hum*28;b+=hum*15}
    }
    if(id===9){g+=main*30;b+=main*48}
    const edge=(x/hw-1)**2+(y/hh-1)**2;
    const tone=.992-.088*edge;
    out[i]=rgb(r*tone,g*tone,b*tone);
   }
  }
  ctx.putImageData(picture,0,0);
  if(ctx.createRadialGradient){
   const pos=new T.Vector3();
   ctx.globalCompositeOperation='lighter';
   for(let side of [-1,1]){
    pos.set(side*7.39,3.24,.10).project(cam);
    if(pos.z>=1||pos.z<=0||abs(pos.x)>1.08||abs(pos.y)>1.14)continue;
    let x=hw*(1+pos.x),y=hh*(1-pos.y);
    let rad=max(8,fy*2.62/cam.position.distanceTo(pos.set(side*7.39,3.24,.1)));
    let light=.12+(side<0?west:east)*.18;
    let glow=ctx.createRadialGradient(x,y,0,x,y,rad);
    glow.addColorStop(0,'rgba(255,186,94,'+light+')');glow.addColorStop(1,'rgba(244,174,66,0)');
    ctx.fillStyle=glow;ctx.fillRect(x-rad,y-rad,2*rad,2*rad);
   }
   ctx.globalCompositeOperation='source-over';
  }
 };
}


