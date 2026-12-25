const run=require('./test.cjs'),assert=require('node:assert/strict');
run(async({js,shot,key,tap,sleep})=>{
 for(let i=0;i<150;i++){if(await js('!!window.checkGame'))break;await sleep(100)}
 await js('window.requestAnimationFrame=()=>0;true');await sleep(150);
 const step=async(n=1)=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/30);true');
 const screenshot=async name=>{
  await js('checkGame.renderer.render(checkGame.scene,checkGame.camera);true');await sleep(90);await shot('tools/'+name+'.jpg')
 };
 const go=async target=>{await js('checkGame.go('+JSON.stringify(target)+');true');await step(4)};
 const state=()=>js('checkGame.state');
 await key('KeyW');await step(32);await key('KeyW',true);await step(180);
 assert.ok((await state()).out);
 const checks=await js(`(()=>{
  const {walkway,wetFeet}=checkGame;
  const spans=[[982,365.76,1091,364.79],[900,658,900,694],[1019,658,1019,694],[1025,513.25,1110,509],[811,591,811,634],[818,639,845,668],[845.94,669.03,858.2,682.3],[694,653,724,663],[724,663,745,651],[745,651,766,660],[766,660,799,638]];
  const gaps=[];
  for(const [x,z,u,v] of spans)for(let i=0;i<=150;i++){
   const a=x+(u-x)*i/150,b=z+(v-z)*i/150;
   if(wetFeet(a,b)||walkway(a,b)<.085)gaps.push([a,b])
  }
  return {gaps:gaps.slice(0,8),peak:walkway(528,367),plaza:walkway(417,343),east:walkway(1040,365)}
 })()`);
 console.log('paths',checks);
 assert.deepEqual(checks.gaps,[]);
 assert.ok(checks.peak>9.6&&checks.plaza>.1&&checks.east>.9);
 await go(['山顶亭',496,367,-1.57]);await screenshot('hill-foot');
 await key('KeyW');await step(175);await key('KeyW',true);await step(5);
 assert.ok((await state()).pos.y>9.5);
 await go(['英才广场',390,359,-1.55]);await step(70);await sleep(350);await screenshot('hill-view');
 await go(['建工楼',674,866,0]);await step(30);
 const report=()=>js(`(()=>{
  const {camera,campus,fracture}=checkGame,b=campus.buildings.find(b=>b.name==='建工楼 4 号楼'),hit=fracture.aim(camera,0);
  const tri=b.obj.children.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0);
  const wall=b.boxes.some(q=>rectDist(675.12,847,q)<.4&&q.base<1.81&&q.top>.1);
  return {name:hit.building?.name,point:hit.point.toArray(),hits:b.hits||0,boxes:b.boxes.length,tri,wall,hp:b.hp}
 })()`);
 const before=await report();console.log('before',before);await screenshot('wall-before');assert.equal(before.name,'建工楼 4 号楼');
 await key('KeyJ');await key('KeyJ',true);await step(63);
 const after=await report();console.log('after',after);await screenshot('wall-hit');
 assert.equal(after.hits,1);assert.equal((await state()).broken,0);assert.ok(after.hp<100&&after.hp>85);
 assert.ok(after.point[2]<before.point[2]-1.1);
 await key('KeyJ');await step(90);await key('KeyJ',true);await step(95);
 const more=await report();console.log('repeated',more);await screenshot('wall-more');
 assert.ok(more.hits>after.hits&&more.hp<after.hp);assert.equal((await state()).broken,0);
 await tap('KeyR');await step(35);const restored=await report();console.log('restored',restored);
 assert.deepEqual([restored.hp,restored.tri,restored.boxes],[before.hp,before.tri,before.boxes]);
 await tap('Digit3');await step(50);await key('KeyK');await step(61);await key('KeyK',true);await step(82);
 const beam=await report();console.log('beam',beam);await screenshot('wall-beam');
 assert.ok(beam.hits===1&&beam.hp<after.hp&&!beam.wall);
 await key('KeyW');await step(106);await key('KeyW',true);await step(6);
 console.log('walked inside', (await state()).pos);assert.ok((await state()).pos.z<845);
 await tap('KeyR');await step(5);assert.ok((await state()).pos.y>20);assert.equal((await state()).damaged,0);
 await go(['南门',778,1040,-.205]);await tap('KeyB');await step(5);
 assert.ok(!(await state()).out);console.log('PASS');
},process.argv[2]||'index.html',1100,660).catch(e=>{console.error(e);process.exitCode=1})
