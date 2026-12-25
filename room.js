function buildRoom(){
 const rnd=seed(201), pick=a=>a[Math.floor(a.length*rnd())];
 const shell=new T.Group(),items=new T.Group(),fx=new T.Group();
 const oak=0x7c4030,mch=0x462532,mah=0x522733,rim=0xb36335,gold=0xf5bd59,cream=0xffe2a1,ink=0x193441,teal=0x195458;
 const lit=flat(0xffed99),pale=flat(0xfff6c1),gem=flat(0x8cfff1);
 const floorTex=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#743b30';c.fillRect(0,0,w,h);
  for(let i=0;i<17;i++)for(let j=-1;j<4;j++){
   const x=i*60,z=j*310+(i%3)*99;
   c.fillStyle=pick(['#c47748','#b76036','#d48b50','#b46138','#cd7441']);c.fillRect(x,z,59,308);
   c.fillStyle='#ffdc9247';c.fillRect(x+1,z+2,57,2);c.fillRect(x+1,z+2,1,306);
   for(let k=0;k<90;k++){
    c.fillStyle=pick(['#5c191320','#ffefb11a']);c.fillRect(x+rnd()*56,z+rnd()*308,.5+rnd()*1.1,rnd()*81)
   }
  }
 });
 ground(shell,new T.MeshLambertMaterial({map:tiled(floorTex,2.6,3)}),0,0,1.5,13,17);
 // Woven medallion rug, designed in local coordinates.
 const carpet=texture(1024,1024,c=>{
  c.translate(512,512);
  function frame(s,v,k=3){c.strokeStyle=v;c.lineWidth=k;c.strokeRect(-s,-s,s*2,s*2)}
  function rose(x,y,s,n){
   c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#dcb577';c.strokeStyle='#efe39c';c.lineWidth=.02;
   for(let i=0;i<n;i++){c.rotate(TAU/n);c.beginPath();c.moveTo(0,-.98);c.lineTo(-.105,-.67);c.lineTo(0,-.46);c.lineTo(.105,-.67);c.closePath();c.fill();c.stroke()}
   c.restore()
  }
  c.fillStyle='#124555';c.fillRect(-512,-512,1024,1024);frame(483,'#087278',47);frame(435,'#913e37',28);
  for(let i=0;i<4;i++){
   for(let j=-11;j<=11;j++){rose(j*39,479,18,6);rose(j*35,436,9,4)}
   rose(477,477,32,8);rose(350,350,59,8);c.rotate(PI/2)
  }
  for(const s of [506,498,458,451,422,418,409])frame(s,'#edbc6c',3);
  for(let i=0;i<25000;i++){c.fillStyle=rnd()>.5?'#ffe48412':'#020a2814';c.fillRect(rnd()*1024-512,rnd()*1024-512,2,3)}
  c.strokeStyle='#59a098';c.lineWidth=5;for(let r of [355,363,398]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
  rose(0,0,392,36);
 });
 ground(shell,new T.MeshLambertMaterial({map:carpet}),0,.014,.25,7.28,7.66);
 for(const s of [-1,1]){
  box(shell,oak,s*6.21,3,1, .28,6.3,16);
  box(shell,mch,0,3,s<0?-6.06:9.94,12.6,6.3,.24);
  for(let i=0;i<76;i++)box(shell,cream,(i-37.5)*.094,.012,.25+s*3.87,.052,.015,.15);
 }
 box(shell,mch,0,6.12,1,13,.25,16);
 for(let i=-2;i<=2;i++)box(shell,oak,0,5.84,1+i*3,12,.37,.21);
 // Shelved volumes with cloth, labels, gold tooling and the occasional horizontal stack.
 const palette=[0x8b2f33,0x276464,0xba5937,0xe0b16a,0x9e4b32,0x29495a,0x357473,0x682635,0xb95937,0x945039,0x593752,0x49684c,0x284855];
 function bookcase(x,z,rot,w){
  const a=group(items,x,0,z);a.rotation.y=rot;
  box(a,0x341b25,0,2.67,0,w,5.34,.28);
  for(let i=0;i<=9;i++){
   const y=.26+i*.525;
   box(a,oak,0,y,.355,w,.078,.68);box(a,rim,0,y+.033,.696,w,.014,.024);
   if(i===9)break;
   let u=-w/2+.128;
   while(u<w/2-.205){
    const thick=.051+rnd()*.094,h=.285+rnd()*.151,f=.49+rnd()*.055;
    if(u+thick>w/2-.085)break;
    const xx=u+thick*.5;u+=thick+.006;
    // Draw the visible spines with a single strip per book. The backs are concealed.
    panel(a,pick(palette),xx,y+.041+h*.5,f+.009,thick,h);
    if(rnd()<.71){
     panel(a,pick([cream,gold,0xd19855]),xx,y+.048+h*.74,f+.012,thick*.87,.013);
     if(rnd()<.5)panel(a,gold,xx,y+.10,f+.012,thick*.81,.009)
    }else panel(a,0xffdfa9,xx,y+.048+h*.6,f+.012,thick*.63,.072);
   }
  }
  for(const s of [-1,1]){
   box(a,oak,s*(w/2-.047),2.63,.37,.117,5.22,.77);
   box(a,rim,s*(w/2-.047),2.63,.76,.055,5.1,.024);
   for(const y of [.36,4.88])box(a,gold,s*(w/2-.047),y,.4,.162,.052,.842)
  }
  for(const [y,d,h,col] of [[.13,.84,.24,mch],[.235,.86,.042,rim],[5.11,.84,.44,oak],[5.05,.85,.024,gold],[5.33,.91,.097,rim],[5.44,.98,.14,mah]])box(a,col,0,y,d*.45,w,h,d);
  for(let j=-2;j<=2;j++)box(a,gold,j*.184,5.19,.809,j?.04:.108,j?.04:.108,.03).rotation.z=.785;
 }
 for(const s of [-1,1]){
  for(let j=0;j<6;j++)bookcase(s*6.08,-4.36+j*2.13,-s*PI/2,2.12);
  bookcase(s*4.33,-5.87,-s*.04,2.72);
  bookcase(s*4.72,-2.89,-s*1.02,2);
  for(let j=0;j<2;j++)bookcase(s*(1.48+j*2.87),9.65,PI,2.85)
 }
 // A painted spring sky seen beyond the arched casement.
 const vista=texture(1024,768,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);
  ['#78ccff','#c8faff','#fffbcd','#fff3b0'].forEach((v,i)=>g.addColorStop(i/3,v));c.fillStyle=g;c.fillRect(0,0,w,h);
  const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  for(let i=0;i<26;i++){let x=rnd()*w,y=125+rnd()*290;for(let j=0;j<9;j++)circle(x+j*11,y-rnd()*12,rnd()*36,'#fffef1b0')}
  for(let i=0;i<180;i++){const x=rnd()*w;circle(x,650+rnd()*120,rnd()*110+53,pick(['#a8d572','#70ca8a','#f1f498','#d6e98b']))}
  for(let s of [0,1]){
   for(let i=0;i<65;i++){
    let x=s?w-rnd()*394:rnd()*275,y=rnd()*480+110;
    if(abs(x-s*w)>220&&rnd()<.68)continue;
    circle(x,y,42,pick(['#ffc2b3','#ffe7d9','#ffcac7']));
    for(let j=0;j<80;j++)circle(x+rnd()*96-48,y+rnd()*85-62,rnd()*9,pick(['#fffcdc','#ffdcd9','#ff9ea6','#fff4ed']))
   }
  }
 });
 panel(shell,flat(0xffffff,{map:vista}),0,3.15,-5.89,6.2,5.66);
 // Three arched windows with brass traceries and framing.
 for(let j=-1;j<=1;j++){
  const x=j*1.97,top=4.16;
  for(const s of [-1,1]){
   box(shell,oak,x+.945*s,2.84,-5.72,.131,5.77,.25);
   box(shell,gold,x+.92*s,2.53,-5.56,.03,4.19,.08);
   box(shell,rim,x+s*.32,2.53,-5.72,.052,3.52,.19);
   for(let i=0;i<24;i++){
    const dx=(i+.5)*.04,low=top+sqrt(max(0,.95**2-dx*dx));
    box(shell,oak,x+s*dx,(6+low)/2,-5.775,.044,6-low,.135)
   }
  }
  for(let y of [1.1,2.09,3.14,4.16])box(shell,rim,x,y,-5.683,1.89,.065,.14);
  for(let k=0;k<7;k++){
   const a=k*PI/6;rod(shell,rim,new V(x,top,-5.66),new V(x+.94*cos(a),top+.94*sin(a),-5.66),.024)
  }
  for(const [r,col] of [[.94,rim],[.86,gold]])mesh(shell,new T.TorusGeometry(r,.036,6,32,PI),col,x,top,-5.61);
  hoop(shell,gold,x,top,-5.54,.27,.036)
 }
 box(shell,oak,0,.58,-5.65,6.24,1.06,.33);box(shell,rim,0,1.115,-5.52,6.2,.136,.52);
 for(let s of [-1,1]){
  // Draped side curtains.
  for(let k=0;k<12;k++){
   const g=new T.PlaneGeometry(.119,5.1,3,24),pos=g.attributes.position;
   for(let i=0;i<pos.count;i++){const y=pos.getY(i),f=abs(y+.68)/3.23;
    pos.setX(i,(pos.getX(i)+k*.11)*(.44+.68*f));pos.setZ(i,.066*cos(k*PI+pos.getX(i)*3))}
   g.computeVertexNormals();mesh(shell,g,new T.MeshLambertMaterial({color:k%2?0x137279:0x0d585e,side:T.DoubleSide}),s*2.71,2.92,-5.28,s>0?-1:1,1,1)
  }
  box(shell,gold,s*2.49,2.2,-5.16,.61,.14,.12);
 }
 function plant(x,z,k){
  const a=group(shell,x,0,z);a.scale.setScalar(k);
  cyl(a,0xf2b174,0,.34,0,.405,.28,.68,12);cyl(a,teal,0,.61,0,.435,.421,.108,12);cyl(a,0x633835,0,.694,0,.36,.37,.025);
  for(let i=0;i<22;i++){
   const v=rnd()*TAU,y=1.1+rnd()*1.17,r=.21+rnd()*.44;
   const pos=new V(cos(v)*r,y,sin(v)*r);
   rod(a,0x42763c,new V(0,.63,0),pos,.018);
   const q=mesh(a,new T.OctahedronGeometry(1,1),pick([0x386e43,0x70ba40,0xb1dc49,0x2c9863]),pos.x,y,pos.z,.21,.46,.068);
   q.rotation.order='YXZ';q.rotation.y=-v+PI/2;q.rotation.x=.39+rnd()*.88;
  }
 }
 for(let s of [-1,1]){plant(s*3.65,-3.4,1.26);plant(s*4.62,2.07,.91)}
 // Brass lanterns and warm halos.
 for(let s of [-1,1])for(const [x,z,y] of [[3.13,-1.91,3.58],[4.35,1.53,3.92],[2.51,5.3,4.83]]){
  cyl(shell,mch,s*x,(6+y)*.5,z,.024,.024,6-y);
  cyl(shell,ink,s*x,y+.29,z,.11,.415,.25,8);
  cyl(shell,gold,s*x,y+.177,z,.427,.43,.051,8);cyl(shell,pale,s*x,y,z,.286,.17,.391,8);
  cyl(shell,gold,s*x,y-.22,z,.207,.136,.093,8);ball(shell,lit,s*x,y-.349,z,.065);
  shine(fx,0xffb144,s*x,y,z,2.6,.7)
 }
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const x=s*(3.1+i*.35),z=-5.08;
  for(let j=0;j<5+i%4;j++){
   const a=mesh(shell,new T.OctahedronGeometry(.1,0),pick([0x648b38,0x78ab36,0x9dbb40]),x+.114*cos(j),5.25-.124*j-rnd()*.21,z+.08*sin(j));
   a.scale.set(1,1.63,.72);a.rotation.z=(j%2?1:-1)*.66
  }
 }
 // Recessed square map case with illuminated inlaid corners.
 for(let s of [-1,1])for(let t of [-1,1]){
  for(const [y,w,h,m] of [[.1,.36,.16,oak],[.22,.34,.06,gold],[.48,.26,.5,mah],[.63,.32,.124,rim]])box(shell,m,2.08*s,y,2.08*t,w,h,w)
 }
 for(const [y,w,h,m] of [[.26,4.35,.14,mch],[.37,4.27,.056,rim],[.51,4.18,.34,oak],[.702,4.72,.163,mah],[.773,4.76,.048,gold],[.848,4.81,.1,teal],[.912,4.83,.028,gem],[.953,4.87,.069,oak],[.995,4.86,.036,gold],[1.018,4.77,.025,ink]])box(shell,m,0,y,0,w,h,w);
 for(let i=0;i<4;i++){
  const g=group(shell);g.rotation.y=i*PI/2;
  for(const s of [-1,1]){
   box(g,gold,s*2.27,.864,2.411,.173,.153,.031);box(g,gold,s*2.35,1.041,2.35,.163,.055,.16);
   ball(g,gem,s*2.35,1.106,2.35,.051);
  }
  box(g,gold,0,.712,2.428,1.65,.303,.034);box(g,ink,0,.712,2.452,1.61,.259,.024);
  for(let s of [-1,1])box(g,gold,s*.691,.712,2.48,.07,.07,.023).rotation.z=PI/4;
  const m=flat(0xffffff,{map:texture(768,128,c=>{c.fillStyle='#193441';c.fillRect(0,0,768,128);c.fillStyle='#ffdf98';c.textAlign='center';c.font='bold 51px "Microsoft YaHei",sans-serif';c.fillText('郑州工业应用技术学院',384,62);c.font='31px sans-serif';c.fillText('东  校  区',384,109)})});
  panel(g,m,0,.71,2.469,1.27,.21);
 }
 const r=group(fx);r.add(batch(shell),batch(items));
 // Soft pools of skylight, motes and sun patches on the floor.
 const sunlight=flat(0xffd67f,{map:blurMap,transparent:true,opacity:.59,blending:T.AdditiveBlending,depthWrite:false});
 ground(r,sunlight,0,.027,-3.8,12,8);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
  const g=ground(r,flat(0xffcc72,{transparent:true,opacity:.14,blending:T.AdditiveBlending,depthWrite:false}),3.35+i*.53+.46*j,.028,-2+j*1.8,.49,1.74);g.rotation.order='YXZ';g.rotation.y=.26
 }
 shine(fx,0xffe4a1,0,2.67,-4.93,7.6,.5);
 shine(fx,0xffc16c,-2,2.5,-4.96,4.2,.32);
 const dust=cluster(fx,new T.OctahedronGeometry(1),flat(0xffeea8));
 for(let j=0;j<236;j++){
  const size=.006+rnd()*.016;
  dust(0xffffff,rnd()*10-5,.33+rnd()*5.23,rnd()*9-5,size,size*1.7,size)
 }
 const specks=dust.end();
 return {root:fx,specks};
}
