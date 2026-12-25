function streetFurniture(p,prop){
 const rnd=seed(177),m=new T.Group(),rubber=new T.CylinderGeometry(1,1,1,10),alloy=new T.CylinderGeometry(1,1,1,7),poles=cluster(p,new T.CylinderGeometry(.8,1,1,8)),shrub=cluster(p,new T.IcosahedronGeometry(1,1));
 const shade=cluster(p,planeGeo,flat(0x262130,{map:blurMap,transparent:true,opacity:.84,depthWrite:false}));
 let shadows,carCount=0;
 function car(x,z,a,i){
  const c=new T.Group(),proxy=new T.Group(),id=carCount++;c.position.set(x,0,z);c.rotation.y=a;
  let saved;
  c.userData.onBreak=broken=>{
   if(broken){saved=new T.Matrix4();shadows.getMatrixAt(id,saved)}
   shadows.setMatrixAt(id,broken?new T.Matrix4().makeScale(0,0,0):saved);shadows.instanceMatrix.needsUpdate=true
  };
  const col=[0xf3efe5,0x8c9ea5,0x293845,0x384a63,0xbdc9cc,0xf6f4f0,0x883734][i%7];
  shade(0xffffff,x,.115+campusY(x,z),z,3.65,7.1,1,-PI/2,0,a);
  box(proxy,col,0,.553,0,1.86,.83,4.43);
  box(proxy,0x364655,0,1.229,0,1.56,.55,2.52);
  box(c,0x25272a,0,.36,0,1.78,.23,4.32);
  box(c,col,0,.675,0,1.86,.52,4.43);box(c,col,0,.927,-.02,1.77,.14,4.33);
  mesh(c,new T.CylinderGeometry(1,1.36,.58,4,1,false,PI/4),0x27384a,0,1.24,0,1,.96,1.68);
  box(c,col,0,1.51,0,1.43,.086,2.39);
  for(let s of [-1,1]){
   box(c,0x10171b,0,.53,2.222*s,.77,.22,.049);
   box(c,0x285580,0,.55,2.25*s,.48,.145,.037);
   box(c,0xd9e2de,s*.628,.81,-2.231,.53,.202,.046);
   box(c,0xba2421,s*.628,.81,2.231,.53,.202,.046);
   box(c,col,s*1.01,1.03,-.88,.27,.17,.2);
   box(c,0x434851,s*.83,1.234,.083,.053,.58,.082).rotation.z=s*.362;
   for(let t of [-1,1]){
    mesh(c,rubber,0x16171a,s*.875,.375,t*1.396,.353,.235,.353).rotation.z=PI/2;
    mesh(c,alloy,0x9eacb4,s*.875,.375,t*1.396,.214,.249,.214).rotation.z=PI/2;
    box(c,col,s*.807,1.24,t*1.381,.076,.704,.086).rotation.set(-t*.58,0,.37*s);
    box(c,0xa2a3a5,s*.937,.893,t*.79,.037,.046,.223)
   }
  }
  prop(c,'轿车',1,proxy)
 }
 for(let [x,z,n,a] of carParks){

  for(let i=0;i<n;i++){
   if(rnd()<.15)continue;
   const step=3.24*(i-(n-1)/2);
   car(x+step*cos(a),z+step*sin(a),a+(i%3===1?PI:0),i)
  }

 }
 for(let s of [-1,1]){
  for(let j=0;j<13;j++)shrub(j%2?0x456131:0x5b782c,790+s*(9.8+rnd()*6),.58,1009+rnd()*9,.78+rnd()*.56,.61+rnd()*.38,.87);
  for(let j=0;j<15;j++)shrub(0x486635,790+s*(27+rnd()*8),.77,1013+rnd()*4,1.47,1.04,1.3);
  for(let j=0;j<10;j++)box(m,0xf1ebd3,790+s*21,.12,1006+j*3,.12,.04,1.86);
  for(let j=0;j<8;j++){
   box(m,0xe2e2d8,790+4.7*s,.42,999+j*.96,.12,.83,.18);
   box(m,0xb44537,790+4.7*s,.68,999+j*.96,.14,.17,.2)
  }
  box(m,0xbdc1b9,790+4.7*s,.78,1002.34,.122,.074,6.92);
  for(const x of [790+s*19,790+s*44]){
   const lamp=new T.Group();lamp.position.set(x,0,1012);
   cyl(lamp,0xc3cacc,0,3.91,0,.101,.126,7.82,8);
   for(let j=0;j<6;j++){
    const t=j*PI/3;
    rod(lamp,0xc3cacc,new V(0,6.36,0),new V(cos(t),7.4,sin(t)),.044);
    cyl(lamp,0xd9d8c7,cos(t),7.5,sin(t),.234,.213,.14,8)
   }
   prop(lamp,'南门广场灯',.14);
  }
 }
 for(const [x,z] of [[669,434],[639,521],[746,804],[826,964],[668,620],[707,807],[650,199],[909,454],[664,301],[719,786],[582,794],[835,786],[885,506],[955,351],[794,209],[306,278]]){
  const bin=new T.Group(),sign=new T.Group();bin.position.set(x,0,z);sign.position.set(x,0,z-3);
  for(let s of [-1,1]){
   box(bin,s===1?0x425563:0x1e755c,s*.3,.51,0,.569,1,.51);
   box(bin,0x182d3b,s*.3,.865,0+.26,.45,.14,.03);box(bin,0xe0e0dc,s*.3,.61,0+.265,.23,.082,.021)
  }
  box(bin,0xa6b0a7,0,1.056,0,1.29,.12,.6);
  prop(bin,'分类垃圾箱',.52);
  cyl(sign,0x485065,0,1.29,0,.066,.067,2.58,6);
  for(let s of [-1,1]){box(sign,0x115163,s*.25,2.13+.23*s,0,1.71,.38,.107);
   for(let j=0;j<3;j++)box(sign,0xc6d5c2,s*(.31+j*.26),2.13+.23*s,.06,.18,.083,.02)}
  prop(sign,'指路牌',.09)
 }
 for(let i=0;i<3;i++){
  const g=group(m,254+i*39,0,223+i*22);g.rotation.y=-.51;
  box(g,0xb1a99f,0,.161,0,33,.33,7.4);box(g,0x476d75,0,.342,0,32,.07,6.4);
  for(const side of [-1,1]){
   box(g,0x82796c,0,.417,side*3.42,33,.19,.54);
   for(let k=-1;k<=1;k++){
    const lamp=new T.Group();lamp.position.copy(g.localToWorld(new V(k*14,0,side*13.6)));
    box(lamp,0x867061,0,.345,0,.52,.69,.52);
    cyl(lamp,0x4e565c,0,2.68,0,.065,.105,4.52,6);
    cyl(lamp,0xd4c7b0,0,5.2,0,.34,.22,.51,6);
    cyl(lamp,0x535960,0,5.55,0,.15,.43,.19,6);
    prop(lamp,'水池庭灯',.22)
   }
  }
 }
 for(const [x,z] of [[790,759],[696,757]]){
  cyl(m,0x875c54,x,.36,z,9.55,9.6,.73,56);cyl(m,0x415d60,x,.76,z,9.18,9.18,.11,56);
  hoop(m,0xcfa288,x,.751,z,9.396,.186).rotation.x=PI/2;
  if(x===790)for(let j=0;j<29;j++){
   const t=rnd()*TAU,r=4*rnd();
   shrub([0x817869,0xa79d89,0x615444][j%3],x+sin(t)*r,1.1,z+cos(t)*r,.78+rnd(),1.5+(4-r)*rnd(),1.13,t,0,r*.13)
  }
 }
 box(m,0xcfc6b9,790,.34,778,9,.68,5);poles(0xc2bcb4,790,12,778,.166,24,.166);
 for(const [x,z] of [[628,671],[928,360],[741,858],[800,347],[674,99]]){
  const stop=new T.Group();stop.position.set(x,0,z);
  box(stop,0x9caaab,0,.14,0,7,.28,2.2);
  for(let s of [-1,1])box(stop,0x395362,3*s,1.46,0,.13,2.89,.13);
  box(stop,0x334e5e,0,2.92,0,7.6,.168,2.96);box(stop,0x73999a,0,1.61,0-.52,5.65,1.67,.092);
  box(stop,0x9a6645,0,.68,0+.14,4.89,.14,.58)
  prop(stop,'候车亭',0)
 }
 p.add(batch(m));shadows=shade.end();for(const o of [shrub,poles])o.end()
}

function waterGarden(p){
 const water=group(p),mirror=new T.WebGLRenderTarget(448,256,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true}),refCam=new T.PerspectiveCamera(),vp=new T.Matrix4();
 const mat=new T.ShaderMaterial({
  uniforms:{clock:{value:0},vp:{value:vp},reflection:{value:mirror.texture},hasImage:{value:0}},
  vertexShader:`varying vec3 loc;
  void main(){loc=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);}`,
  fragmentShader:`varying vec3 loc;uniform mat4 vp;uniform sampler2D reflection;uniform float clock,hasImage;
  void main(){
    vec2 p=loc.xz;
    float t=clock;
    vec3 V=normalize(cameraPosition-loc);
    float d=distance(cameraPosition,loc);
    float footprint=max(length(dFdx(p)),length(dFdy(p)));
    float detail=1.-smoothstep(.035,.28,footprint);
    vec2 swell=vec2(sin(p.x*1.72+p.y*.53+t*.74),sin(p.y*2.2-p.x*.41-t*.82));
    vec2 fine=vec2(sin(p.x*4.9+t+sin(p.y*2.5-t))+.19*sin(p.y*11.+p.x*3.1+t),
     sin(p.y*5.8+t*1.1+sin(p.x*2.+t))+.23*sin(10.*p.x+t*1.4+4.*p.y));
    float farWater=smoothstep(36.,164.,d);
    vec2 wave=(swell*.62+fine*.62*detail)*(1.-farWater);
    vec3 N=normalize(vec3(wave.x*.046,1.,wave.y*.058));
    vec4 proj=vp*vec4(loc,1.);
    vec2 uv=.5+.5*proj.xy/max(.01,proj.w);
    vec2 edge=smoothstep(vec2(.0),vec2(.07),min(uv,1.-uv));
    float mask=hasImage*edge.x*edge.y*step(.0,proj.w);
    vec3 fallback=mix(vec3(.13,.34,.411),vec3(.48,.7,.77),1.-clamp(V.y*1.4,0.,1.));
    vec3 refl=mix(fallback,texture2D(reflection,clamp(uv+wave*vec2(.0021,.0041),.005,.995),.85).rgb,mask);
    float f=pow(1.-clamp(dot(N,V),0.,1.),3.);
    float sun=pow(clamp(dot(reflect(-V,N),normalize(vec3(-.43,.55,.64))),0.,1.),83.)*detail;
    vec3 c=mix(vec3(.018,.141,.157),refl,.27+.32*f)+sun*vec3(.59,.55,.46);
    float ripple=.36*p.y+.87*sin(.19*p.x+t*.41)+t*.69;
    float glint=.011*sin(ripple)+.009*sin(.27*p.x-.76*p.y+t+2.*sin(.12*p.x+ripple*.7))+.015*sin(.056*p.x+.09*p.y);
    c=mix(c,vec3(.062,.245,.252)+glint+vec3(.042,.071,.083)*f,farWater);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`,side:T.DoubleSide});
 const shore=new T.Group();
 // Bridge from the pavilion island to the south walk.
 const footbridge=group(shore,833,0,655);footbridge.rotation.y=.745;
 for(let j=0;j<62;j++)box(footbridge,j%3?0x976744:0x88593b,0,.278,j*.613-18.9,3.42,.29,.589);
 for(let s of [-1,1]){
  for(let j=0;j<=16;j++)box(footbridge,0x643823,s*1.6,.913,j*2.34-18.7,.126,1.32,.126);
  for(let y of [.78,1.5])box(footbridge,0x875237,s*1.6,y,0,.135,.122,37.65)
 }
 // Low stone plinth and curved water-side bench.
 cyl(shore,0xcac1a8,811,.31,635,9.5,9.7,.48,32);
 for(let j=0;j<8;j++){
  const a=j*.233+.63;box(shore,0x835437,811+cos(a)*11,.79,635-sin(a)*11,.66,.34,2.53).rotation.y=a
 }

 for(const points of lakes.slice(0,2)){
  const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
  mesh(water,new T.ShapeGeometry(shape),mat,0,.056,0).rotation.x=-PI/2;
  for(let j=0;j<points.length;j++){
   const [x,z]=points[j],[u,v]=points[(j+1)%points.length],len=hypot(x-u,z-v);
   if(len>490)continue;
   const a=atan2(z-v,u-x);
   // Join contiguous runs to avoid a box per sample and leave space for each landing.
   const n=Math.ceil(len/3);let start=-1;
   for(let k=0;k<=n;k++){
    if(k<n&&!bankOpening(mix(x,u,(k+.5)/n),mix(z,v,(k+.5)/n))){
     if(start<0)start=k;continue
    }
    if(start<0)continue;
    const t=(k+start)/(2*n),span=len*(k-start)/n,px=mix(x,u,t),pz=mix(z,v,t);
    box(shore,0xb7ada4,px,.18,pz,span,.34,1.4).rotation.y=a;
    if(!(pz>602&&pz<675&&px<880)){
     const posts=Math.ceil(span/4);
     for(let i=0;i<posts;i++){
      const j=mix(start,k,i/posts)/n;
      box(shore,0x6e6256,mix(x,u,j),.81,mix(z,v,j),.14,1.16,.14).rotation.y=a
     }
     box(shore,0x665547,px,1.36,pz,span,.095,.092).rotation.y=a
    }
    start=-1;
   }
  }
 }
 cyl(shore,0x71a545,811,.13,635,14.5,15,.26,24);
 p.add(batch(shore));
 const tubes=new T.Group();
 const spray=flat(0xb2e6f6,{transparent:true,opacity:.76,depthWrite:false});
 const jetData=[],temp=new T.Object3D();
 for(const [x,z] of [[790,759],[696,757]]){
  mesh(water,new T.CircleGeometry(9.16,50),mat,x,.83,z).rotation.x=-PI/2;
  for(let j=0;j<24;j++){
   const a=j*TAU/24,h=(j%2?2.9:1.6)*(x===790?1.21:1);
   const point=u=>new V(x+(7.9-3.12*u)*cos(a),.84+4*h*u*(1-u),z+(7.9-3.12*u)*sin(a));
   const line=new T.CatmullRomCurve3(Array.from({length:10},(_,k)=>point(k/9)));
   mesh(tubes,new T.TubeGeometry(line,12,.045,4,false),0xffffff);jetData.push(point)
  }
 }
 const jets=batch(tubes);p.add(jets);jets.children[0].material=spray;
 const drops=new T.InstancedMesh(new T.OctahedronGeometry(.033,0),flat(0xe2f6ff,{transparent:true,opacity:.83}),jetData.length*14);
 jets.add(drops);drops.frustumCulled=false;
 let then=-1;
 const previous=new V(),lastDir=new V(),look=new V();
 return (time,renderer,scene,cam,pos)=>{
  mat.uniforms.clock.value=time;
  const jetRange=hypot(pos.x-744,pos.z-759,pos.y);
  jets.visible=jetRange<205;drops.visible=jetRange<124;
  if(drops.visible){
   let j=0;
   for(const fn of jetData)for(let k=0;k<14;k++){
    const t=(time*.84+k/14)%1;
    temp.position.copy(fn(t));temp.position.x+=sin(j*71)*.097;temp.position.z+=cos(j*39)*.097;
    temp.scale.y=1+abs(1-2*t)*1.88;temp.updateMatrix();drops.setMatrixAt(j++,temp.matrix)
   }
   drops.instanceMatrix.needsUpdate=true
  }
  const nearLake=min(hypot(pos.x-808,pos.z-644),hypot(pos.x-744,pos.z-759),hypot(pos.x-1086,max(0,86-pos.z,pos.z-994)));
  // The reflection is a real perspective view below the lake. The one-sided
  // terrain is already culled from below. A near-horizontal view must never
  // divide by the dot product of the water plane and an oblique clip vector.
  const active=smooth(clamp((182-nearLake)/64))*smooth(clamp((65-cam.position.y)/36))
   *smooth(clamp((cam.position.y-.28)/.96));
  mat.uniforms.hasImage.value=active;
  if(active<.002){then=-1;return}
  cam.getWorldDirection(look);look.y*=-1;
  if(time>=then&&time-then<.138&&previous.distanceToSquared(cam.position)<.0324&&look.distanceToSquared(lastDir)<.0004)return;
  then=time;previous.copy(cam.position);lastDir.copy(look);
  refCam.aspect=cam.aspect;refCam.fov=cam.fov+9;refCam.near=.17;refCam.far=cam.far;refCam.updateProjectionMatrix();
  refCam.position.copy(cam.position);refCam.position.y=.112-cam.position.y;
  refCam.up.set(0,-1,0);refCam.lookAt(refCam.position.clone().add(look));refCam.updateMatrixWorld();
  vp.multiplyMatrices(refCam.projectionMatrix,refCam.matrixWorldInverse);
  const old=renderer.getRenderTarget(),pending=renderer.shadowMap.needsUpdate;
  renderer.shadowMap.needsUpdate=false;
  water.visible=false;
  try{renderer.setRenderTarget(mirror);renderer.render(scene,refCam)}
  finally{renderer.setRenderTarget(old);water.visible=true;renderer.shadowMap.needsUpdate=pending}
 }
}
