// 东门、练习场、秋月塘。地面图与模型、步行判定均使用校内米制坐标。
function bankOpening(x,z){
 return (x>975&&x<1098&&abs(z-365.3)<9.3) ||
        (x>1015&&x<1148&&abs(z-510+(x-1090)*.05)<8.2) ||
        (z>660&&z<691&&(abs(x-900)<7.8||abs(x-1019)<7.8)) ||
        (abs(x-811)<4&&abs(z-589)<6) ||
        (abs(x-855)<5&&abs(z-680)<6) ||
        (abs(x-703)<6&&abs(z-654)<8);
}

function paintRoutes(c){
 c.save();c.lineJoin=c.lineCap='round';
 function line(points,width,color,dashes=[]){
  c.beginPath();for(const [x,z] of points)c.lineTo(x,z);
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dashes);c.stroke();c.setLineDash([]);
 }
 function oval(x,z,w,h,color,a=0){
  c.beginPath();c.ellipse(x,z,w,h,a,0,TAU);c.fillStyle=color;c.fill();
 }
 // 球场、东门外道、沿湖慢道。沙坑以多块不规则白砂拼出。
 for(const [x,z,w,h,a] of [[1126,407,27,24,.24],[1130,458,17,26,.41],[1146,552,12,25,-.48]]){
  oval(x,z,w,h,'#527334',a);
  for(let i=0;i<6;i++)oval(x,z,w*(.93-.068*i),h*(.93-.068*i),i%2?'#81a448':'#779c3d',a);
 }
 for(const [x,z,w,h,a] of [[1118,401,12,4,.27],[1135,405,11,5,-.22],[1128,407,6,8,.6],[1115,449,5,10,-.1],[1157,568,6,3,.46],[1162,564,5,3,-.65]]){
  oval(x,z,w+.48,h+.64,'#938759',a);oval(x,z,w,h,'#eaddc5',a);
 }
 // Each layer runs across all routes before the next one. Curbs and
 // sidewalks remain on the exterior of the network, never across the road.
 for(const [extra,col] of [[1.05,'#a69c87'],[.53,'#f3e0c6'],[0,null]]){
  for(const {p,w,tint} of campusWalks)line(p,w+extra,col||tint)
 }
 const streets=routes.map((p,i)=>{
  const len=[0];
  for(let j=1;j<p.length;j++)len.push(len.at(-1)+hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));
  return {p,len,w:routeWidths[i],cuts:[]}
 });
 const nodes=[];
 function join(x,z,path,at){
  let n=nodes.find(v=>hypot(v.x-x,v.z-z)<1.8);
  if(!n){n={x,z,arms:[],roads:new Map()};nodes.push(n)}
  if(n.roads.has(path))return;
  n.roads.set(path,at);
  const {p,len,w}=path;
  for(const s of [-1,1]){
   const goal=clamp(at+12*s,0,len.at(-1));
   if(abs(goal-at)<3)continue;
   let k=1;while(k<len.length-1&&len[k]<goal)k++;
   const f=(goal-len[k-1])/(len[k]-len[k-1]||1);
   const dx=mix(p[k-1][0],p[k][0],f)-n.x,dz=mix(p[k-1][1],p[k][1],f)-n.z;
   const angle=atan2(dz,dx);
   if(n.arms.some(a=>cos(a.t-angle)>.97))continue;
   n.arms.push({t:angle,u:cos(angle),v:sin(angle),w})
  }
 }
 // Centreline intersections, including three-way, cross and skew junctions.
 for(const [i,a] of streets.entries())for(const b of streets.slice(0,i)){
  for(let j=1;j<a.p.length;j++)for(let k=1;k<b.p.length;k++){
   const [x,z]=a.p[j-1],[m,n]=b.p[k-1],dx=a.p[j][0]-x,dz=a.p[j][1]-z,du=b.p[k][0]-m,dv=b.p[k][1]-n;
   const det=dx*dv-dz*du;if(abs(det)<.00001)continue;
   const u=((m-x)*dv-(n-z)*du)/det,v=((m-x)*dz-(n-z)*dx)/det;
   if(min(u,v)<-.0001||max(u,v)>1.0001)continue;
   const px=x+u*dx,pz=z+u*dz;
   join(px,pz,a,mix(a.len[j-1],a.len[j],u));
   join(px,pz,b,mix(b.len[k-1],b.len[k],v));
  }
 }
 for(const n of nodes){
  n.arms.sort((a,b)=>a.t-b.t);
  n.pad=max(...n.arms.map(a=>a.w))*.5;
  for(const [path,at] of n.roads)path.cuts.push([at-n.pad-4,at+n.pad+4])
 }
 const paintCorners=(extra,col)=>{
  c.fillStyle=col;
  for(const {x,z,arms} of nodes)for(const [j,a] of arms.entries()){
   const b=arms[(j+1)%arms.length],theta=(b.t-a.t+TAU)%TAU;
   if(theta<.68||theta>2.62)continue;
   const ra=(a.w+extra)*.5,rb=(b.w+extra)*.5;
   const d=(rb+ra*cos(theta))/sin(theta),e=(ra+rb*cos(theta))/sin(theta);
   const cx=x+a.u*d-a.v*ra,cz=z+a.v*d+a.u*ra;
   const r=min(7,(min(a.w,b.w)*.59-extra*.26)/Math.tan(theta*.5));
   if(r<.1||max(d,e)+r>23)continue;
   c.beginPath();c.moveTo(x,z);c.lineTo(cx+a.u*r,cz+a.v*r);
   c.quadraticCurveTo(cx,cz,cx+b.u*r,cz+b.v*r);c.closePath();c.fill()
  }
 };
 for(const [extra,col] of [[4.7,'#a39888'],[4.24,'#d7cbbc'],[.85,'#a99f92'],[.42,'#ece1d1'],[0,'#66717c']]){
  for(const {p,w} of streets)line(p,w+extra,col);
  paintCorners(extra,col)
 }
 // Interrupt lane markings at every junction. Draw branch-specific crossings
 // perpendicular to the direction of travel, leaving bridge decks unpainted.
 const zebra=[];
 for(const n of nodes){
  if(n.arms.length<3||n.pad>7||hypot(n.x-655,n.z-618)<16||n.z>978)continue;
  for(const a of n.arms){
   if(a.w<8)continue;
   const dist=n.pad+6,x=n.x+a.u*dist,z=n.z+a.v*dist;
   if(nodes.some(q=>q!==n&&hypot(x-q.x,z-q.z)<15))continue;
   if(x>979&&x<1094&&abs(z-365)<9||x>895&&x<1025&&z>654&&z<697)continue;
   zebra.push([x,z,a.t,a.w])
  }
 }
 c.save();c.lineCap='butt';
 for(const [i,{p,len,w,cuts}] of streets.entries()){
  if(w<8||i===routes.length-1)continue;
  cuts.sort((a,b)=>a[0]-b[0]);let at=0;
  for(const [lo,hi] of [...cuts,[len.at(-1),Infinity]]){
   if(lo>at+3.5){
    const pts=[];
    for(let j=1;j<len.length;j++){
     if(len[j]<=at||len[j-1]>=lo)continue;
     const point=u=>p[j].map((v,k)=>mix(p[j-1][k],v,(u-len[j-1])/(len[j]-len[j-1]||1)));
     if(!pts.length)pts.push(point(max(at,len[j-1])));
     pts.push(point(min(lo,len[j])))
    }
    if(pts.length>1){
     if(w>16){
      line(pts,.79,'#eac473');line(pts,.27,'#66717c');
      for(const side of [-1,1])line(pts.map(([x,z],j)=>{
       const [a,b]=pts[max(0,j-1)],[u,v]=pts[min(j+1,pts.length-1)],t=atan2(v-b,u-a);
       return [x-side*sin(t)*5.6,z+side*cos(t)*5.6]
      }),.37,'#ece8d8',[4,6])
     }else line(pts,.34,'#eddcaa',[3.7,5.6])
    }
   }
   at=max(at,hi)
  }
 }
 for(const [x,z,a,w] of zebra){
  c.save();c.translate(x,z);c.rotate(a);
  c.fillStyle='#66717c';c.fillRect(-2.1,-.47*w,4.2,.94*w);
  c.fillStyle='#f1ebdc';const count=Math.floor(w*.93);
  for(let i=0;i<count;i++)c.fillRect(-1.75,(i+.5-count*.5)*(w-.9)/count-.28,3.5,.56);
  c.fillRect(2.54,-w*.47,.39,w*.44);
  c.restore()
 }
 c.restore();
 for(const [x,z,n,angle] of carParks){
  c.save();c.translate(x,z);c.rotate(-angle);
  const left=-1.62*n;
  c.fillStyle='#b2afa6';c.fillRect(left-.9,-4,n*3.24+1.8,8);
  c.fillStyle='#899191';c.fillRect(left-.3,-3.48,n*3.24+.6,6.96);
  c.fillStyle='#faf1de';c.fillRect(left,-2.95,n*3.24,.23);
  for(let i=0;i<=n;i++)c.fillRect(left+i*3.24-.12,-2.94,.24,5.9);
  c.restore()
 }
 for(const [r,col] of [[14,'#e4d8bf'],[12.5,'#74838f'],[7.1,'#e9d9c2'],[6.4,'#526a34'],[5.6,'#89a14f'],[4.6,'#d5c8b8']])oval(655,618,r,r,col);
 c.setLineDash([2.7,2.8]);c.beginPath();c.arc(655,618,9.7,0,TAU);c.strokeStyle='#fff1d4';c.lineWidth=.34;c.stroke();
 for(const [r,col] of [[13,'#bd917e'],[12.2,'#eddccb'],[7.3,'#d9c4ad'],[6.7,'#b79478'],[6.1,'#e9dfc6']])oval(655,303,r,r,col);
 c.restore();
}

function buildCrossings(parent,prop){
 const east=new T.Group(),pond=new T.Group(),walks=[];
 const stone=0xcac5ba,ivory=0xe9e3d4,blue=0x216295,iron=0x3e5462,bronze=0x875536;
 // Local x follows the bridge. Register the same inclined sections for walking.
 function walk(ax,az,bx,bz,width,h1,h2=h1,side=0){
  const l=hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;
  walks.push({ax,az,ux,uz,l,r:width/2,h1,dh:(h2-h1)/l,side});
 }
 function height(x,z){
  if(!confucius.broken&&z>=297&&z<309&&abs(x-655)<6){
   const r=max(abs(x-655),abs(z-303));
   return r<2.9?.76:r<3.45?.58:r<4?.4:r<4.55?.22:0;
  }
  if(!emperorStatue.broken&&z>924&&z<940&&abs(x-790)<9){
   const r=hypot(x-790,z-932);
   return r<3.45?.66:r<4.05?.51:r<4.65?.36:r<5.25?.21:0;
  }
  if(z<345||z>701||x<690||x>1150)return 0;
  let y=0;
  for(const p of walks){
   const dx=x-p.ax,dz=z-p.az,t=p.ux*dx+p.uz*dz;
   const margin=p.r<1.7&&p.l>9?.92:.13;
   if(t< -margin||t>p.l+margin)continue;
   const d=abs(p.ux*dz-p.uz*dx);
   if(d<p.r+.08)y=max(y,p.h1+p.dh*t+.04+(p.side&&d>p.r-p.side ? .125 : 0));
  }
  return y;
 }
 function deck(parent,ax,az,bx,bz,width,high,approach,spans){
  const l=hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;
  const g=group(parent,ax,0,az),border=(width-8.9)/2,main=spans>2;
  g.rotation.y=atan2(az-bz,bx-ax);
  function segment(from,to,h1,h2){
   walk(ax+ux*from,az+uz*from,ax+ux*to,az+uz*to,width,h1,h2,border);
   const edge=group(g,(from+to)*.5,(h1+h2)*.5,0),len=hypot(to-from,h2-h1);
   edge.rotation.z=atan2(h2-h1,to-from);
   box(edge,main?blue:0x93a8ae,0,-.24,0,len,.32,width-.14);
   box(edge,0x68737e,0,-.06,0,len,.12,8.94);
   for(const s of [-1,1]){
    box(edge,stone,0,-.012,(width-border)*s*.5,len,.26,border);
    box(edge,ivory,0,.012,4.1*s,len,.025,.12);
    box(edge,0xead59f,0,.014,.113*s,len,.03,.085);
    box(edge,ivory,0,.115,4.55*s,len,.055,.21);
   }
  }
  segment(0,approach,.054,high);segment(approach,l-approach,high,high);segment(l-approach,l,high,.054);
  const clear=l-approach*2;
  for(let i=1;i<spans;i++){
   const x=approach+clear*i/spans;
   box(g,0x667a82,x,(high-.47)*.5,0,1.05,high-.43,width-1.66);
   box(g,0xa3b2b9,x,high-.452,0,1.67,.19,width-.89);
  }
  const rail=main?0x295781:0x60777e,sections=spans*6;
  for(const s of [-1,1]){
   const z=(width/2-.21)*s;
   for(const h of [.38,.76,1.23])box(g,rail,l/2,high+h,z,clear,.088,.1);
   for(let k=0;k<=sections;k++){
    const x=approach+clear*k/sections;
    box(g,rail,x,high+.69,z,.119,1.14,.12);
    if(k%6===0){
     box(g,stone,x,high+.75,z,.42,1.28,.42);
     box(g,ivory,x,high+1.43,z,.52,.13,.52);
     box(g,0x6b8088,x,high+1.54,z,.42,.094,.42);
    }
   }
   if(main)for(let j=0;j<3;j++){
    const x=approach+j*clear*.5;
    cyl(g,iron,x,high+3.33,z,.061,.106,4.05,6);
    box(g,iron,x,high+5.26,z-.5*s,.13,.121,1.08);
    box(g,0xffedc2,x,high+5.14,z-.99*s,.34,.134,.83);
   }
  }
 }
 deck(east,982,365.76,1091,364.79,15,.98,9,5);
 deck(pond,900,658,900,694,12,.72,7,2);
 deck(pond,1019,658,1019,694,12,.72,7,2);

 // The existing range contains the roof, teeing bays and green floor.
 const golf=group(east,1090,0,510);golf.rotation.y=.05;
 const gx=x=>1090+cos(.05)*x,gz=x=>510-sin(.05)*x;
 walk(gx(-67),gz(-67),gx(25),gz(25),10.53,.4);
 walk(gx(-74),gz(-74),gx(-67),gz(-67),10.56,.052,.397);
 box(golf,blue,-21,.14,0,92,.27,10.88);
 box(golf,0xadad9f,-70.5,.097,0,7,.25,10.55).rotation.z=.049;
 for(let k=0;k<13;k++){
  const x=-65.7+k*7.34;
  for(const s of [-1,1])box(golf,0x586878,x,.17,5.39*s,.59,.372,.74);
 }
 for(const s of [-1,1]){
  box(golf,ivory,-21,.304,5.351*s,92,.066,.177);
  box(golf,0x5c7379,-69.96,.85,4.94*s,5,.104,.084);
  for(const x of [-72.45,-67.55])box(golf,iron,x,.54,4.94*s,.117,.91,.117);
 }
 for(const [strip,xoff] of [[[[1032,472],[1043,526],[1050,639],[1046,657]],-6],[[[1160,395],[1161,468],[1163,539],[1166,608]],0]]){
  for(let k=0;k<strip.length;k++){
   const [x,z]=strip[k];
   cyl(east,0x335654,x+xoff,9.1,z,.091,.177,18.2,6);
   if(!k)continue;
   const [a,b]=strip[k-1],next=group(east,(x+a)*.5+xoff,18,(z+b)*.5);
   next.rotation.y=atan2(b-z,x-a);
   box(next,0x566565,0,0,0,hypot(x-a,z-b),.056,.056);
  }
 }

 // Mitred boardwalk bends. Each deck plank is just two triangles, with one
 // continuous beam beneath it. The two older timber bridges meet this railing.
 const wood=[0xa8774e,0xa4764f,0x946242,0xb4845d,0x976340,0xb58458,0xb37d50];
 function rail(g,start,end,z,t,base=true){
  const steps=Math.round((end-start)/2.34),step=(end-start)/steps;
  if(base){
   box(g,bronze,(start+end)*.5,t+1.034,z,end-start,.127,.135);
   box(g,0x75442c,(start+end)*.5,t+.287,z,end-start,.105,.101);
  }
  for(let i=0;i<=steps;i++){
   const x=start+i*step;
   if(base)box(g,0x60402d,x,t+.48,z,.136,1.41,.136);
   if(i===steps)break;
   for(const sign of [-1,1])box(g,0x875137,x+step*.5,t+.66,z+sign*.026,hypot(.74,step),.085,.054).rotation.z=sign*atan2(.74,step);
  }
 }
 const vertices=[],colors=[],indices=[];
 function timber(points,w,y){
  const dirs=points.slice(1).map(([x,z],i)=>atan2(z-points[i][1],x-points[i][0]));
  for(let i=0;i<dirs.length;i++){
   const [x,z]=points[i],[u,v]=points[i+1],dir=dirs[i],l=hypot(x-u,z-v),g=group(pond,x,y,z);
   g.rotation.y=-dir;
   const a=i?Math.tan((dir-dirs[i-1])*.5):0,b=i+1<dirs.length?Math.tan((dir-dirs[i+1])*.5):0;
   walk(x,z,u,v,w,y);
   const n=Math.round(l/.41),r=w*.5;
   for(let k=0;k<n;k++){
    const col=new T.Color(wood[(k+2*i)%wood.length]),f=vertices.length/3;
    for(const j of [k,k+1])for(const side of [-r,r]){
     const at=mix(side*a,l+side*b,j/n);
     vertices.push(x+at*cos(dir)-side*sin(dir),y,z+at*sin(dir)+side*cos(dir));
     colors.push(col.r,col.g,col.b);
    }
    indices.push(f,f+1,f+2,f+1,f+3,f+2);
   }
   for(const s of [-1,1]){
    const q=s*(r-.12),begin=q*a,stop=l+q*b;
    box(g,0x71432d,(begin+stop)/2,-.12,q,stop-begin,.223,.23);
    rail(g,begin,stop,q,0);
   }
   for(let j=1;j<l;j+=5.3)box(g,0x675444,j,-.32,0,.24,.22,w-.07);
  }
 }
 timber([[694,653],[724,663],[745,651],[766,660],[799,638]],3.22,.445);
 timber([[811,585],[811,603]],3,.44);
 for(const s of [-1,1]){
  const north=group(pond,811,0,603);north.rotation.y=-PI/2;
  rail(north,0,18.4,s*1.38,.44);
  const south=group(pond,833,0,655);south.rotation.y=.745-PI/2;
  rail(south,-18.7,18.74,s*1.6,.44,false);
 }
 const ax=833+sin(.745)*19.08,az=655+cos(.745)*19.08;
 timber([[ax,az],[858.2,682.3]],3.42,.423);
 const boards=new T.BufferGeometry();
 boards.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 boards.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 boards.setIndex(indices);boards.computeVertexNormals();
 mesh(pond,boards,new T.MeshLambertMaterial({vertexColors:true}),0,0,0).receiveShadow=true;
 for(const [x,z,a,w] of [[811,585,PI,3],[694,653,-1.89,3.22],[858.2,682.3,.745,3.42]]){
  const steps=group(pond,x,0,z);steps.rotation.y=a;
  for(let i=0;i<4;i++){
   const h=.4-i*.1;
   box(steps,i%2?0xafa69b:stone,0,h*.5,i*.62+.31,w,h,.619);
  }
  walk(x,z,x+sin(a)*2.48,z+cos(a)*2.48,w,.435,.05);
 }

 const museum=new T.Group(),sage=group(museum,655,0,303),emperor=group(museum,790,0,932);
 sage.rotation.y=PI;
 const marble=0xe9deca,fold=0xcfbda7,rim=0xf6ecd9,warm=0xc6ad90;
 for(let i=0;i<4;i++){
  const w=9.1-1.1*i,r=5.25-i*.6;
  box(sage,i%2?ivory:stone,0,.09+i*.18,0,w,.18,w);
  cyl(emperor,i%2?ivory:stone,0,.095+i*.15,0,r,r,.16,24);
 }
 for(const p of [sage,emperor]){
  const s=p===sage?1:1.24;
  box(p,fold,0,.79,0,s*3.86,.34,s*2.95);
  box(p,marble,0,1.45,0,s*3.37,1.1,s*2.63);
  box(p,rim,0,2.01,0,s*3.64,.19,s*2.88);
  box(p,ivory,0,2.19,0,s*3.77,.18,s*2.96);
 }
 // Hand-shaped rings follow the folds of each stone sculpture.
 const chip=new T.IcosahedronGeometry(1,0);
 function o(p,m,x,y,z,w,h,d,a=0){const v=mesh(p,chip,m,x,y,z,w,h,d);v.rotation.z=a;return v}
 function rings(p,col,levels,n=12,folds=0){
  const pts=[],idx=[];
  levels.forEach(([y,w,d,z=0],j)=>{
   for(let k=0;k<n;k++){
    const a=k*TAU/n,r=1+(k%2?1:-1)*folds;
    pts.push(w*sin(a)*r,y,z+d*cos(a)*r);
    if(j){
     const v0=(j-1)*n+k,v1=(j-1)*n+(k+1)%n;
     idx.push(v0,v1,v0+n,v0+n,v1,v1+n);
    }
   }
  });
  const last=(levels.length-1)*n;
  for(let k=1;k<n-1;k++)idx.push(0,k+1,k,last,last+k,last+k+1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals();
  return mesh(p,geo,col,0,0,0);
 }
 function head(p,y,z,size,crowned){
  const h=group(p,0,y,z);h.scale.setScalar(size);h.rotation.x=crowned?.02:.16;
  rings(h,marble,[[-.58,.26,.36,.13],[-.38,.42,.43,.07],[-.11,.49,.49],[.32,.5,.5],[.54,.41,.46],[.69,.24,.26]],12);
  rings(h,fold,[[-.57,.37,.32,-.24],[-.23,.53,.45,-.15],[.35,.53,.54,-.05],[.61,.47,.45],[.74,.22,.23]],12);
  if(crowned){
   cyl(h,warm,0,.61,0,.6,.57,.22,12);
   cyl(h,marble,0,.84,0,.45,.56,.29,12);
   box(h,rim,0,1,0,1.46,.13,1.27);
   for(let k=-3;k<=3;k++)box(h,fold,k*.207,.64,.61,.03,.66,.026);
  }else{
   o(h,warm,0,.765,-.16,.37,.29,.39);
   box(h,fold,0,.738,-.2,1.05,.06,.07);
  }
  rings(h,fold,[[-1.28,.067,.039,.58],[-1.07,.24,.13,.55],[-.63,.36,.19,.43],[-.29,.36,.14,.36]],12,.09);
  o(h,rim,0,-.072,.528,.114,.241,.13);
  for(const s of [-1,1]){
   o(h,marble,s*.493,-.059,-.046,.091,.192,.131);
   o(h,warm,.19*s,.064,.469,.173,.056,.051,.15*s);
   o(h,rim,.205*s,.149,.453,.215,.068,.067,.2*s);
   o(h,warm,s*.187,-.37,.55,.29,.085,.084,-s*.53);
   o(h,marble,s*.14,-.792,.602,.085,.395,.051,-s*.15);
  }
 }
 rings(sage,marble,[[2.28,1.38,1.03],[2.56,1.34,.96],[4.08,1.15,.85],[5.09,.91,.74],[5.7,1.05,.64],[6.4,1.12,.67,.2],[6.69,.58,.44,.25]],20,.064);
 rings(sage,fold,[[4.94,.99,.794],[5.14,.956,.777]],16);
 head(sage,6.99,.414,.86,false);
 rings(emperor,marble,[[2.28,1.82,1.14],[2.51,2.04,1.28],[3.42,2.22,1.25],[4.15,2.02,1.19],[4.47,1.2,.93],[4.71,.77,.78]],18,.038);
 head(emperor,5.62,.01,1.62,true);
 for(const s of [-1,1]){
  const sleeve=rings(sage,marble,[[4.07,.4,.54,.58],[4.26,.62,.74,.71],[5.46,.55,.83,.69],[6.26,.48,.53,.34],[6.47,.32,.35,.32]],12,.078);
  sleeve.position.x=s*1.02;
  rod(sage,rim,new V(s*1.18,5.16,1.03),new V(s*.33,5.98,1.5),.52,.35,9);
  o(sage,fold,s*.18,6.01,1.503,.37,.25,.32,s*.22);
  rod(emperor,fold,new V(s*1.29,4.35,.5),new V(-s*.31,2.42,1.19),.274,.16,8);
  o(emperor,marble,s*1.73,3.38,.27,.64,1.04,.76,s*.27);
  const tablet=group(emperor,s*7.02,0,2.05);tablet.rotation.y=-s*.08;
  box(tablet,stone,0,.3,0,6.52,.59,.81);
  box(tablet,0x4a4240,0,1.114,0,6.43,1.18,.685);
  // Humanistic Avenue, lotus-shaped lighting and paired carved columns.
  const pole=group(museum,790+12.43*s,0,935.77);
  cyl(pole,0x254460,0,.33,0,.125,.234,.66,8);
  cyl(pole,0x8f9ba2,0,2.56,0,.052,.099,4.3,7);
  for(let i=0;i<6;i++){
   const t=TAU*i/6,dx=cos(t)*.67,dz=sin(t)*.67;
   rod(pole,iron,new V(0,4.22,0),new V(dx,4.64,dz),.039,.052,4);
   o(pole,0xffdf8a,dx,4.83,dz,.192,.233,.192);
  }
  o(pole,0xffeaab,0,5.12,0,.25,.304,.25);
  prop(pole,'莲花灯',.18);
  for(let i=0;i<3;i++){
   const post=group(museum,790+s*(8+i*4.8),0,926.3);
   box(post,stone,0,.31,0,1.32,.59,1.32);
   cyl(post,ivory,0,3.06,0,.405,.491,5.13,10);
   for(const y of [.64,5.53])cyl(post,fold,0,y,0,.534,.553,.236,10);
   cyl(post,marble,0,5.791,0,.56,.462,.242,10);
   prop(post,'人文大道石柱',.55);
  }
 }
 // One small shared atlas for inscriptions on the two monuments.
 const lettering=new T.MeshLambertMaterial({map:texture(768,256,c=>{
  c.textAlign='center';c.textBaseline='middle';
  ['轩辕黄帝','孔 子','校训    厚德敬业    求是致用','校风    自立自强    务实创新'].forEach((txt,i)=>{
   c.fillStyle=i<2?'#e9deca':'#4a4240';c.fillRect(0,i*64,768,64);
   c.fillStyle=i<2?'#8a5635':'#dd7259';c.font='bold 47px KaiTi, STKaiti, serif';c.fillText(txt,384,i*64+32);
  });
 })});
 function plaque(p,i,x,y,z,w,h,rot=0){
  const geo=planeGeo.clone(),uv=geo.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,i<2?.25+.5*uv.getX(k):uv.getX(k),(3-i+uv.getY(k))/4);
  mesh(p,geo,lettering,x,y,z,w,h,1).rotation.y=rot;
 }
 plaque(emperor,0,0,1.46,1.645,3.89,.76);
 plaque(sage,1,0,1.46,1.331,3.08,.74);
 for(const s of [-1,1])plaque(emperor,s<0?2:3,7.049*s,1.18,2.42,6.25,.75,-s*.08);
 const confucius=prop(sage,'孔子像',2.05),emperorStatue=prop(emperor,'轩辕黄帝像',2.4);
 parent.add(batch(east),batch(pond));
 return {height,confucius,emperorStatue};
}
