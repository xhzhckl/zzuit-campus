// Views and walk-through checks in the same offline WebGL game as the player.
const run=require('./test.cjs'),assert=require('node:assert/strict');
run(async({js,shot,key,tap,sleep})=>{
 for(let i=0;i<200;i++){if(await js('!!window.checkGame'))break;await sleep(100)}
 await js('window.requestAnimationFrame=()=>0;true');await sleep(400);
 const step=n=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/30);true');
 await key('KeyW');await step(30);await key('KeyW',true);await step(250);
 assert.ok(await js('checkGame.state.out'));
 const view=async(name,setup)=>{
  const stats=await js(`(()=>{
   const g=checkGame,{scene,camera:c,campus,renderer:r}=g;
   const [from,at,fov,top]=${setup};
   g.go(['学院',from[0],from[2],0]);g.frame(1/30);
   const v=new THREE.Vector3(...from);
   if(top){campus.breeze(0,40,v);scene.fog.near=300}
   else {scene.fog.near=109;campus.breeze(0,40,v)}
   c.up.set(0,top?0:1,top?-1:0);c.near=top?2:.24;c.fov=fov;c.updateProjectionMatrix();
   c.position.copy(v);c.lookAt(...at);c.updateMatrixWorld();
   document.getElementById('hud').hidden=true;g.hero.root.visible=false;
   r.shadowMap.needsUpdate=true;r.render(scene,c);
   return [r.info.render.triangles,r.info.render.calls]
  })()`);
  await sleep(180);await shot('tools/south-'+name+'.jpg');console.log(name,stats)
 };
 for(const [name,setup] of [
  ['plan',[[790,343,875],[790,0,875],45,true]],
  ['overview',[[790,139,1182],[790,5,868],50]],
  ['avenue',[[790,103,1133],[790,7,884],46]],
  ['west',[[682,142,1027],[664,6,876],41]],
  ['east',[[907,122,1008],[916,6,878],43]],
  ['build',[[737,1.8,897],[711,6.3,897],48]],
  ['medicine',[[837,2.4,880],[858,7.26,880],62]],
  ['southgate',[[790,128,1096],[790,0,1004],51]],
  ['h2',[[485,25,744],[506,33,636],48]],
  ['h2-roof',[[480,122,714],[506,41,636],50]]
 ])await view(name,JSON.stringify(setup));
 await js("checkGame.camera.up.set(0,1,0);checkGame.camera.fov=54;checkGame.camera.updateProjectionMatrix();checkGame.hero.root.visible=true;document.getElementById('hud').hidden=false;true");
 for(const [i,title] of ['H2 宿舍楼','医学院','建筑工程学院'].entries()){
  await tap('KeyM');await sleep(240);
  if(i===0)await shot('tools/south-map.jpg');
  await js("Array.from(document.querySelectorAll('#plan button')).find(b=>b.textContent=== '"+title+"').click();true");
  await step(57);await js('checkGame.renderer.render(checkGame.scene,checkGame.camera);true');await sleep(160);
  await shot('tools/south-play-'+i+'.jpg');
  await key('KeyW');await step(i===0?390:200);await key('KeyW',true);await step(10);
  const pos=await js("checkGame.state.pos");
  console.log(title,pos);
  if(i===0)assert.ok(pos.z>645&&pos.z<648&&pos.y>.6);
  if(i===1)assert.ok(pos.x>852&&pos.x<855&&pos.y>.95);
  if(i===2)assert.ok(pos.x<708&&pos.x>699&&pos.y<.2);
 }
 const profile=await js(`(()=>{
  const g=checkGame,bs=g.campus.buildings;
  const h=bs.find(b=>b.stepped),dir=new THREE.Vector3(0,-1,0);
  const down=(list,x,z)=>{
   const ray=new THREE.Raycaster(new THREE.Vector3(x,99,z),dir);
   return ray.intersectObjects(list.flatMap(b=>b.obj.children),false)[0]?.point.y||0
  };
  for(const b of bs)b.obj.updateWorldMatrix(true,true);
  const heights=h.boxes.filter(q=>q.base<=h.y+.01&&q.top>h.y+10).slice(1).map(v=>{
   const x=v.x,z=v.z,top=down([h],x,z)-h.y-.02;
   const support=Math.max(...h.boxes.filter(q=>rectDist(x,z,q)<.01).map(q=>q.top))-h.y;
   return {top,support}
  });
  const courts=bs.filter(b=>b.kind==='southCourt'),gaps=[];
  let count=0;
  for(const s of [-1,1]){
   const segments=[[611,849,611,913],[721.5,849,721.5,881],[711,880,711,919],[674,919,711,919],[602,845,730,845],[603,914,669,914]];
   for(const [a,b,x,z] of segments)for(let t=0;t<=100;t++){
    const u=790+s*(790-a-(x-a)*t/100),v=b+(z-b)*t/100;
    if(down(courts,u,v)<7)gaps.push([u,v]);
    count++
   }
   for(const [x,z] of [[650,876],[693,861],[697,897]])if(down(courts,790+s*(790-x),z))gaps.push(['closed',x,z]);
  }
  return {heights,gaps,count}
 })()`);
 console.log('roofs',profile);
 assert.deepEqual(profile.gaps,[]);assert.equal(profile.heights.length,3);
 for(const [i,{top,support}] of profile.heights.entries()){
  assert.ok((i===1?Math.abs(top-66)<.015:top>25&&top<40)&&Math.abs(support-top)<.015)
 }
 const landings=await js(`(()=>{
  const g=checkGame,h=g.campus.buildings.find(b=>b.stepped);
  return h.boxes.filter(q=>q.base<=h.y+.01&&q.top>h.y+10).slice(1).map(v=>{
   g.go(['H2 宿舍楼',v.x,v.z,0]);g.state.pos.y=Math.max(...h.boxes.filter(q=>rectDist(v.x,v.z,q)<.01).map(q=>q.top))+6;
   for(let i=0;i<38;i++)g.frame(1/30);
   return g.state.pos.y-h.y
  })
 })()`);
 console.log('standing on H2',landings);
 assert.ok(landings.every((n,i)=>Math.abs(n-profile.heights[i].top-.035)<.01));
 const links=[];
 for(const s of [-1,1]){
  for(const [x,z] of [[611,863],[611,894],[721.5,863],[711,897]]){
   const a=790+s*(790-x);links.push({name:'passage',x:a,a:a+7,z,u:a-7,v:z,h:Math.PI/2})
  }
  for(const x of [688.85,695.15]){
   const a=790+s*(790-x);links.push({name:'arch',x:a,a,z:926,u:a,v:912,h:0})
  }
 }
 const bad=[];
 for(const route of links){
  const {name,x,a,z,u,v,h}=route;
  await js('checkGame.go('+JSON.stringify([name,a,z,h])+');true');
  await key('KeyW');await step(86);await key('KeyW',true);await step(3);
  const pos=await js('checkGame.state.pos');
  const err=Math.hypot(u-pos.x,v-pos.z);
  if(err>1.05||pos.y>.2)bad.push({name,x,err,pos})
 }
 console.log('tested',links.length,'blocked',bad);
 const test=await js(`(()=>{
  const g=checkGame,ls=g.campus.buildings.filter(b=>b.stepped||b.kind==="southCourt"),r=[];
  for(const b of ls){
   g.go([b.name,b.x+1,b.z+12,0]);g.campus.detail(g.state.pos);
   const x=0,z=b.d/2;
   const a=new THREE.Vector3(x,b.key==='arches'?8.1:b.stepped?29:9.2,z+10);
   const dir=new THREE.Vector3(0,0,-1);
   b.obj.updateWorldMatrix(true,true);b.obj.localToWorld(a);dir.transformDirection(b.obj.matrixWorld);
   const ray=new THREE.Raycaster(a,dir);
   const hit=ray.intersectObjects(b.obj.children,false)[0];
   if(!hit){r.push([b.name,false,'no face']);continue}
   const before=b.boxes.length,tri=()=>b.obj.children.reduce((n,o)=>n+o.geometry.index.count,0),N=tri();
   g.fracture.carve({building:b,point:hit.point,dir},2.15);
   const cut=b.hits===1&&tri()!==N,cutN=tri();
   g.restore();
   r.push([b.name,cut&&!b.hits&&tri()===N&&b.boxes.length===before,N,cutN,tri(),before,b.boxes.length])
  }
  return r
 })()`);
 console.log('checked',test.length,'failed',test.filter(t=>!t[1]));
 assert.ok(test.length===17&&test.every(t=>t[1]));assert.deepEqual(bad,[]);
 console.log('PASS')
},process.argv[2]||'春日入卷.html',1280,840).catch(err=>{console.error(err);process.exitCode=1})
