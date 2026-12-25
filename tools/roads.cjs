// Offline plan audit. Uses the same local curve implementation as the game. Coordinates in metres.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const {routes,routeWidths,campusWalks,buildings,rectDist,lakes,park}=vm.runInNewContext(
 `const {abs,cos,sin,hypot,min,max,sqrt,atan2}=Math,PI=Math.PI,TAU=PI*2;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x);
 `+read('layout.js')+'\n'+read('hill.js')+
 '\n;({routes,routeWidths,campusWalks,buildings:campusLayout(),rectDist,lakes,park:hillPark})');
const {hypot,min,max,abs}=Math;
const streets=routes.map((p,i)=>({p,w:routeWidths[i],id:'R'+i}));
const walks=campusWalks.map(({p,w},i)=>({p,w,id:'P'+i}));
const all=[...streets,...walks];
function dist(x,z,path){
 let d=Infinity;
 for(let j=1;j<path.p.length;j++){
  const [a,b]=path.p[j-1],[u,v]=path.p[j];
  const dx=u-a,dz=v-b,t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
  d=min(d,hypot(x-a-t*dx,z-b-t*dz));
 }
 return d
}
function inside(x,z,points){
 let result=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[i],[u,v]=points[j];
  if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)result=!result;
 }
 return result
}
function sample(path,callback){
 for(let j=1;j<path.p.length;j++){
  const [x,z]=path.p[j-1],[a,b]=path.p[j],n=Math.ceil(hypot(a-x,b-z)*2);
  for(let i=0;i<=n;i++)callback(x+(a-x)*i/n,z+(b-z)*i/n)
 }
}
let errors=0;
const solids=buildings.flatMap(b=>b.boxes.filter(q=>q.base<1.8));
const links=all.map(()=>new Set());
for(const [i,path] of all.entries()){
 const {id,p,w}=path,hits=new Map(),pen=w/2,street=i<streets.length;
 const mark=(n,d,x,z)=>{if(d<pen&&(hits.get(n)?.[0]??Infinity)>d)hits.set(n,[d,x.toFixed(1),z.toFixed(1)])};
 sample(path,(x,z)=>{
  for(const q of solids){
   if(abs(q.x-x)>140||abs(q.z-z)>140)continue;
   // Gatehouse lane separators and the low, walkable range deck are intentional.
   if(q.building.kind==='eastGate'&&q.hw<=1.1)continue;
   if(q.building.kind==='golf'&&q.top<.45)continue;
   mark(q.building.name,rectDist(x,z,q),x,z)
  }
  if(x>680&&x<1165&&lakes.slice(0,2).some(l=>inside(x,z,l))){
   const bridge=(x>974&&x<1094&&abs(z-365)<7)||(z>=655&&z<=695&&(abs(x-900)<6||abs(x-1019)<6));
   if(!bridge)mark('水域',0,x,z);
  }
  for(let j=0;j<i;j++)if(!links[i].has(j)&&dist(x,z,all[j])<=pen+all[j].w/2){
   links[i].add(j);links[j].add(i)
  }
 });
 const ends=[];
 for(const [x,z] of [p[0],p.at(-1)]){
  if(x===0||x===1280||z===0||z===1280||hypot(x-p[0][0],z-p[0][1])===0&&hypot(x-p.at(-1)[0],z-p.at(-1)[1])<.1)continue;
  // Paving and bridgeheads are valid destinations for walking links.
  if(!street&&((abs(x-655)===9&&z>=435&&z<=601)||park.plaza(x,z)||hypot(x-811,z-585)<.5||hypot(x-696,z-757)<=26||
      (abs(x-790)<=28.5&&z>=822&&z<=975)))continue;
  let nearest=[Infinity];
  for(const other of street?streets:all)if(other!==path){
   const d=dist(x,z,other)-other.w/2;
   if(d<nearest[0])nearest=[d,other.id]
  }
  if(nearest[0]>.1)ends.push([x,z,nearest[0].toFixed(1),nearest[1]])
 }
 if(hits.size||ends.length){
  errors++;
  console.log(id,JSON.stringify([...hits].map(([k,[d,x,z]])=>[k,d.toFixed(1),x,z])),JSON.stringify(ends))
 }
}
const reached=new Set([0]);
for(const i of reached)for(const j of links[i])reached.add(j);
const isolated=all.flatMap((p,i)=>reached.has(i)?[]:[p.id]);
console.log('roads',streets.length,'walks',walks.length,'buildings',buildings.length,'issues',errors,'isolated',isolated);
// Sweep the shuttle body along both splines, including its front/rear overhang.
const T=require('../vendor/three.min.js');
const bus=vm.runInNewContext(read('transit.js').match(/const paths=(\[[\s\S]*?\n \]);/)[1]);
for(const [id,route] of bus.entries()){
 const line=new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(x,0,z)),true,'catmullrom',.11);
 const n=Math.ceil(line.getLength()*2);
 let worst=-Infinity,where,nearest=Infinity,what;
 for(let i=0;i<n;i++){
  const p=line.getPointAt(i/n),t=line.getTangentAt(i/n);
  for(const d of [-3.64,0,3.64])for(const w of [-1.15,1.15]){
   const x=p.x+d*t.x+w*t.z,z=p.z+d*t.z-w*t.x;
   const margin=min(...streets.map(s=>dist(x,z,s)-s.w/2));
   if(margin>worst){worst=margin;where=[x,z].map(u=>u.toFixed(1))}
   for(const q of solids){
    if(abs(q.x-x)>140||abs(q.z-z)>140)continue;
    const clearance=rectDist(x,z,q);
    if(clearance<nearest){nearest=clearance;what=q.building.name}
   }
  }
 }
 console.log('bus',id,'outer margin',worst.toFixed(2),where,'nearest',what,nearest.toFixed(2));
 if(worst>0||nearest<=0)errors++;
}
if(errors||isolated.length)process.exitCode=1;
