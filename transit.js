// Game-only scenery. Routes are chosen for visual pacing, not real bus schedules.
function campusShuttles(parent,prop){
 const vehicle=new T.Group(),jade=0x16766e,navy=0x22303b,glass=0x345269,white=0xeee9dd;
 box(vehicle,navy,0,.43,0,2.18,.32,7.06);
 box(vehicle,white,0,1.54,0,2.25,2.31,7.2);
 box(vehicle,jade,0,.716,0,2.27,.52,7.22);
 box(vehicle,navy,0,2.048,0,2.29,1.15,7.26);
 box(vehicle,white,0,2.742,0,2.29,.164,7.29);
 box(vehicle,0xb4b9b9,0,2.888,.69,1.68,.261,2.69);
 const sign=flat(0xffffff,{map:texture(512,96,c=>{
  c.fillStyle='#121e25';c.fillRect(0,0,512,96);c.textAlign='center';
  c.fillStyle='#ffd98c';c.font='bold 68px Microsoft YaHei,sans-serif';c.fillText('校园接驳车',256,72)
 })});
 for(const s of [-1,1]){
  const face=panel(vehicle,sign,0,2.46,s*3.644,1.78,.299);
  if(s===-1)face.rotation.y=PI;
  box(vehicle,glass,0,1.864,s*3.642,2.13,.784,.023);
  box(vehicle,0x237349,0,.697,s*3.641,.53,.171,.026);
  box(vehicle,navy,0,.379,s*3.62,2.19,.11,.11);
  for(const t of [-1,1]){
   box(vehicle,s===1?0xb03425:0xffefb8,t*.849,.85,s*3.625,.365,.189,.06);
   box(vehicle,navy,s*1.211,2.23,-3.23,.28,.082,.079);
   box(vehicle,navy,s*1.349,2.068,-3.22,.121,.36,.171)
  }
  for(let j=0;j<7;j++){
   const z=-3+j;
   if(s>0&&(j===0||j===4)){
    box(vehicle,navy,s*1.139,1.61,z,.07,2.09,.988);
    for(const dz of [-.212,.212])box(vehicle,glass,s*1.188,1.68,z+dz,.026,1.63,.36)
   }else box(vehicle,glass,s*1.148,2.057,z,.027,1.008,.92);
  }
  box(vehicle,jade,s*1.132,1.328,0,.025,.089,7.2)
 }
 const body=batch(vehicle),fleet=[];
 const paths=[
  [[751.7,955],[751.7,829],[751.7,809],[753.4,803.5],[759,801.8],[820,801.8],
   [825.6,803.5],[827.3,809],[827.3,829],[827.3,955],[827.3,971],[825.6,976.6],
   [820,978.3],[759,978.3],[753.4,976.6],[751.7,971]],
  [[912.6,345],[911,115],[910.7,98],[908.7,92],[903,89.3],[796,89.3],
   [790.4,92],[788.3,98],[788.3,115],[788.3,345],[788.3,360],[790.4,366],
   [796,369],[904,368],[910,365],[912.7,359]]
 ];
 for(const [i,route] of paths.entries()){
  const line=new T.CatmullRomCurve3(route.map(([x,z])=>new V(x,0,z)),true,'catmullrom',.11);
  const root=group(parent);root.add(body.clone());
  const wheels=[];
  for(const s of [-1,1])for(const t of [-1,1]){
   const w=group(root,s*1.057,.433,t*2.24);
   cyl(w,0x22242a,0,0,0,.431,.431,.257).rotation.z=PI/2;
   cyl(w,0x9aa5ae,s*.145,0,0,.235,.235,.061).rotation.z=PI/2;
   box(w,navy,s*.179,0,0,.032,.077,.307);wheels.push(w)
  }
  ground(root,flat(0x11111a,{transparent:true,opacity:.81,map:blurMap,depthWrite:false}),0,.13,0,4.55,10.67);
  fleet.push({item:prop(root,'校园接驳车',0,null,true),root,wheels,line,length:line.getLength(),speed:0,u:i?.07:.21})
 }
 return (dt,heroPos)=>{
  for(const bus of fleet){
   if(bus.item.broken)continue;
   const point=bus.line.getPointAt(bus.u),dir=bus.line.getTangentAt(bus.u);
   point.y=campusY(point.x,point.z);const d=point.distanceTo(heroPos),ahead=dir.dot(heroPos.clone().sub(point));
   const yielding=heroPos.y<point.y+3&&d<11&&ahead>0&&abs(dir.z*(heroPos.x-point.x)-dir.x*(heroPos.z-point.z))<2.1;
   bus.speed=mix(bus.speed,yielding?0:7.5,1-Math.exp(-dt*(yielding?5:1.3)));
   bus.u=(bus.u+bus.speed*dt/bus.length)%1;
   bus.root.position.copy(point);bus.root.rotation.y=atan2(-dir.x,-dir.z);
   bus.root.rotation.order='YXZ';bus.root.rotation.x=Math.atan((campusY(point.x+dir.x*2,point.z+dir.z*2)-campusY(point.x-dir.x*2,point.z-dir.z*2))/4);
   for(const w of bus.wheels)w.rotation.x-=dt*bus.speed/.431
  }
 }
}
