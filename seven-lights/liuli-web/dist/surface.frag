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
 bool water=id==1;
 vec2 a=P.xz;
 float k=water?1.:0.;
 float moist=fb(a*.44);
 float grain=.54*fb(3.7*a)+.46*moist;
 vec2 uv=gl_FragCoord.xy/res.xy;
 uv.y=1.-uv.y;
 float waves=sin(a.y*16.+time*1.15+sin(a.x*4.3+time*.87)+4.*grain)+.64*sin(a.y*10.21+4.*a.x-1.4*time+moist*3.);
 float r=length(P.xz-contact.xz);
 float hit=impulse-.16*r;
 float after=smoothstep(0.,.18,hit)*(1.-smoothstep(.12,1.13,hit))*force*exp(-.16*r);
 uv+=vec2(.0012,.0048)*after*sin(13.*hit);
 uv+=k*vec2(.0022,.0098)*waves;
 uv+=vec2(moist-.48,grain-.5)*mix(.002,.021,k);
 vec2 g=a/vec2(1.596,1.73);
 float unique=hash(floor(g));
 float edge=max(grid(g.x,.0023),grid(g.y,.0023));
 float glow=max(grid(g.x-.008,.0016),grid(g.y-.009,.0016));
 float facet=max(grid(g.x-.016,.018),grid(g.y-.016,.018));
 float border=1.-smoothstep(.0,.11,abs(abs(a.x)-4.27)-.32);
 float edgeLight=pow(sat(.5+.52*cos(27.*a.x)*cos(27.*a.y)),5.)*border;
 vec3 blue=vec3(.031,.111,.302)+vec3(.018,.095,.225)*(moist+grain+.34*unique)+vec3(.041,.151,.21)*border;
 blue+=pow(max(0.,grain+.33*moist-.38),2.)*vec3(.084,.36,.78);
 blue*=.72+.28*sh;
 if(!water){
   blue*=1.-.32*edge;blue+=vec3(.092,.23,.35)*(glow*.49+facet*.061+edgeLight*.82);
   blue+=vec3(.73,.62,.34)*pow(sat(.5+.59*sin(a.x*9.2+a.y*4.))*border,4.)*.32;
 }else blue=vec3(.019,.074,.179)+.021*waves;
 float dif=.00073+.0017*smoothstep(.16,.6,V.y);
 vec3 refl=texture2D(mirrored,uv).rgb*.42;
 for(int i=0;i<6;i++){
   float z=float(i)*2.39996;refl+=texture2D(mirrored,uv+vec2(cos(z),1.77*sin(z))*dif*(1.+.3*float(i))).rgb*.096667;
 }
 float f=pow(sat(1.-V.y),3.);
 vec3 col=mix(blue,refl,(water?.59:.22)+f*.38);
 float arrive=breath(14.135,3.02);
 float path=bell(a.x,3.5)*bell(a.y+5.-(t-14.12)*4.1,3.58);
 col+=vec3(.081,.246,.335)*path*arrive*(.39+.62*grain);
 float point=bell(a.x+7.15,1.38)*breath(1.94,2.43)+bell(a.x-7.15,1.49)*breath(4.505,2.66);
 col+=point*bell(a.y-1.,4.4)*vec3(.19,.242,.30);
 float band=bell(abs(a.x)-5.56,.75)*bell(a.y-3.6,4.8);
 col+=vec3(.13,.43,.65)*band*pow(sat(.41+.48*waves),4.)*(.1+.41*breath(8.255,2.91));
 return col+vec3(.117,.439,.71)*after*(.42+.38*grain+.2*cos(17.3*hit));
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
 if(id==0||id==1)c=floorColor(V,sh);
 if(id==2){
  float u=breath(8.14+.035*P.z,3.77);
  c=tint*(.63+.22*fr+.07*sin(5.*P.z))+vec3(.068,.217,.26)*u;}
 if(id==3){
  float u=bell(1.56*(t-8.26)+.21*P.z,1.36);
  c=vec3(.771,.611,.356)*(.69+.26*rim)+u*vec3(.3,.26,.17);}
 if(id==4)c+=vec3(.044,.084,.126)*pow(rim,5.);
 if(id==5||id==12||id==14){
  float shine=.51+.213*rim+.22*nd+.28*fr+.44*spec;
  c=tint*shine*vec3(.98,.99,1.17)+vec3(.006,.031,.076);
  if(id==12)c+=lamp*vec3(.22,.168,.093);
 }
 if(id==9||id==22||id==13){
  float warm=.57+.067*sin(3.*P.x+P.y+5.*P.z);
  float of=abs(P.x)<11.62&&P.z< -9.?hall:P.x>10.&&P.y>5.?high:lamp*.48;
  c=mix(vec3(.34,.51,.715),vec3(1.,.799,.49),warm+.41*of)*(.91+.17*of+.082*rim);
  if(id==13)c=mix(vec3(.955,.674,.302),vec3(1.65,1.38,.95),.27+lamp*(.65+.094*beat));
  if(id==22)c=vec3(.84,.69,.54)+.21*of;
 }
 if(id==10||id==11){c+=vec3(.02,.041,.12)*(.61+.22*rim);c+=high*.25*vec3(.19,.34,.52)*smoothstep(8.,16.,P.y);}
 if(id==15)c=mix(c,vec3(.767,.878,1.),.37);
 if(id==11 ||id==10) {
  c+=H*.33*bell(P.x+1.4,3.6)*bell(P.y-7.5,1.47);
  c*=.79+.17*nd+.13*rim;
 }
 if(id==7||id==6||id==8||id==21){c*=.65+.24*sh;}
 if(id==9){
  if(abs(P.x)<10.&&P.z< -8.){
   c=vec3(1.,.778,.456)*(.854+.32*hall+.13*rim);
   if(abs(P.x)<1.24)c=mix(c,vec3(.26,.55,.817),.7);
  }else c*=1.22;
 }
 if(id==12||id==14||id==5){c*=.62+.23*sh+.31*rim+.31*spec;}
 if(id==13){c+=vec3(.76,.56,.25)*lamp;}
 
 if(id==16||id==17||id==18){
   float h=fb(P.xy*2.+P.z);
   float g=.5+.5*sin(29.*P.x-11.*P.y+6.*P.z+h*16.);
   float key=side<0.?.605:3.96;
   float q=breath(key+.206*P.y,2.6)+.48*breath(8.255+.096*P.y+.18*side,2.31);
   float shade=.61+.39*sh;
   q+=.83*bell(age-.37-.35*P.y,.69);if(id==16){
    c=vec3(.009,.047,.221)+vec3(.021,.098,.244)*pow(g,6.)+.05*H*bounce;
    c+=vec3(.16,.314,.71)*(fr*.96+spec*.95+.54*h*rim);
    c+=vec3(.48,.41,.22)*pow(g,12.)*pow(rim,4.)*.63;
    c+=vec3(.064,.235,.375)*q*pow(g,2.);c+=H*.21*pow(fr,2.);
   } else if(id==17) {
    c=mix(vec3(.025,.175,.467),vec3(.183,.752,.988),sat(nd*.38+spec+.22*g+fr+.18*rim))*shade;
    c+=H*(.29*fr+.46*spec+.12*pow(g,2.));
    c+=vec3(.114,.411,.497)*q*(.62+.4*rim+.16*energy);
   } else c+=vec3(.01,.083,.192)*pow(g,3.);
 }
 if(id==19)c=tint*(.82+.22*sin(12.*P.x+2.1*P.y));
 if(id==21)c=mix(c,vec3(.1,.16,.309),.29);
 float fog=smoothstep(11.,82.,dist);
 float ground=exp(-.63*max(0.,P.y-1.))*smoothstep(19.,56.,dist);
 float air=min(.64,fog*.39+ground*.17);
 c=mix(c,vec3(.227,.411,.773)+vec3(.076,.104,.14)*sat(1.-P.y*.083),air);
 float reach=length(P-contact);
 float delay=impulse-.137*reach;
 float ring=bell(delay-.28,.255)*smoothstep(0.,.23,delay);
 float ray=dot(normalize(P.xz-contact.xz+vec2(.01)),push)*.25;
 if(id>1)c+=vec3(.14,.48,.73)*force*(.74+ray)*exp(-.19*reach)*ring;
 if(id==13)c*=.90+.088*sin(time*2.7+P.z*6.+P.x*4.);
 if(id==16||id==17)c*=.68+.32*smoothstep(.0,1.73,age-.18*P.y);
 gl_FragColor=vec4(c,1.);
}
