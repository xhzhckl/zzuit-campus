const run=require('./test.cjs'),assert=require('node:assert/strict');
run(async({js,call,shot,sleep,key,tap})=>{
 for(let i=0;i<100;i++){if(await js('!!window.checkGame'))break;await sleep(200)}
 const step=n=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/30);true');
 const state=()=>js('checkGame.state');
 const touch=(type,x,y)=>call('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await call('Emulation.setTouchEmulationEnabled',{enabled:true});await sleep(500);await shot('tools/mobile.jpg');
 await touch('touchStart',78,703);await step(180);await touch('touchEnd');
 assert.ok((await state()).out);
 await step(90);await sleep(500);await shot('tools/mobileCampus.jpg');
 const before=(await state()).heading;
 await touch('touchStart',210,320);await touch('touchMove',256,320);await touch('touchEnd');await step(15);
 const pan=(await state()).heading-before;
 console.log('touch pan',pan);assert.ok(Math.abs(pan+.23)<.003);
 await tap('KeyF');await key('Space');await step(70);await key('Space',true);
 assert.ok((await state()).pos.y>28);
 await tap('KeyF');await step(105);assert.ok((await state()).pos.y<1);
 await tap('KeyH');await shot('tools/mobileHelp.jpg');
 await tap('KeyH');await tap('KeyM');await shot('tools/mobileMap.jpg');
 await js("document.querySelector('#plan button').click()");await step(6);await sleep(400);await shot('tools/mobileLib.jpg');
 console.log(await state());
},'春日入卷.html',390,844).catch(e=>{console.error(e);process.exitCode=1})
