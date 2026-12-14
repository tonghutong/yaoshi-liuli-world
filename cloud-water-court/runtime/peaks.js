// Single continuous, periodic mountain panorama. The sky stays at optical infinity.
export function mountains(T,sc,sky){
 sky.wrapS=T.RepeatWrapping;
 const u={value:0};
 const dome=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({
 uniforms:{horizon:{value:sky},age:u},side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;void main(){
  ray=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;
 }`,
 fragmentShader:`varying vec3 ray;uniform sampler2D horizon;uniform float age;
 float hash(vec2 p){vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
 void main(){
  vec3 dir=normalize(ray);float h=degrees(asin(clamp(dir.y,-1.,1.)));
  float phi=(atan(dir.x,-dir.z)-.119)*.15915494+.5;
  vec2 uv=vec2(phi,(h+10.)/60.);
  vec3 col=texture2D(horizon,uv).rgb;
  col+=vec3(.002,.056,.073)*exp(-pow((h-4.)*(h-4.)*.014,.92));
  col=mix(col,vec3(.008,.021,.115),smoothstep(39.,82.,h));
  col=mix(vec3(.437,.77,1.),col,smoothstep(.0,2.6,h));
  vec2 seed=vec2(phi*650.,h*1.8);float p=hash(floor(seed));
  vec2 offset=fract(seed)-.18-.64*vec2(hash(floor(seed)+4.),hash(floor(seed)+1.));
  float dust=exp(-dot(offset,offset)*83.)*smoothstep(.93,.999,p)*smoothstep(9.,24.,h);
  col+=vec3(.44,.58,.71)*dust*(.84+.14*sin(p*900.+age*.72));
  gl_FragColor=vec4(col,1.);
 }`
 }));dome.frustumCulled=false;dome.renderOrder=-8;sc.add(dome);return time=>u.value=time;
}
