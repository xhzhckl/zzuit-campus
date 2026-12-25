// A one-byte planting mask follows actual paving, curved paths and verge widths.
// It also keeps the small-scale grass out of water and the athletics track.
function lawnMask(map){
 const n=1280,c=document.createElement('canvas');c.width=c.height=n;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(map.image,0,0,n,n);
 const data=g.getImageData(0,0,n,n).data,mask=new Uint8Array(n*n);
 for(let i=0,j=0;i<mask.length;i++,j+=4){
  const r=data[j],green=data[j+1],b=data[j+2];
  if(green>r+10&&green>b+40&&r>b+10)mask[i]=1;
 }
 return (x,z)=>x>0&&z>0&&x<1200&&z<1068&&mask[(x|0)+n*(z|0)]===1;
}

// A small set of reusable, independent street fixtures. The entire text
// atlas is shared by every sign. The parent batches near and distant shapes.
function academyHedges(parent){
 const random=seed(398),round=new T.SphereGeometry(1,8,6);
 // Dark centre, sunlit leaves and alternating clipped shrubs like the stair walk.
 const material=new T.MeshLambertMaterial({map:texture(256,256,c=>{
  c.fillStyle='#4a622d';c.fillRect(0,0,256,256);
  const colors=['#37502a','#354829','#506b26','#72833e','#7e9640','#94a649','#aaba5b'];
  for(let i=0;i<7400;i++){
   const x=random()*256,y=random()*256,t=random()*PI;
   c.fillStyle=colors[Math.floor(random()*colors.length)];
   c.beginPath();c.ellipse(x,y,1.1+random()*2,2+random()*3,t,0,TAU);c.fill()
  }
 })});
 const rows=[];
 for(const plan of academyPlans)for(const q of plan.courts){
  const shrub=cluster(parent,round,material);
  for(const s of [-1,1]){
   for(let i=0;i<=20;i++){
    const [x,z]=courtLane(q,.11+i*.023,s*(3.91+.05*sin(i*1.93)));
    const r=.86+.13*random();
    shrub(i%3===0?0xd3efb6:0xfffce2,x,.54,z,r,.71+random()*.17,r*1.17,0,i*.81)
   }
   for(const [t,k] of [[.16,8.1],[.37,9.4],[.55,12.9],[.7,7.2]]){
    const [x,z]=courtLane(q,t,k*s);shrub(0xe2f7bd,x,.68,z,1.25,1.17,1.23,0,s*k)
   }
  }
  rows.push([shrub.end(),...courtLane(q,.38)])
 }
 for(const side of [-1,1]){
  const shrub=cluster(parent,round,material);
  for(const s of [-1,1]){
   for(let i=0;i<=20;i++){
    const x=790+side*(50+i*.97),z=897+s*3.58;
    shrub(i%4?0xe1e471:0xbcd06e,x,campusY(x,z)+.51,z,.78,.46+random()*.18,.82,0,i*.8)
   }
   for(const [u,z] of [[75,863],[55,863],[112,897],[142,863],[155,894]]){
    for(let i=-2;i<=2;i++)shrub(0xc4dfb0,790+side*(u+i*1.75),.59,z+s*3.77,.99,.9,.94,0,i)
   }

  }
  rows.push([shrub.end(),790+side*106,882])
 }
 const front=cluster(parent,round,material);
 for(const s of [-1,1])for(let j=-1;j<=1;j++){
  const x=509+s*(11+j*3.46);front(0xf3ec99,x,campusY(x,655.5)+.55,655.5,1,.9,.94,0,j)
 }
 rows.push([front.end(),506,655.5]);
 return (pos,mini)=>{
  for(const [row,x,z] of rows)row.visible=!mini&&(pos.x-x)**2+(pos.z-z)**2+pos.y**2<120**2
 }
}

function gardenFurniture(prop,free,trees,courts,lawn){
 const iron=0x344655,slate=0x4a6670,rim=0xdec18a,cream=0xf4e3ba,stone=0xd9d2be,bulb=0xfff4cf;
 const occupied=[],styles=new Map();
 const labels=['春日入卷','书香校园','图书馆','秋月塘','英才广场','人文大道','综合体育场','文华餐厅','教学区','东校区'];
 const prints=new T.MeshLambertMaterial({map:texture(1024,512,c=>{
  for(let i=0;i<labels.length;i++){
   c.save();c.translate((i%2)*512,Math.floor(i/2)*100);
   c.fillStyle=i%2?'#22677b':'#922d37';c.fillRect(0,0,512,100);
   c.strokeStyle='#edcf90';c.lineWidth=3;c.strokeRect(9,8,494,84);
   c.textAlign='center';c.textBaseline='middle';c.font='bold 61px KaiTi,STKaiti,serif';
   c.fillStyle='#fff5db';c.fillText(labels[i],256,54);
   for(let x of [44,468]){
    c.save();c.translate(x,50);c.rotate(.785);c.fillStyle='#ebd194';c.fillRect(-9,-9,18,18);c.restore()
   }
   c.restore()
  }
 })});
 function plaque(p,id,x,y,z,w,h){
  const g=planeGeo.clone(),uv=g.attributes.uv;
  for(let i=0;i<4;i++)uv.setXY(i,(id%2)*.5+.004+.492*uv.getX(i),1-(Math.floor(id/2)*100+98-96*uv.getY(i))/512);
  return mesh(p,g,prints,x,y,z,w,h,1)
 }
 function place(kind,name,x,z,a,r,build){
  if(!styles.has(kind)){
   const model=new T.Group(),proxy=new T.Group();build(model,proxy);
   styles.set(kind,[model,proxy])
  }
  const [model,proxy]=styles.get(kind),p=model.clone();
  p.position.set(x,0,z);p.rotation.y=a;occupied.push({x,z,r});
  prop(p,name,r,proxy.children.length?proxy.clone():null)
 }
 function vacant(x,z,r){
  return free(x,z,r)&&!trees.some(t=>(t.x-x)**2+(t.z-z)**2<(r+.82)**2)
    &&!occupied.some(t=>(t.x-x)**2+(t.z-z)**2<(r+t.r+1.35)**2)
 }
 function lamp(x,z,a=0,style=0){
  if(!vacant(x,z,.37))return;
  const h=style===2?6.95:5.2;
  place('lamp'+style,style===2?'道路照明灯':'庭院灯',x,z,a,.18,(p,low)=>{
   cyl(p,iron,0,.37,0,.148,.24,.85,6);
   mesh(p,new T.CylinderGeometry(.068,.107,h-.41,6,1,true),slate,0,h*.5+.37,0);
   cyl(p,rim,0,.85,0,.15,.15,.105,6);
   box(low,slate,0,h*.5,0,.14,h,.14);
   if(style===2){
    box(p,slate,0,h-.09,.71,.145,.152,1.58).rotation.x=-.16;
    box(p,iron,0,h+.08,1.54,.46,.145,1.06);
    box(p,bulb,0,h-.011,1.57,.41,.077,.91);
    box(low,slate,0,h,1,.31,.24,2);
   }else{
    for(const s of [-1,1]){
     box(p,rim,.345*s,h-.47,0,.98,.093,.11).rotation.z=s*.714;
     cyl(p,bulb,s*.72,h+.095,0,.264,.144,.51,6);
     cyl(p,iron,s*.72,h+.437,0,.05,.34,.215,6);
     box(low,bulb,s*.72,h,0,.38,.61,.38)
    }
    cyl(p,rim,0,h+.34,0,.02,.147,.71,5);
    box(low,iron,0,h-.21,0,1.5,.104,.107);
    if(style===1){
     box(p,iron,0,h-1.22,0,2.06,.055,.067);
     for(const s of [-1,1]){
      box(p,s<0?0x922d37:0x22677b,s*.59,h-1.98,0,.65,1.42,.047);
      for(const t of [-1,1]){
       const panel=group(p,s*.59,h-1.98,t*.028);panel.rotation.y=t<0?PI:0;
       panel.rotation.z=PI/2;plaque(panel,s<0?0:1,0,0,.012,1.4,.62)
      }
     }
    }
   }
  })
 }
 function bench(x,z,a){
  if(!vacant(x,z,.98))return;
  place('bench','木格长椅',x,z,a,.71,(p,low)=>{
   for(let i=0;i<4;i++)box(p,i%2?0xb56f42:0x995033,0,.502,i*.163-.237,2.38,.076,.144);
   for(let i=0;i<3;i++)box(p,i%2?0xbc744a:0x9e5836,0,.666+i*.148,-.262-i*.033,2.38,.126,.076).rotation.x=-.2;
   for(const s of [-1,1]){
    box(p,iron,s*.91,.197,0,.108,.548,.51);
    box(p,iron,s*.91,.714,-.34,.1,.69,.111).rotation.x=-.2;
    box(p,slate,s*.91,.719,.025,.102,.082,.681)
   }
   box(low,0x945731,0,.46,0,2.38,.142,.68);box(low,0xac6239,0,.773,-.31,2.38,.485,.09)
  })
 }
 for(const plan of academyPlans)for(const q of plan.courts){
  for(const side of [-1,1]){
   const [x,z]=courtLane(q,.478,5.45*side);
   lamp(x,z,q.front.angle);
   const [u,v]=courtLane(q,.308,5.84*side);
   bench(u,v,q.front.angle-side*q.inner*PI/2)
  }
 }
 // Symmetric fixtures along the two pedestrian axes. Breaks align with
 // paths leading out toward the teaching buildings.
 for(const s of [-1,1]){
  for(let i=0;i<7;i++){
   lamp(655+s*14.7,446+i*24,-s*PI/2,i%2);
   bench(655+s*14.83,457+i*22,-s*PI/2);
   lamp(790+s*27,810+i*26,-s*PI/2,i%2);
   bench(790+s*26.8,815+i*24,-s*PI/2);
   lamp(728+i*21,751+s*28,0,i%2)
  }
  for(let i=0;i<4;i++){
   const a=.62+i*.6;
   bench(651+s*66*cos(a),369+66*sin(a),atan2(-s*cos(a),-sin(a)))
  }
 }
 // Keep sightlines clear along the footpath from the west gate.
 for(const [i,[x,z]] of sportsWells.entries()){
  const angle=i>=9?PI:i>=6?-1.07:i<3?PI/2:2.07;
  if(i%2===0)bench(x+3.37*sin(angle),z+3.37*cos(angle),angle);
  else lamp(x+3.44*sin(angle),z+3.44*cos(angle),angle,1)
 }
 // Offset each post normal to the street. Sampling by travelled distance
 // avoids dense clusters at the short chords of curves.
 routes.forEach((pts,id)=>{
  if(id<5||routeWidths[id]<8)return;
  let next=29,side=id%2?1:-1;
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z,len=hypot(dx,dz);
   if(len<.01)continue;
   const u=dx/len,v=dz/len,w=routeWidths[id]/2+2.94;
   while(next<len){
    const px=x+u*next,pz=z+v*next;
    if(!(px>716&&px<845&&pz>722)&&!(px>340&&px<581&&pz>253&&pz<405)
      &&!(px>972&&px<1098&&abs(pz-365)<17)&&!(px>880&&abs(pz-676)<26)){
     for(const s of [side,-side]){
      const a=px-v*w*s,b=pz+u*w*s;
      if(!vacant(a,b,.39)||occupied.some(t=>(t.x-a)**2+(t.z-b)**2<49))continue;
      lamp(a,b,atan2(v*s,-u*s),2);
      if(lawn(a-u*6,b-v*6)&&id%2===0)bench(a-u*6,b-v*6,atan2(v*s,-u*s));
      break
     }
    }
    next+=64;side*=-1
   }
   next-=len
  }
 });
 for(const [x,z,a] of [[742,619,.3],[772,608,.3],[846,552,-.72],[887,613,-PI/2],[722,678,PI],[684,686,PI/2],[851,690,PI/2],[865,701,0],[1010,772,PI/2],[769,103,0],[670,181,PI/2],[758,335,PI],[814,338,0],[407,658,.2],[596,652,0],[701,865,PI],[877,866,PI],[559,688,PI/2],[1009,574,PI/2],[870,342,0]])bench(x,z,a);
 // The side paths now pass beneath the teaching wings. Keep the seats and
 // lamps on the grass strip between the north walk and the courtyard beds.
 for(const s of [-1,1]){
  bench(790+s*149,868.1,PI);
  lamp(790+s*155,868.1,PI)
 }
 // Pedestrian markers at landmarks, using a small weather hood and paired posts.
 for(const [id,u,v,a] of [[2,645,451,0],[3,804,584,PI],[4,401,320,-2.09],[5,776,963,0],[6,259,299,-2.63],[7,611,732,0],[8,595,567,1.2],[9,808,992,0]]){
  const center=[[0,0],[4,0],[-4,0],[0,5],[0,-5],[6,-5],[-6,5]].find(([dx,dz])=>vacant(u+dx,v+dz,.73));
  if(!center)continue;
  const x=u+center[0],z=v+center[1];
  place('guide'+id,labels[id]+'导览牌',x,z,a,.76,(p,low)=>{
   for(const s of [-1,1]){
    box(p,stone,s*1.06,.106,0,.33,.31,.37);box(p,iron,s*1.06,.995,0,.116,2.02,.143);
    box(low,iron,s*1.06,.72,0,.138,1.5,.158)
   }
   box(p,0x38565b,0,1.58,0,2.59,.777,.159);
   box(p,rim,0,1.99,0,2.74,.077,.27);
   for(const t of [-1,1])plaque(group(p,0,1.58,0),id,0,0,t*.089,2.47,.67).rotation.y=t<0?PI:0;
   box(low,0x37555d,0,1.58,0,2.59,.8,.19)
  })
 }
 // Basket stands share one model. Orient the backboard toward the court.
 for(const [cx,cz,a,n,m,w,d] of courts)for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(const s of [-1,1]){
  const x=(i-(n-1)/2)*w,z=(j-(m-1)/2)*d+s*(d/2-1.04);
  place('backboard','篮球架',cx+x*cos(a)-z*sin(a),cz+x*sin(a)+z*cos(a),-a+(s>0?PI:0),.34,(p,low)=>{
   box(p,0x246163,0,.92,0,.31,1.94,.35);
   box(p,0x266763,0,2.53,.84,.214,2.37,.188).rotation.x=.947;
   box(p,0xe8ede9,0,3.45,1.93,1.82,1.12,.072);
   box(p,0xb95144,0,3.275,1.98,.73,.55,.026);
   box(p,0xe8ede9,0,3.275,2.005,.63,.45,.04);
   mesh(p,new T.TorusGeometry(.233,.026,3,9),0xd56a37,0,3.05,2.24).rotation.x=PI/2;
   box(low,iron,0,1.61,0,.24,3.26,.26);box(low,0xe7ecea,0,3.45,1.93,1.82,1.12,.088)
  })
 }
 for(const [x,z] of [[811,634],[704,700]]){
  place('pavilion','水岸亭',x,z,0,0,(p,low)=>{
   for(const q of [p,low]){
    cyl(q,stone,0,.256,0,6.2,6.5,.51,6);
    for(let i=0;i<6;i++){
     const x=4*sin(i*PI/3),z=4*cos(i*PI/3);
     box(q,0x90402f,x,2.48,z,.47,4.14,.47);
     if(q===p){
      box(q,stone,x,.703,z,.74,.355,.74);box(q,rim,x,4.13,z,.81,.14,.81);
      const a=group(q,x,0,z);a.rotation.y=i*PI/3;
      box(a,0x9f4434,0,4.36,.24,1.15,.29,1.52)
     }
    }
   }
   cyl(p,0x853c2a,0,4.44,0,6.53,6.41,.235,6);
   for(let j=0;j<7;j++){
    const r=6.96-j*.9;
    cyl(p,j%2?0x41525b:0x445962,0,4.714+j*.397,0,r-.75,r,.413,6)
   }
   cyl(p,rim,0,7.89,0,.025,.514,1.11,8);
   cyl(low,0x445962,0,5.9,0,.22,6.96,3,6)
  })
 }
 place('mast','广场高杆灯',655,618,0,3.51,(p,low)=>{
  for(const q of [p,low]){
   cyl(q,stone,0,1.2,0,3.2,4,2.4,12);cyl(q,0xc8d8e1,0,12,0,.2,.44,23,7);
   cyl(q,slate,0,23.6,0,1.8,1.43,.65,10);
  }
  for(let k=0;k<10;k++){
   const h=group(p,0,23.6,0);h.rotation.y=k*PI/5;
   box(h,iron,0,0,1.85,.7,.62,.31);box(h,bulb,0,-.04,2.036,.62,.46,.12)
  }
 })
}

// Grass clumps are generated in a fixed world grid around the walker. A
// deterministic hash keeps each stem in place when the active cells change.
function springGrass(parent,lawn,hill,wind){
 const rnd=seed(9236);
 // A few tufts per square metre. The blades have individual bases, inclinations
 // and shaded tips, so even a grazing camera cannot see intersecting cards.
 const geom=new T.BufferGeometry(),pos=[],cols=[];
 function face(a,b,c,root,tip){
  pos.push(...a,...b,...c);cols.push(...root,...root,...tip)
 }
 const shades=[0x739447,0x85a448,0xb1bf55,0x8ebe52,0x91ae4b];
 for(let k=0;k<6;k++){
  const u=rnd()-.5,v=rnd()-.5,h=.4+.56*rnd();
  const n=k%2?6:8;
  for(let j=0;j<n;j++){
   const angle=j*2.4+k,c=cos(angle),s=sin(angle);
   const x=u+c*rnd()*.088,z=v+s*rnd()*.088,y=h*(.46+.63*rnd());
   const w=.014+.016*rnd(),bend=.02+rnd()*.124;
   const tip=new T.Color(shades[(j+k)%5]).toArray();
   const root=new T.Color(j%2?0x496e2b:0x587432).toArray();
   face([x+s*w,0,z-c*w],[x-s*w,0,z+c*w],[x+c*bend,y,z+s*bend],root,tip)
  }
 }
 const size=33,capacity=size*size;
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geom.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 const mat=flat(0xffffff,{vertexColors:true,side:T.DoubleSide});
 const eye={value:new V()};
 mat.onBeforeCompile=shader=>{
  shader.uniforms.turfTime=wind;shader.uniforms.observer=eye;
  shader.vertexShader='uniform float turfTime; uniform vec3 observer;\n'+shader.vertexShader
    .replace('#include <begin_vertex>',`#include <begin_vertex>
     vec3 p=instanceMatrix[3].xyz;
     float f=1.-smoothstep(9.,14.5,distance(p,observer));
     transformed.y*=f;
     transformed.x+=transformed.y*.073*sin(turfTime*1.84+p.x*.76+p.z*.43);
    `)
 };
 const obj=new T.InstancedMesh(geom,mat,capacity),matrix=new T.Matrix4();
 const palette=[0xf2ffa6,0xe7efd7,0xd1e0a4,0xcee597,0xf5ffe7].map(c=>new T.Color(c));
 obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.frustumCulled=false;obj.count=0;
 parent.add(obj);
 let lastX,lastZ;
 return (pos,mini)=>{
  obj.visible=!mini&&pos.y<34;
  if(!obj.visible)return;
  eye.value.copy(pos);
  const ix=Math.round(pos.x/3)*3,iz=Math.round(pos.z/3)*3;
  if(ix===lastX&&iz===lastZ)return;
  lastX=ix;lastZ=iz;
  let n=0;
  for(let a=ix-16;a<=ix+16;a++)for(let b=iz-16;b<=iz+16;b++){
   if((a-ix)**2+(b-iz)**2>270)continue;
   let id=Math.imul(a,73856093)^Math.imul(b,19349663);
   id=Math.imul(id^(id>>>17),0x45d9f3b)>>>0;
   const x=a+(id&255)/410-.31,z=b+((id>>>8)&255)/410-.31;
   if(!lawn(x,z)||!lawn(x-.85,z)||!lawn(x+.85,z)||!lawn(x,z-.85)||!lawn(x,z+.85))continue;
   if((abs(x-655)<21&&z>430&&z<607)||(abs(x-790)<31&&z>794&&z<1000)||hillPark.plaza(x,z)||hypot(x-528,z-367)<11)continue;
   if(x>466&&x<583&&abs(z-367)<3.15||abs(x-528)<3.1&&z>331&&z<367)continue;
   const y=campusY(x,z)+hill.height(x,z);
   const angle=(id>>>16&63)*.097,spread=.87+((id>>>22)&15)*.052;
   const patch=.56+.2*sin(x*.478+z*.4)+.22*cos(z*.34);
   const h=.138+(.14+.21*patch)*(.18+.85*(id>>>26)/63);
   const u=cos(angle)*spread,v=sin(angle)*spread;
   matrix.set(u,0,v,x, 0,h,0,y-.03, -v,0,u,z, 0,0,0,1);
   obj.setMatrixAt(n,matrix);obj.setColorAt(n,palette[id%5]);n++;
  }
  obj.count=n;
  if(n){obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true}
 }
}
