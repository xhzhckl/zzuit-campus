// Alternate builds in the same browser session. Batch timing includes update,
// mirror passes, main rendering and one sync per batch to drain the GPU queue.
const run=require('./test.cjs'),fs=require('fs'),path=require('path'),url=require('url');
const old=process.argv[2]||'tools/previous-garden.html',recent=process.argv[3]||'春日入卷.html';
run(async ({call,js,sleep,key})=>{
 const output={};
 for(const [i,entry] of [old,recent,recent,old].entries()){
  if(i){
   await call('Page.navigate',{url:'about:blank'});await sleep(250);
   await call('Page.navigate',{url:url.pathToFileURL(path.resolve(entry)).href+'#test'});
  }
  for(let j=0;j<220;j++){await sleep(90);if(await js("!!window.checkGame"))break}
  await js("window.requestAnimationFrame=()=>0;true");await sleep(180);
  await js("checkGame.renderer.setPixelRatio(1);checkGame.renderer.setSize(960,540,false);true");
  const dest=output[entry]??={};
  async function measure(name){
   const data=await js(`(()=>{
    const {renderer:r,scene,camera:c,campus,frame,state:s}=checkGame,gl=r.getContext(),p=new Uint8Array(4),ms=[];
    for(let j=0;j<7;j++){
     const t=performance.now();
     for(let i=0;i<14;i++){
      frame(1/60);if(s.out)campus.updateWater(90+(j*14+i)/60,r,scene,c,s.pos);
      r.render(scene,c)
     }
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);ms.push(+( (performance.now()-t)/14 ).toFixed(3))
    }
    return ms.slice(2);
   })()`);
   console.log(entry,name,data);(dest[name]??=[]).push(...data)
  }
  const step=n=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/30);true');
  await measure('archive');await key("KeyW");await step(30);await key("KeyW",true);await step(165);
  await measure('gate');
  await js("checkGame.go(['秋月塘',840,662.6,.745]);true");await measure('pond');
  await js("checkGame.go(['高空',777,876,0]);true");
  await key('KeyF');await key('KeyF',true);await key('ArrowDown');await step(24);await key('ArrowDown',true);
  await key('Space');await step(425);await key('Space',true);await step(14);
  await measure('overhead');
  if(old.includes('previous-south')){
   await js("checkGame.go(['南区西',738,897,Math.PI/2]);true");await measure('engineering');
   await js("checkGame.go(['南区东',840,880,-Math.PI/2]);true");await measure('medicine');
   await js("checkGame.go(['高层',505,711,0]);true");await measure('h2')
  }
  if(old.includes('previous-academy')){
   await js("checkGame.go(['学院正面',614,462,1.4]);true");await measure('academies');
   await js("checkGame.go(['院内',535,443,2.14]);true");await measure('court')
  }
 }
 for(const [entry,samples] of Object.entries(output)){
  for(const [name,arr] of Object.entries(samples)){
   const sorted=arr.slice().sort((a,b)=>a-b);
   console.log(entry,name,((sorted[4]+sorted[5])/2).toFixed(2))
  }
 }
 fs.writeFileSync(old.includes('previous-south')?'tools/south-paired.json':old.includes('previous-academy')?'tools/academy-paired.json':'tools/paired.json',JSON.stringify(output,null,2));
},old,960,540).catch(e=>{console.error(e);process.exitCode=1})
