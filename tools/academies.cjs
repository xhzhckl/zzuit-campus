// Views and walk-through checks in the same offline WebGL game as the player.
const run=require('./test.cjs'),assert=require('node:assert/strict');
run(async({js,shot,key,tap,sleep})=>{
 for(let i=0;i<200;i++){if(await js('!!window.checkGame'))break;await sleep(100)}
 await js('window.requestAnimationFrame=()=>0;true');await sleep(400);
 const step=n=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/30);true');
 await key('KeyW');await step(30);await key('KeyW',true);await step(250);
 assert.ok(await js('checkGame.state.out'));
 // A downward ray must see the roof along every bridge, including the joins.
 // Another through the centre of each court must reach the lawn unimpeded.
 const roof=await js(`(()=>{
  const blocks=checkGame.campus.buildings.filter(b=>b.academy),gaps=[],closed=[];
  const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  const meshes=blocks.flatMap(b=>{b.obj.updateWorldMatrix(true,true);return b.obj.children});
  const hits=([x,z])=>{ray.ray.origin.set(x,42,z);return ray.intersectObjects(meshes,false).length};
  let samples=0;
  for(const {courts} of academyPlans)for(const c of courts){
   for(const link of [c.front,c.rear]){
    for(let j=0;j<=100;j++){
     const xy=academyPoint(link,(j/100-.5)*(link.span+6),0);
     if(!hits(xy))gaps.push(xy);samples++
    }
   }
   if(hits(courtLane(c,.47)))closed.push(c.front.name)
  }
  return {gaps,closed,samples}
 })()`);
 console.log('roofs',roof);assert.deepEqual(roof.gaps,[]);assert.deepEqual(roof.closed,[]);
 const links=await js(`(()=>{
   const g=checkGame,links=[];
   for(const b of g.campus.buildings.filter(b=>b.academy)){
    if(b.wing)continue;
    const paths=b.kind==='gallery'?[-galleryPass(b),galleryPass(b)]:[-b.span/3,0,b.span/3];
    const line=(x,z)=>academyPoint(b,x,z);
    const toward=b.kind==='gallery'?-b.inner:b.inner;
    for(const x of paths){
     const [a,z]=line(x,-toward*7),[u,v]=line(x,toward*7);
     links.push({name:b.name,x,a,z,u,v,h:Math.atan2(a-u,z-v)})
    }
   }
   return links
 })()`);
 assert.equal(links.length,20);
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
  await sleep(180);await shot('tools/academy-'+name+'.jpg');console.log(name,stats)
 };
 for(const [i,k] of ['west','east'].entries()){
  const x=i?783:527;
  await view(k,JSON.stringify([[x,239,482],[x,0,482],47,true]));
  const a=i?1:0;
  await view(k+'-court',`(()=>{const q=academyPlans[${i}].courts[${a}],r=q.rear;
   const [x,z]=courtLane(q,.163),[u,v]=academyPoint(r,0,-r.inner*3);
   return [[x,1.74,z],[u,8.2,v],47]})()`);
  await view(k+'-entry',`(()=>{const b=academyPlans[${i}].wings[${a*2}];
   const [x,z]=academyPoint(b,0,b.inner*29.5),[u,v]=academyPoint(b,0,0);
   return [[x,1.74,z],[u,10.6,v],64]})()`)
 }
 await view('front','[[629,2.05,481],[557,10.8,454],53]');
 await view('arches','[[604,2.6,456],[564,10.6,454],62]');
 await view('overview','[[655,370,633],[655,0,469],39,true]');
 await js("checkGame.camera.up.set(0,1,0);checkGame.camera.fov=54;checkGame.camera.updateProjectionMatrix();checkGame.hero.root.visible=true;document.getElementById('hud').hidden=false;true");
 for(const m of ['信科楼','文华楼']){
  await tap('KeyM');
  await js("Array.from(document.querySelectorAll('#plan button')).find(b=>b.textContent.startsWith('"+m+"')).click();true");
  await step(57);await js('checkGame.renderer.render(checkGame.scene,checkGame.camera);true');await sleep(140);
  await shot('tools/academy-play-'+(m==='信科楼'?'west':'east')+'.jpg');
  await key('KeyW');await step(255);await key('KeyW',true);await step(12);
  const reached=await js(`(()=>{const f=academyPlans[${m==='信科楼'?0:1}].courts[${m==='信科楼'?0:1}].front,p=checkGame.state.pos;
   return (p.x-f.x)*f.inner*Math.sin(f.angle)+(p.z-f.z)*f.inner*Math.cos(f.angle)})()`);
  console.log(m,'walked inside',reached);assert.ok(reached>14)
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
  const g=checkGame,ls=g.campus.buildings.filter(b=>b.academy),r=[];
  for(const b of ls){
   g.go([b.name,b.x+1,b.z+12,0]);g.campus.detail(g.state.pos);
   const x=b.kind==='gallery'?14:0,z=b.kind==='gallery'?0:b.d/2;
   const a=new THREE.Vector3(x,b.wing?11:10,z+10);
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
 assert.ok(test.length===14&&test.every(t=>t[1]));assert.deepEqual(bad,[]);
 console.log('PASS')
},process.argv[2]||'春日入卷.html',1280,840).catch(err=>{console.error(err);process.exitCode=1})
