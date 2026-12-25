// Compare the loaded game, including procedural vertex buffers, with the last
// teaching-court release. The fixture only contains footprints and mesh summaries.
const run=require('./test.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const baseline=process.argv[2]==='--record-previous';
const file=baseline?'tools/previous-south.html':process.argv[2]||'春日入卷.html';
const saved='tools/south-before.json';
run(async({js,sleep})=>{
 for(let i=0;i<200;i++){if(await js('!!window.checkGame'))break;await sleep(100)}
 const rows=await js(`(()=>{
  const g=checkGame,c=g.campus;
  const textures=new Map();
  // FNV-1a on the original binary arrays, independent of generated object IDs.
  function fingerprint(a){
   if(!a)return null;
   const bytes=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
   let v=2166136261;
   for(let i=0;i<bytes.length;i++)v=Math.imul(v^bytes[i],16777619);
   return (v>>>0).toString(16)
  }
  function model(o){
   const t=o.material.map?.image;
   if(t&&t.getContext&&!textures.has(t)){
    // Sample average RGB over a 4x4 grid. Subpixel rasterization of gradients
    // can differ between Chrome processes even when the source is unchanged.
    const rgb=new Float64Array(48);
    const pixels=t.getContext('2d').getImageData(0,0,t.width,t.height).data;
    for(let z=0;z<t.height;z++)for(let x=0;x<t.width;x++){
     const offset=(Math.floor(z*4/t.height)*4+Math.floor(x*4/t.width))*3;
     for(let j=0;j<3;j++)rgb[offset+j]+=pixels[(z*t.width+x)*4+j]
    }
    textures.set(t,Array.from(rgb,u=>Math.round(1600*u/t.width/t.height)/100))
   }
   const a=o.geometry.attributes;
   return [o.material.color.getHex(),fingerprint(o.geometry.index?.array),...['position','normal','uv','color'].map(k=>fingerprint(a[k]?.array)),textures.get(t)]
  }
  return c.buildings.map(b=>{
   c.detail({x:b.x,y:1,z:b.z});
   const boxes=b.boxes.map(q=>[q.x,q.z,q.hw,q.hd,q.base,q.top,q.c,q.s]);
   // Include each mesh at its highest detail while the game is still at the table.
   return {name:b.name,kind:b.kind,layout:[b.x,b.y,b.z,b.w,b.h,b.d,b.angle],collision:fingerprint(new Float64Array(boxes.flat())),geometry:b.obj.children.map(model)}
  })
 })()`);
 assert.equal(new Set(rows.map(r=>r.name)).size,rows.length);
 if(baseline){
  assert.equal(rows.length,57);assert.ok(rows.some(b=>b.kind==='mech'));
  fs.writeFileSync(saved,JSON.stringify(rows));console.log('saved',rows.length);return
 }
 const dorm=n=>rows.find(b=>b.name===n+' 宿舍楼');
 assert.deepEqual(dorm('H2').layout.slice(3),dorm('H8').layout.slice(3));
 assert.deepEqual(dorm('H2').geometry,dorm('H8').geometry,'H2 should match the original H8 mesh');
 const before=JSON.parse(fs.readFileSync(saved,'utf8'));
 const stable=before.filter(b=>!['tower2','mech','pharm','southL','southR','annex','hall'].includes(b.kind));
 assert.equal(stable.length,46);
 const actual=rows.filter(b=>b.kind!=='southCourt'&&b.name!=='H2 宿舍楼');
 assert.deepEqual(actual.map(b=>b.name),stable.map(b=>b.name));
 let differences=[];
 for(const b of stable){
  const now=actual.find(t=>t.name===b.name);
  assert.equal(b.geometry.length,now.geometry.length,b.name);
  for(let i=0;i<b.geometry.length;i++){
   const m=b.geometry[i],n=now.geometry[i];
   assert.deepEqual(m.slice(0,6),n.slice(0,6),b.name+' changed vertex data');
   if(m[6]||n[6]){
    assert.ok(m[6]&&n[6]);
    const diff=Math.max(...m[6].map((x,k)=>Math.abs(x-n[6][k])));
    if(diff>0.01)console.log('texture delta',b.name,i,diff);
    if(diff>1)differences.push([b.name,'texture',diff])
   }
  }
  for(const field of ['layout','collision','kind']){
   if(JSON.stringify(now[field])!==JSON.stringify(b[field])){
    differences.push([b.name,field])
   }
  }
 }
 console.log('unchanged candidate count',stable.length,'differences',differences);
 assert.deepEqual(differences,[]);
 assert.equal(rows.length,63);
 assert.deepEqual(rows.filter(b=>b.layout[2]>=980).map(b=>b.name),['南门']);
 assert.ok(!(await js("bookmarks.some(b=>/双创园|化学工程/.test(b[0]))")));
 console.log('PASS')
},file,960,540).catch(e=>{console.error(e);process.exitCode=1})
