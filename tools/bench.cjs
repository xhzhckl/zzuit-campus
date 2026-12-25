const run=require('./test.cjs'),fs=require("fs");
const entry=process.argv[2]||'春日入卷.html',tag=entry.includes('previous')?'old':'new';
run(async ({js,shot,key,sleep})=>{
 for(let i=0;i<200;i++){if(await js("!!window.checkGame"))break;await sleep(100)}
 await js("window.requestAnimationFrame=()=>0;true");await sleep(300);
 const stats=await js(`(()=>{
  const {renderer:r,scene,camera,campus}=checkGame,gl=r.getContext();
  r.setPixelRatio(1);r.setSize(960,540,false);
  const list=[];scene.traverse(o=>{if(o.isMesh){
    const g=o.geometry;list.push([o.name||o.parent.name||o.parent.parent?.name||'-',o.id,Math.floor((g.index?.count||g.attributes.position?.count||0)/3)*(o.count||1),o.geometry.type,o.count||1]);}});
  const dbg=gl.getExtension("WEBGL_debug_renderer_info");
  return {depth:gl.getParameter(gl.DEPTH_BITS),driver:dbg&&gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),big:list.sort((a,b)=>b[2]-a[2]).slice(0,24),textures:r.info.memory.textures}
 })()`);
 console.log(stats);
 const bench={};
 async function measure(name,h=0){
  const data=await js(`(()=>{
   const {renderer:r,scene,camera:c,campus,frame,state:s}=checkGame,gl=r.getContext();
   const px=new Uint8Array(4),ms=[];
   let a=0,b=0;
   function draw(){
    const t=performance.now();frame(1/60);
    if(s.out)campus.updateWater(30+t/1000,r,scene,c,s.pos);
    r.render(scene,c);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    ms.push(performance.now()-t);
   }
   for(let i=0;i<11;i++)draw();
   const sample=ms.slice(3).sort((a,b)=>a-b);
   let changed=0;
   if(${h}>200){
    const capture=()=>{r.render(scene,c);const data=new Uint8Array(960*540*4);gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,data);return data};
    const old=capture();c.position.y+=.012;const now=capture();c.position.y-=.012;
    for(let i=0;i<old.length;i+=4)if(Math.max(Math.abs(old[i]-now[i]),Math.abs(old[i+1]-now[i+1]),Math.abs(old[i+2]-now[i+2]))>24)changed++;
   }
   return {tri:r.info.render.triangles,calls:r.info.render.calls,near:c.near,ms:Math.round((sample[3]+sample[4])*5)/10,alt:s.pos.y,changed,px:960*540};
  })()`);
  console.log(name,data);bench[name]=data;await shot('tools/'+tag+'-'+name+'.jpg')
 }
 const step=n=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/30);true');
 await measure('archive');await key("KeyW");await step(30);await key("KeyW",true);await step(165);
 await measure('gate');
 await js("checkGame.go(['秋月塘',840,662.6,.745]);true");await measure('pond');
 await js("checkGame.go(['高空',777,876,0]);true");
 await key('KeyF');await key('KeyF',true);await key('ArrowDown');await step(24);await key('ArrowDown',true);
 await key('Space');await step(425);await key('Space',true);await step(14);
 await measure('overhead',325);
 // Freeze all animation, then nudge only the lens by 12 mm. Compare patch
 // interiors well away from edges. Both versions use the original camera code.
 const patches=await js(`(()=>{
  const {renderer:r,scene,camera:c,campus,frame,state:s}=checkGame,gl=r.getContext(),results=[];
  const buf=new Uint8Array(960*540*4);
  function capture(){
   r.render(scene,c);gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,buf)
  }
  for(const h of [100,200,325])for(const [name,x,z] of [['lake',1090,783],['road',790,865]]){
   s.pos.set(x,h,z+16);frame(0);
   c.position.set(x,h+3,z);c.lookAt(x,0,z-.01);c.updateMatrixWorld();
   campus.updateWater(100+h,r,scene,c,s.pos);
   const size=Math.floor(540/(2*Math.tan(c.fov*Math.PI/360)*(h+3))*9);
   const sample=()=>{
    capture();const arr=[];
    for(let i=480-size;i<480+size;i++)for(let j=270-size;j<270+size;j++){
     const k=(j*960+i)*4;arr.push(buf[k],buf[k+1],buf[k+2])
    }
    return arr;
   };
   const a=sample();let changed=0,delta=0;
   for(let run=0;run<5;run++){
    c.position.y+=.012;const b=sample();
    for(let i=0;i<a.length;i+=3){
     const peak=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
     delta+=peak;if(peak>24)changed++;
    }
   }
   const samples=a.length*5/3;
   results.push({h,name,changed,samples,average:+(delta/samples).toFixed(2)})
  }
  return results;
 })()`);
 console.log(patches);bench.patches=patches;
 fs.writeFileSync('tools/'+tag+'-bench.json',JSON.stringify({entry,stats,bench},null,2));
},entry,960,540).catch(err=>{console.error(err);process.exitCode=1})
