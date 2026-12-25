// Camera motion on the real game loop. Reproducible heading sweeps, with no VSync timing dependency.
const run=require('./test.cjs'),assert=require('node:assert/strict');
const file=process.argv[2]||'春日入卷.html',compare=file.includes('previous-camera');
run(async({js,key,tap,call,sleep})=>{
 for(let i=0;i<200;i++){if(await js('!!window.checkGame'))break;await sleep(100)}
 await js('window.requestAnimationFrame=()=>0;true');await sleep(300);
 const step=n=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/60);true');
 const angle=()=>js('checkGame.state.heading');
 const mouse=(type,x,y,extra={})=>call('Input.dispatchMouseEvent',{type,x,y,...extra});
 const sweep=async places=>js('('+function(places){
  const g=checkGame,c=g.camera,rows=[];
  for(const mark of places){
   if(mark)g.go(mark);
   for(let i=0;i<24;i++)g.frame(1/60);
   const old=c.position.clone(),rot=c.quaternion.clone();
   let delta=0,angular=0,through=0;
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight'}));
   for(let i=0;i<190;i++){
    g.frame(1/60);
    delta=Math.max(delta,old.distanceTo(c.position));
    angular=Math.max(angular,rot.angleTo(c.quaternion));
    old.copy(c.position);rot.copy(c.quaternion);
    if(mark&&g.campus.boxes.some(q=>q.base<c.position.y&&q.top>c.position.y&&rectDist(c.position.x,c.position.z,q)===0))through++
   }
   window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));
   rows.push([mark?.[0]||'room',+delta.toFixed(4),+(angular*180/Math.PI).toFixed(3),through])
  }
  return rows
 }.toString()+')('+JSON.stringify(places)+')');
 const room=await sweep([null]);console.log('room',room);
 await key('ArrowLeft');await step(190);await key('ArrowLeft',true);
 await key('KeyW');await step(60);await key('KeyW',true);await step(300);
 assert.ok(await js('checkGame.state.out'));
 const places=[['open',780,784,0],['wall',674,849,0],['pillar',713,897,0],['corner',715,888.9,0],['stairs',848,880,0],['arch',689,919,0],['wall2',665,926.99,0],['H2 宿舍楼',508,646.55,0]];
 const campus=await sweep(places);console.log('campus',campus);
 await js('checkGame.go(["input",780,784,0]);true');
 await call('Page.bringToFront');await call('Emulation.setFocusEmulationEnabled',{enabled:true});
 await mouse('mouseMoved',450,300);
 await mouse('mousePressed',450,300,{button:'left',buttons:1,clickCount:1});
 for(let i=1;i<=10;i++){await mouse('mouseMoved',450+6*i,300,{buttons:1});await step(1)}
 await mouse('mouseReleased',510,300,{button:'left',clickCount:1});await step(30);
 const dragged=await angle();
 await mouse('mousePressed',500,330,{button:'left',buttons:1,clickCount:1});
 await js("window.dispatchEvent(new Event('blur'));true");
 await mouse('mouseMoved',721,330,{buttons:1});await mouse('mouseReleased',721,330,{button:'left',clickCount:1});
 await step(20);const blurred=await angle();
 await call('Page.bringToFront');await call('Emulation.setFocusEmulationEnabled',{enabled:true});
 await js("window.dispatchEvent(new Event('focus'));true");await sleep(150);
 const full=await js("(()=>{let r=document.getElementById('fullscreen').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
 await mouse('mouseMoved',...full);for(const t of ['mousePressed','mouseReleased'])await mouse(t,...full,{button:'left',clickCount:1});
 await sleep(650);await step(30);
 const first=await angle(),locked=await js("!!document.pointerLockElement");
 const move=dx=>js("document.getElementById('game').dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:"+dx+"}));true");
 await move(5);await step(20);const a=await angle();
 await move(532);await step(30);const spike=(await angle())-a;
 const start=await angle();
 for(let i=0;i<16;i++){await move(6);await step(1)}
 await step(30);const normal=(await angle())-start;
 console.log({dragged,blur:blurred-dragged,locked,lockShift:first-blurred,spike,normal});
 if(compare)return;
 assert.ok(Math.abs(first-blurred)<.001,'lock must not rotate');
 const vertical=await js(`(()=>{
  const g=checkGame,c=g.camera,old=c.quaternion.clone();
  let peak=0;
  const press=(code,up=false)=>window.dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code}));
  press('ArrowUp');
  for(let i=0;i<210;i++){
   if(i===42)press('ArrowUp',true);
   if(i===65||i===145){press('KeyF');press('KeyF',true)}
   g.frame(1/60);peak=Math.max(peak,old.angleTo(c.quaternion));old.copy(c.quaternion)
  }
  return [peak,g.state.pitch,c.getWorldDirection(new THREE.Vector3()).y]
 })()`);
 console.log('pitch through takeoff and landing',vertical);
 assert.ok(vertical[0]<.03&&vertical[1]<-.95&&Math.abs(vertical[2]+Math.sin(vertical[1]))<.001);
 assert.ok(locked);assert.ok(Math.abs(spike)<.001&&Math.abs(normal+.2544)<.001);
 assert.ok(Math.abs(blurred-dragged)<.001&&Math.abs(dragged+.3)<.001);
 for(const [name,d,a,through] of room.concat(campus)){
  assert.ok(d<.64&&a<3&&through===0,name+' camera motion');
 }
 console.log('PASS')
},file,1100,700).catch(e=>{console.error(e);process.exitCode=1})
