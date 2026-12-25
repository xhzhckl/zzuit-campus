const run=require('./test.cjs'),fs=require('fs');
const entry=process.argv[2]||'春日入卷.html',tag=entry.includes('previous')?'before':'after';
run(async({js,key,sleep,shot})=>{
 for(let j=0;j<180;j++){if(await js("!!window.checkGame"))break;await sleep(100)}
 await js("window.requestAnimationFrame=()=>0;document.getElementById('notice').hidden=true;true");await sleep(150);
 const step=n=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/30);true');
 await key('KeyW');await step(30);await key('KeyW',true);await step(158);
 const results=[];
 for(const [x,y,z,dx,dz] of [[850,1.65,643,0,-1],[767,.38,646,1,0],[1081,1.3,781,0,-1],[1085,.43,787,1,0]]){
  const sample=await js(`(()=>{
   const {renderer:r,scene,camera:c,campus}=checkGame,gl=r.getContext(),p=new Uint8Array(288*86*4),old=new Uint8Array(p.length);
   r.setSize(960,540,false);c.near=.23;c.updateProjectionMatrix();let large=0,peak=0,sum=0;
   checkGame.go(['湖边',${x},${z},0]);
   for(let i=0;i<41;i++){
    c.position.set(${x}+i*.019,${y}+.025*Math.sin(i*.21),${z});
    c.lookAt(c.position.x+${dx}*16,c.position.y-2.3,c.position.z+${dz}*16);c.updateMatrixWorld();
    campus.updateWater(25+${x}+i/60,r,scene,c,c.position);r.render(scene,c);
    gl.readPixels(336,102,288,86,gl.RGBA,gl.UNSIGNED_BYTE,p);
    let k=0;if(i)for(let j=0;j<p.length;j+=4){
     const delta=Math.abs(p[j+1]-old[j+1]);sum+=delta;if(delta>36){k++;large++}
    }
    peak=Math.max(peak,k);old.set(p);
   }
   return {large,peak,mean:+(sum/40/288/86).toFixed(2)}
  })()`);
  console.log(x,sample);results.push(sample);await shot('tools/water-'+tag+x+'.jpg')
 }
 fs.writeFileSync('tools/water-'+tag+'.json',JSON.stringify(results))
},entry,960,540).catch(err=>{console.error(err);process.exitCode=1})
