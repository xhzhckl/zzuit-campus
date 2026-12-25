// Southern teaching courts. Each part uses the same roof extents and clearances
// as the map and the player's collision model. X is east, Z south.
const makeSouthCourt=(()=>{
 const brick=0x964538,accent=0x80382f,cream=0xe7bd89,pale=0xefd4a6,stone=0xa39d95,
   iron=0x30404e,roof=0x596574,gold=0xe7a128,sky=0x386983;
 const sides=[-1,1],quads=new Map();
 let atlas;
 function prepare(){
  atlas=new T.MeshLambertMaterial({map:texture(1024,1024,c=>{
   const rnd=seed(899);
   // Two scales of blue glazing, polished brick, and dark aggregate stone.
   for(let i=0;i<2;i++){
    const x=i*256;
    const g=c.createLinearGradient(0,0,0,512);
    g.addColorStop(0,'#203446');g.addColorStop(.08,i?'#639ab3':'#86b6cc');
    g.addColorStop(.46,i?'#264f69':'#447c9a');g.addColorStop(1,'#162d3d');
    c.fillStyle=g;c.fillRect(x,0,256,512);
    for(let j=0;j<3;j++)for(let k=0;k<4;k++){
     const u=x+j*85.33,v=k*128;
     c.fillStyle=rnd()>.5?'#8dc0d52b':'#07182621';c.fillRect(u,v,86,128);
     c.strokeStyle='#1b2d3a';c.lineWidth=5;c.strokeRect(u,v,85.33,128);
     c.fillStyle='#acc7ce';c.fillRect(u+3,v+3,80,1.6)
    }
    c.fillStyle='#bbeffa19';c.beginPath();c.moveTo(x+119,0);c.lineTo(x+200,0);
    c.lineTo(x+86,512);c.lineTo(x+5,512);c.closePath();c.fill()
   }
   for(let k=0;k<2;k++){
    const X=512+k*256,h=k?34:9;
    c.save();c.beginPath();c.rect(X,0,256,512);c.clip();
    c.fillStyle=k?'#696565':'#ad7061';c.fillRect(X,0,256,512);
    for(let z=0;z<=512;z+=h)for(let u=-(z/h%2)*h;u<256;u+=2*h){
     const m=Math.floor(17*rnd());
     c.fillStyle=k?'rgb('+(145+m)+','+(143+m)+','+(137+m)+')':'rgb('+(137+m)+','+(55+m)+','+(42+m)+')';
     c.fillRect(X+u,z,2*h-1,h-1);
     if(k){c.fillStyle='#d5cebf';c.fillRect(X+u,z,2*h-1,2)}
    }
    c.restore()
   }
   c.textAlign='center';c.textBaseline='middle';
   for(const [i,name,en] of [[0,'建筑工程学院','School of Architectural Engineering'],[1,'医 学 院','School of Medicine']]){
    c.save();c.translate(0,512+i*180);
    c.fillStyle='#e6a028';c.fillRect(0,0,1024,180);c.fillStyle='#ffce60';c.fillRect(0,3,1024,6);
    c.fillStyle='#a6631b';c.fillRect(0,170,1024,10);
    c.beginPath();c.arc(115,91,63,0,TAU);c.fillStyle='#762927';c.fill();
    c.strokeStyle='#ffe1a0';c.lineWidth=4;
    for(const r of [43,56]){c.beginPath();c.arc(115,91,r,0,TAU);c.stroke()}
    c.fillStyle='#ffedbc';c.font='bold 32px KaiTi,serif';c.fillText('郑工',115,91);
    c.shadowColor='#743514';c.shadowOffsetY=3;c.shadowOffsetX=2;c.shadowBlur=2;
    c.fillStyle='#fff4de';c.font='bold 87px Microsoft YaHei, sans-serif';c.fillText(name,581,62);
    c.font='bold 36px Arial,sans-serif';c.fillText(en,583,134);c.restore()
   }
   c.fillStyle='#2d1818';c.fillRect(0,872,1024,61);
   c.fillStyle='#ff5048';c.font='bold 39px Microsoft YaHei, sans-serif';
   c.fillText('厚 德 敬 业     求 是 致 用',512,905);
   for(const [i,s] of ['建 工 楼','医 学 楼'].entries()){
    c.fillStyle='#944337';c.fillRect(512*i,934,512,90);
    c.fillStyle='#ffe9bd';c.font='bold 65px KaiTi,serif';c.fillText(s,512*i+256,983)
   }
  })})
 }
 function tile(p,id,x,y,z,w,h){
  if(!quads.has(id)){
   const [a,b,u,v]=id<4?[id*256,0,256,512]:id<6?[0,512+(id-4)*180,1024,180]:
    id===6?[0,872,1024,61]:[(id-7)*512,934,512,90];
   const g=planeGeo.clone(),uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,(a+2+(u-4)*uv.getX(i))/1024,1-(b+v-2-(v-4)*uv.getY(i))/1024);
   quads.set(id,g)
  }
  mesh(p,quads.get(id),atlas,x,y,z,w,h,1)
 }
 function face(p,x,z,angle){
  const g=group(p,x,0,z);g.rotation.y=angle;return g
 }
 function masonry(g,u,w,h){
  tile(g,2,u,h/2,0,w,h);
  const sk=min(h*.23,3.8);
  tile(g,3,u,sk/2,.045,w,sk);
  box(g,stone,u,sk,.08,w,.18,.22)
 }
 function courtyardDoors(f){
  for(let j=0;j<3;j++)box(f,stone,0,.08*(j+1),1.07-j*.17,7.5,.16*(j+1),2.14-j*.34);
  box(f,iron,0,2.18,.29,6.33,3.42,.68);
  for(let j=-1;j<=1;j++)tile(f,1,j*1.94,2.15,.663,1.87,3.23);
  for(const s of sides){
   box(f,cream,s*3.35,2.07,.84,.5,3.86,.63);
   box(f,stone,s*3.35,.7,.84,.67,1.4,.76);
   box(f,pale,s*.123,1.67,.71,.053,.69,.086)
  }
  box(f,brick,0,4.17,.96,7.8,.56,1.92);
  box(f,pale,0,4.43,.96,7.96,.15,2.06)
 }
 function classrooms(p,{w,d,h,type},b){
  const main=type==='long',stub=type==='annex',n=main?Math.round(w/4.25):stub?3:4,pitch=w/n;
  box(p,brick,0,h/2,0,w-.1,h,d-.1);
  for(const s of sides){
   const f=face(p,0,s*d/2,s<0?PI:0);
   for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*pitch;
    if(main)academyWindow(f,x,pitch,h,j%2);
    else{
     masonry(f,x,pitch,h);
     const count=stub?3:4;
     for(let k=0;k<count;k++)tile(f,1,x,(k+.5)*h/count,.1,pitch*.63,h/count*.71)
    }
   }
   for(let j=0;j<=n;j++){
    const x=(j-n/2)*pitch,ht=main?h*.785:h-.25;
    box(f,brick,x,ht/2,.19,.61,ht,.76);
    if(main){
     box(f,0xb7624b,x,ht-.45,.48,.58,.9,.29).rotation.x=-.38;
     box(f,cream,x,(ht+h+1.32)/2,.12,.49,h+1.32-ht,.58);
     box(f,pale,x,h+1.26,.13,.78,.23,.82)
    }
   }
   for(const y of [h-.08,main?h+1.04:h*.77])box(f,pale,0,y,.11,w+.44,.22,.68);
   if(main&&s===(b.key==='north'?1:-1))courtyardDoors(f);
   const end=face(p,s*w/2,0,s*PI/2);
   const k=main?5:3;
   for(let j=0;j<k;j++){
    const x=(j+.5-k/2)*d/k;
    if(main&&b.key==='middle'){
     academyWindow(end,x,d/k,h,2);
     box(end,brick,x-d/k*.46,h*.49,.12,.41,h*.98,.46);
    }else{
     masonry(end,x,d/k,h);
     if(j%2===1||!main){
      const levels=stub?3:main?5:4;
      for(let t=0;t<levels;t++)tile(end,1,x,h*(t+.53)/levels,.09,d/k*(main?.42:.57),h*.57/levels)
     }
    }
   }
   for(const y of [h-.45,h+.08])box(end,pale,0,y,.1,d+.36,.24,.48);
   if(!main&&s===-b.side&&b.key==='north')tile(end,b.side<0?7:8,0,h*.76,.24,8.3,1.72)
  }
  // Shallow slate roof with a stone rim, narrow service ridge and standing seams.
  box(p,cream,0,h-.04,0,w+.24,.28,d+.34);
  box(p,roof,0,h+.11,0,w-.27,.09,d-.32);
  if(main){
   for(let j=0;j<4;j++)box(p,j===3?0x646c75:0x737983,0,h+.3+j*.32,0,w-2-j*.66,.325,d-2-j*3.27);
   for(let j=1;j<n;j+=2)box(p,0x828a8f,(j-n/2)*pitch,h+1.425,0,.092,.05,d-11.65);
  }else{
   for(const s of sides)box(p,cream,0,h+.42,s*(d/2-.19),w,.73,.39);
   if(!stub){
    box(p,cream,0,h+1.18,0,7.4,2.32,6.26);
    for(const s of sides)for(const j of [-2,0,2])box(p,iron,j,h+1.29,s*3.15,.87,1.51,.14);
    box(p,pale,0,h+2.45,0,7.78,.26,6.69);
    box(p,roof,0,h+2.6,0,7.26,.12,6.2)
   }
  }
 }
 function octagon(p,{w,h}){
  const ap=w/2,half=ap*Math.tan(PI/8);
  function rim(col,y,height,r=ap){
   const radius=r/cos(PI/8);
   cyl(p,col,0,y,0,radius,radius,height,8).rotation.y=PI/8
  }
  rim(brick,h*.45,h*.90,ap-.04);
  for(let j=0;j<8;j++){
   const q=face(p,0,0,j*PI/4);
   const f=group(q,0,0,ap);
   masonry(f,0,half*2,h*.93);
   for(const s of sides){
    for(const y of [4.6,9.36])tile(f,1,s*half*.421,y,.13,half*.6,y>5?3.7:3.05);
    box(f,accent,s*half*.8,h*.545,.12,.49,h*.7,.32)
   }
  }
  rim(stone,.91,1.82,ap+.18);
  rim(cream,h-1.41,1.9,ap+.47);rim(pale,h-.47,.28,ap+.72);
  rim(roof,h-.26,.22,ap+.2);
  rim(iron,h-.13,.15,ap-1.78);
  for(let i=0;i<8;i++){
   const f=face(p,0,0,i*PI/4);
   box(f,pale,0,h-.04,ap-.34,half*2,.17,.25);
   box(f,0x798394,0,h-.037,ap-2.1,(ap-2.2)*.82,.17,.14)
  }
 }
 function doorway(p,medical){
  const y=medical?4.46:4.36,span=medical?8.3:9.7;
  for(const s of sides){
   const x=s*(span/2-.59);
   box(p,stone,x,.74,0,1.15,1.48,1.23);
   box(p,pale,x,1.45,0,1.2,.16,1.26);
   box(p,gold,x,(y+1.5)/2,0,.88,y-1.5,.94)
  }
  box(p,gold,0,y+.75,0,span,1.54,1.19);
  tile(p,medical?5:4,0,y+.75,.62,span,1.5);
  for(const u of [y-.015,y+1.52])box(p,pale,0,u,0,span+.22,.12,1.3)
 }
 function medicine(p,{w,d},b){
  const f=face(p,0,0,-b.side*PI/2);
  for(let i=0;i<6;i++)box(f,stone,0,.085*(i+1),-.18*i,d,.17*(i+1),w-.36*i);
  for(let j=0;j<6;j++)box(f,0xbcb5ac,0,.17*(j+1),w/2-j*.36-.043,d+.07,.048,.16);
  box(f,iron,0,2.76,-w/2+.42,6.33,3.56,.25);
  for(const t of [-1,0,1])tile(f,1,t*1.9,2.79,-w/2+.57,1.92,3.37);
  for(let j=0;j<=6;j++)box(f,stone,j*.95-2.85,2.79,-w/2+.618,.079,3.42,.09);
  box(f,stone,0,3.71,-w/2+.68,5.85,.116,.095);
  for(const s of sides){
   box(f,pale,.108*s,2.21,-w/2+.73,.058,.79,.12);
   box(f,iron,s*5.38,1.17,-1.04,.067,.086,1.81);
   for(let j=0;j<=5;j++)box(f,iron,s*5.38,1.5,-1.96+j*.368,.048,.97,.05);
   box(f,iron,s*5.38,2,-1.04,.079,.072,1.92)
  }
  box(f,cream,0,5.2,-1.35,8.3,1.52,2.24);
  doorway(face(f,0,-.13,0),true)
 }
 function overpass(p,{w,d,h,base,type},b){
  const side=type==='side',span=h-base,body=face(p,0,0,-b.side*PI/2);
  box(body,side?brick:sky,0,(base+h)/2,0,d,span,w);
  const bays=side?12:7;
  for(const s of sides){
   const f=face(body,0,s*w/2,s<0?PI:0);
   for(let j=0;j<bays;j++){
    const x=(j+.5-bays*.5)*d/bays;
    tile(f,side?1:0,x,(base+h)/2,.043,d/bays-(side?.63:.012),span-(side?1.22:.64))
   }
   for(const y of [h-.08,base+.11])box(f,pale,0,y,0,d,.26,.48);
   for(let j=0;j<=bays;j++)box(f,side?cream:iron,(j-bays/2)*d/bays,(base+h)/2,.063,side?.22:.096,span,.22);
   for(let j=0;j<=2*bays;j++)box(f,cream,(j-bays)*d/(2*bays),h+.47,0,.17,.93,.23);
   box(f,pale,0,h+.95,0,d+.05,.23,.41);
  }
  box(body,roof,0,h+.035,0,d,.17,w-.28);
  for(const t of side?[-1,-.31,.31,1]:[-1,-.51,.51,1]){
   const x=t*(d/2-.55),wid=side?1:.81;
   box(body,side?brick:iron,x,base*.5,0,wid,base,w-.01);
   for(const s of sides){
    box(body,stone,x,.56,s*(w/2-.06),wid+.11,1.12,.36);
    if(!side)tile(face(body,0,s*w/2,s<0?PI:0),1,x,base/2,.028,wid,base)
   }
  }
  if(b.key==='portal'&&b.side<0){
   doorway(face(body,0,w/2+.15,0),false);
   box(body,iron,0,6.46,w/2+.12,9.45,.71,.55);
   tile(body,6,0,6.46,w/2+.41,9.36,.59)
  }
 }
 // The low south link has two actual openings under a short enclosed gallery.
 function arcade(p,{w,d,h,base}){
  const r=w/4-.37;
  for(const s of sides){
   const shape=new T.Shape();
   shape.moveTo(-r,base-r);
   for(let k=1;k<=16;k++){
    const a=PI*k/16;shape.lineTo(-r*cos(a),base-r+r*sin(a))
   }
   shape.lineTo(r,base+.71);shape.lineTo(-r,base+.71);shape.closePath();
   mesh(p,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),brick,s*w/4,0,-d/2);
   for(const a of sides){
    const arch=mesh(p,new T.RingGeometry(r-.01,r+.22,16,1,0,PI),cream,s*w/4,base-r,a*(d/2+.035));
    if(a<0)arch.rotation.y=PI;
   }
  }
  for(const i of [-1,0,1]){
   box(p,brick,i*w/2,base/2+.34,0,.77,base+.68,d+.01);
   for(const s of sides){
    box(p,stone,i*w/2,.48,s*d/2,.86,.96,.25);
    box(p,pale,i*w/2,base-r,s*d/2,.93,.22,.32)
   }
  }
  box(p,brick,0,(h+base+.6)/2,0,w,h-base-.6,d);
  for(const s of sides){
   const f=face(p,0,s*d/2,s<0?PI:0);
   for(let i=0;i<5;i++)tile(f,1,(i-2)*w/5,8.1,.041,w/5-.44,2.77);
  }
  for(const y of [base+.56,h-.16])box(p,cream,0,y,0,w,.33,d+.35);
  box(p,roof,0,h,0,w,.13,d-.2)
 }
 return b=>{
  if(!atlas)prepare();
  const root=new T.Group();
  for(const v of b.parts){
   const p=group(root,v.x,0,v.z);
   switch(v.type){
    case 'octagon':octagon(p,v);break;
    case 'entry':medicine(p,v,b);break;
    case 'side':case 'glass':overpass(p,v,b);break;
    case 'arch':arcade(p,v);break;
    default:classrooms(p,v,b)
   }
  }
  return root
 }
})();
