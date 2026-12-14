// Software rendering path for devices without a GPU context. Uses the same indexed
// meshes, perspective camera and picked 3D positions. The panorama is sampled in world space.
export function softView(T,canvas,targets,cam,c,panorama){
 const ctx=canvas.getContext('2d',{alpha:false}), vp=new T.Matrix4();
 const {sin,cos,max,min,abs,floor,sqrt,exp}=Math;
 const clip=a=>a<0?0:a>1?1:a;
 function ease(x){x=clip(x);return x*x*(3-2*x)}
 const models=targets.filter(m=>m.userData.kind!==1).map(m=>{
   const g=m.geometry,id=m.userData.kind,p=g.attributes.position.array,n=g.attributes.normal.array;
   const idx=g.index.array,w=m.matrixWorld.elements,col=m.material.uniforms.tint.value;
   const a=new Float32Array(p.length),lit=new Float32Array(p.length/3);
   let R=col.r*255,G=col.g*255,B=col.b*255;
   if(id===9||id===22){R=206;G=166;B=119}
   if(id===7){R=33;G=109;B=154}
   if(id===11){R=18;G=65;B=138}
   if(id===5||id===3){R=182;G=148;B=96}
   if(id===16){R=9;G=37;B=123}
   if(id===17){R=26;G=123;B=179}
   if(id===4){R=65;G=105;B=160}
   if(id===18){R=20;G=54;B=111}
   if(id===23){R=55;G=120;B=194}
   if(id===24){R=135;G=208;B=226}
   if(id===13){R=255;G=239;B=176}
   if(id===10){R=49;G=107;B=185}
   if(id===0){R=24;G=66;B=137}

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
    let L=.50+.38*light+.085*v+.32*shine**10;
    if(id===0||id===3)L=.84;
    if(id===9||id===13||id===22)L=.68+.085*sin(a[i]*2+a[i+2]*2)+.37*exp(-(((a[i]+6)/10)**2+((a[i+2]+25)/3.7)**2))+.185*exp(-(((a[i]-26.52)/6)**2+((a[i+2]+47)/6)**2));
    if(id===16||id===17||id===23||id===24)L+=.21*abs(u)+.12*shine+.095*sin(a[i]*2+a[i+1]*.91);
    if(id===12||id===5||id===14)L+=.1+.32*light;
    lit[j]=L;
   }
   g.computeBoundingSphere();
   const bounds=g.boundingSphere.clone().applyMatrix4(m.matrixWorld),mirror=bounds.clone();
   mirror.center.y*=-1;
   return {a,idx,lit,id,R,G,B,bounds,mirror,x:w[12],y:w[13],z:w[14],v:new Float32Array(a.length)};
 });
 let W=0,H=0,hw=0,hh=0,fx=1,fy=1,depth,base,mat,picture,key='',last=-1;
 let mirrorLine=0;
 const frustum=new T.Frustum(), tmp=new Float32Array(18);
 const rgb=(r,g,b)=>(min(255,r)|min(255,g)<<8|min(255,b)<<16|0xff000000);
 function triangle(ax,ay,az,bx,by,bz,cx,cy,cz,color,kind){
  const left=max(0,Math.ceil(min(ax,bx,cx))),right=min(W-1,floor(max(ax,bx,cx))),
  top=max(mirrorLine,Math.ceil(min(ay,by,cy))),end=min(H-1,floor(max(ay,by,cy)));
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
 function draw(m,age,reg,flip=false){
  const bound=flip?m.mirror:m.bounds;
  if(!frustum.intersectsSphere(bound))return;
  const {a,idx,lit,id,R,G,B,v}=m,M=cam.matrixWorldInverse.elements;
  const isTree=id===16||id===17||id===23||id===24;
  const growAt=reg<9&&Math.hypot(m.x-c.contact.value.x,m.z-c.contact.value.z)<10?min(5.6,age)+(min(age,.94+reg*.82)-min(5.6,age))*ease(reg/.72):age;
  const dist=cam.position.distanceTo(bound.center);
  if(flip&&(id===5||id===12||id===14||id===23||id===24||id===21||id===10))return;
  if(!flip&&dist>62&&(id===14||id===23||id===24))return;
  for(let i=0;i<a.length;i+=3){
   let x=a[i],y=a[i+1],z=a[i+2];
   if(isTree&&growAt<5.5){
    const k=ease((growAt-.16*(y-m.y)-abs(m.x+9.65)*.053+.35)/3.27);
    const s=1-.14*(1-k)*ease(y-.6);
    x=m.x+(x-m.x)*s;z=m.z+(z-m.z)*s;y=m.y+(y-m.y)*(.80+.20*k);
   }
   if(flip)y=-y;
   const d=-(M[2]*x+M[6]*y+M[10]*z+M[14]);
   const u=fx*(M[0]*x+M[4]*y+M[8]*z+M[12]);
   const w=-fy*(M[1]*x+M[5]*y+M[9]*z+M[13]);
   if(d>.145){v[i]=hw+u/d;v[i+1]=hh+w/d;v[i+2]=1/d}
   else{v[i]=u;v[i+1]=w;v[i+2]=d-.146}
  }
  const fog=(id===9||id===13||id===22?.23:.48)*ease((dist-18)/66);
  const fine=id===12||id===14||id===3||id===5;
  const rgbR=R*(1-fog),rgbG=G*(1-fog),rgbB=B*(1-fog);
  for(let i=0;i<idx.length;i+=3){
   const j=idx[i],k=idx[i+1],l=idx[i+2],a=j*3,b=k*3,d=l*3;
   const A=v[a+2],Bz=v[b+2],C=v[d+2];
   if(A<=0&&Bz<=0&&C<=0)continue;
   if((v[a]<0&&v[b]<0&&v[d]<0||v[a]>=W&&v[b]>=W&&v[d]>=W||v[a+1]<0&&v[b+1]<0&&v[d+1]<0||v[a+1]>=H&&v[b+1]>=H&&v[d+1]>=H)&&A>0&&Bz>0&&C>0)continue;
   const L=(lit[j]+lit[k]+lit[l])*.33333;
   const t=isTree?max(0,(L-.93)*2.1):fine?max(0,L-1):0;
   const color=rgb(rgbR*L+fog*83+t*55,rgbG*L+fog*159+t*78,rgbB*L+fog*238+t*77);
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
 // Interpolate spherical texture coordinates along short spans for cheap, smooth panning.
 const SW=4096,SH=672,skyCanvas=document.createElement('canvas');
 skyCanvas.width=SW;skyCanvas.height=SH;
 const skyCtx=skyCanvas.getContext('2d');
 skyCtx.imageSmoothingQuality='high';skyCtx.drawImage(panorama,0,0,SW,SH);
 const skyPixels=new Uint32Array(skyCtx.getImageData(0,0,SW,SH).data.buffer);
 skyCanvas.width=skyCanvas.height=1;
 let reflection,halo,haloTmp,hw4,hh4,normalDepth,normalMat,normalBase,normalReflection;
 function sky(){
   const V=cam.matrixWorld.elements;
   depth.fill(0);mat.fill(255);
   for(let y=0;y<H;y++){
    const v=(hh-y)/fy, ax=V[4]*v-V[8],ay=abs(V[5]*v-V[9]),az=V[6]*v-V[10];
    const u=-hw/fx,bx=ax+V[0]*u,bz=az+V[2]*u;
    let su=SW*(.5+(Math.atan2(bx,-bz)-.119)/6.283185307),sv=(50-Math.atan2(ay,sqrt(bx*bx+bz*bz))*57.29578)*(SH/60);
    for(let x=0,p=y*W;x<W;x+=16){
     const q=(x+16-hw)/fx,m=ax+V[0]*q,n=az+V[2]*q;
     let U=SW*(.5+(Math.atan2(m,-n)-.119)/6.283185307),Vv=(50-Math.atan2(ay,sqrt(m*m+n*n))*57.29578)*(SH/60);
     if(U-su>SW*.5)U-=SW;if(su-U>SW*.5)U+=SW;
     const du=(U-su)/16,dv=(Vv-sv)/16,end=min(16,W-x);
     for(let i=0;i<end;i++,p++,su+=du,sv+=dv){
      const j=floor(su),k=max(0,min(SH-1,sv)),s=floor(k)*SW+(j&(SW-1));
      const a=skyPixels[s],b=skyPixels[s+1]||a,weight=((su-j)*256)|0;
      const rb=(((a&0xff00ff)*(256-weight)+(b&0xff00ff)*weight)>>>8)&0xff00ff;
      const g=(((a&0xff00)*(256-weight)+(b&0xff00)*weight)>>>8)&0xff00;
      base[p]=rb|g|0xff000000;
     }
    }
   }
 }
 function allocate(){
  const n=W*H;
  depth=normalDepth=new Float32Array(n);mat=normalMat=new Uint8Array(n);base=normalBase=new Int32Array(n);
  reflection=normalReflection=new Int32Array(n);
  picture=ctx.createImageData(W,H);
  hw4=Math.ceil(W/4);hh4=Math.ceil(H/4);
  halo=new Float32Array(hw4*hh4);haloTmp=new Float32Array(hw4*hh4);
 }
 function optics(){
  hw=W*.5;hh=H*.5;fx=cam.projectionMatrix.elements[0]*hw;fy=cam.projectionMatrix.elements[5]*hh;
 }
 function geometry(age,reg,aa){
   if(aa){
    W*=2;H*=2;
    const n=W*H;
    depth=new Float32Array(n);mat=new Uint8Array(n);base=new Int32Array(n);reflection=new Int32Array(n);
   }
   optics();
   vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   frustum.setFromProjectionMatrix(vp);
   sky();
   const V=cam.matrixWorld.elements;
   // Mirrored mesh projection. Both passes retain real occlusion at any orbit elevation.
   mirrorLine=min(H,max(0,Math.ceil(hh-fy*V[9]/V[5])));
   if(mirrorLine<H)for(const m of models)draw(m,age,reg,true);
   reflection.set(base);
   depth.fill(0);mat.fill(255);
   for(let y=mirrorLine;y<H;y++){
    const d=(V[9]-(hh-y)/fy*V[5])/V[13];
    depth.fill(d,y*W,y*W+W);mat.fill(1,y*W,y*W+W);
   }
   mirrorLine=0;
   for(const m of models)draw(m,age,reg);
   if(aa){
    let dst=0;
    for(let y=0;y<H;y+=2)for(let i=y*W;i<(y+1)*W;i+=2,dst++){
     const a=base[i],b=base[i+1],d=base[i+W],e=base[i+W+1];
     const sum=(a&0xff00ff)+(b&0xff00ff)+(d&0xff00ff)+(e&0xff00ff);
     const green=(a&0xff00)+(b&0xff00)+(d&0xff00)+(e&0xff00);
     normalBase[dst]=((sum>>>2)&0xff00ff)|((green>>>2)&0xff00)|0xff000000;
     normalMat[dst]=mat[i+W+1];normalDepth[dst]=depth[i+W+1];
     normalReflection[dst]=reflection[i+W];
    }
    W/=2;H/=2;optics();
    depth=normalDepth;mat=normalMat;base=normalBase;reflection=normalReflection;
   }
   // A narrow vertical reflection kernel gives distant windows a soft, continuous streak.
   const blurRow=max(2,Math.round(H*.008)),margin=blurRow*W;
   const temp=new Int32Array(W*H);
   for(let j=margin;j<W*H-margin;j++){
    const a=reflection[j-margin],b=reflection[j],c=reflection[j+margin];
    const red=((a&0xff00ff)+((b&0xff00ff)<<1)+(c&0xff00ff))>>>2;
    const green=((a&0xff00)+((b&0xff00)<<1)+(c&0xff00))>>>2;
    temp[j]=(red&0xff00ff)|(green&0xff00)|0xff000000;
   }
   for(let j=margin+1;j<W*H-margin-1;j++){
    const a=temp[j-1],b=temp[j],c=temp[j+1];
    const red=((a&0xff00ff)+((b&0xff00ff)<<1)+(c&0xff00ff))>>>2;
    const green=((a&0xff00)+((b&0xff00)<<1)+(c&0xff00))>>>2;
    reflection[j]=(red&0xff00ff)|(green&0xff00)|0xff000000;
   }
   // Accumulate local light from visible windows and lamp flames only.
   halo.fill(0);
   for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
    const id=mat[i];
    if(id===9||id===22||id===13)halo[(y>>2)*hw4+(x>>2)]+=id===13?.27:.036;
   }
   for(let y=0,i=0;y<hh4;y++)for(let x=0;x<hw4;x++,i++){
    let s=0;for(let n=max(-4,-x);n<=min(4,hw4-1-x);n++)s+=halo[i+n]*(5-abs(n));
    haloTmp[i]=s*.04;
   }
   for(let y=0,i=0;y<hh4;y++)for(let x=0;x<hw4;x++,i++){
    let s=0;for(let n=max(-4,-y);n<=min(4,hh4-1-y);n++)s+=haloTmp[i+hw4*n]*(5-abs(n));
    halo[i]=s*.04;
   }
 }
 // Table-driven capillary waves. Long sparse reflections, fine wind shear, no full-frame drift.
 const lut=Float32Array.from({length:2048},(_,i)=>sin(i*Math.PI/1024));
 const wave=x=>lut[x&2047];
 return function paint(time){
  const age=c.age.value,reg=c.regrow?.value??100,sec=c.t.value,V=cam.matrixWorld.elements;
  const phase=age<5.45||reg<5.45;
  const stamp=[canvas.width,canvas.height,V[12].toFixed(3),V[13].toFixed(3),V[14].toFixed(3),V[9].toFixed(4)].join(':');
  if(stamp===key&&!phase&&time-last<.043)return;
  last=time;
  if(W!==canvas.width||H!==canvas.height){W=canvas.width;H=canvas.height;allocate()}
  if(phase||stamp!==key){
   geometry(age,reg,!phase&&max(W,H)>700&&W*H<=1228800);
   key=phase?'':stamp;
  }
  const out=new Int32Array(picture.data.buffer),hit=c.contact.value,imp=c.impulse.value,fp=c.force.value;
  const song=c.playing?.value||0;
  const waves=(t,d)=>ease((sec-t+.1)/.49)*(1-ease((sec-t-.59*d)/(.51*d)))*song;
  let west=waves(1.94,2.53),east=waves(4.51,2.6),main=waves(12.13,3.62),high=waves(8.42,3.72);
  const ripple=imp<3.7&&fp>.01,carry=waves(14.12,3.32),clock=time*312;
  const echo=(dx,dz,start,gain)=>{
    if(!gain)return 0;
    const d=sqrt(dx*dx+dz*dz)-(sec-start)*3.97;
    return gain*(ease(1-abs(d)*2.22)+.51*ease(1-abs(d+1.21)*1.34)+.52*ease(1-abs(d)*.77));
  };
  const first=waves(1.94,3.59),second=waves(4.505,3.59),third=waves(12.125,3.59);
  for(let y=0,i=0;y<H;y++){
   const v=(hh-y)/fy,wy=v*V[5]-V[9],dx=V[4]*v-V[8],dz=V[6]*v-V[10];
   const d=V[13]/max(.00001,-wy),depthMix=ease((d-16)/72);
   const m=(y>>2)*hw4,ny=(y/hh-1)**2;
   const line=y*690+clock*.36+159*wave(y*41-clock*.74),line2=y*366-clock+97*wave(y*31+clock*.82);
   const waterTone=.27+.5*exp(wy*4.3),spread=.0019*H*(.49+1.48*ease(-8*wy));
   for(let x=0;x<W;x++,i++){
    const color=base[i],id=mat[i];
    let r=color&255,g=(color>>>8)&255,b=(color>>>16)&255;
    if(id!==255){
     const u=(x-hw)/fx,t=id===1?d:1/depth[i];
     const px=V[12]+(V[0]*u+dx)*t,py=V[13]+wy*t,pz=V[14]+(V[2]*u+dz)*t;
     let shock=0,displace=0;
     if(ripple){
      const a=px-hit.x,f=py-hit.y,z=pz-hit.z,rho=sqrt(a*a+f*f+z*z);
      const delta=imp-.148*rho;
      if(delta>0&&delta<1.48){
       const h=fp*ease(delta/.23)*(1-ease((delta-.19)/1.23))/(1+.19*rho);
       displace=h*wave(5000*delta);
       shock=h*(.63+.37*wave(5000*delta));
      }
     }
     if(id===1){
      const echoLight=echo(px+6.8,pz-8.4,1.94,first)+echo(px-7.6,pz+3.,4.505,second)+echo(px+2.5,pz+8.9,12.125,third);
      const wind=wave(line+6*x+175*wave(x*18+y*41+clock*.67))+.72*wave(line2+11*x+130*wave(x*9+y*17-clock*.53));
      const mx=max(0,min(W-1,x+Math.round(.42*spread*wind))),my=max(1,min(H-2,y+Math.round(spread*(wind+1.85*displace+1.45*echoLight))));
      const j=my*W+mx,q=reflection[j],a=reflection[j-W],k=reflection[j+W];
      const sr=(q&255)*.56+((a&255)+(k&255))*.22;
      const sg=((q>>8)&255)*.56+(((a>>8)&255)+((k>>8)&255))*.22;
      const sb=((q>>16)&255)*.56+(((a>>16)&255)+((k>>16)&255))*.22;
      const glint=max(0,sr-sb*.78)*(1.02+.19*wave(line*.56+x*16));
      const light=waterTone+.024*wind;
      r=3+sr*light*.74+glint*.42+depthMix*14;
      g=17+sg*light*.84+glint*.25+depthMix*23;
      b=59+sb*light*.76+depthMix*15;
      const strength=carry*ease(1-abs(pz+5-(sec-14.12)*4.1)*.19)*ease(1-abs(px)*.12);
      const lace=.5+.5*wave(px*249+pz*318+clock*.27+360*wave(px*93-pz*58-clock*.3));
      const gleam=clip((wind-.56)*1.17)*clip(.26+.55*wave(49*y+4*x+clock*.45))*lace;
      const tint=ease(-wy*1.7)*wave(px*36-pz*63-clock*.09+230*lace);
      g+=tint*3;b+=tint*8;
      const pulse=echoLight*(.135+.055*wind+.28*lace)*ease(lace*1.58);
      r+=21*strength+16*pulse+6*gleam;g+=63*strength+72*pulse+19*gleam;b+=74*strength+112*pulse+29*gleam;
      const haze=ease((d-66)/142);
      r+=(104-r)*haze;g+=(178-g)*haze;b+=(243-b)*haze;
     }else if(id===0){
      const tx=px/1.597,tz=pz/1.71;
      if(abs(tx-Math.round(tx))<.011||abs(tz-Math.round(tz))<.011){r+=6;g+=13;b+=19}
      const grain=wave(450*px+390*pz+290*wave(860*px-pz*251));g+=grain*6;b+=grain*11;
      const s=reflection[i],k=.19*ease(1+wy*1.5);
      r+=((s&255)-r)*k;g+=(((s>>8)&255)-g)*k;b+=(((s>>16)&255)-b)*k;
     }else{
      const mist=.34*ease((t-19)/48)*ease(1.06-max(0,py-.18)*.23);
      r+=(105-r)*mist;g+=(177-g)*mist;b+=(248-b)*mist;
      if(id===17||id===16||id===23||id===24){
       const swell=waves((px<0?.61:3.96)+py*.206,2.6)+.45*high;
       const hum=(.11*wave(.64*clock+37*y+8*x)+.035+swell)*(.68+.26*wave(104*px-133*py+clock*.72));
       const pulse=hum*(id===16?.25:.91);
       r+=19*pulse;g+=69*pulse;b+=73*pulse;
      }
      if(id===12||id===13||id===5){
       const hum=(px<0?west:east)*.82+.08*wave(.48*clock+12*y);
       r+=hum*35;g+=hum*28;b+=hum*15;
      }
      if(id===9||id===22){const shine=px>15?high:main;r+=shine*15;g+=shine*35;b+=shine*52}
     }
     const fall=id===1?.43+.32*wave(px*178+pz*134+wave(pz*112)*540):1;r+=29*shock*fall;g+=92*shock*fall;b+=125*shock*fall;
    }
    const glow=halo[m+(x>>2)]*(1+.37*main+.22*(x<hw?west:east));
    const edge=(x/hw-1)**2+ny;
    const tone=1.03-.088*edge;
    out[i]=rgb((r+glow*148)*tone,(g+glow*93)*tone,(b+glow*42)*tone*1.022);
   }
  }
  ctx.putImageData(picture,0,0);
 };
}


