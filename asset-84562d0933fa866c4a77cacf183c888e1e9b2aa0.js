// Concentric mountain folds, viewed from either the main or reflected camera.
// The silhouette, foreground rock faces and cloud strata are all procedural.
export function mountains(T, sc) {
  const tau=2*Math.PI, {sin,cos,exp,floor}=Math;
  const phase={value:0};
  const world=new T.Group();
  world.name='绀岭 · 云海';
  sc.add(world);
  const glsl=`
    uniform float windTime;
    float rand01(vec2 p) {
      vec3 f=fract(p.xyx*vec3(.11369,.13787,.12991));
      f+=dot(f,f.yzx+19.19);
      return fract((f.x+f.y)*f.z);
    }
    float cloudNoise(vec2 xy) {
      vec2 v=floor(xy), f=fract(xy); f=f*f*(3.-2.*f);
      return mix(mix(rand01(v),rand01(v+vec2(1,0)),f.x),
                 mix(rand01(v+vec2(0,1)),rand01(v+1.),f.x),f.y);
    }
    float vapour(vec2 x) {
      mat2 rot=mat2(1.73,1.43,-1.43,1.73);
      float a=cloudNoise(x);
      x=rot*x+2.43;
      return .54*a+.29*cloudNoise(x)+.17*cloudNoise(rot*x+1.7);
    }
  `;
  // View-space dome stays at optical infinity. Render last to avoid shading
  // any pixels already hidden behind the court or a ridge.
  const dome=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
    uniforms:{windTime:phase},side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=q.xyww;
      }
    `,
    fragmentShader:glsl+`
      varying vec3 direction;
      void main(){
        vec3 ray=normalize(direction);
        float h=ray.y;
        float east=pow(max(0.,dot(ray,normalize(vec3(-.31,.28,-.97)))),5.);
        float glow=exp(-8.7*abs(h-.151));
        vec3 rgb=mix(vec3(.057,.259,.652),vec3(.009,.031,.168),smoothstep(.204,.743,h));
        rgb+=glow*vec3(.27,.31,.133);
        rgb+=east*glow*vec3(.25,.172,.071);
        vec2 q=vec2(dot(ray.xz,vec2(2.9,-1.36)),h*7.1+.64*ray.z-.68*ray.x);
        q.x-=windTime*.0049;
        float warp=cloudNoise(q*1.6);
        float thin=vapour((q+vec2(.32*warp,.155*warp))*vec2(1.88,3.28));
        float silks=smoothstep(.36,.93,thin*.63+.37*warp);
        rgb+=silks*vec3(.122,.175,.221)*smoothstep(.05,.39,h)*(1.-smoothstep(.41,.75,h));
        rgb+=east*vec3(.132,.112,.047)*exp(-21.*abs(h-.261));
        rgb=mix(rgb,vec3(.12,.263,.491),1.-smoothstep(-.32,.04,h));
        rgb=mix(rgb,vec3(.038,.087,.204),1.-smoothstep(-.61,-.27,h));
        gl_FragColor=vec4(rgb,1.);
      }
    `
  }));
  dome.name='天光';
  dome.frustumCulled=false;
  dome.renderOrder=201;
  world.add(dome);
  // Each ridge is a circular strip with a shadow side, sharp spine and
  // seven lateral samples. Samples wrap exactly at the back of the view.
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{windTime:phase},
    vertexShader:`
      attribute vec3 band; varying vec3 hill, lightLevel;
      void main(){
        hill=position/band.x;
        vec3 n=normalize(normal);
        float nLight=.5+.5*dot(n,normalize(vec3(-.74,.47,.42)));
        lightLevel=vec3(band.y,band.z,nLight);
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:glsl+`
      varying vec3 hill, lightLevel;
      void main(){
        float farMix=lightLevel.x;
        float face=lightLevel.z;
        float h=hill.y, crest=lightLevel.y;
        // Wind travels parallel to the hill faces, independently of camera.
        vec2 q=vec2(dot(hill.xz,vec2(.91,-.44)),h-.037*hill.x+.052*hill.z);
        vec2 uv=q*vec2(7.8,32.)+vec2(19.*farMix-windTime*.012,farMix*5.);
        float a=vapour(uv);
        float vein=cloudNoise(vec2(q.x*95.+h*38.,q.y*19.+hill.z*26.)+19.*a*.34);
        float rock=(.73*face+.27*vein);
        vec3 cool=mix(vec3(.032,.103,.283),vec3(.133,.342,.647),farMix);
        vec3 col=cool+vec3(.079,.173,.214)*smoothstep(.18,.91,rock);
        col+=vec3(.059,.098,.108)*(vein-.48)*(1.0-.54*farMix)*crest;
        float z=h-(a-.47)*.101;
        float fog=1.-smoothstep(.005,.165+.168*farMix,z);
        float level=.091+.095*farMix+.015*sin(q.x*22.+hill.z*12.);
        float stream=(z-level)*38.;
        float cloud=exp(-stream*stream)*smoothstep(.18,.71,a);
        vec3 mist=mix(vec3(.213,.412,.717),vec3(.464,.694,.934),farMix);
        col=mix(col,mist,.87*fog);
        col+=vec3(.13,.148,.148)*cloud;
        col+=vec3(.048,.074,.081)*(a-.4)*fog;
        col=mix(col,vec3(.028,.078,.185),1.-smoothstep(-.265,-.006,h));
        gl_FragColor=vec4(col,1.);
      }
    `
  });
  function noise(x,n,s){
    const k=floor(x*n),f=x*n-k;
    function hash(i) {
      let v=Math.imul(((i%n+n)%n)+s*231,0x9e3779b9);
      v=Math.imul(v^(v>>>16),0x85ebca6b);
      v=Math.imul(v^(v>>>13),0xc2b2ae35);
      return ((v^(v>>>16))>>>0)/2147483648-1;
    }
    return hash(k)+(hash(k+1)-hash(k))*f*f*(3-2*f);
  }
  const groups=[
    [113,1152,.112,[[.555,.125,.14],[-.51,.088,.184],[.15,.041,.084]]],
    [188,1104,.177,[[-.327,.142,.105],[.237,.122,.15],[.54,.14,.081]]],
    [312,1088,.259,[[-.545,.119,.14],[.021,.082,.087],[.376,.092,.127]]]
  ];
  const positions=[],bands=[],indices=[];
  groups.forEach(([r,count,base,spurs],layer)=>{
    const start=positions.length/3, seed=layersSeed(layer);
    for(let i=0;i<count;i++){
      let t=i/count, theta=t*tau;
      const n=(k,j=0)=>noise(t,k,seed+13*j);
      let height=base+.042*n(11)+.031*n(28,1)+.019*n(48,2)+.012*n(98,3)+.008*n(207,4)+.0035*n(397,5);
      for(const [u,v,w] of spurs)height+=v*exp((cos(theta-u)-1)/(w*w));
      // A soft shoulder preserves small ridge details even at high peaks.
      const knee=[.215,.29,.307][layer];
      if(height>knee)height=knee+.56*(height-knee);
      height=Math.max(.045,height);
      const d=.033*n(17,7)+.024*n(42,8)+.009*n(173,9);
      const edge=[-.223,-.17,-.104,-.059,-.021,0,.051,.10];
      const scales=[0,.19,.46,.723,.932,1,.71,0];
      for(let j=0;j<8;j++){
        const s=scales[j],radius=r*(1+edge[j]+d);
        const y=s===0?-.292:s*height+(.021*n(73,10+j)+.013*n(153,19+j))*(1-s);
        positions.push(radius*sin(theta),r*y,-radius*cos(theta));
        bands.push(r,layer*.5,s);
        if(j===7)continue;
        const p=start+8*i+j,o=start+8*((i+1)%count)+j;
        indices.push(p,o,p+1,p+1,o,o+1);
      }
    }
  });
  function layersSeed(i){return 15473+i*301;}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('band',new T.Float32BufferAttribute(bands,3));
  g.setIndex(indices);g.computeVertexNormals();
  const ridges=new T.Mesh(g,mat);
  ridges.name='三叠山';ridges.renderOrder=199;
  world.add(ridges);
  return time=>{phase.value=time;};
}


