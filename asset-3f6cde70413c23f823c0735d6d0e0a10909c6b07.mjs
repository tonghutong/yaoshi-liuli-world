import fs from 'node:fs';import * as T from './vendor/three.mjs';
 const PI=Math.PI, sin=Math.sin,cos=Math.cos,V=(x,y,z)=>new T.Vector3(x,y,z);
 let seed=128201,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const P=[],UV=[],I=[],norm=[];
 function vert(p,u,v,type,variation,n) {
   let i=P.length/3;P.push(p.x,p.y,p.z);UV.push(u,v,type,variation);norm.push(n.x,n.y,n.z);return i;
 }
 function patch(a,b,c,d){I.push(a,b,c,b,d,c)}
 function stem(points,begin,end,detail,steps,rough=1){
   let curve=new T.CatmullRomCurve3(points),phase=rnd()*6.28;
   let side=V(0,0,1);
   const res=detail+1;
   for(let j=0;j<=steps;j++){
     let t=j/steps,p=curve.getPoint(t),d=curve.getTangent(t).normalize();
     let right=d.clone().cross(side).normalize();side=right.clone().cross(d).normalize();
     let radius=end+(begin-end)*Math.pow(1-t,.87);
     for(let i=0;i<=detail;i++){
       let a=PI*2*i/detail,spin=a+t*1.9+phase;
       let k=1.+rough*(.126*sin(4*spin+sin(5*t))+.077*sin(7*spin+t*4)+.08*cos(3*spin));
       let da=a+rough*(.32*cos(4*spin+sin(5*t))+.17*cos(7*spin+t*4));
       let point=p.clone().addScaledVector(side,radius*k*cos(a)).addScaledVector(right,radius*k*sin(a));
       let n=side.clone().multiplyScalar(cos(da)).addScaledVector(right,sin(da));
       let q=vert(point,i/detail,t,0,phase,n);
       if(j&&i)patch(q-res-1,q-res,q-1,q);
     }
   }
   return curve;
 }
 function leaf(start,dir,size,kind=1,twist=0){
   let fw=dir.clone().normalize(),ax=fw.clone().cross(V(.21,.37,1)).normalize().applyAxisAngle(fw,twist);
   let face=ax.clone().cross(fw).normalize();
   let bend=.13+rnd()*.28,phase=rnd()*6.283,sides=3,steps=kind==1?4:3;
   let breadth=kind==1?.107+rnd()*.115:.054+rnd()*.064;
   for(let j=0;j<=steps;j++){
     let u=j/steps,profile=Math.pow(Math.max(.009,sin(PI*u)),.86)*(1.13-.24*u);
     for(let k=0;k<=sides;k++){
       let v=2*k/sides-1;
       let p=start.clone().addScaledVector(fw,u*size).addScaledVector(ax,size*(v*breadth*profile+.072*sin(PI*u)));
       p.addScaledVector(face,size*(.092*sin(PI*u)-.26*breadth*profile*Math.abs(v)+v*.046*sin(PI*u*2)));
       p.y+=size*bend*u*(1-u)*1.22;
       let n=face.clone().addScaledVector(ax,.46*v+.18*sin(2*PI*u+phase)).addScaledVector(fw,-.33*cos(PI*u)).normalize();
       let q=vert(p,u,v,kind,phase,n);
       if(k&&j)patch(q-sides-2,q-sides-1,q-1,q);
     }
   }
 }
 const rockGeometry=new T.IcosahedronGeometry(1,0);
 function jewel(p,x,y,z){
   let phase=rnd()*6.28;
   function vec(k){return new T.Vector3().fromBufferAttribute(rockGeometry.attributes.position,k).multiply(V(x,y,z)).applyAxisAngle(V(0,1,0),phase).applyAxisAngle(V(0,0,1),.27*sin(phase*2)).add(p)}
   for(let j=0;j<60;j+=3){
     let a=vec(j),b=vec(j+1),c=vec(j+2),n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
     I.push(vert(a,0,0,2,phase,n),vert(b,1,0,2,phase,n),vert(c,0,1,2,phase,n));
   }
 }
 function tree(x,z,dir,S,phase) {
   const X=(a,b,c)=>V(x+a*dir*S,b*S,z+c*S);
   jewel(X(0,.17,0),1.24*S,.61*S,1.15*S);
   for(let j=0;j<19;j++){
     let angle=j*2.4,dist=.56+1.13*rnd(),w=.3+.5*rnd(),h=.13+.64*rnd()*(1.68-dist*.69);
     let p=X(dist*cos(angle),.012,dist*sin(angle));
     jewel(p,w*S,h*S,w*.82*S);
     if(j%2===1)for(let k=0;k<7;k++){
       let f=k*2.4;
       leaf(p.clone().add(V(0,h*S*.58,0)), V(cos(f),.38+1.54*rnd(),sin(f)),(.22+rnd()*.55)*S,3,rnd()*2.2-1.1);
     }
   }
   let L=.55+.36*sin(phase),u=.3*cos(phase);
   let base=[X(-.24,.22,0),X(.36*L,.94,u),X(-.22+.25*sin(phase),1.62,.13),X(.15+.47*L,2.30,-.15),X(.14,.9*L+2.55,-.1),X(.38+.27*L,3.42,.16),X(1.28,3.38+.6*L,.22),X(1.78,3.63,.38)];
   let trunk=stem(base,.42*S,.032*S,22,43);
   for(let j=0;j<5;j++){
     let f=j*1.256+phase,root=[];
     for(let k=0;k<=14;k++){
       let t=k/14,r=.028+.25*t+1.11*Math.pow(t,7);
       let p=trunk.getPoint(.63*(1-t));
       root.push(p.add(V(r*cos(f+6*t)*S,.06*S*sin(4*t),r*sin(f+6*t)*S)));
     }
     stem(root,.045*S,.107*S,5,12,.6);
   }
   for(let j=0;j<8;j++){
     let angle=j*2.4+phase;
     let baseT=.454+.063*j;
     let p=trunk.getPoint(baseT);
     let aim=(j===0?.68:j===2?.96:j===6?1.05:cos(angle)),len=(1.6+rnd()*.92)*S;
     if(aim>.6&&j>3)len*=.91;
     let sideward=dir*aim;
     let h=(j===0?.89:j===2?.46:.22+.75*rnd())*S;
     let run=V(sideward*len,h,sin(angle)*len*.62);
     let points=[p];
     for(let k=1;k<=5;k++){
       let f=k/5;
       points.push(p.clone().addScaledVector(run,f).add(V(.13*sin(12*f+phase)*S,.18*sin(5*f)*S+.10*S*sin(2.6*k+phase),.17*sin(7*f+phase)*S)));
     }
     let limb=stem(points,.139*S*(1-.34*baseT),.011*S,7,13);
     let count=j===0?9:6;
     for(let b=0;b<count;b++){
       let f=.31+.68*(b+.31*rnd())/count,o=limb.getPoint(f),sigma=b%2===0?1:-1;
       let inc=V(.28*dir*aim+sigma*.31,(b%3===0?.33:-.35)-.28*rnd(),sigma*.42).multiplyScalar(S);
       let start=o.clone().addScaledVector(inc,.5);start.y+=.12*S;
       let tip=o.clone().add(inc);
       let twig=stem([o,start,tip],.024*S,.0045*S,4,4,.22);
       for(let k=0;k<7;k++){
         let v=(k+2)/8,at=twig.getPoint(v),sg=k%2===0?1:-1;
         let fwd=k===6?inc:V(inc.x*.95+sg*.54,-.4-rnd()*.73,inc.z*.71+sg*.28);
         leaf(at,fwd,(.154+.204*rnd())*S,1,(rnd()-.5)*1.68);
       }
     }
   }
 }

let forest=[];
for(let phase of [1.81,4.52,3.38]) {
 P.length=0;UV.length=0;I.length=0;norm.length=0;tree(0,0,1,1,phase);
 let leaves=[],stems=[],rocks=[],veins=[];
 for(let j=0;j<I.length;j+=3){let type=UV[I[j]*4+2];(type===0?stems:type===2?rocks:leaves).push(I.slice(j,j+3))}
 forest.push([Array.from({length:P.length/3},(_,i)=>[P[3*i],-P[3*i+2],P[3*i+1]]),stems,leaves,rocks]);
}
fs.writeFileSync('check/trees.json',JSON.stringify(forest,(_,x)=>typeof x==='number'?Math.round(x*1e5)/1e5:x));
