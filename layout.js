// East campus. +X east, +Z south. One unit ≈ 1 m (relative, not survey coordinates).
// Placement is hand-traced against satellite imagery, then cross-checked with the
// campus photographs and place labels. See research.md and architecture.md.
// Each campus wing is radial. The links run from wall to wall at the same
// setback on each adjoining wing. +x on a link always points to the next wing.
function academyPoint(b,x=0,z=0){
 return [b.x+x*cos(b.angle)+z*sin(b.angle),b.z-x*sin(b.angle)+z*cos(b.angle)]
}
const academyPlans=[-1,1].map(sign=>{
 const west=sign<0,inner=-sign,academy=west?'west':'east',label=west?'信科楼':'文华楼';
 const names=west?['信科楼 3 号楼 · 信息工程学院','信科楼 2 号楼','信科楼 1 号楼']:
  ['文华楼 3 号楼 · 商学院','文华楼 2 号楼 · 外国语学院','文华楼 1 号楼 · 管理学院'];
 const wings=[[157,431,85,.417],[125,482,88,.69],[80,523,89,.967]].map(([dx,z,w,a],i)=>({
  name:names[i],academy,inner,wing:3-i,kind:'academyWing',x:655+sign*dx,z,w,d:19.2,h:22.6,angle:inner*a
 }));
 const courts=[0,1].map(i=>{
  const a=wings[i],b=wings[i+1];
  function join(front){
   const setback=front?5.6:17.6,dir=front?inner:sign;
   const p=academyPoint(a,dir*(a.w*.5-setback),a.d/2);
   const q=academyPoint(b,dir*(b.w*.5-setback),-b.d/2);
   const dx=q[0]-p[0],dz=q[1]-p[1],span=hypot(dx,dz);
   const name=label+(front?' · '+(i?'南':'北')+'拱廊':' '+(i+4)+' 号楼 · 连廊');
   return {academy,name,inner,pair:i,kind:front?'arcade':'gallery',x:(p[0]+q[0])/2,z:(p[1]+q[1])/2,
    w:span+2.3,d:front?5.6:7.2,h:front?13.55:17.4,angle:atan2(-dz,dx),span,
    core:8.25,back:18.1,porch:7.35}
  }
  const front=join(true),rear=join(false);
  return {a,b,front,rear,inner,sign}
 });
 return {wings,courts}
});
function academySolids(b,solid){
 const {w,d,h,wing,inner,span,core,back,porch}=b;
 if(wing){
  solid(0,0,w,d,h+.11);
  solid(-inner*w*.24,0,10.6,6.6,h+2.72,0,h);
  if(wing!==2)solid(inner*(w/2-3.24),(wing===1?1:-1)*(d/2-3.24),8.1,8.1,h+5.15);
  for(const dir of [-1,1])if(wing===2||dir===(wing===1?-1:1)){
   const portal=b.academy==='east'?(wing!==2||dir===1):wing===3,gap=portal?9.8:6.7;
   for(let i=0;i<3;i++)solid(0,dir*(d/2+.69-.17*i),gap-1.5,1.38-.34*i,.18*(i+1));
   for(const s of [-1,1])solid(s*(gap*.5-.37),dir*(d/2+.66),.76,.99,3.7);
   solid(0,dir*(d/2+.63),gap,1.34,5.22,0,3.68)
  }
 }else if(b.kind==='arcade'){
  const bay=span/3;
  solid(0,0,w,d,h,0,8);
  for(let i=0;i<=3;i++){
   const x=(i-1.5)*bay;
   solid(x,0,1.06,d,8,0,4.39);
   for(const s of [-1,1])solid(x,s*(d/2-.51),1.08,1.17,4.39);
   // Stepped clearance follows the curved soffit when flying through.
   for(const dir of [-1,1])if(dir>0?i<3:i>0)for(let k=0;k<6;k++){
    const width=(bay-1.06)/12,t=1-(k+.45)/6;
    solid(x+dir*(.53+(k+.5)*width),0,width,d,8,0,4.45+3.55*sqrt(1-t*t))
   }
  }
 }else{
  solid(0,0,w,d,h,0,4.06);
  solid(0,inner*(back-porch)/2,core*2,back+porch,h+1.06);
  for(const s of [-1,1])for(let i=1;i<=4;i++){
   const x=s*mix(core,span*.5,i/4);
   for(const t of [-1,1])solid(x,t*(d*.5-.15),.57,.71,4.09)
  }
 }
}
// Both residences use the H8 building at its original scale.
const h8Size=[74,28,66];
// Roof traces are stored as west-side extents in the campus coordinate system.
// Mirror across Renwen Avenue. The two inner wings have different ends and entrances.
const southPlans=[-1,1].flatMap(side=>{
 const west=side<0,label=west?'建工楼':'医学楼',x0=west?673:675;
 const blocks=[];
 function block(key,title,rects){
  const left=min(...rects.map(q=>q[1])),right=max(...rects.map(q=>q[2]));
  const far=min(...rects.map(q=>q[3])),near=max(...rects.map(q=>q[4]));
  const cx=(right+left)/2,z=(near+far)/2;
  const parts=rects.map(([type,l,r,n,s,h,base=0])=>({
   type,x:side*(cx-(l+r)/2),z:(n+s)/2-z,w:r-l,d:s-n,h,base
  }));
  blocks.push({key,side,parts,name:label+title,kind:'southCourt',x:790+side*(790-cx),z,
   w:right-left,d:near-far,h:max(...parts.map(p=>p.h))})
 }
 block('north',west?' 4 号楼':' 4 号楼 · 医学院实验楼',[
  ['long',613,718,828,848,23.4],['end',593,613,838,854,19.4],['end',718,737,838,854,19.4]
 ]);
 block('middle',west?' · 中楼':' · 医学院',[
  ['long',x0,west?727:726,872,888,22.6],...(west?[]:[['entry',726,730.6,874,886,6]])
 ]);
 block('south',' · 南楼',[
  ['long',614,686,907.5,926.5,22.6],['end',594,614,901,919,19.4]
 ]);
 block('outer',' · 外侧连廊',[
  ['side',608,614,853.7,901.3,12.1,4.5],['annex',594,608,870,884,12.5]
 ]);
 block('round',west?' · 梦想厅':' · 八角厅',[['octagon',698,724,906,932,13.4]]);
 block('northBridge',' · 北连廊',[['glass',718.5,724.5,853.7,872.3,12.3,4.6]]);
 block('portal',west?' · 建筑工程学院':' · 南连廊',[['glass',708,714,887.7,906.3,12.3,4.6]]);
 block('arches',' · 圆厅拱廊',[['arch',685.7,698.3,915.8,922.2,10.2,5.7]]);
 return blocks
});
function southSolids(b,solid){
 for(const {type,x,z,w,d,h,base} of b.parts){
  if(type==='octagon'){
   // Four crossing strips meet on the eight straight edges of the drum.
   const r=w/2,a=r*Math.tan(PI/8);
   solid(x,z,w,2*a,h);solid(x,z,2*a,w,h);
   for(const s of [-1,1])solid(x,z,w,2*a,h,s*PI/4);
  }else if(type==='entry'){
   for(let j=0;j<6;j++)solid(x+b.side*j*.18,z,w-.36*j,d,.17*(j+1));
   for(const dir of [-1,1])solid(x,z+dir*3.52,.95,.96,4.53);
   solid(x+b.side*.85,z,2.9,8.3,h,0,4.43)
  }else{
   solid(x,z,w,d,h,0,base);
   if(type==='long'){
    solid(x,z,w-2,d-2,h+1.42,0,h);
    const facing=b.key==='north'?1:-1;
    for(let j=0;j<3;j++)solid(x,z+facing*(d/2+1.07-j*.17),7.5,2.14-j*.34,.16*(j+1));
    solid(x,z+facing*(d/2+.96),7.8,1.92,4.45,0,3.89);
    for(const s of [-1,1])solid(x+s*3.35,z+facing*(d/2+.84),.5,.63,3.89)
   }
   if(type==='end')solid(x,z,7.78,6.69,h+2.66,0,h);
   if(type==='glass'&&b.side<0&&b.key==='portal'){
    solid(x+3.15,z,1.19,9.7,5.9,0,4.36);
    for(const s of [-1,1])solid(x+3.15,z+s*4.26,1.23,1.15,4.36)
   }
   if(type==='glass'||type==='side'){
    for(const t of type==='side'?[-1,-.31,.31,1]:[-1,-.51,.51,1]){
     const outer=type==='side';
     solid(x,z+t*(d/2-.55),w,outer?1:.81,base)
    }
   }
   if(type==='arch'){
    for(const t of [-1,0,1])solid(x+t*w/2,z,.77,d,base);
    const r=w/4-.37;
    for(const mid of [-w/4,w/4])for(const s of [-1,1])for(let j=0;j<5;j++){
     const u=(j+.5)/5;
     solid(x+mid+s*u*r,z,r/5,d,base,0,base-r+r*sqrt(1-u*u))
    }
   }
  }
 }
}
function campusLayout(buildResidence){
 const all=[];
 function place(name,kind,x,z,w,d,h,angle=0,rear=false,spec=null){
  const b={name,kind,x,z,w,d,h,angle,rear,...spec,boxes:[],hp:100,smashed:false};all.push(b);
  const a=cos(angle),s=sin(angle);
  function solid(dx,dz,l,breadth,height=h,offset=0,base=0){
   const r=angle+offset;
   b.boxes.push({x:x+dx*a+dz*s,z:z+dz*a-dx*s,hw:l*.5,hd:breadth*.5,c:cos(r),s:sin(r),base,top:height,building:b});
  }
  switch(kind){
   case 'arcade':case 'gallery':case 'academyWing':academySolids(b,solid);break;
   case 'library':
    // Leave the opening between the wings accessible. The tower rises at SW.
    for(let j=0;j<12;j++){
     const t=(j-5.5)*.401;
     solid(34*sin(t),-34*cos(t),15,21,j===0?h:30,-t);
    }
    solid(-6.5,-12,20,22,8.5);solid(10,-11,22,20,32);solid(-14.55,32.6,8.6,8.6,59);solid(0,13.25,43,49,4);for(let k=0;k<12;k++)solid(0,38+k*.72,26,.76,4-k/3);break;
   case 'eastGate':
    solid(0,0,30,10,11,0,8);solid(0,0,1.72,3,3);for(const s of [-1,1]){solid(s*14,0,10,9,5);solid(s*8,0,1.2,9,8)}break;
   case 'westGate':
    solid(0,0,10,1.8,1.55);for(const s of [-1,1]){solid(s*20,-3,18,7,9);solid(s*28,4,4,8,4)}break;
   case 'northGate':
    for(const s of [-1,1])solid(s*10,0,8,7,4.6);break;
   case 'golf':
    solid(46,0,42,20,13);solid(-21,0,92,10,5.85,0,4.36);solid(-21,0,92,10,.39);break;
   case 'gate':
    for(const dir of [-1,1]){
     solid(dir*13,-4,14,5,14);solid(dir*31,-5,19,3,6,dir*.28);
     solid(dir*36,-10,6,6,h);solid(dir*47,-7,7,7,h);solid(dir*30.6,7.2,7,7,h);
    }
    solid(0,-4,18,6,16,0,7);solid(0,12,18,1.72,2.7);break;
   case 'stands':
    for(const dir of [-1,1]){
     solid(dir*68,0,38,130,h);solid(0,dir*92,102,16,8);
    }break;
   case 'tower':
    // Record the replacement's exact terraces after the model normalizes its bounds.
    if(b.stepped&&buildResidence)b.source=buildResidence(kind,w,d,h,solid);
    else solid(0,0,w*.97,d*.95);
    break;
   case 'southCourt':southSolids(b,solid);break;
   case 'dorm':
    solid(0,-d*.385,w,17);solid(0,d*.385,w,17);solid(w*.407,0,16,d*.66);solid(-w*.30,d*.12,15,d*.32);break;
   case 'pool':case 'music':case 'gym':
    solid(0,0,w*.94,d*.58,h);solid(0,0,w*.6,d*.93,h*.86);break;
   default:solid(0,0,w*.97,d*.95);
  }
  return b;
 }
 place('南门','gate',790,1001,102,27,20);
 place('东门','eastGate',1154,364,38,10,12,PI/2);
 place('西门','westGate',220,204,60,15,9,-2.09);
 place('北门','northGate',649,73,29,8,5,PI);
 place('高尔夫学院','golf',1090,510,134,21,13,.05);
 place('行政楼','admin',790,700,98,40,40);
 place('图书馆','library',655,370,94,96,59);
 place('地球仪雕塑','globe',655,548,14,12,14);
 place('综合体育场','stands',195,395,184,208,33,-.51);
 place('体育馆','gym',285,148,60,70,19,.45);
 place('游泳馆','pool',383,199,91,74,21,.52);
 place('艺术楼','arts',522,205,58,44,25,-.51);
 place('音乐楼 · 音乐与教育学院','music',582,247,44,70,28,-.33);
 for(const plan of academyPlans){
  for(const b of [...plan.wings,...plan.courts.flatMap(c=>[c.front,c.rear])]){
   place(b.name,b.kind,b.x,b.z,b.w,b.d,b.h,b.angle,false,b)
  }
 }
 for(const b of southPlans)place(b.name,b.kind,b.x,b.z,b.w,b.d,b.h,0,false,b);
 place('建工实验中心','lab',588,766,73,45,15);
 place('文华餐厅','food',588,697,74,62,15);
 place('H1 宿舍楼','tower',421,578,78,30,69);
 place('H2 宿舍楼','tower',506,636,...h8Size,0,false,{stepped:true});
 place('H8 宿舍楼','tower',588,139,...h8Size);
 place('书华楼','dorm',731,156,88,76,23);
 place('致远楼','dorm',852,161,88,76,24);
 place('静逸楼','dorm',852,284,88,76,23);
 place('毓秀楼','dorm',966,497,88,76,23,-.04);
 place('风华楼','dorm',962,604,88,76,23,-.04);
 place('锦绣餐厅','center',745,260,74,62,14);
 place('北区场馆','shed',757,330,50,43,11);
 place('国际学术交流中心','shed',961,731,58,76,21,-PI/2);
 place('学生事务综合服务中心','slab',950,219,65,21,17,-PI/2);
 place('湖畔北楼','slab',939,124,85,19,17,PI/2);
 place('湖畔南楼','slab',951,307,75,18,17,PI/2);
 place('西北沿街楼','slab',374,82,151,23,15);
 place('东岸教学楼','slab',1092,198,104,25,17);
 place('东岸西楼','tower',1098,302,35,22,40,PI/2);
 place('东岸东楼','tower',1141,302,35,22,40,PI/2);
 return all;
}
function localXZ(x,z,b){
 const dx=x-b.x,dz=z-b.z;return [dx*b.c-dz*b.s,dz*b.c+dx*b.s];
}
function rectDist(x,z,b){const [u,v]=localXZ(x,z,b);return hypot(max(0,abs(u)-b.hw),max(0,abs(v)-b.hd))}
// World-space paths are the single source of truth for the road surface,
// junctions, planting clearances and the road audit in tools/roads.cjs.
function bendRoute(points,radius){
 const result=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const [x,z]=points[i],[a,b]=points[i-1],[u,v]=points[i+1];
  const l=hypot(a-x,b-z),r=hypot(u-x,v-z);
  const cut=min(radius,l*.37,r*.37);
  if(!cut||abs((x-a)*(v-z)-(z-b)*(u-x))<l*r*.075){result.push(points[i]);continue}
  const n=radius>6?6:4;
  for(let j=0;j<=n;j++){
   const t=j/n,d=cut*(1-t)**2/l,e=cut*t*t/r;
   result.push([x+(a-x)*d+(u-x)*e,z+(b-z)*d+(v-z)*e]);
  }
 }
 result.push(points.at(-1));return result
}
const streetPlan=[
 // The five perimeter roads join outside the grounds.
 [24,[[0,39],[1280,39]]],[24,[[0,1050],[1280,1050]]],
 [24,[[1180,0],[1180,1280]]],[24,[[0,437],[285,0]]],
 [24,[[0,437],[50,459],[128,558],[272,653],[438,747],[509,807],[555,892],[588,1000],[588,1050]]],
 // In the overhead view, the stadium road skirts the east of the pool.
 // A distinct pedestrian connection runs between the two sports halls.
 [9,[[211,613],[344,381],[393,303],[447,219],[460,139],[460,99]]],
 [9,[[460,99],[649,91],[790,91],[909,91]]],
 [9,[[649,39],[649,225],[655,296]]],
 [9,[[790,91],[790,366]]],
 [9,[[909,91],[911,368],[911,446],[900,550],[900,800]]],
 [9,[[649,209],[911,209]]],
 [10,[[724,368],[982,365.76],[1091,364.79],[1154,364],[1180,364]]],
 [8,[[454,176],[492,149],[549,172],[649,227]]],
 [8,[[447,219],[523,264],[569,298],[610,309]]],
 [9,[[344,381],[416,417],[447,490],[502,554],[555,593],[605,613],[655,618],[711,602],[781,573],[852,509],[911,425]]],
 [9,[[655,618],[654,800]]],
 [10,[[501,800],[1019,800]]],
 [9,[[750,800],[750,980]]],[9,[[829,800],[829,980]]],
 [9,[[582,980],[970,980],[1002,951],[1019,896],[1019,641],[1026,553],[1019,461],[993,420],[980,365.7]]],
 // Residence and service roads pass between, rather than through, buildings.
 [6,[[445,487],[423,535],[378,557],[370,596],[390,609],[553,609],[568,599]]],
 [6,[[390,609],[428,665],[541,665],[543,800]]],
 [6,[[541,665],[552,660],[553,609]]],
 [6,[[543,736],[654,736]]],
 [6,[[228,624],[278,539],[307,486],[385,495],[445,487]]],
 [6,[[1084,365],[1085,340],[1121,340],[1121,222],[1180,222]]],
 [6,[[911,446],[1005,447]]],
 [6,[[900.4,546],[1025,546]]],
 [8,[[900,654],[1019,654]]],
 [6,[[900,693],[1019,693]]],
 // The low footway across the golf water is a deck, not a through-road.

 [7,[[790,980],[790,1002],[778,1007],[775,1018],[775,1050]]],
 [7,[[790,1002],[802,1007],[805,1018],[805,1050]]],
 // Library pedestrian ring includes the two connections to the hill.
 [7,Array.from({length:65},(_,i)=>[651+73*cos(TAU*i/64),369+73*sin(TAU*i/64)])]
];
const routeWidths=streetPlan.map(([w])=>w);
const routes=streetPlan.map(([w,p])=>bendRoute(p,w>18?21:w>7?12:6));
// Pin each open branch to a centreline, not a curb. The last route is closed.
for(const r of routes.slice(0,-1)){
 for(const k of [0,r.length-1]){
  const [x,z]=r[k];if(!x||!z||x>=1280||z>=1280)continue;
  let nearest=4.2;
  for(const q of routes)if(q!==r)for(let i=1;i<q.length;i++){
   const [a,b]=q[i-1],dx=q[i][0]-a,dz=q[i][1]-b;
   const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1));
   const u=a+t*dx,v=b+t*dz,d=hypot(x-u,z-v);
   if(d<nearest){nearest=d;r[k]=[u,v]}
  }
 }
}
// The promenade and both side passages under the rear gallery are also
// used for planting and walk-through tests. Clip each route to the ring road.
function courtLane(c,t,lateral=0){
 const {front:f,rear:r}=c;
 const dx=r.x-f.x,dz=r.z-f.z,len=hypot(dx,dz);
 return [mix(f.x,r.x,t)+lateral*dz/len,mix(f.z,r.z,t)-lateral*dx/len]
}
function galleryPass(b){
 return mix(b.core,b.span/2,.375)
}
function courtExit(b,x,side,street){
 const [u,v]=academyPoint(b,x,0),dx=side*sin(b.angle),dz=side*cos(b.angle);
 let first=Infinity;
 for(let i=1;i<street.length;i++){
  const [a,z]=street[i-1],m=street[i][0]-a,n=street[i][1]-z,det=dx*n-dz*m;
  if(abs(det)<.0001)continue;
  const t=((a-u)*n-(z-v)*m)/det,k=((a-u)*dz-(z-v)*dx)/det;
  if(t>1&&k>=0&&k<=1)first=min(first,t)
 }
 if(!Number.isFinite(first))throw Error('Missing teaching court outlet '+b.name);
 return [u+dx*first,v+dz*first]
}
const campusWalks=(()=>{
 const walks=[];
 function path(p,w=3,tint='#d7c4ad'){walks.push({p:bendRoute(p,5),w,tint})}
 // Pedestrian approach from the west gate, around the three pools.
 for(const side of [-1,1])path([[-56,side*7.5],[0,side*7.5],[19,side*10],[147,side*10],[210,side*10]].map(([x,z])=>[224+cos(.51)*x-sin(.51)*z,206+sin(.51)*x+cos(.51)*z]),4,'#c9c1b9');
 path([[298,237],[348,145],[348,119],[460,119]],5.4);
 path([[348,145],[382,138],[453,176]],3.5);
 path([[242,205],[257,204],[316,231],[360,252],[411,274]],4.8);
 path([[147,213],[171,239],[203,250],[243,260],[334,308],[368,298]],4.8);

 path([[1130,366],[1140,387],[1158,402],[1157,417],[1148,432],[1144,454],[1152,476],[1161,491],[1163,507],[1161,528],[1151,543],[1150,563],[1158,589],[1161,625],[1158,679],[1164,748],[1165,834],[1159,916],[1152,949],[1135,973],[1104,1016],[1029,1016],[1002,951]],3.6,'#b47a66');
 path([[1077,365],[1096,389],[1109,404],[1114,432],[1119,470],[1120,488],[1160,490]],2.8);
 path([[1035,86],[1044,138],[1051,163],[1078,177],[1149,176],[1160,187],[1164,340],[1164,364]],3);
 path([[1051,163],[1056,167],[1128,167],[1149,176]],3.1);
 path([[1161,222],[1161,93],[1141,91],[1128,89],[1081,86],[1035,86]],3.1);
 path([[1085,340],[1077,268],[1097,255],[1163,255]],4.2);
 path([[909,91],[918,74],[954,73],[954,122],[965,187],[967,257],[969,317],[976,366]],3.6);
 path([[977,366],[994,407],[1022,464],[1033,510],[1040,625],[1036,654],[1018,654]],2.4);
 // 宿舍、球场围边和原有的机动车道相接。
 path([[911,378],[983,378],[984,441],[1003,447]],3);
 path([[918,695],[916,721],[916,762],[923,769],[1003,769],[1018,772]],4);
 path([[909,257],[933,258],[967,260]],3.3);
 path([[652,102],[782,102],[791,104],[909,104]],5);
 path([[790,221],[695,221],[680,229],[654,229]],4);
 path([[654,261],[690,262],[697,282],[700,336],[723,361]],4.5);
 path([[653,181],[681,179]],4);
 path([[908,338],[790,338]],3.6);
 path([[681,209],[681,180],[681,114],[672,92]],4.7);
 path([[671,299],[695,304],[789,301]],3.8);
 // 秋月塘北岸步道、西南侧亭廊和东岸交叉口。
 path([[663,616],[691,629],[703,636],[721,630],[760,617],[780,608],[814,578],[843,557],[870,545],[886,565],[889,601],[885,637],[891,651],[899,654]],3.8);
 path([[787,568],[804,581],[811,585]],3.5);
 path([[859,505],[872,520],[870,545]],3.4);
 path([[889,602],[899,602]],3.4);
 path([[696,606],[689,633],[695,654],[695,670],[704,687],[704,701],[711,715],[738,733]],3.3);
 path([[657,698],[682,698],[704,700],[737,700],[738,733]],3.8);
 path([[677,697],[681,680],[693,669],[713,674],[737,688],[737,700]],2.4);
 path([[853,727],[857,683],[882,694],[899,694]],3.6);
 path([[853,726],[855,715],[876,724],[901,743]],3.6);
 path([[704,700],[696,715],[696,731]],3.4);
 path([[1163,507],[1180,507]],3.6);
 path([[1024,513],[1033,513]],3.6);
 // 人文大道与南区两翼院落。
 for(const side of [-1,1]){
  const p=a=>a.map(([dx,z])=>[790+dx*side,z]);
  // Keep the routes centred in the open bays under both north-south links.
  const front=side<0?40:39;
  path(p([[front,863],[190,863],[213,863]]),4.4);
  path(p([[front,897],[137,897],[137,863]]),4.6);
  path(p([[137,897],[155,894],[193,894],[213,894]]),3.4);
  path(p([[101,897],[101,942],[101,980]]),3.28);
  path(p([[43,950],[77,944],[137,942],[168,951],[184,980]]),3.8);
  path(p([[146,944],[146,982]]),3.8);
  for(const z of [822,863,897,946])path(p([[26,z],[41,z]]),3.1);
 }
 path([[1019,863],[1003,863],[1003,894],[1019,894]],4);
 path([[1003,863],[1003,800]],4);
 path([[577,800],[577,863],[577,894],[555,894]],4);
 path([[577,863],[541,863]],4);
 // 西南侧宿舍与球场出入口。
 path([[275,502],[302,498],[345,516],[397,543],[401,549]],4.4);
 path([[278,656],[345,677],[398,643],[434,615],[466,614],[539,610],[568,599]],4);
 path([[410,731],[413,674],[427,658],[466,658],[541,662],[542,676]],4.2);
 path([[448,755],[480,716],[519,684],[542,677]],4.5);
 path([[307,486],[366,472],[395,467],[442,480]],3);
 // Walkway outside the three short facades turns onto the library promenade.
 for(const {wings,courts} of academyPlans){
  const inner=wings[0].inner;
  const [a,b]=courts.map(q=>academyPoint(q.front,0,-inner*14));
  path([a,b,[655-37*inner,482],[655-9*inner,482]],4.9,'#d2beb0');
  path([inner>0?[605,613]:[711,602],[655-inner*51,557],[655-inner*9,552]],4.1,'#d2beb0')
 }
 for(const plan of academyPlans)for(const c of plan.courts){
  const {front:f,rear:r,inner}=c,turn=academyPoint(r,0,-13*inner);
  path([courtExit(f,0,-inner,routes.at(-1)),[f.x,f.z],courtLane(c,.36),turn],5.8,'#c9bcae');
  for(const s of [-1,1]){
   const u=galleryPass(r)*s;
   path([turn,academyPoint(r,u,-13*inner),academyPoint(r,u,0),courtExit(r,u,inner,routes[14])],2.58,'#c9bcae')
  }
 }
 return walks;
})();
// Shared by drawn bays and physical vehicles. Orientation is the local Y rotation.
const carParks=[[865,785,12,0],[702,819,9,0],[955,783,12,0],[491,112,12,0],
 [367,105,11,0],[1103,351,8,0],[747,199.5,10,0],[733,1023,3,PI/2],
 [850,1023,3,PI/2],[590,79,4,PI/2],[665,122,5,0]];
const courtPlans=[[314,570,.53,4,3,20,34],[947,411,0,3,2,18,30],[1086,125,0,3,2,20,34]];
const lakes=[
 [[958,77],[1002,77],[1014,99],[1029,185],[1062,254],[1075,356],[1064,374],[1102,403],[1110,480],[1128,524],[1149,600],[1150,702],[1160,837],[1147,950],[1105,1010],[1031,1010],[1043,909],[1038,872],[1057,798],[1046,745],[1051,663],[1041,513],[1028,462],[1000,406],[987,358],[977,337]],
 [[697,658],[721,637],[782,615],[842,562],[868,551],[882,578],[876,664],[900,666],[1049,666],[1050,686],[875,686],[837,675],[720,672]],
 [[0,487],[48,530],[145,634],[308,726],[331,806],[431,840],[545,964],[540,1105],[568,1280],[350,1280],[359,1063],[383,1001],[258,933],[167,810],[0,694]]
];
function courtArrival(label,front){
 const [x,z]=academyPoint(front,0,-front.inner*27);
 return [label,x,z,atan2(x-front.x,z-front.z)]
}
const bookmarks=[
 ['图书馆',646,490,-.05],['南门',778,1040,-.205],['西门',186,185,-2.09],['北门',649,40,PI],['东门',1186,365,PI/2],['高尔夫学院',1156,571,.69],['行政楼',780,784,-.31],
 courtArrival('信科楼',academyPlans[0].courts[0].front),courtArrival('文华楼',academyPlans[1].courts[1].front),['综合体育场',194,397,-.51],
 ['游泳馆',315,258,-.77],['艺术楼',555,281,.43],['建筑工程学院',738,897,PI/2],['医学院',840,880,-PI/2],
 ['宿舍区',795,347,-.63],['秋月塘',840,662.6,.745],['文华餐厅',648,734,1.02],['英才广场',390,359,-1.55],['山顶亭',496,367,-1.57],
 ['H2 宿舍楼',508,711,0]
];
