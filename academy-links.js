// Two different elevations enclose each courtyard. All spans are independent
// fracture targets. The arch openings and the space below the galleries are air.
const makeAcademyLink=(()=>{
 const brick=0x944637,red=0x873d34,sand=0xe2b780,limestone=0xefcf9f,
  sill=0xc79662,slate=0x717981,base=0xa69f94,iron=0x354954;
 let windows;
 function glazing(){
  if(windows)return windows;
  windows=new T.MeshLambertMaterial({map:texture(512,768,c=>{
   for(let i=0;i<2;i++){
    c.save();c.translate(i*256,0);
    function pane(x,y,w,h,cols,rows,arch){
     c.beginPath();c.moveTo(x,y+h);
     if(arch)c.arc(x+w*.5,y+w*.5,w*.5,PI,TAU);
     else{c.lineTo(x,y);c.lineTo(x+w,y)}
     c.lineTo(x+w,y+h);c.closePath();c.save();
     c.strokeStyle='#a37953';c.lineWidth=16;c.stroke();c.clip();
     const g=c.createLinearGradient(0,y,0,y+h);
     g.addColorStop(0,'#213748');g.addColorStop(.12,'#7aa7bb');g.addColorStop(.5,'#4e788d');g.addColorStop(1,'#203342');
     c.fillStyle=g;c.fillRect(x,y,w,h);
     for(let j=0;j<cols;j++){
      const px=x+j*w/cols;
      c.fillStyle=(j+i)%3?'#12344933':'#91b6c944';c.fillRect(px,y,w/cols,h);
      if(j){c.fillStyle='#233448';c.fillRect(px-3,y,6,h);c.fillStyle='#adbec4';c.fillRect(px+3,y,1.2,h)}
     }
     for(let j=1;j<rows;j++){
      const py=y+j*h/rows;c.fillStyle='#1d3140';c.fillRect(x,py-3,w,6);
      c.fillStyle='#96acac';c.fillRect(x,py+3,w,1.6)
     }
     c.strokeStyle='#39454b';c.lineWidth=12;c.stroke();
     c.restore();c.fillStyle='#ffe0ac';c.fillRect(x-6,y+h+3,w+12,9)
    }
    if(i===0){
     c.fillStyle='#ebc28e';c.fillRect(0,0,256,768);
     pane(20,16,216,487,4,6,true);pane(17,546,101,188,2,3,false);pane(138,546,101,188,2,3,false)
    }else{
     c.fillStyle='#9c5240';c.fillRect(0,0,256,768);
     for(let y=0;y<768;y+=256)pane(21,y+19,214,215,3,3,false)
    }
    c.restore()
   }
  })});
  return windows
 }
 const panes=[];
 function bay(p,type,x,y,z,w,h,side){
  if(!panes[type]){
   const g=planeGeo.clone(),uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,.005+type*.5+.49*uv.getX(i),.005+(.99-type*.67)*uv.getY(i));
   panes[type]=g
  }
  mesh(p,panes[type],glazing(),x,y,z,w,h,1).rotation.y=side<0?PI:0
 }
 // Solid extruded spandrel, with an inset red brick reveal on each face.
 function vault(p,x,r,d){
  const top=8.17,spring=4.45;
  function outline(a,b,trim){
   const shape=new T.Shape();
   shape.moveTo(-a,spring);
   for(let j=1;j<=14;j++){
    const t=PI*j/14;shape.lineTo(-a*cos(t),spring+b*sin(t))
   }
   if(trim){
    for(let j=14;j>=0;j--){
     const t=PI*j/14;shape.lineTo(-(a+.28)*cos(t),spring+(b+.28)*sin(t))
    }
   }else{shape.lineTo(a,top);shape.lineTo(-a,top)}
   shape.closePath();return shape
  }
  const extrude=(shape,depth)=>new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1});
  mesh(p,extrude(outline(r,3.55,false),d),sand,x,0,-d/2);
  const frame=extrude(outline(r,3.55,true),.095);
  for(const s of [-1,1]){
   mesh(p,frame,red,x,0,s*(d/2+.03)-.0475);
   box(p,limestone,x,8.08,s*(d/2+.12),.44,.51,.14)
  }
 }
 function arcade(p,b){
  const {d,w,h,span}=b,pitch=span/3;
  for(let i=0;i<3;i++)vault(p,(i-1)*pitch,pitch/2-.53,d);
  box(p,brick,0,(8.16+h)/2,0,w,h-8.16,d);
  for(let i=0;i<=3;i++){
   const x=(i-1.5)*pitch;
   box(p,sand,x,6.29,0,1.06,3.82,d);
   for(const s of [-1,1]){
    const z=s*(d/2-.51);
    box(p,brick,x,2.23,z,1.06,4.46,1.18);
    box(p,base,x,.53,z,1.26,1.06,1.35);
    box(p,red,x,8.93,s*(d/2+.09),.79,8.92,.36);
    box(p,sand,x,4.41,s*(d/2+.13),1.18,.19,.39)
   }
  }
  for(const s of [-1,1]){
   for(let i=0;i<12;i++)bay(p,1,(i-5.5)*pitch/4,10.73,s*(d/2+.045),pitch/4-.15,3.19,s);
   box(p,red,0,8.73,s*(d/2+.09),w,.29,.27);
   box(p,sill,0,12.59,s*(d/2+.08),w,.3,.35)
  }
  box(p,limestone,0,h-.46,0,w,.34,d+.65);
  box(p,slate,0,h-.1,0,w,.2,d)
 }
 function rearStair(p,b){
  const {core:a,porch:z,back,h}=b,top=h+.86;
  // Back lecture room, with the return stair opening directly onto the court.
  box(p,brick,0,h/2,-back/2,2*a,h,back);
  box(p,0x4e7475,0,h/2,.04,2*a-.47,h-.19,.16);
  for(const side of [-1,1]){
   const wall=group(p,side*a,0,-(back+3.55)/2);wall.rotation.y=side*PI/2;
   for(let i=-1;i<=1;i++)bay(wall,0,i*4.57,10.63,.04,4.15,12.9,1);
   box(wall,base,0,2.04,.06,back-3.54,4.08,.18);
   box(p,brick,side*(a-.22),h/2,1.1,.44,h,4);
   box(p,sand,side*(a-.19),h/2,z/2,.38,h,z-.14)
  }
  for(let i=0;i<4;i++)bay(p,0,(i-1.5)*a/2,10.61,-back-.04,a/2-.46,12.89,-1);
  box(p,base,0,1.99,-back-.04,2*a,3.98,.11);
  box(p,red,0,.69,z-.21,2*a,1.38,.44);
  box(p,limestone,0,1.39,z-.21,2*a,.15,.59);
  for(let j=1;j<=4;j++)box(p,iron,-a+1.78,3.76+(j-1)*3.12,4.9,1.93,.065,.065);
  for(const x of [-a,0,a]){
   box(p,brick,x,top/2,z-.12,.6,top,.56);
   box(p,base,x,.39,z-.12,.74,.78,.65)
  }
  // Two storeys, each with a folded pair of inclined flights, a half landing
  // and handrails. Shaded soffits remain visible through the open stair bays.
  for(let f=0;f<2;f++){
   const y=f*6.25;
   for(let j=0;j<2;j++){
    const k=j?1:-1,xx=-a*.41,yy=y+(j+.5)*3.125+.16,zz=j?4.42:2.06;
    const angle=k*Math.atan2(3.125,6.02);
    box(p,base,xx,yy,zz,6.86,.34,2.33).rotation.z=angle;
    for(let m=0;m<16;m++){
     const t=(m+.5)/16-.5;
     box(p,0xaca79d,xx+k*t*6.02,yy+t*3.125+.145,zz,.385,.29,2.27)
    }
    box(p,limestone,xx,yy,zz+1.18,6.92,.46,.12).rotation.z=angle;
    box(p,iron,xx,yy+1.13,zz+1.15,6.86,.082,.092).rotation.z=angle;
    for(let k=-3;k<=3;k++)box(p,iron,xx+k*.95,yy+k*.95*Math.tan(angle)+.61,zz+1.15,.052,1.03,.052)
   }
   box(p,base,-a+.89,y+3.125,3.29,1.96,.33,4.95);
   box(p,base,0,y+6.16,z/2,2*a,.39,z);
   box(p,sand,0,y+6.87,z-.32,2*a,1.31,.34);
   box(p,limestone,0,y+7.54,z-.31,2*a,.16,.45);
   box(p,sill,0,y+6.26,z-.29,2*a,.21,.47)
  }
  box(p,limestone,0,top-.22,(z-back)/2,2*a+.52,.43,back+z+.45);
  box(p,slate,0,top+.02,(z-back)/2,2*a+.25,.15,back+z+.1);
  for(let j=0;j<=12;j++)box(p,limestone,a*(j/6-1),top+.57,z-.05,.17,1.03,.21);
  box(p,limestone,0,top+1.06,z-.05,2*a+.44,.22,.38)
 }
 function gallery(p,b){
  const {d,w,h,core:a,span}=b;
  const pitch=(span/2-a)/4;
  for(const dir of [-1,1]){
   const width=w/2-a,x=dir*(a+width/2);
   box(p,sand,x,(h+4.06)/2,0,width,h-4.06,d);
   box(p,slate,x,h-.11,0,width,.255,d-.36);
   for(const s of [-1,1]){
    for(let j=0;j<4;j++){
     const px=dir*(a+(j+.5)*pitch);
     bay(p,0,px,10.55,s*(d/2+.043),pitch-.38,12.69,s);
     const u=dir*(a+(j+1)*pitch);
     box(p,brick,u,8.45,s*(d/2-.15),.57,16.9,.71);
     box(p,base,u,.47,s*(d/2-.15),.68,.94,.82)
    }
    for(const y of [4.22,8.16,h-.49,h+.48])box(p,limestone,x,y,s*(d/2+.09),width,.23,.44);
    for(let i=0;i<12;i++)box(p,limestone,dir*(a+width*i/12),h,s*(d/2+.09),.17,.93,.29)
   }
  }
  const stairs=group(p);stairs.rotation.y=b.inner>0?PI:0;
  rearStair(stairs,b)
 }
 return b=>{const p=new T.Group();if(b.kind==='arcade')arcade(p,b);else gallery(p,b);return p}
})();
