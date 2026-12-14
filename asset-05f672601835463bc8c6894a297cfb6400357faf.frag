varying vec3 N,P;
varying vec4 Q;
uniform vec2 res;uniform sampler2D mirrored,depthTex;
uniform float t,beat,energy,reverseView;
uniform int id;
uniform vec3 tint,contact;
uniform float impulse,force,age,time,regrow,playing;
uniform vec2 push;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float bell(float x,float k){return exp(-sq(x/k));}
float breath(float at,float d){return playing*smoothstep(-.15,.47,t-at)*(1.-smoothstep(d*.4,d,t-at));}
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float nz(vec2 x){
 vec2 f=fract(x),p=floor(x);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
float fb(vec2 p){float a=.52,n=0.;for(int i=0;i<4;i++){n+=nz(p)*a;p=mat2(1.75,1.03,-1.04,1.75)*p+.3;a*=.52;}return n;}
float vis(){
 vec3 p=Q.xyz/Q.w*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.498)return 1.;
 float d=p.z-.00121,s=0.;
 for(int i=0;i<4;i++){
   vec2 k=vec2(float(i%2),float(i/2))-.5;
   s+=smoothstep(-.00068,.00035,texture2D(depthTex,p.xy+k*.00059).x-d);
 }
 return s*.25;
}
float grid(float x,float w){float v=abs(fract(x+.5)-.5);return 1.-smoothstep(w,w+max(.00021,fwidth(x)*.81),v);}
vec3 floorColor(vec3 V,float sh){
 vec2 a=P.xz;
 float r=length(a-contact.xz);
 float hit=impulse-.176*r;
 float after=smoothstep(0.,.17,hit)*(1.-smoothstep(.14,1.64,hit))*force*exp(-.166*r);
 float moist=fb(a*.36);
 vec2 uv=gl_FragCoord.xy/res.xy;uv.y=1.-uv.y;
 if(id==0){
  vec2 g=a/vec2(1.41,1.47);g.x+=floor(g.y)*.5;
  float seam=max(grid(g.x,.0015),grid(g.y,.0015));
  vec3 blue=vec3(.023,.131,.324)+vec3(.058,.221,.335)*(moist+.18*hash(floor(g)));
  blue*=.67+.33*sh-.196*seam;
  blue+=vec3(.055,.184,.225)*after;
  return blue+vec3(.085,.201,.257)*breath(8.255+.06*a.x,2.9)*(.7+.22*energy);
 }
 float rough=fb(vec2(a.x*.95,a.y*3.88)+vec2(.11,-.126)*time);
 float wave=sin(a.y*8.82+time*.88+a.x*.53+rough*12.3+moist*5.1)+.45*sin(a.y*3.7+1.8*a.x-.913*time+moist*8.);
 float glint=.5+.5*wave;
 float shear=(rough-.5)*.017+.00125*wave;
 float wind=(moist-.5)*.007;
 float attenuation=1.-smoothstep(27.,124.,length(P-cameraPosition));
 float s=1.-smoothstep(.17,.96,V.y);
 float echo=0.;
 for(int i=0;i<3;i++){
  float start=i==0?1.94:i==1?4.505:12.125;
  vec2 pt=i==0?vec2(-6.8,8.4):i==1?vec2(7.6,-3.):vec2(-2.5,-8.9);
  float dt=t-start;
  float d=distance(a,pt)-dt*3.97;
  echo+=smoothstep(.33,.8,moist+.168*rough)*breath(start,3.59)*(bell(d,.32)+.52*bell(d+1.21,.55)+.53*bell(d,.98));
 }
 vec2 offset=vec2(.27*shear+.32*wind,1.76*shear+wind+.011*echo+.019*after*sin(13.*hit));
 uv+=offset*(.72+.41*s)*attenuation;
 float dia=.005+.011*rough+.0017*(1.-s);
 vec3 refl=texture2D(mirrored,uv).rgb*.28;
 for(int i=1;i<=4;i++){
  vec2 dd=vec2(.072*cos(5.*float(i)),float(i))*dia;
  refl+=.09*(texture2D(mirrored,uv+dd).rgb+texture2D(mirrored,uv-dd).rgb);
 }
 float glitter=pow(sat(glint*.7+.41*rough),10.)*pow(sat(moist+.13),3.);
 vec3 blue=mix(vec3(.003,.034,.177),vec3(.009,.166,.46),.27*rough+.32*moist+.048*glint);
 vec3 c=mix(blue,refl,.125+.69*exp(-V.y*5.4));
 vec2 rd=normalize(P.xz-cameraPosition.xz);
 vec2 lampPos[4];lampPos[0]=vec2(-5.7,-25.);lampPos[1]=vec2(26.52,-47.);lampPos[2]=vec2(-14.8,-20.);lampPos[3]=vec2(2.75,-20.);
 for(int j=0;j<4;j++){
  vec2 ray=lampPos[j]-cameraPosition.xz;
  float lateral=rd.x*ray.y-rd.y*ray.x+shear*64.;
  float weight=(j==1?.46:.314)*bell(lateral,.65+rough)*smoothstep(.84,.99,dot(rd,normalize(ray)))*exp(-V.y*(j==1?5.5:8.))*smoothstep(.5,4.,length(ray)-length(cameraPosition.xz-a));
  c+=vec3(1.,.628,.242)*weight*(.34+.74*rough+.16*glint);
 }
 c+=vec3(.008,.102,.225)*exp(-V.y*7.8);
 c+=vec3(.07,.22,.372)*glitter*.25*attenuation;
 c+=vec3(.042,.238,.389)*echo*(.23+.45*rough+.21*energy);
 c+=vec3(.09,.47,.72)*after*(.53+.38*rough+.25*cos(17.*hit));
 return mix(c,vec3(.437,.77,1.),smoothstep(67.,232.,length(cameraPosition-P)));
}
void main(){
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 vec3 L=normalize(vec3(-.51,.79,-.36));
 float sh=vis(),nd=sat(dot(n,L)),fr=pow(sat(1.-dot(n,V)),2.6);
 float spec=pow(sat(dot(n,normalize(V+L))),28.);
 float bounce=sat(.54+.46*dot(n,normalize(vec3(.6,.55,.66))));
 float rim=sat(.51+.48*sin(2.52*P.y+2.13*P.x+4.54*P.z));
 float dist=length(cameraPosition-P);
 vec3 H=vec3(.69,.866,1.);
 vec3 c=tint*(.49+.22*bounce+.39*nd*sh+.16*sh)+(.065*fr+.19*spec)*H;
 float side=P.x<0.?-1.:1.;
 float lt=side<0.?1.935:4.505;
 float shift=P.x<0.?0.:.65;float lamp=breath(lt+.14*(P.y-2.),2.52);
 float lit=impulse-.17*abs(contact.y-P.y);
 float press=smoothstep(.0,.22,lit)*(1.-smoothstep(.36,2.59,lit))*force;
 lamp+=press*bell(P.x-contact.x,2.1)*bell(P.z-contact.z,1.29);
 lamp+=.5*bell(age-1.25-.22*P.y-shift,.66);
 float hall=breath(12.125+.042*abs(P.x),4.07);
 float high=breath(8.255+P.y*.17,3.75);
 if(id==0||id==1){gl_FragColor=vec4(floorColor(V,sh),1.);return;}
 if(id==2){
  float u=breath(8.14+.035*P.z,3.77);
  c=tint*(.63+.22*fr+.07*sin(5.*P.z))+vec3(.068,.217,.26)*u;}
 if(id==3){
  float u=bell(1.56*(t-8.26)+.21*P.z,1.36);
  c=vec3(.771,.611,.356)*(.69+.26*rim)+u*vec3(.3,.26,.17);}
 if(id==4)c=tint*vec3(.72,.97,1.)*(.51+.22*nd+.16*sh+.22*fr)+vec3(.029,.09,.13)*pow(rim,5.);
 if(id==5||id==12||id==14){
  float shine=.51+.213*rim+.22*nd+.28*fr+.44*spec;
  c=tint*shine*vec3(.98,.99,1.17)+vec3(.006,.031,.076);
  if(id==12)c+=lamp*vec3(.22,.168,.093);
 }
 if(id==9||id==22||id==13){
  float of=abs(P.x+4.)<11.9&&P.z< -10.?hall:P.x>14.&&P.y>5.?high:lamp*.5;
  float wHall=bell(P.x+5.9,10.)*bell(P.z+25.,3.44);
  float wTower=bell(P.x-26.52,5.37)*bell(P.z+47.,6.37);
  float bay=.5+.5*sin(floor(P.x*.78)+floor(P.z*.87)*3.4);
  float bright=.494+.092*rim+.131*of+.173*bay+.345*wHall+.257*wTower;
  c=mix(vec3(1.084,.699,.34),vec3(1.01,.874,.628),.29+nd*.32+of*.28)*bright;
  if(id==13)c=vec3(1.06,.732,.395)*(1.11+lamp*(.5+.06*beat));
  if(id==22)c=vec3(1.,.831,.6)*(.95+.25*of);
 }
 if(id==10||id==11){
  float glaze=.52+.22*nd+.19*sh+.083*rim;
  c=tint*glaze*vec3(.54,1.16,1.23)+H*(.084*fr+.043*spec);
  c+=vec3(.011,.061,.105)*smoothstep(5.,20.,P.y);c+=high*vec3(.049,.145,.223)*smoothstep(8.,16.,P.y);
 }
 if(id==15)c=mix(c,vec3(.62,.83,1.),.29);
 if(id==7||id==6||id==8||id==21){
  c*=.88+.28*sh;c+=vec3(.21,.112,.028)*bell(P.y-3.21,1.56)*pow(rim,3.);
 }
 if(id==12||id==14||id==5){c*=.61+.24*sh+.26*rim+.28*spec;}
 if(id==16||id==17||id==18||id==23||id==24){
   vec3 R=reflect(-V,n);
   float h=fb(P.xy*.67+P.z);
   float rake=pow(sat(1.-abs(R.y-.27)*1.93),4.);
   float key=side<0.?.605:3.96;
   float q=breath(key+.153*P.y+.07*(P.x+8.),2.6)+.48*breath(8.255+.096*P.y+.18*side,2.31);
   float shade=.69+.31*sh;
   q+=.42*bell(age-.37-.35*P.y,.69);
   if(id==16){
    c=vec3(.014,.052,.191)+vec3(.036,.123,.29)*(rake*.91+nd*.43+h*.36);
    c+=vec3(.14,.325,.68)*(fr*.91+spec*.96+.17*h*rim);
    c+=vec3(.012,.116,.255)*q+H*.26*pow(fr,2.);
    float fiber=sin(25.*(h+.212*R.y+.092*R.x)+P.y*1.35)*.5+.5;
    c+=vec3(.026,.168,.449)*pow(fiber,6.)*(.26+nd+.37*rake);
    c+=vec3(.48,.48,.328)*pow(fiber,16.)*pow(rake,2.)*.74;
   }else if(id==17){
    c=mix(vec3(.018,.126,.353),vec3(.12,.729,.814),sat(nd*.56+spec+.36*rake+.43*fr+.18*rim+.27))*shade;
    c+=H*(.16*fr*nd+.44*spec+.13*pow(rake,3.));
    c+=vec3(.091,.331,.399)*q*(.43+.37*rim+.16*energy);
   }else if(id==23)c=mix(vec3(.041,.152,.394),vec3(.71,.796,.907),sat(1.3*spec+.38*fr+.41*rake+.05*rim))*(1.13+.45*q);
   else if(id==24)c=vec3(.44,.776,.895)*(.58+.38*fr+.31*nd+.52*q);
   else c=vec3(.018,.059,.136)+vec3(.039,.161,.347)*(.39*h+.72*nd+.41*fr+.4*rake);
 }
 if(id==19)c=tint*(.82+.22*sin(12.*P.x+2.1*P.y));
 if(id==21)c=mix(c,vec3(.1,.16,.309),.29);
 if(id==15&&P.z>32.)c*=vec3(.45,.72,.87);
 if(id==5&&P.y>5.){c+=vec3(.33,.191,.034)*(.82+.28*high);}
 if((id==9||id==22)&&P.x>19.&&P.z<-40.) c+=vec3(.036,.014,.001)*smoothstep(6.,14.,P.y);
 if(id==11||id==10){
  c+=vec3(.009,.072,.09)*smoothstep(15.,65.,dist)*pow(sat(1.-abs(n.y)),1.55);}
 float fog=smoothstep(14.,86.,dist);
 float ground=exp(-.47*max(0.,P.y-.36))*smoothstep(22.,64.,dist);
 float mist=bell(P.y-.82,1.9)*smoothstep(33.,71.,dist);
 float air=min(.74,fog*.294+ground*.33+mist*.14);
 if(id==9||id==13||id==22||id==5)air*=.55;
 c=mix(c,vec3(.188,.504,.9)+vec3(.246,.267,.099)*sat(1.-P.y*.083),air);
 if(id>1&&id!=9&&id!=13&&id!=22){
  float hallGlow=bell(P.x+5.62,9.52)*bell(P.z+25.31,2.73)*bell(P.y-2.85,1.85);
  float towerGlow=bell(P.x-26.52,4.97)*bell(P.z+46.31,5.96)*(.6+.4*cos((P.y-3.64)*1.848));
  c+=vec3(.266,.127,.022)*(hallGlow*(.62+.32*hall)+towerGlow*(.52+.19*high));
  c+=vec3(.006,.079,.135)*sh*smoothstep(22.,62.,dist);
 }
 float reach=length(P-contact);
 float delay=impulse-.137*reach;
 float ring=bell(delay-.28,.255)*smoothstep(0.,.23,delay);
 float ray=dot(normalize(P.xz-contact.xz+vec2(.01)),push)*.25;
 if(id>1)c+=vec3(.14,.48,.73)*force*(.74+ray)*exp(-.19*reach)*ring;
 if(id==13)c*=.90+.088*sin(time*2.7+P.z*6.+P.x*4.);
 if(id==16||id==17||id==23||id==24)c*=.82+.18*smoothstep(.0,1.73,age-.18*P.y);
 gl_FragColor=vec4(c,1.);
}

