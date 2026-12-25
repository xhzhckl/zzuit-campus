// Three wings per court group. Local +X or -X faces the library promenade.
// Both groups share the same window atlas and lettering, including roof slots.
const {makeAcademyWing,academyWindow}=(()=>{
 const brick=0x974538,cream=0xe2b880,light=0xefce9d,stone=0xaaa49c,roof=0x79838b;
 let wall,letters;
 const quads=new Map();
 function prepare(){
  const rnd=seed(2013);
  wall=new T.MeshLambertMaterial({map:texture(1024,1024,c=>{
   const rect=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
   function glass(x,y,w,h,arch,n){
    const r=arch?w*.5:0;
    rect('#ae8256',x-7,y+h,w+14,12);rect('#f8d6a1',x-7,y+h,w+14,6);
    c.save();c.beginPath();c.moveTo(x,y+h);
    if(arch)c.arc(x+r,y+r,r,PI,TAU);
    else{c.lineTo(x,y);c.lineTo(x+w,y)}
    c.lineTo(x+w,y+h);c.closePath();
    c.strokeStyle='#ffe2a9';c.lineWidth=15;c.stroke();
    c.strokeStyle='#8f694c';c.lineWidth=9;c.stroke();
    c.clip();
    const g=c.createLinearGradient(x,y,x,y+h);
    g.addColorStop(0,'#20374c');g.addColorStop(.13,arch?'#79b0c9':'#49758d');
    g.addColorStop(.63,arch?'#4d839d':'#375069');g.addColorStop(1,'#263747');
    rect(g,x,y,w,h);
    for(let i=0;i<n;i++){
     const px=x+w*i/n,pw=w/n;
     rect(rnd()>.55?'#b8deff22':'#141b2838',px,y,pw,h);
     if(rnd()>.65)rect('#efdcc751',px,y,pw,h*(.17+rnd()*.21));
     if(i){rect('#233342',px-2,y,4,h);rect('#adc0b4',px+2,y,1,h)}
    }
    for(const k of (arch?[.58,.82]:[.29,.73]))rect('#1d3040',x,y+k*h,w,4);
    rect('#19212788',x,y,w,8);rect('#203041',x,y+h-4,w,4);
    c.restore()
   }
   // Two repeating classroom bays, a broader end-wall bay and a slit-window stair tower.
   for(let k=0;k<4;k++){
    c.save();c.translate(k*256,0);c.beginPath();c.rect(0,0,256,1024);c.clip();
    const tower=k===3;
    rect(tower?'#deb17d':'#ecc087',0,0,256,1024);
    rect('#595555',0,820,256,204);
    for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
     const x=j*75+(i%2)*37,y=820+i*26;
     rect(['#aaa39a','#b3aca0','#9d978d'][Math.floor(rnd()*3)],x+2,y,73,24);
     rect('#e0daca',x+2,y,73,2);
     rect('#675f5a',x+2,y+22,73,2);
    }
    if(k<2){
     glass(30,22,196,168,true,4);
     for(let j=1;j<4;j++){
      const y=205*j+23;
      glass(31,y,87,143,false,2);glass(138,y,87,143,false,2);
      rect('#a37b57',29,y-8,198,6);
      rect('#ffe1a5',122,y-15,5,179);
      rect('#ab784a',130,y-15,5,179);
      if((k===1&&j===3)||(k===0&&j===1)){
       const a=j===1?153:37;
       rect('#251c1a69',a+8,y+147,52,30);rect('#dcd9c6',a,y+141,53,30);
       c.beginPath();c.arc(a+15,y+156,12,0,TAU);c.fillStyle='#767978';c.fill();
       for(let n=0;n<5;n++)rect('#c1c2bc',a+3,y+149+n*3,24,1);
      }
     }
     glass(43,858,170,109,false,4);
     for(let a=46;a<211;a+=10)rect('#928d81',a,858,2,109);
     rect('#e8c694',0,814,256,8)
    }else if(!tower){
     for(let j=0;j<5;j++)glass(34,j*205+29,188,j===4?105:127,false,4);
     for(const x of [0,225])rect('#904037',x,0,31,822)
    }else{
     for(let j=0;j<5;j++)for(const x of [27,111,195])
      glass(x,j*205+27,34,j===4?118:148,false,1)
    }
    for(let i=0;i<23;i++){
     c.globalAlpha=.25*(1-i/23);
     rect('#482323',i,0,1,1024);rect('#422321',255-i,0,1,1024)
    }
    c.restore()
   }
  })});
  letters=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.45,map:texture(1024,808,c=>{
   c.textAlign='center';c.textBaseline='middle';
   for(const [row,cn,en] of [[0,'信息工程学院','School of Information Engineering'],[1,'管理学院','School of Management'],[2,'商学院','School of Business'],[3,'外国语学院','School of Foreign Languages']]){
    c.save();c.translate(0,row*148+(row>1?216:0));
    c.fillStyle='#eca428';c.fillRect(0,0,1024,148);
    c.fillStyle='#681e22';c.beginPath();c.arc(118,75,55,0,TAU);c.fill();
    c.strokeStyle='#f5c770';c.lineWidth=4;c.beginPath();c.arc(118,75,48,0,TAU);c.stroke();
    for(const s of [-1,1]){
     c.beginPath();c.moveTo(118,67);c.lineTo(118+s*30,58);c.lineTo(118+s*30,83);c.lineTo(118,92);
     c.fillStyle='#f1bd61';c.fill()
    }
    c.fillStyle='#fff9dc';c.shadowColor='#743d2c';c.shadowOffsetX=4;c.shadowOffsetY=4;
    c.font='bold 78px KaiTi, Microsoft YaHei, serif';c.fillText(cn.split('').join(' '),555,54);
    c.font='bold 33px Arial, sans-serif';c.fillText(en,555,113);
    c.restore()
   }
   c.fillStyle='#373a40';c.font='bold 136px Microsoft YaHei, sans-serif';
   c.fillText('药  学  院',355,374);c.font='bold 54px Georgia, serif';c.fillText('School of Pharmacy',355,472);
   for(let i=0;i<2;i++){
    c.fillStyle='#92433c';c.fillRect(720+i*100,296,100,216);
    c.fillStyle='#ffdeb0';c.font='bold 57px KaiTi, serif';
    [...(i?'文华楼':'信科楼')].forEach((t,j)=>c.fillText(t,770+i*100,337+67*j))
   }
   c.fillStyle='#e6bc88';c.fillRect(928,302,96,64);
   for(let i=0;i<3;i++)c.clearRect(932+i*31,312,26,43)
  })})
 }
 function tile(p,mat,x,y,z,w,h,u,v,a,b){
  const key=[u,v,a,b].join('/');
  if(!quads.has(key)){
   const g=planeGeo.clone(),uv=g.attributes.uv;
   for(let i=0;i<4;i++)uv.setXY(i,(u+2+(a-4)*uv.getX(i))/1024,1-(v+2+(b-4)*(1-uv.getY(i)))/mat.map.image.height);
   quads.set(key,g)
  }
  return mesh(p,quads.get(key),mat,x,y,z,w,h,1)
 }
 function entry(face,id){
  // Four glazed doors behind the shallow saffron frame visible in both panoramas.
  const main=id!==null,span=main?9.8:6.7,paint=main?0xe8a122:cream;
  box(face,0x75675a,0,2.15,.105,span,4.3,.20);
  box(face,0x283e4c,0,2.03,.27,span-1.26,3,.22);
  for(let j=-3;j<=3;j++)box(face,0xbab4ac,j*(span-1.36)/6,2.05,.41,.089,3.06,.093);
  box(face,0xd7c8ad,0,3.04,.405,span-1.32,.1,.105);
  for(const s of [-1,1]){
   const x=s*(span/2-.37);
   box(face,paint,x,2.24,.69,.67,3.39,.79);
   box(face,stone,x,.58,.66,.87,1.16,.99);
   box(face,0xe1d9cb,x,1.19,.66,.96,.1,1.07)
  }
  for(let i=0;i<3;i++)box(face,stone,0,.09+i*.18,.69-.17*i,span-1.5,.18,1.38-.34*i);
  box(face,paint,0,4.41,.61,span,1.48,1.26);
  for(const h of [3.69,5.18])box(face,light,0,h,.66,span+.27,.123,1.39);
  if(main)tile(face,letters,0,4.41,1.29,span,1.34,0,id*148+(id>1?216:0),1024,148)
 }
 // The southern buildings share the five-storey arched window texture.
 function academyWindow(face,x,pitch,h,style){
  if(!wall)prepare();
  tile(face,wall,x,h/2,0,pitch,h,style*256,0,256,1024);
  tile(face,letters,x,h+.57,0,pitch,1.14,928,302,96,64)
 }
 function makeAcademyWing(b){
  if(!wall)prepare();
  const p=new T.Group(),{w,d,h,wing,inner}=b,west=b.academy==='west',edge=wing===3?-1:wing===1?1:0;
  const n=2*Math.round(w/9.5),pitch=w/n;
  // A recessed masonry core backs the recessed cuts. Window bays form the outer skin.
  box(p,brick,0,h*.5-.11,0,w-.5,h-.22,d-.5);
  box(p,roof,0,h-.14,0,w,.28,d);
  for(const s of [-1,1]){
   const side=group(p,0,0,s*d/2);side.rotation.y=s<0?PI:0;
   const door=wing===2||s===-edge;
   for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*pitch;
    tile(side,wall,x,h/2,0,pitch,h,((i+wing)%2)*256,0,256,1024);
    tile(side,letters,x,h+.57,0,pitch,1.14,928,302,96,64)
   }
   for(let i=0;i<=n;i++){
    const x=(i-n*.5)*pitch,start=door&&abs(x)<5.3?5.16:0;
    box(side,brick,x,(h*.786+start)*.5,.17,.59,h*.786-start,.74);
    box(side,cream,x,h*.89,.09,.43,h*.227,.5);
    box(side,cream,x,h+.72,.06,.44,1.51,.52);
    box(side,light,x,h+1.38,.06,.71,.2,.78);
    box(side,0xb4684d,x,h*.762,.42,.534,.8,.33).rotation.x=-.43;
   }
   for(const y of [h*.20,h*.79,h-.12,h+1.07]){
    if(y===h*.2&&door){
     for(const dir of [-1,1])box(side,cream,dir*(w+10)*.25,y,.03,(w-10)/2,.19,.64)
    }else box(side,light,0,y,.02,w,.19,.63)
   }
   if(door)entry(side,west?(wing===3?0:null):wing===1?1:wing===3?2:s>0?3:null);
   const end=group(p,s*w/2,0,0);end.rotation.y=s*PI/2;
   for(let i=0;i<3;i++){
    const x=(i-1)*d/3;
    tile(end,wall,x,h/2,0,d/3,h,512,0,256,1024);
    tile(end,letters,x,h+.57,0,d/3,1.14,928,302,96,64)
   }
   for(const j of [-1,1]){
    box(end,brick,j*d/6,h*.5,.12,2.16,h,.49);
    box(end,cream,j*(d/6-1.07),h*.5,.15,.125,h,.54)
   }
   for(const y of [h-.12,h+1.07])box(end,light,0,y,.02,d,.19,.62);
   if(s===inner&&wing===2)tile(end,letters,-d/6,h*.793,.43,2.1,5.9,west?720:820,296,100,216)
  }
  if(edge){
   const t=group(p,inner*(w/2-3.24),0,edge*(d/2-3.24));
   box(t,cream,0,(h+5)*.5,0,7.93,h+5,7.93);
   for(const a of [edge>0?0:PI,inner*PI/2]){
    const q=group(t);q.rotation.y=a;
    tile(q,wall,0,h*.5,4.02,7.98,h,768,0,256,1024);
    for(const s of [-1,1])box(q,brick,s*3.58,h*.427,4.07,.78,h*.854,.25)
   }
   for(let i=0;i<4;i++){
    const q=group(t);q.rotation.y=i*PI/2;
    for(const x of [-2.5,0,2.5])box(q,0x3a5066,x,h+2.47,3.99,.77,1.94,.123);
    for(let j=-5;j<=5;j++)box(q,0x805641,j*.69,h+4.31,3.99,.32,.33,.083)
   }
   for(const y of [h+.29,h+4.93])box(t,light,0,y,0,8.36,.235,8.36);
   box(t,roof,0,h+5.08,0,7.44,.11,7.44);
   for(const x of [-2,.9,2.25])box(t,0x76818b,x,h+5.84,x*.6,.162,1.64,.162)
  }
  // Compact stair headhouse and a stepped sheet-metal roof.
  const service=group(p,-inner*w*.24,h,0);
  box(service,cream,0,.94,0,10.25,1.88,6.22);
  for(let j=0;j<3;j++)box(service,roof,0,1.86+.34*j,0,10.81-j*1.83,.36,6.79-j*1.66);
  if(west&&wing===2){
   const frame=group(p,inner*(w/2-2.2),h,0);frame.rotation.y=inner*PI/2;
   for(const x of [-5.4,0,5.4]){
    box(frame,0x4a4d52,x,2.05,0,.089,4.1,.092);
    rod(frame,0x4a4d52,new V(x,0,-2.48),new V(x,4,0),.051,.051,4)
   }
   box(frame,0x4a4d52,0,1.92,0,12.9,.1,.14);
   tile(frame,letters,0,3.4,.115,13.3,4.04,0,296,714,216)
  }
  return p
 }
 return {makeAcademyWing,academyWindow}
})();
