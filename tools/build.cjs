const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname,'..'));
const read = name=>fs.readFileSync(name,'utf8');
// Keep all source files in the project. The offline edition contains a single
// compressed stream of first-party game code and the bundled Three.js library.
const {gzipSync}=require('node:zlib');
const scripts=[];
let built=read('index.html')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,src)=>'<style>\n'+read(src)+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{scripts.push(read(src));return ''});
const source=scripts.join('\n;\n'),packed=gzipSync(source,{level:9}).toString('base64');
require('node:vm').createScript(source,{filename:'spring-campus.js'});
const loader=`<script>
/*
${read('vendor/LICENSE-three.txt')}*/
(async function loadGame(){
 try{
  const data=Uint8Array.from(atob("${packed}"),ch=>ch.charCodeAt(0));
  const ready=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
  const script=document.createElement('script');
  script.textContent=await new Response(ready).text();
  document.body.appendChild(script);script.remove();
 }catch(err){
  document.getElementById('status').textContent='当前浏览器无法解包游戏，请用新版 Chrome 或 Edge 打开。';
  console.error(err)
 }
})();
</script>`;
built=built.replace('</body>',()=>loader+'\n</body>');
if(/<script src=|<link rel="stylesheet"/.test(built))throw Error("External code detected");
fs.writeFileSync('春日入卷.html',built);
console.log('Offline HTML ready, '+Buffer.byteLength(built)+' bytes');
