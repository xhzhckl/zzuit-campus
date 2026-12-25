// 英才广场及图书馆西侧山地。地面贴图、立体铺装和通行共用这一组边界。
const hillPark=(()=>{
 const angle=.51,c=cos(angle),s=sin(angle),X=528,Z=367,H=9.4;
 const rim=[[-25,-64]];
 for(let i=0;i<=48;i++){const a=PI*(i/48-.5);rim.push([64*cos(a),64*sin(a)])}
 rim.push([-25,58]);
 const walks=[
  [[475,337],[495,335],[518,334],[528,335],[554,318],[584,330]],
  [[554,318],[559,299],[580,284]],[[497,335],[493,318],[467,303]],
  [[533,395],[554,385],[576,381]],[[453,397],[478,391],[498,396],[518,400],[533,395]],
  [[445,285],[454,270],[474,252],[485,235]]
 ];
 function plaza(x,z){
  const u=(x-414)*c+(z-341)*s,v=(z-341)*c-(x-414)*s;
  return u>=-25&&u<=64&&(u>0?u*u+v*v<=4096:v>=-64&&v<=64+.24*u);
 }
 // Fade the transverse slope at the stair flights and flatten the crown.
 function rise(dx,dz){
  const ax=abs(dx),az=abs(dz);
  const u=dx*smooth(clamp((ax-2.2)/6)),v=dz*smooth(clamp((az-2.2)/6));
  const r=hypot(u/49,v/(v>0?33:38));
  const ripple=sin(u*.17+v*.22)*.046+sin(u*.3-v*.09)*.036+sin(v*.57-u*.1)*.015;
  return H*smooth(clamp((1-r+ripple*min(1,abs(u*v)/80))/.694));
 }
 return {X,Z,H,angle,rim,walks,plaza,rise};
})();

function paintHillMap(c){
 const {X,Z,angle,rim,walks}=hillPark;
 c.save();c.lineJoin=c.lineCap='round';
 function stroke(col,width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
 function disc(x,z,w,d,col){
  c.beginPath();c.ellipse(x,z,w,d,0,0,TAU);c.fillStyle=col;c.fill()
 }
 for(let j=0;j<5;j++)disc(X,Z-2,47-8*j,34-5.5*j,['#6d934b','#759b4e','#81a454','#92ac5d','#a6b963'][j]);
 for(const walk of [...walks,[[470,367],[578,367]],[[X,335],[X,Z]]]){
  c.beginPath();for(const [x,z] of walk)c.lineTo(x,z);
  stroke('#8b8875',4.35);stroke('#ece1c4',3.64);stroke('#c7b9a2',2.85);
 }
 disc(X,Z,10,11,'#dbcdb6');disc(X,Z,6,6,'#495f60');
 c.translate(414,341);c.rotate(angle);
 c.beginPath();for(const [u,v] of rim)c.lineTo(u,v);c.closePath();
 c.fillStyle='#c8c3bd';c.fill();stroke('#957363',1.1);
 c.clip();c.beginPath();
 for(let i=-64;i<=64;i+=8){c.moveTo(i,-64);c.lineTo(i,64);c.moveTo(-25,i);c.lineTo(64,i)}
 stroke('#99635a',.49);disc(9,0,7,7,'#937569');disc(9,0,5,5,'#e5d4ba');
 c.restore();
}

function buildHill(parent,prop){
 const {X,Z,H,angle,rim,walks,plaza,rise}=hillPark,rnd=seed(61721);
 const plazaParts=new T.Group(),hillParts=new T.Group(),p=group(plazaParts,414,.16,341);
 const obstacles=[],parts=[];
 function separate(root,name,radius){
  root.updateWorldMatrix(true,true);root.matrixWorld.decompose(root.position,root.quaternion,root.scale);
  root.removeFromParent();return prop(root,name,radius)
 }
 
 p.rotation.y=-angle;
 // Granite joints and contrasting inlaid courses. The same small tile repeats
 // across the square, so the paving stays crisp at eye height.
 const granite=texture(512,512,c=>{
  c.fillStyle='#867f78';c.fillRect(0,0,512,512);
  for(let j=0;j<16;j++)for(let i=0;i<8;i++){
   const x=i*64,y=j*32,v=Math.floor(rnd()*15);
   c.fillStyle='rgb('+(207+v)+','+(201+v)+','+(193+v)+')';
   c.fillRect(x+1,y+1,63,31);c.strokeStyle='#ffffff68';c.strokeRect(x+1.5,y+1.5,62,30);
  }
  for(let k=0;k<2;k++){
   c.fillStyle='#78483f';c.fillRect(0,0,512,25);
   for(let i=0;i<8;i++){
    c.fillStyle=i%3?'#a95e52':'#9b584f';c.fillRect(i*64,1,63,22)
   }
   c.fillStyle='#995e52';c.fillRect(0,31,512,5);c.transform(0,1,1,0,0,0);
  }
  for(let i=0;i<12300;i++){c.fillStyle=i%2?'#462e1930':'#fffef746';c.fillRect(rnd()*512,rnd()*512,1.5,1.5)}
 });
 const shape=new T.Shape(rim.map(([u,v])=>new T.Vector2(u,-v)));
 mesh(p,new T.ShapeGeometry(shape),new T.MeshLambertMaterial({map:tiled(granite,.125,.125)}),0,0,0).rotation.x=-PI/2;
 function beam(parent,m,x,z,u,v,y,w,h){
  const len=hypot(x-u,z-v);
  box(parent,m,(x+u)/2,y,(z+v)/2,len,h,w).rotation.y=-atan2(v-z,u-x)
 }
 for(let j=0;j<rim.length;j++){
  const [x,z]=rim[j],[u,v]=rim[(j+1)%rim.length];
  beam(p,0xae9887,x,z,u,v,-.09,.56,.25);
 }
 const steel=0xb6c1c5,white=0xefe5d1,slate=0x55646a,bronze=0xab7950;
 const orb=new T.SphereGeometry(1,10,6);
 // Metal-capped luminous columns visible in the school activity photographs.
 function lamp(x,z){
  const q=group(p,x,0,z);parts.push([q,'广场灯',.33]);
  cyl(q,slate,0,.17,0,.48,.6,.34,10);cyl(q,steel,0,.54,0,.3,.38,.44,10);
  cyl(q,white,0,2.85,0,.26,.29,4.2,10);
  for(let i=1;i<=3;i++)cyl(q,steel,0,i*1.39+.24,0,.33,.33,.15,10);
  for(let k=0;k<4;k++)box(q,slate,.28*sin(k*PI/2),2.93,.28*cos(k*PI/2),.052,4.56,.052);
  cyl(q,slate,0,5.05,0,.45,.31,.28,10);
  mesh(q,orb,0xf8efd4,0,5.52,0,.56,.55,.56);
  cyl(q,steel,0,5.56,0,1.14,.58,.18,14);cyl(q,slate,0,5.73,0,.49,1.14,.16,14);
 }
 for(let i=-6;i<=6;i++){
  const a=i*.248;
  if(i!==0&&i!==-2)lamp(61*cos(a),61*sin(a));
 }
 for(const v of [-48,47])lamp(-22,v);
 // Warm stone piers with plinths, inset shafts and projecting capitals.
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const u=48-j*10,v=s*(19+j*10.2);
  const q=group(p,u,0,v);parts.push([q,'广场石柱',1.25]);
  q.rotation.y=s*(.35+j*.28);
  for(const [y,r,h,m] of [[.14,1.42,.28,slate],[.36,1.23,.16,0xe2ceb0],[.88,.99,.88,0xbfa381],[1.37,1.12,.12,white]]){
   box(q,m,0,y,0,2*r,h,2*r);
  }
  cyl(q,bronze,0,1.52,0,.79,.91,.2,12);
  cyl(q,0xdecaab,0,4.7,0,.63,.8,6.2,16);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   rod(q,i%2?0xeed9b9:0xc0a98f,new V(.791*cos(a),1.81,.791*sin(a)),new V(.63*cos(a),7.55,.63*sin(a)),.047,.042,4);
  }
  for(const y of [1.92,7.50])cyl(q,0xb99a72,0,y,0,y<2?.86:.71,y<2?.86:.71,.15,16);
  cyl(q,0xe9d8bf,0,7.95,0,1.05,.68,.43,12);
  cyl(q,0xb48f67,0,8.23,0,1.08,1.08,.17,12);
  cyl(q,white,0,8.45,0,.64,1.06,.29,12)
 }
 // Central circular monument, with curved brushed-metal ribbons around a globe.
 const q=group(p,9,0,0);
 for(let j=0;j<4;j++)cyl(q,[0x806157,0xd3c2ab,0x947364,0x534740][j],0,.085+j*.17,0,6.9-j*.58,7-j*.58,.17,40);
 cyl(q,0xac8c6d,0,1.16,0,3.4,4.3,1,24);cyl(q,slate,0,1.75,0,3.64,3.6,.2,24);
 ball(q,0xe1ac53,0,5,0,1.47);
 for(let k=0;k<3;k++){
  const t=group(q,0,0,0);t.rotation.y=k*TAU/3+.36;
  const g=new T.BufferGeometry(),verts=[],idx=[];
  for(let j=0;j<=20;j++){
   const f=j/20,a=f*2.8,l=1.85+f*(k?10:13);
   const r=1+2.2*sin(PI*f)+1.8*f*f,w=(1.64+.9*sin(f*PI))*(1-f)+.02;
   for(const [dr,dw] of [[.42,0],[0,1],[-.42,0],[0,-1]]){
    verts.push((r+dr*w)*cos(a)-dw*w*sin(a),l,(r+dr*w)*sin(a)+dw*w*cos(a));
   }
   if(j)for(let i=0;i<4;i++){
    const b=(j-1)*4+i,d=(j-1)*4+(i+1)%4;
    idx.push(b,b+4,d,d,b+4,d+4);
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();
  mesh(t,g,k===1?0x8fa7b7:0xe2ebed,0,0,0)
 }
 // The upright calligraphic stone sits at the western pedestrian approach.
 const rock=group(p,-19,0,-15);
 const stone=new T.DodecahedronGeometry(1,0);
 mesh(rock,stone,0xc4af96,0,1.42,0,.79,1.94,1.64).rotation.x=.24;
 const inscription=texture(128,384,c=>{
  c.fillStyle='#dac8ab';c.fillRect(0,0,128,384);
  for(let j=0;j<1300;j++){c.fillStyle=j%2?'#9b76522a':'#ffffed42';c.fillRect(rnd()*128,rnd()*384,2,3)}
  c.textAlign='center';c.fillStyle='#a23121';c.font='bold 82px KaiTi,STKaiti,serif';
  [...'英才广场'].forEach((t,i)=>c.fillText(t,64,86+i*89));
 });
 panel(rock,new T.MeshLambertMaterial({map:inscription}),-.69,1.54,0,.74,2.24).rotation.y=-PI/2;
 const monument=separate(q,'英才广场雕塑',4.1);separate(rock,'题名石',1.17);
 for(const entry of parts)separate(...entry);
 parent.add(batch(plazaParts));

 // Hill mesh and the foot-height query use the very same triangles.
 const terrain=new T.BufferGeometry(),verts=[],shades=[],coords=[],indices=[],rows=47,cols=55;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const u=(i-27)*2,v=(j-25)*1.75,y=rise(u,v);
  verts.push(X+u,y||-.09,Z+v);coords.push(u/6,v/6);
  const t=.48+.21*sin(u*.36+v*.29)+.12*sin(v*.6)+.22*rnd();
  const col=new T.Color(0x5c833c).lerp(new T.Color(0xa6b857),clamp(t));
  shades.push(col.r,col.g,col.b);
  if(i&&j){
   const id=j*cols+i;
   if([id,id-1,id-cols,id-cols-1].some(k=>verts[k*3+1]>0))indices.push(id-cols-1,id-1,id-cols,id-1,id,id-cols);
  }
 }
 terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 terrain.setAttribute('color',new T.Float32BufferAttribute(shades,3));terrain.setIndex(indices);terrain.computeVertexNormals();
 terrain.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
 const turf=tiled(texture(256,256,c=>{
  const rng=seed(324);
  c.fillStyle='#cfdecb';c.fillRect(0,0,256,256);
  for(let i=0;i<12950;i++){
   const x=rng()*256,y=rng()*256,l=rng()*3.7+.7;
   c.fillStyle=['#485c2ba8','#ffffcec0','#52713b97','#dfeec6','#fcffe6'][i%5];
   c.beginPath();c.moveTo(x-1,y);c.lineTo(x+rng()*3-1.4,y-l);c.lineTo(x+1,y);c.fill()
  }
 }),1,1);
 mesh(parent,terrain,new T.MeshLambertMaterial({vertexColors:true,map:turf}),0,0,0).receiveShadow=true;
 function slope(u,v){
  const x=u*.5+27,z=v/1.75+25,i=Math.floor(x),j=Math.floor(z);
  if(i<0||j<0||i>=cols-1||j>=rows-1)return 0;
  const a=x-i,b=z-j,id=3*(j*cols+i)+1;
  const h0=verts[id],h1=verts[id+3],h2=verts[id+cols*3],h3=verts[id+cols*3+3];
  return max(0,a+b<=1?h0+(h1-h0)*a+(h2-h0)*b:h3+(h2-h3)*(1-a)+(h1-h3)*(1-b));
 }
 // Three stone stairways. The steps widen toward the landings as the grade falls.
 const stairs=[];
 for(const [dx,dz,len] of [[-1,0,58],[1,0,48],[0,-1,31.9]]){
  const n=52,edges=[len];
  for(let i=1;i<n;i++){
   let lo=10,hi=len;
   for(let k=0;k<12;k++){
    const r=(lo+hi)*.5;
    if(slope(dx*r,dz*r)>i*H/n)lo=r;else hi=r;
   }
   edges.push((lo+hi)/2)
  }
  edges.push(9.3);
  for(let i=0;i<n;i++){
   const a=edges[i],b=edges[i+1],r=(a+b)*.5,y=H*(i+1)/n+.045;
   box(hillParts,i%4?0xd3c6ae:0xc7b7a1,X+dx*r,y-.18,Z+dz*r,dx?a-b:3.8,.36,dz?a-b:3.8);
   for(let side of [-1,1]){
    box(hillParts,0xa5937e,X+dx*r+side*dz*2,y-.136,Z+dz*r+side*dx*2,dx?a-b:.28,.43,dz?a-b:.28);
   }
  }
  stairs.push({dx,dz,len});
 }
 // Platform and timber hexagonal pavilion. Curved eaves lift at each corner.
 const t=group(hillParts,X,H,Z);
 cyl(t,0xad927d,0,.085,0,10.3,10.5,.32,36);
 cyl(t,0xdac6ac,0,.19,0,9.68,9.7,.20,36);
 cyl(t,0x988575,0,.32,0,5.76,5.82,.21,24);
 cyl(t,0xe2d3bc,0,.475,0,5.41,5.45,.19,24);
 const wood=0x944836,tile=0x405663,brass=0xd2a461;
 const corner=(i,r,h)=>new V(r*sin(i*PI/3),h,r*cos(i*PI/3));
 for(let i=0;i<6;i++){
  const {x,z}=corner(i,3.86,0),a=corner(i,3.86,4.67),b=corner(i+1,3.86,4.67);
  obstacles.push([X+x,Z+z,.38,H+4.7]);
  cyl(t,0xb6a496,x,.86,z,.37,.47,.61,10);
  cyl(t,wood,x,2.98,z,.205,.245,3.86,12);
  for(const y of [1.24,4.24])cyl(t,brass,x,y,z,.265,.265,.13,10);
  for(let j=0;j<3;j++)box(t,j===1?0x355359:wood,x,4.48+j*.22,z,.7+j*.21,.22,.48+j*.36).rotation.y=i*PI/3;
  beam(t,wood,a.x,a.z,b.x,b.z,4.79,.32,.52);beam(t,brass,a.x,a.z,b.x,b.z,4.56,.35,.07);
  if(i!==1&&i!==4){
   beam(t,wood,a.x,a.z,b.x,b.z,1.07,.61,.14);beam(t,wood,a.x,a.z,b.x,b.z,1.65,.125,.14);
   for(let j=1;j<7;j++){
    const point=a.clone().lerp(b,j/7);
    box(t,wood,point.x,1.36,point.z,.08,.52,.08)
   }
  }
  for(const f of [.13,.87]){
   const foot=a.clone().lerp(b,f<.5?0:1),top=a.clone().lerp(b,f);
   foot.y-=.72;rod(t,wood,foot,top,.115,.115,6);
  }
 }
 const roof=new T.BufferGeometry(),pos=[],ind=[];
 for(let i=0;i<6;i++){
  const k=pos.length/3;
  for(let j=0;j<=8;j++){
   const f=j/8,r=.09+5.92*f,h=5.21+3.34*(1-f)**2.05;
   for(let l=0;l<=12;l++){
    const a=l/12,y=h+.77*f**2*(2*a-1)**4+(l%2?-.058:0);
    const pt=corner(i,r,y).lerp(corner(i+1,r,y),a);
    pos.push(pt.x,pt.y,pt.z);
    if(j&&l){
     const v=k+j*13+l;
     ind.push(v-14,v-1,v-13,v-13,v-1,v);
    }
    if(j&&l===0){
     const prev=new V().fromArray(pos,pos.length-42);
     rod(t,0x687d7e,prev,pt,.128,.122,6)
    }
    if(j===8&&l)rod(t,0x734130,new V().fromArray(pos,pos.length-6),pt,.123,.123,5)
   }
  }
 }
 roof.setAttribute('position',new T.Float32BufferAttribute(pos,3));roof.setIndex(ind);roof.computeVertexNormals();
 mesh(t,roof,new T.MeshLambertMaterial({color:tile,side:T.DoubleSide}),0,0,0);
 cyl(t,tile,0,8.55,0,.36,.65,.47,8);mesh(t,orb,brass,0,8.99,0,.31,.36,.31);
 cyl(t,brass,0,9.5,0,.01,.17,.6,8);
 for(let i=0;i<65;i++){
  const a=rnd()*TAU,r=.48+rnd()*.435,u=cos(a)*46*r,v=sin(a)*(sin(a)>0?30:33)*r;
  if(abs(v)<5||abs(u)<4&&v<0||hypot(u,v)<13)continue;
  const w=.61+rnd()*1.24;
  mesh(hillParts,stone,i%3?0x9b9d7d:0x868775,X+u,slope(u,v)-.16,Z+v,w,w*(.51+.2*rnd()),w*.72).rotation.y=a
 }
 const pavilion=separate(t,'山顶亭',0);
 parent.add(batch(hillParts));

 function height(x,z){
  if(x<358||x>584||z<270||z>407)return 0;
  if(plaza(x,z)){
   if(monument.broken)return .2;
   const r=hypot(x-414-9*cos(angle),z-341-9*sin(angle));
   return .20+.17*clamp(1+Math.floor((7-r)/.58),0,4);
  }
  const u=x-X,v=z-Z,r=hypot(u,v);
  if(r<=10.25)return pavilion.broken?H+.05:H+(r<5.4?.61:r<5.75?.47:r<9.64?.33:.285);
  const y=slope(u,v);
  for(const {dx,dz,len} of stairs){
   const d=u*dx+v*dz;
   if(d>9.2&&d<=len&&abs(v*dx-u*dz)<=2.15)return min(H,y+H/104)+.10;
  }
  return y>0?y+.04:0;
 }
 function plant(tree){
  const planted=[];
  function put(x,z,type,size){
   if(x<360||x>580||z<263||z>403||plaza(x,z)||hypot(x-X,z-Z)<13||abs(z-Z)<5.1&&x>465||abs(x-X)<4.2&&z>Z-34&&z<Z)return;
   if(planted.some(([a,b])=>(x-a)**2+(z-b)**2<23))return;
   for(const line of walks)for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],u=line[j][0]-a,v=line[j][1]-b;
    const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v));
    if((x-a-t*u)**2+(z-b-t*v)**2<13)return;
   }
   planted.push([x,z]);tree(x,z,type,size,slope(x-X,z-Z))
  }
  for(let i=0;i<27;i++){
   const a=i*PI/26-1.06;
   put(414+68*cos(a),341+68*sin(a),i%5===2?3:5,.75+rnd()*.33);
  }
  for(let j=0;j<75;j++){
   const a=rnd()*TAU,r=.34+.65*rnd();
   const x=cos(a)*47*r,z=sin(a)*(sin(a)>0?33:36)*r;
   if(x<0&&abs(z)<10+r*2&&rnd()<.85)continue;
   put(X+x,Z+z,j%5===1?3:j%7===0?5:-1,.66+rnd()*.29);
  }
  for(let j=0;j<61;j++){
   const x=447+rnd()*124,z=266+rnd()*65;
   if(z<(x-459)*.58+224)continue;
   put(x,z,j%6===0?3:-1,.71+rnd()*.42)
  }
  // Project the tree canopies onto the uneven grassy surface at build time.
  const col=terrain.attributes.color;
  for(let i=0;i<col.count;i++){
   const x=verts[i*3],z=verts[i*3+2];let shade=1;
   for(const [u,v] of planted){
    const d=(x-u-1.4)**2+(z-v+1.3)**2;
    if(d<29)shade=min(shade,.42+.58*smooth(d/29))
   }
   col.setXYZ(i,col.getX(i)*shade,col.getY(i)*shade,col.getZ(i)*shade)
  }
 }
 return {height,plant,obstacles,pavilion};
}
