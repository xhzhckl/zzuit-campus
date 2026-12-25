const run=require('./test.cjs'),assert=require('node:assert/strict');
run(async({js,call,sleep,shot,key,tap})=>{
 for(let i=0;i<200;i++){if(await js("!!window.checkGame&&!document.getElementById('hud').hidden"))break;await sleep(100)}
 const state=()=>js("checkGame.state");
 const mouse=(type,x,y,extra={})=>call('Input.dispatchMouseEvent',{type,x,y,...extra});
 await call('Page.bringToFront');await call('Emulation.setFocusEmulationEnabled',{enabled:true});
 const full=await js("(()=>{let r=document.getElementById('fullscreen').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
 console.log('full button',full,await js('document.fullscreenEnabled'));await mouse('mouseMoved',...full);
 for(const type of ['mousePressed','mouseReleased'])await mouse(type,...full,{button:'left',clickCount:1});
 await sleep(620);const old=(await state()).heading;
 await mouse('mouseMoved',540,352,{buttons:0});await mouse('mouseMoved',590,352,{buttons:0});
 await sleep(150);
 const fullstate=await js('({full:!!document.fullscreenElement,locked:!!document.pointerLockElement,notice:document.getElementById(\'notice\').textContent,h:checkGame.state.heading,old:'+old+'})');
 console.log('fullscreen',fullstate);
 await tap('KeyH');await sleep(200);const unlocked=await js("!document.pointerLockElement");console.log('help unlocked',unlocked);assert.ok(unlocked);
 await js("document.fullscreenElement&&document.exitFullscreen()");await sleep(350);
 await js("document.getElementById('resume').click();window.requestAnimationFrame=()=>0;true");await sleep(150);
 const step=n=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/60);true');
 const render=async name=>{
  await js("(()=>{const {renderer,scene,camera,campus,state}=checkGame;campus.updateWater(42,renderer,scene,camera,state.pos);renderer.render(scene,camera)})()");
  await sleep(90);await shot('tools/'+name+'.jpg')
 };
 const go=async(x,z,h)=>{await js('checkGame.go(["实机检查",'+[x,z,h].join(',')+']);true');await step(5)};
 await js("window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight'}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));true");
 // Walk diagonally if pointer movement changed the starting direction.
 const angle=(await state()).heading;const adjust=angle<0?'ArrowLeft':'ArrowRight';
 await key(adjust);await step(Math.round(Math.abs(angle)*30));await key(adjust,true);
 await key('KeyW');await step(60);await key('KeyW',true);await step(400);
 assert.ok((await state()).out);
 await key('KeyQ');await step(51);await render('focus');await step(14);await render('surge');
 await step(185);await key('KeyQ',true);await step(66);
 await key('KeyK');await step(118);await render('charged-palm');
 await key('KeyK',true);await step(8);await render('palm-ray');
 const sync=await js(`(()=>{
  const g=checkGame,d=[];
  for(let i=0;i<32;i++){
   g.frame(1/60);if(!g.beam)break;
   const v=g.hero.beamOrigin();g.beam.updateWorldMatrix(true,true);
   const ray=g.beam.children[2],a=ray.localToWorld(new THREE.Vector3(0,-.5,0));
   d.push(a.distanceTo(v))
  }
  return [d.length,Math.max(...d)]
 })()`);
 console.log('beam',sync);assert.ok(sync[0]>20&&sync[1]<.001);await step(100);await tap('KeyR');await tap('Digit0');await step(80);
 const metrics=await js(`(()=>{
  const g=checkGame,{items}=g.campus.scenery,types={},p=[];
  for(const a of items)types[a.name]=(types[a.name]||0)+1;
  let peak=0,slopes=0,worst=0,where=null,flat=0;
  for(let z=40;z<1050;z+=4)for(let x=20;x<1185;x+=4){
   const h=campusY(x,z);if(h>.2)slopes++;
   if(h>peak){peak=h;where=[x,z]}
   worst=Math.max(worst,Math.abs(h-campusY(x+4,z))/4,Math.abs(h-campusY(x,z+4))/4)
  }
  for(const b of g.campus.buildings)for(const q of b.boxes)if(q.base===b.y)flat=Math.max(flat,Math.abs(campusY(q.x,q.z)-b.y));
  const row=items.find(a=>a.name==='轿车');
  const ref=item=>[item.name,...item.root.position.toArray()];
  return {types,peak,slopes,worst,where,flat,missing:items.filter(a=>!a.ranges.length&&!a.direct.length).length,count:items.length,car:ref(row)}
 })()`);
 console.log(metrics);assert.ok(metrics.peak>2&&metrics.missing===0);
 await go(326,248,-.21);await tap('KeyF');await key('Space');await step(230);await key('Space',true);
 await key('ArrowDown');await step(35);await key('ArrowDown',true);await step(40);await render('gym-roads');
 await go(344,498,-.65);await render('meadow');
 await go(646,490,-.05);await render('spring-avenue');
 await go(790,949,0);await render('spring-monument');
 await go(874,775,Math.PI);await render('cars');
 const props=await js(`(()=>{
  const g=checkGame,items=g.campus.scenery.items,tests=[];
  for(const name of ['轿车','校园接驳车','候车亭','广场石柱','英才广场雕塑','山顶亭','水岸亭','孔子像','轩辕黄帝像','庭院灯','篮球架','木格长椅','道路照明灯','指路牌','分类垃圾箱','莲花灯','人文大道石柱','南门广场灯','水池庭灯']){
   const item=items.find(a=>a.name===name);
   if(!item){tests.push([name,'missing']);continue}
   g.campus.scenery.update(item.root.position);
   const mesh=[];item.root.traverse(o=>{if(o.isMesh&&!o.material.transparent)mesh.push(o)});
   const box=new THREE.Box3().setFromObject(item.root);
   const v=box.getCenter(new THREE.Vector3()),ray=new THREE.Raycaster(),dir=new THREE.Vector3(0,0,-1);
   let hit;
   for(const o of mesh){
    const p=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
    ray.set(p.clone().addScaledVector(dir,-9),dir);
    const best=g.campus.scenery.cast(ray,{distance:15});
    if(best.prop===item){hit=best;break}
   }
   if(!hit){tests.push([name,'no hit']);continue}
   g.hit(hit,1.9,0,0x5efff1);
   const gone=item.broken&&item.ranges.every(p=>!p.geo.index.array.slice(p.start,p.end).some(Boolean))&&item.direct.every(o=>!o.visible);
   g.restore();tests.push([name,gone&&!item.broken&&item.direct.every(o=>o.visible)&&item.ranges.every(p=>p.geo.index.array.slice(p.start,p.end).some(Boolean))])
  }
  return tests
 })()`);
 console.log('props',props);
 await go(421,369,0);await step(17);await render('plaza-close');
 await key('KeyJ');await step(35);await key('KeyJ',true);await step(50);await render('plaza-impact');
 const live=(await state()).props;console.log('live shots',live);assert.ok(live>0);await tap('KeyR');assert.equal((await state()).props,0);
 assert.ok(props.every(row=>row[1]===true));
 assert.ok(fullstate.full&&fullstate.locked&&Math.abs(fullstate.h-fullstate.old)>.01);
 console.log('PASS')
},process.argv[2]||'index.html',1100,660).catch(e=>{console.error(e);process.exitCode=1})
