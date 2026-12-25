function buildCampus(){
 const buildings=campusLayout(makeSecondary),boxes=buildings.flatMap(b=>b.boxes);
 const world=new T.Group(),outside=new T.Group(),island=group(world,-600,0,-534);
 const map=drawGround(buildings);
 const terrain=createRelief(buildings,island,map),scenery=interactiveScenery(island),prop=scenery.register;
 const pave=paving();
 for(const x of [646,664])pave(island,x,518,11,167);
 pave(island,790,899,57,153);pave(island,790,753,97,66);
 // One map surface. Nothing coplanar underneath roads or water.
 ground(outside,0x7e9b63,600,-4,600,4600,4600);
 for(const b of buildings){
  const {kind,x,z,w,d,h,angle}=b;
  const source=b.academy?(b.wing?makeAcademyWing(b):makeAcademyLink(b)):kind==='northGate'?northEntrance():kind==='southCourt'?makeSouthCourt(b):
     ['gate','eastGate','westGate','golf','library','admin','stands','gym','pool','globe'].includes(kind)?
       makeLandmark(kind,w,d,h):b.source||makeSecondary(kind,w,d,h);
  if(b.source)delete b.source;
  if(!source)throw new Error('缺少模型 '+kind);
  b.obj=add(island,batch(source),x,.02+b.y,z);b.obj.rotation.y=angle;
  b.obj.name=b.name;
 }
 const hill=buildHill(island,prop),crossings=buildCrossings(island,prop);
 const updateVegetation=makeLandscape(island,buildings,hill,prop,map);
 streetFurniture(island,prop);
 const detail=buildingDetail(buildings);
 const updateWater=waterGarden(outside),traffic=campusShuttles(outside,prop);
 scenery.finish();
 detailMaterials(buildings,terrain);
 // A continuous, procedurally painted cloud layer around the player.
 const skyTex=texture(2048,1024,paintClouds);
 const sky=mesh(outside,new T.SphereGeometry(1700,56,32),flat(0xffffff,{map:skyTex,side:T.BackSide,fog:false,depthWrite:false}));
 sky.renderOrder=5;
 const skyline=texture(128,256,(c,w,h)=>{
  c.fillStyle='#ffffff';c.fillRect(0,0,w,h);
  for(let y=5;y<255;y+=16){
   c.fillStyle='#91a2ba';c.fillRect(0,y,w,8);
   for(let x=0;x<w;x+=10){c.fillStyle='#ceced1';c.fillRect(x,y,2,8)}
  }
 });
 const rng=seed(977),city=cluster(outside,blockGeo,new T.MeshLambertMaterial({map:skyline})),woods=cluster(outside,new T.DodecahedronGeometry(1));
 for(let k=0;k<700;k++){
  const x=rng()*2260-530,z=rng()*2140-550;
  if(x>0&&x<1210&&z>0&&z<1115)continue;
  const h=22+rng()*73;
  city([0x93afc1,0xf1c99f,0xa6bac1,0xe9e3d5][k%4],x,h*.5,z,34,h,22);

 }
 for(let j=0;j<680;j++){
  const x=rng()*1230,z=rng()*1120;
  if(z<19||x>1197||z>1069||x<202-z*.58||z>508+x*.94&&x<493)woods(0x479768,x,3,z,9,8,11)
 }
 city.end();woods.end();
 const petal=new T.BufferGeometry();
 petal.setAttribute('position',new T.Float32BufferAttribute([0,.08,0,-.066,0,-.02,-.05,0,.055,0,.01,.082,.071,0,.024,.038,0,-.06,0,.012,-.081],3));
 petal.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,1]);
 const pp=new T.InstancedMesh(petal,flat(0xffffff,{side:T.DoubleSide}),232);
 const petals=Array.from({length:pp.count},(_,i)=>{
  pp.setColorAt(i,new T.Color([0xffb7cd,0xff85b2,0xffe3e9,0xffc8d4][i%4]));
  return [rng()*40,rng()*24,rng()*40,1+rng()*1.8,rng()*TAU]
 });
 pp.material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   if(mvPosition.z>-1.65)gl_Position=vec4(2.,2.,2.,1.);
  `)
 };
 outside.add(pp);pp.frustumCulled=false;
 const q=new T.Object3D(),mod=(n,r)=>(n%r+r)%r;
 function breeze(dt,time,pos){
  sky.position.copy(pos);traffic(dt,pos);updateVegetation(pos,false,time);detail(pos);scenery.update(pos);
  pp.visible=pos.y<55;if(!pp.visible)return;
  for(let i=0;i<pp.count;i++){
   let v=petals[i];v[0]+=dt*(1.3+.6*sin(time+v[4]));v[1]-=dt*v[3]*.77;v[2]+=dt*.48;
   q.position.set(pos.x+mod(v[0]-pos.x,40)-20+sin(time+v[4]),max(0,pos.y-6)+mod(v[1]-max(0,pos.y-6),24),pos.z+mod(v[2]-pos.z,40)-20);
   q.rotation.set(v[4]+time*v[3],time*1.1,i+time*.87);q.scale.set(.47,.095,.98);q.updateMatrix();pp.setMatrixAt(i,q.matrix)
  }
  pp.instanceMatrix.needsUpdate=true;
 }
 function miniature(on){
  outside.visible=!on;
  terrain.mini(on);
  if(on){detail(null);updateVegetation(null,true,0);scenery.update(null)}
  if(on){world.scale.set(.00386,.0067,.00386);world.position.set(0,1.038,0)}
  else{world.scale.setScalar(1);world.position.set(600,0,534)}
 }
 miniature(true);return {world,outside,miniature,buildings,boxes,breeze,map,updateWater,hill,crossings,detail,scenery,terrain}
}
