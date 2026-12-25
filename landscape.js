// Tree wells and seating islands along the sports forecourt, outside both approaches.
const sportsWells=[[330,108],[330,122],[330,136],[328,151],[322,162],[316,173],
 [327,206],[321,217],[315,228],[370,129],[384,129],[398,129],[412,129],[424,129]];
function drawGround(buildings){
 const rnd=seed(512), size=3072;
 return texture(size,size,c=>{
  c.scale(size/1280,size/1280);c.lineJoin='round';c.lineCap='round';
  const path=(points,fill,stroke,width=1)=>{
   c.beginPath();for(const [x,z] of points)c.lineTo(x,z);
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  };
  function rect(x,z,w,d,col){c.fillStyle=col;c.fillRect(x-w*.5,z-d*.5,w,d)}
  function oval(x,z,w,d,col,line,width=1){
   c.beginPath();c.ellipse(x,z,w,d,0,0,TAU);if(col){c.fillStyle=col;c.fill()}
   if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
  }
  rect(640,640,1280,1280,'#84a658');
  for(let i=0;i<16000;i++){const r=2+rnd()*11;oval(rnd()*1280,rnd()*1280,r*1.6,r,i%2?'#fbff7317':'#14884611')}
  for(const p of lakes){
   const g=c.createLinearGradient(0,p[0][1],0,p[0][1]+550);g.addColorStop(0,'#57d6c8');g.addColorStop(1,'#33aaca');
   path(p,g,'#eef1cb',5);
   c.save();c.clip();c.lineCap='butt';
   for(let i=0;i<6800;i++)rect(rnd()*1280,rnd()*1280,2+rnd()*18,.35+rnd()*.6,i%2?'#aafff979':'#effffc8c');
   c.restore();
  }
  oval(811,635,19,13,'#78bf52','#ece1bb',2);
  // Axial plazas, two patterned promenades, bridges and internal roads.
  for(const [x,z,w,d] of [[791,761,239,78],[790,904,69,199],[654,512,31,221],[698,744,68,97],[337,168,180,158]])rect(x,z,w,d,'#eddfc9');
  // The entire street network is drawn in one set of passes, after the aprons.
  // Three long pools on the pedestrian axis between the west gate and plaza.
  c.save();c.translate(224,206);c.rotate(.51);
  rect(-21,0,78,72,'#cec6be');rect(98,0,161,33,'#c6c2b9');
  for(let x=-59;x<=178;x+=7)rect(x,0,.38,x<18?72:33,'#976456');
  for(let z=-35;z<=35;z+=7)rect(-21,z,78,.36,'#976456');
  for(const s of [-1,1]){
   rect(98,s*14,161,.65,'#8c5c56');rect(98,s*5,161,.62,'#886454');
   rect(76,s*19.6,118,5.6,'#577738');
   for(let x=31;x<139;x+=4)rect(x,s*11.85,.35,3.8,'#eee1cf');
  }
  c.restore();
  rect(649,75,44,35,'#bfb6ab');rect(1152,365,23,54,'#bfb6ab');
  rect(790,1009,145,60,'#81848a');rect(790,1014,37,15,'#83a15c');
  for(let s of [-1,1]){
   rect(790+s*32,1004,17,27,'#648643');rect(790+s*54,1012,20,39,'#517c43');
   rect(790+s*23,1022,.34,27,'#f7e8cc');
   for(let i=0;i<12;i++)path([[790+s*(31+i*1.5),1038],[790+s*(36+i*1.5),1031]],null,'#ffcf6e',.4)
  }
  oval(651,369,73,73,'#e9d7b7','#93a2a8',8);
  oval(651,369,60,60,null,'#c58272',2);
  for(let i=0;i<20;i++){const t=i*PI/10;
   path([[651+61*cos(t),369+61*sin(t)],[651+71*cos(t),369+71*sin(t)]],null,'#eadfc1',2.5)}
  for(const z of [617,760,932]){
   const x=z===617?655:790;
   for(let n=5;n>0;n--)oval(x,z,n*(z===760?2.5:1.4),n*(z===760?2.5:1.4),n%2?'#fbf8e1':'#c48472')
  }
  for(let n=6;n>0;n--)oval(696,757,n*4.2,n*4.2,n==1?'#67dadd':n%2?'#eed6b6':'#be8978');
  rect(655,521,9,141,'#6db848');
  for(const x of [641,647,663,669,760,770,811,821])rect(x,x<700?522:890,.65,x<700?160:155,'#be8c80');
  for(const x of [774,806])rect(x,854,4.3,87,'#79b660');
  // Regulation-style athletics field and the adjacent bank of outdoor courts.
  c.save();c.translate(195,395);c.rotate(.51);
  function stadium(r,col){
   c.beginPath();c.arc(0,-38,r,PI,TAU);c.arc(0,38,r,0,PI);c.closePath();
   c.fillStyle=col;c.fill();c.lineWidth=.32;c.strokeStyle='#fff8dc';c.stroke();
  }
  rect(0,0,175,199,'#d5d6cb');
  stadium(51,'#73baa0');for(let j=8;j>=0;j--)stadium(35+j*1.21,j?'#d46451':'#53b77a');
  for(let i=-5;i<=5;i++)rect(0,9.5*i,64,9.5,i%2?'#5dbb6e':'#75c870');
  c.strokeStyle='#fff';c.strokeRect(-32,-52,64,104);c.strokeRect(-32,0,64,52);
  oval(0,0,9,9,null,'white',.4);
  for(const s of [-1,1]){c.strokeRect(-19,36*s,38,s*16);c.strokeRect(-9,46*s,18,s*6)}
  c.restore();
  for(const [x,z,r,n,m,w,d] of courtPlans){
   c.save();c.translate(x,z);c.rotate(r);c.scale(w/20,d/34);rect(0,0,20*n,34*m,'#4baba2');
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const dx=(i-(n-1)*.5)*20,dz=(j-(m-1)*.5)*34;
    rect(dx,dz,16,30,'#e28566');c.strokeStyle='white';c.lineWidth=.26;c.strokeRect(dx-8,dz-15,16,30);
    rect(dx,dz,16,.3,'#ffffff');oval(dx,dz,2,2,null,'white',.3);
    for(const s of [-1,1]){rect(dx,dz+s*12,5,6,'#468c9f');oval(dx,dz+s*9,2,2,null,'white',.3)}
   }c.restore()
  }
  for(const b of buildings)if(!['stands','globe','gate'].includes(b.kind)){
   c.save();c.translate(b.x,b.z);c.rotate(-b.angle);
   if(['library','gym','pool','music'].includes(b.kind))oval(0,0,b.w*.62,b.d*.62,'#ead9bb');
   else if(b.kind==='southCourt'){
    for(const {x,z,w,d,type} of b.parts){
     if(type==='long'){
      const target=b.key==='south'?897:863,dir=b.key==='north'?1:-1;
      path([[x,z+dir*d*.5],[x,target-b.z]],null,'#afa598',4.68);
      path([[x,z+dir*d*.5],[x,target-b.z]],null,'#dacebe',4.15)
     }
     if(type==='octagon'){
      const rad=(w/2+2.5)/cos(PI/8);
      path(Array.from({length:8},(_,j)=>[x+rad*cos((j+.5)*PI/4),z+rad*sin((j+.5)*PI/4)]),'#e7d9bd')
     }else if(type!=='glass'&&type!=='side'&&type!=='arch')rect(x,z,w+5,d+5,'#e7d9bd')
    }
   }
   else rect(0,0,b.w+5,b.d+5,'#e7d9bd');
   c.restore()
  }
  // Inlaid stone bands are drawn into the paving, with no second surface.
  for(const b of buildings)if(b.kind==='gym'||b.kind==='pool'){
   c.save();c.translate(b.x,b.z);c.rotate(-b.angle);
   for(const d of [1.3,2.5])oval(0,0,b.w*.586+d,b.d*.586+d,null,'#ba9981',.48);
   c.restore()
  }
  for(const [x,z] of sportsWells){
   oval(x,z,3.15,3.15,'#dac5a9','#baa58d',.4);
   oval(x,z,2.1,2.1,'#699146','#f6e4c3',.54);
  }
  // The entrance walks meet the exact door centres. They stay on the same
  // terrain texture as the lanes, including when viewed from a high flight.
  for(const plan of academyPlans)for(const q of plan.courts){
   const r=q.rear,side=q.inner;
   const apron=academyPoint(r,0,side*5.7);
   c.save();c.translate(...apron);c.rotate(-r.angle);
   rect(0,0,r.core*2+3,28.4,'#c8bbac');c.restore();
   const mid=courtLane(q,.639);
   for(const [wing,s] of [[q.a,1],[q.b,-1]]){
    const door=academyPoint(wing,0,s*10);
    path([mid,door],null,'#afa89b',6.2);
    path([mid,door],null,'#d7cbba',5.7);
    c.save();c.translate(...door);c.rotate(-wing.angle);
    rect(0,1.9*s,12.6,4.9,'#cabdaf');c.restore()
   }
   for(const dir of [-1,1]){
    const points=[courtLane(q,.11,dir*3.91),courtLane(q,.57,dir*3.91)];
    path(points,null,'#777e5e',1.96);path(points,null,'#5e733c',1.55);
    for(const [t,k] of [[.16,8.1],[.37,9.4],[.55,12.9],[.7,7.2]])oval(...courtLane(q,t,k*dir),1.34,1.27,'#55733a')
   }
  }
  // Access aprons continue up to the actual first riser.
  for(const [u,v,w] of [[[815,880],[852,880],8.1],[[508,694],[509,647],6.2]]){
   path([u,v],null,'#aea696',w+.51);path([u,v],null,'#d9ccbc',w)
  }
  for(const side of [-1,1]){
   for(const z of [893.42,900.58])rect(790+side*60,z,20,1.63,'#5c733b');
   for(const z of [869.4,888.2])rect(790+side*150,z,22,1.77,'#5d743c')
  }
  paintRoutes(c);paintHillMap(c);
 });
}
function paving(){
 const tex=texture(512,512,c=>{
  const r=seed(991);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   c.fillStyle=(i+j)%2===0?'#cbbcb2':'#ddd6cd';
   if((i+j)%8===0||(i+16-j)%8===0)c.fillStyle='#ad786e';
   c.fillRect(i*32,j*32,32,32);c.strokeStyle='#97796677';c.strokeRect(i*32,j*32,32,32);
   c.fillStyle='rgba(94,55,33,'+r()*.08+')';c.fillRect(i*32,j*32,32,32)
  }
 });
 return (p,x,z,w,d)=>{
  const m=new T.MeshLambertMaterial({map:tiled(tex.clone(),w/16,d/16)});
  ground(p,m,x,.035,z,w,d).receiveShadow=true;
 }
}
function makeLandscape(p,buildings,hill,prop,map){
 const lawn=lawnMask(map),rnd=seed(359),canopy=botanical(p,map,lawn,hill),solids=buildings.flatMap(b=>b.boxes),planted=[];
 const edges=[];
 function border(r,margin){
  for(let j=1;j<r.length;j++){
   const [x,z]=r[j-1],u=r[j][0]-x,v=r[j][1]-z;
   edges.push({x,z,u,v,len:u*u+v*v,margin})
  }
 }
 routes.forEach((r,i)=>border(r,routeWidths[i]*.5+2));
 campusWalks.forEach(({p,w})=>border(p,w*.5+.7));
 function onCourt(x,z){
  return courtPlans.some(([a,b,r,n,m,w,d])=>abs((x-a)*cos(r)+(z-b)*sin(r))<n*w*.5+1.8&&abs((z-b)*cos(r)-(x-a)*sin(r))<m*d*.5+1.8)
 }
 function free(x,z,clearance=0){
  if(z>846&&z<909&&southPlans.some(b=>{
   const q=b.parts[0];if(q.type!=='long'||abs(x-b.x-q.x)>2.6+clearance)return false;
   return b.key==='north'?z<=863:b.key==='south'?z>=897:z>=863&&z<=872
  }))return false;
  if(x>813&&x<853&&abs(z-880)<4.6+clearance||abs(x-509)<4.3+clearance&&z>647&&z<696)return false;
  if(onCourt(x,z)||x>980&&x<1094&&abs(z-365)<12||abs(x-790)<5.1&&abs(z-778)<3.1)return false;
  if(hypot(x-790,z-759)<10.5||hypot(x-696,z-757)<10.5||hypot(x-704,z-700)<6.7)return false;
  if(carParks.some(([px,pz,n,a])=>abs(x-px)<(a?4.5:n*1.62+1.7)&&abs(z-pz)<(a?n*1.62+1.7:4.5)))return false;
  if(solids.some(b=>rectDist(x,z,b)<1.4+clearance))return false;
  for(const {x:a,z:b,u,v,len,margin} of edges){
   const dx=x-a,dz=z-b,t=clamp((dx*u+dz*v)/(len||1));
   if((dx-t*u)**2+(dz-t*v)**2<(margin+clearance)**2)return false
  }
  for(const path of lakes){
   let inside=false;
   for(let i=0,j=path.length-1;i<path.length;j=i++){
    const [a,b]=path[i],[u,v]=path[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
   }
   if(inside)return false
  }
  return true
 }

 // The west gate axis is a broad pedestrian plaza, with only the two
 // narrow planted borders available to the tree line.
 function onAxis(x,z){
  const d=(x-224)*cos(.51)+(z-206)*sin(.51);
  return d>-56&&d<172&&abs((z-206)*cos(.51)-(x-224)*sin(.51))<16.9
 }
 function tree(x,z,type=-1,k=.78+rnd()*.54){
  if(x>=815&&x<=854&&abs(z-880)<8||x>=710&&x<=750&&abs(z-897)<7||
     x>=488&&x<=523&&z>653&&z<721)return;
  // Keep sightlines inside the four courts and on their entrance axes.
  if(z>406&&z<560&&x>453&&x<865)for(const plan of academyPlans)for(const q of plan.courts){
   const f=q.front,u=x-f.x,v=z-f.z;
   if(abs(u*cos(f.angle)-v*sin(f.angle))<23&&abs(u*sin(f.angle)+v*cos(f.angle)-q.inner*28)<39)return
  }
  if(x>=360&&x<=581&&z>=259&&z<=410||hypot(x-220,z-204)<44||hypot(x-649,z-73)<21||onAxis(x,z)
     ||x>=776&&x<=886&&z>629&&z<=679||x>=642&&x<=669&&z>=415&&z<=446)return;
  if(!free(x,z,.36)||planted.some(b=>(x-b.x)**2+(z-b.z)**2<8))return;
  planted.push({x,z});
  canopy(x,z,type,k);
 }
 function row(x,z,u,v,step,type,k){
  const n=max(1,Math.floor(hypot(x-u,z-v)/step));for(let i=0;i<=n;i++)tree(mix(x,u,i/n),mix(z,v,i/n),typeof type==='function'?type(i):type,k*(.87+rnd()*.25))
 }
 // Blossoms frame the views down the two main axes.
 for(const s of [-1,1]){
  row(655+s*20,449,655+s*20,594,11,i=>i%4===3?1:3,.9);
  row(790+s*49,809,790+s*49,969,10,i=>i%3===1?3:5,1.1);
  row(790+s*31,809,790+s*31,961,12,i=>i%4===1?3:1,.84);
  row(790+s*45,724,790+s*45,777,11,3,.88);
  row(655+s*13,640,655+s*13,791,9,5,1);
  for(let i=0;i<26;i++){
   let a=i*.121;
   if(a<1.93||a>2.6)tree(651+sin(a)*79*s,369-79*cos(a),i%6===0?3:0,.86)
  }
  row(790+s*64,964,790+s*184,965,9,4,.89);
  row(790+s*63,991,790+s*170,991,8,-1,.85)
 }
 for(let i=0;i<16;i++)tree(655,451+i*5.5,5,.31+rnd()*.15);
 for(let i=0;i<19;i++){const a=i*TAU/19;tree(696+30*cos(a),757+30*sin(a),i%4===1?3:0,.7)}
 for(const pts of [[460,69,909,69],[473,167,621,242],[171,220,282,66],[360,373,460,130],[226,243,358,313],[74,431,111,487],
 [153,553,388,681],[210,573,414,695],[449,740,562,810],[665,107,666,291],[799,109,799,337],[914,112,914,334],[729,350,942,350],
 [970,171,972,317],[989,388,1024,461],[1034,469,1047,639],[1040,680,1046,859],[1036,874,1024,975],[717,632,840,574],[875,576,866,653],
 [715,678,776,679],[560,813,727,813],[848,811,980,811],[454,399,528,362],[362,438,415,427],[488,560,564,590],[741,590,832,512],
 [264,453,342,339],[242,530,332,409],[148,495,261,558],[132,488,205,552],[710,196,880,196],[916,385,901,652],[928,795,1011,793],
 [477,502,550,568],[950,890,949,899],[958,82,969,154],[200,194,327,265],[57,475,315,42]]){
  const t=pts[0]>980||pts[1]===632||pts[0]===875||pts[1]===678?4:-1;row(...pts,10,t,.88)
 }
 

 // Willows and alternating blossom borders leave the walkways and bridgeheads clear.
 row(738,626,779,611,8,4,.97);row(788,603,855,551,8,4,1.06);
 row(870,570,869,639,8,4,.9);
 // Varied groves on unused lawn pockets. Court lines, the track, axis and
 // hill have their own planting plans and are excluded from this scatter.
 for(let i=0;i<151;i++){
  const u=207+rnd()*811,v=89+rnd()*873;
  if(!lawn(u,v)||u<260&&v<480||u<213-v*.55||v>500+u*.89||hypot(u-655,v-370)<85)continue;
  for(let j=0;j<4;j++){
   const x=u+(rnd()-.5)*20,z=v+(rnd()-.5)*18;
   if(lawn(x,z)&&!planted.some(t=>(x-t.x)**2+(z-t.z)**2<33))tree(x,z,i%5===0&&j===2?3:j===3?5:0,.62+.43*rnd())
  }
 }
 for(const s of [-1,1]){
  canopy.bed(655+s*18,515,1.49,140);
  for(const [z,d] of [[838,26],[876,29],[921,39],[956,10]])canopy.bed(790+s*30.7,z,1.83,d);
  for(let i=0;i<6;i++)canopy.bed(790+s*16,819+i*14,3,9);
  canopy.bed(790+s*28,730.5,21,2.8);
  canopy.bed(655+s*44,441,24,1.85);
  canopy.bed(790+s*8.6,1019,15,1.3);
 }
 canopy.bed(655,491,6,89);canopy.bed(655,575,6,28);
 for(const [i,[x,z]] of sportsWells.entries()){
  tree(x,z,i%3===1?3:1,.89);
  canopy.bed(x,z,2.54,2.54)
 }
 for(const s of [-1,1]){
  for(const [dx,z,t,k] of [[32,498,5,.85],[49,510,3,.71],[38,534,1,1.1],[54,555,5,1.03],[68,575,1,.92],
   [75,562,3,.77],[87,582,1,.87],[107,569,1,.94],[126,558,5,.85],[84,405,1,.73],[48,428,3,.61],[50,447,5,.81]]){
   tree(655+s*dx,z,t,k)
  }
 }
 // The south gate forecourt is open. Keep the lawns planted behind the
 // gate and along the outer approaches without covering the two portals.
 for(const side of [-1,1]){
  const x=u=>790+side*u;
  for(let i=0;i<8;i++)tree(x(62+i*12),950+sin(i*3.64)*4,i%4===2?3:5,.96);
  for(let i=0;i<9;i++)tree(x(78+i*10),1001+sin(i*5)*2,i%3===0?3:1,1.05);
  for(const [u,z] of [[90,936],[105,935],[173,929],[192,943],[136,957],[158,954],
     [164,877],[130,879],[147,854],[112,855],[112,903],[55,934]])tree(x(u),z,1,.88);
  for(const z of [869.4,888.2])canopy.bed(x(150),z,22,1.77);
  for(const z of [893.42,900.58])canopy.bed(x(60),z,20,1.63);
  if(side===1)for(const z of [874.3,885.7])canopy.bed(843,z,11.4,1.9);
  canopy.bed(509+side*13.2,655.5,16.2,1.9)
 }
 hill?.plant?.(canopy);
 const updateVegetation=canopy.end();
 gardenFurniture(prop,free,planted,courtPlans,lawn);
 const decor=new T.Group();
 box(decor,0xb5845f,811,.22,615,3,.44,24);
 for(let i=0;i<3;i++){cyl(decor,0xf7e0c6,696,.21+i*1.6,757,8-3.5*i,7-3.5*i,.66);cyl(decor,0x65e1ee,696,.61+i*1.6,757,7.6-3.5*i,7.6-3.5*i,.18)}
 p.add(batch(decor));
 const updateCourts=academyHedges(p);
 return (pos,mini,time)=>{updateVegetation(pos,mini,time);updateCourts(pos,mini)};
}
