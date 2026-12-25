// Remove fine trim beyond its useful viewing distance. The far index buffer
// shares every vertex attribute with the original, including custom wall data.
function buildingDetail(buildings){
 for(const b of buildings){
  b.levels=[];b.trims=[];
  for(const o of b.obj.children){
   const g=o.geometry;
   if(g&&o.material.map){if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius*o.scale.length()<14)b.trims.push(o)}
   if(!g?.index||g.index.count<720||o.material.map)continue;
   const a=g.attributes.position.array,i=g.index.array,kept=[];
   for(let k=0;k<i.length;k+=3){
    const p=i[k]*3,q=i[k+1]*3,t=i[k+2]*3;
    const x=a[q]-a[p],y=a[q+1]-a[p+1],z=a[q+2]-a[p+2];
    const u=a[t]-a[p],v=a[t+1]-a[p+1],w=a[t+2]-a[p+2];
    const ax=y*w-z*v,ay=z*u-x*w,az=x*v-y*u;
    if(ax*ax+ay*ay+az*az>.71||x*x+y*y+z*z>11||u*u+v*v+w*w>11)
     kept.push(i[k],i[k+1],i[k+2])
   }
   if(kept.length>0&&kept.length<.91*i.length){
    const proxy=new T.BufferGeometry();proxy.setIndex(kept);
    for(const k in g.attributes)proxy.setAttribute(k,g.attributes[k]);
    if(!g.boundingSphere)g.computeBoundingSphere();proxy.boundingSphere=g.boundingSphere;
    b.levels.push({o,g,proxy})
   }
  }
 }
 return pos=>{
  for(const b of buildings){
   if(b.hits)continue;
   const far=!pos||hypot(pos.x-b.x,pos.z-b.z,max(0,pos.y-b.h))>max(b.w,b.d)*.5+(b.far?148:180);
   if(far===b.far)continue;
   b.far=far;for(const o of b.trims)o.visible=!far;
   for(const {o,g,proxy} of b.levels)o.geometry=far?proxy:g
  }
 }
}

// Box subtraction in building space. Preserve interpolated UVs, normals and
// colours on each cut edge. Only affected triangles need polygon clipping.
function fractureCorners(lo,hi,depth){
 const radius=(hi[(depth+1)%3]-lo[(depth+1)%3])*.5;
 const r=seed(Math.round(93*lo[0]+311*lo[1]+71*lo[2]));
 return [.41,.55,.47,.38].map(v=>radius*(v+.34*(r()-.36)))
}
function cutGeometry(g,lo,hi,depth,rim){
 if(!g.boundingBox)g.computeBoundingBox();
 const a=g.boundingBox;
 if(a.max.x<lo[0]||a.min.x>hi[0]||a.max.y<lo[1]||a.min.y>hi[1]||a.max.z<lo[2]||a.min.z>hi[2])return g;
 const attrs=Object.entries(g.attributes),source=g.attributes.position.array,idx=g.index?.array;
 const count=idx?idx.length:source.length/3;
 const list=[],extra=[];
 function vertex(i){
  const v=[source[i*3],source[i*3+1],source[i*3+2],i];
  for(const [key,attr] of attrs)if(key!=='position'){
   for(let j=0;j<attr.itemSize;j++)v.push(attr.array[i*attr.itemSize+j])
  }
  return v
 }
 function emit(poly){
  if(poly.length<3)return;
  for(const p of poly)if(p[3]===-1){p[3]=source.length/3+extra.length;extra.push(p)}
  for(let t=2;t<poly.length;t++)list.push(poly[0][3],poly[t-1][3],poly[t][3])
 }
 const sideA=(depth+1)%3,sideB=(depth+2)%3;
 const radius=(hi[sideA]-lo[sideA])*.5;
 // Eight-sided opening. A different setback at each corner breaks the straight silhouette.
 const bevel=fractureCorners(lo,hi,depth);
 function clearance(v,k){
  if(k<6){const j=k>>1;return k%2?hi[j]-v[j]:v[j]-lo[j]}
  return ((k&1)?hi[sideA]-v[sideA]:v[sideA]-lo[sideA])
    +((k&2)?hi[sideB]-v[sideB]:v[sideB]-lo[sideB])-bevel[k-6]
 }
 // Build a chipped lip from the actual intersection contours. In particular
 // no collision proxy can ever leave a floating wall above an arch.
 function lining(face,p,q,r){
  const pos=g.attributes.position;
  const n=new V().fromBufferAttribute(pos,q).sub(new V().fromBufferAttribute(pos,p))
   .cross(new V().fromBufferAttribute(pos,r).sub(new V().fromBufferAttribute(pos,p))).normalize().toArray();
  for(let i=0;i<face.length;i++){
   const a=face[i],b=face[(i+1)%face.length];
   let edge=false;
   for(let k=0;k<10;k++)if(abs(clearance(a,k))<1e-5&&abs(clearance(b,k))<1e-5){edge=true;break}
   if(!edge)continue;
   const len=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
   if(len<.13)continue;
   const parts=min(18,Math.ceil(len/.49)),width=min(.52,radius*.136,len*.5);
   const corner=(v,t)=>[0,1,2].map(j=>v[j]-t*n[j]);
   for(let j=0;j<parts;j++){
    const x=[0,1,2].map(k=>mix(a[k],b[k],j/parts));
    const y=[0,1,2].map(k=>mix(a[k],b[k],(j+1)/parts));
    const s=corner(x,width),t=corner(y,width);
    const rough=abs(sin(x[0]*6+x[1]*5+x[2]*4)),spike=(.034+.211*rough)*min(2,radius*.59);
    const apex=x.map((val,k)=>mix(val,y[k],.55)-n[k]*width*.47+(k===depth?0:Math.sign(lo[k]+hi[k]-2*val)*spike));
    rim.push(...x,...y,...apex,...x,...apex,...s,...s,...apex,...t,...t,...apex,...y);
    // Spalled edges and branching hairline fissures lie on the impacted face.
    if(abs(n[depth])>.85&&len>.37){
     const out=new V(...x).sub(new V(...lo).lerp(new V(...hi),.5));
     const normal=new V(...n),axis=new V(...y).sub(new V(...x)).normalize();
     out.addScaledVector(normal,-out.dot(normal)).normalize();
     const pick=(base,along,away,off)=>new V(...base).addScaledVector(axis,along)
      .addScaledVector(out,away).addScaledVector(normal,off).toArray();
     const mid=pick(x,.46*len/parts,spike*1.11,.045);
     rim.push(...pick(x,0,-.04,.06),...pick(y,0,-.04,.06),...mid);
     if(rough>.75&&parts>1){
      const v=min(1.58,.3*radius),thin=.013+v*.018;
      let a=mid;
      for(let m=0;m<3;m++){
       const p=pick(a,v*(.24*sin(a[sideB]*31+a[sideA]*9)),.36*v,.004);
       const w=thin*(3-m)/3;
       rim.push(...pick(a,-w,0,0),...pick(a,w,0,0),...p);
       a=p
      }
     }
    }
   }
  }
 }
 let changed=false;
 loop:for(let i=0;i<count;i+=3){
  const p=idx?idx[i]:i,q=idx?idx[i+1]:i+1,r=idx?idx[i+2]:i+2;
  for(let k=0;k<3;k++){
   const x=source[p*3+k],y=source[q*3+k],z=source[r*3+k];
   if(min(x,y,z)>=hi[k]||max(x,y,z)<=lo[k]){list.push(p,q,r);continue loop}
  }
  changed=true;
  let face=[vertex(p),vertex(q),vertex(r)];
  for(let side=0;side<10&&face.length;side++){
   const outside=[],inside=[];
   let prev=face[face.length-1],d0=clearance(prev,side);
   for(const next of face){
    const d=clearance(next,side);
    if((d<0&&d0>0)||(d>0&&d0<0)){
     const t=d0/(d0-d),v=prev.map((s,j)=>mix(s,next[j],t));v[3]=-1;
     outside.push(v);inside.push(v)
    }
    if(d>=0)inside.push(next);
    if(d<=0)outside.push(next);
    d0=d;prev=next
   }
   if(inside.length===face.length&&outside.length===face.length&&inside.every(v=>clearance(v,side)===0)){emit(outside);face=[];break}
   emit(outside);face=inside
  }
  if(rim&&face.length>2)lining(face,p,q,r)
 }
 if(!changed)return g;
 const order=[],mapping=new Uint32Array(source.length/3+extra.length),geo=new T.BufferGeometry();
 for(let i=0;i<list.length;i++){
  const id=list[i];if(!mapping[id])mapping[id]=order.push(id);list[i]=mapping[id]-1
 }
 let offset=4;
 for(const [name,attr] of attrs){
  const n=attr.itemSize,out=new attr.array.constructor(n*order.length);
  for(let j=0;j<order.length;j++){
   const k=order[j],v=extra[k-source.length/3];
   for(let t=0;t<n;t++)out[j*n+t]=v?v[(name==='position'?0:offset)+t]:attr.array[k*n+t]
  }
  geo.setAttribute(name,new T.BufferAttribute(out,n,attr.normalized));
  if(name!=='position')offset+=n
 }
 geo.setIndex(list);return geo
}

function createFracture(campus){
 const damaged=new Set(),ray=new T.Raycaster(),dirtyStone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 dirtyStone.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 fractureP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfractureP=position;');
  shader.fragmentShader='varying vec3 fractureP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 u=floor(fractureP*17.);
   float f=fract(sin(dot(u,vec3(1.71,7.32,5.17)))*643.51);
   diffuseColor.rgb*=.64+.68*f;
  `);
 };
 const volume=boxes=>boxes.reduce((v,b)=>v+4*b.hw*b.hd*(b.top-b.base),0);
 function aim(camera,width,muzzle=null){
  const dir=camera.getWorldDirection(new V()),origin=camera.position.clone();
  const right=new V().setFromMatrixColumn(camera.matrixWorld,0),up=new V().setFromMatrixColumn(camera.matrixWorld,1);
  let maxD=dir.y<-.0001?min(465,origin.y/-dir.y):465;
  if(dir.y<.05){
   for(let t=2;t<maxD;t+=1.6){
    const x=origin.x+dir.x*t,z=origin.z+dir.z*t;
    if(origin.y+dir.y*t<max(campusY(x,z),campus.hill.height(x,z))){maxD=t;break}
   }
  }
  let distance=maxD,point=origin.clone().addScaledVector(dir,distance),building=null,normal;
  ray.near=.01;
  const candidates=campus.buildings.filter(b=>{
   const center=new V(b.x,b.h*.5+b.y,b.z);
   return !b.smashed&&center.distanceToSquared(origin)<(distance+160)**2&&
    ray.ray.set(origin,dir).distanceSqToPoint(center)<(.61*hypot(b.w,b.d,b.h)+8)**2
  });
  for(const b of candidates)b.obj.updateWorldMatrix(true,true);
  // Measure a charged beam's cross-section as well as its centre.
  for(const [a,c] of width?[[0,0],[0,1],[-.84,.49],[.84,.49],[1,0],[-1,0],[0,-1]]:[[0,0]]){
   const start=origin.clone().addScaledVector(right,width*a).addScaledVector(up,width*c);
   if(start.y<=0)continue;
   ray.set(start,dir);
   for(const b of candidates){
    ray.far=distance;
    const hit=ray.intersectObjects(b.obj.children,false)[0];
    if(hit&&hit.distance<distance&&hit.point.y>.012){
     distance=hit.distance;point=hit.point;building=b;
     normal=(hit.face?.normal.clone()||dir.clone().negate()).transformDirection(hit.object.matrixWorld);
     if(normal.dot(dir)>0)normal.negate()
    }
   }
  }
  ray.set(origin,dir);ray.near=muzzle?max(.01,origin.distanceTo(muzzle)-1.06):.01;
  let best=campus.scenery.cast(ray,{building,point,normal,dir,distance,revision:building?.hits||0});
  if(muzzle){
   const path=best.point.clone().sub(muzzle),len=path.length();ray.near=.04;
   if(len>.12){
    ray.set(muzzle,path.normalize());
    best=campus.scenery.cast(ray,{...best,distance:len,dir:path});
    for(const b of candidates){
     ray.far=best.distance-.04;
     const obstruction=ray.intersectObjects(b.obj.children,false)[0];
     if(obstruction){
      const normal=obstruction.face.normal.clone().transformDirection(obstruction.object.matrixWorld);
      best={building:b,point:obstruction.point,normal,dir:path,distance:obstruction.distance,revision:b.hits||0}
     }
    }
   }
  }
  return best
 }
 function refresh(){
  campus.boxes.length=0;for(const b of campus.buildings)campus.boxes.push(...b.boxes)
 }
 // Subtract the void from each intersected collision prism.
 function split(b,low,high){
  const next=[],mid=new V(...low).lerp(new V(...high),.5);
  b.obj.localToWorld(mid);
  const rx=(high[0]-low[0])/2,rz=(high[2]-low[2])/2;
  for(const q of b.boxes){
   const [x,z]=localXZ(mid.x,mid.z,q),s=abs(q.s*cos(b.angle)-q.c*sin(b.angle));
   const w=mix(rx,min(rx,rz)*.82,min(1,s*2)),d=mix(rz,min(rx,rz)*.82,min(1,s*2));
   const l=[-q.hw,q.base,-q.hd],u=[q.hw,q.top,q.hd];
   const a=[max(l[0],x-w),max(q.base,low[1]+b.obj.position.y),max(l[2],z-d)];
   const h=[min(u[0],x+w),min(q.top,high[1]+b.obj.position.y),min(u[2],z+d)];
   if(a.some((e,i)=>h[i]-e<.001)){next.push(q);continue}
   for(let axis=0;axis<3;axis++){
    for(let side=0;side<2;side++){
     const L=l.slice(),U=u.slice(),edge=side?h[axis]:a[axis];
     if(side)L[axis]=edge;else U[axis]=edge;
     if(U[axis]-L[axis]<.045)continue;
     const dx=(L[0]+U[0])*.5,dz=(L[2]+U[2])*.5;
     next.push({...q,x:q.x+dx*q.c+dz*q.s,z:q.z+dz*q.c-dx*q.s,hw:(U[0]-L[0])/2,hd:(U[2]-L[2])/2,base:L[1],top:U[1]});
    }
    l[axis]=a[axis];u[axis]=h[axis]
   }
  }
  b.boxes=next
 }
 // Join the visible break to a recessed masonry core. Repeated hits remove
 // the previous end face and continue through the building, leaving a tunnel.
 function lineVoid(b,low,high,point,dir,depth,caps){
  if(['gate','westGate','eastGate','stands','globe','golf','library','arcade','gallery'].includes(b.kind))return;
  const A=(depth+1)%3,B=(depth+2)%3;
  const axis=dir.clone().transformDirection(b.obj.matrixWorld.clone().invert()).toArray();
  const sign=Math.sign(axis[depth]),hit=b.obj.worldToLocal(point.clone()).toArray();
  const start=hit[depth]+sign*.08,finish=sign>0?high[depth]:low[depth];
  const a=low[A],c=high[A],d=low[B],e=high[B];
  const [ul,ur,ll,lr]=fractureCorners(low,high,depth);
  const corners=[[a,d+ll],[a+ll,d],[c-lr,d],[c,d+lr],
   [c,e-ur],[c-ur,e],[a+ul,e],[a,e-ul]];
  const mid=hit.slice();mid[depth]=finish;
  const back=b.obj.localToWorld(new V(...mid));
  const solid=b.boxes.some(q=>back.y>q.base&&back.y<q.top&&rectDist(back.x,back.z,q)<.008);
  const inside=(u,v,w)=>{
   const p=[];p[A]=u;p[B]=v;p[depth]=w;
   p[1]=max(.025,min(p[1],b.h-.15));p[0]=clamp(p[0],-.49*b.w,.49*b.w);p[2]=clamp(p[2],-.49*b.d,.49*b.d);
   return p
  };
  const last=depth===1?max(.04,finish):clamp(finish,-(depth===0?b.w:b.d)*.478,(depth===0?b.w:b.d)*.478);
  if((last-start)*sign<.02)return;
  for(let i=0;i<8;i++){
   const s=corners[i],t=corners[(i+1)%8];
   const l=inside(...s,start),m=inside(...t,start),p=inside(...s,last),q=inside(...t,last);
   const k=inside(mix(s[0],t[0],.48),mix(s[1],t[1],.48),mix(start,last,.5));
   for(const j of [A,B])k[j]=mix(k[j],mid[j],.037+.036*sin(i*19));
   caps.push(...l,...m,...k,...m,...q,...k,...q,...p,...k,...p,...l,...k);
   if(solid)caps.push(...p,...q,...mid)
  }
 }
 function carve({building:b,point,dir,revision},radius){
  if(!b||b.smashed)return false;
  // A second projectile might still be in flight as the first one opens a hole.
  if(revision!==undefined&&revision!==(b.hits||0)){
   ray.set(point.clone().addScaledVector(dir,-.15),dir);ray.far=max(b.w,b.h,b.d);
   const contact=ray.intersectObjects(b.obj.children,false)[0];
   if(!contact)return false;point=contact.point
  }
  b.obj.updateWorldMatrix(true,true);
  if(!b.hits){
   for(const {o,g} of b.levels)o.geometry=g;
   for(const o of b.trims)o.visible=true;
   b.far=false;
   b.originalBoxes=b.boxes;b.original=new Map();damaged.add(b);
   for(const o of b.obj.children)if(o.isMesh)b.original.set(o,o.geometry);
  }
  const r=min(radius,max(1.65,max(b.w,b.d)*.235));
  const center=b.obj.worldToLocal(point.clone().addScaledVector(dir,.38*r));
  const alongZ=abs(dir.z*cos(b.angle)+dir.x*sin(b.angle))>abs(dir.x*cos(b.angle)-dir.z*sin(b.angle));
  const w=alongZ?1:1.3,d=alongZ?1.3:1;
  const low=[center.x-w*r,center.y-.94*r,center.z-d*r],high=[center.x+w*r,center.y+.94*r,center.z+d*r];
  const caps=[],oldCap=b.cap;
  const depth=abs(dir.y)>.69?1:alongZ?2:0;
  for(const o of b.obj.children){
   if(!o.isMesh||o.isInstancedMesh||!o.geometry.attributes.normal)continue;
   const old=o.geometry;
   if(!old.attributes.position.count)continue;
   // batch() normally bakes local transforms. Account for unbatched glass and signs.
   const custom=!o.matrix.equals(new T.Matrix4());
   const original=custom?old.clone().applyMatrix4(o.matrix):old;
   const clipped=cutGeometry(original,low,high,depth,custom||o===oldCap||o.material.map?null:caps);
   if(clipped===original)continue;
   if(custom)clipped.applyMatrix4(o.matrix.clone().invert());
   o.geometry=clipped;
   if(old!==b.original.get(o))old.dispose()
  }
  const rimSize=caps.length;
  lineVoid(b,low,high,point,dir,depth,caps);
  split(b,low,high);
  if(caps.length){
   const g=new T.BufferGeometry(),old=oldCap?.geometry,off=old?.attributes.position.count||0;
   const pos=new Float32Array(off*3+caps.length),col=new Float32Array(pos.length),indices=old?Array.from(old.index.array):[];
   if(old){pos.set(old.attributes.position.array);col.set(old.attributes.color.array)}
   pos.set(caps,3*off);
   const random=seed((b.hits||0)+907);
   for(let i=off;i<pos.length/3;i++){
    const v=(i-off)*3<rimSize?.085+.17*random():.026+.071*random();col.set([v*1.12,v*.78,v*.55],i*3);indices.push(i)
   }
   g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
   g.setIndex(indices);g.computeVertexNormals();
   if(old){old.dispose();oldCap.geometry=g}
   else {b.cap=mesh(b.obj,g,dirtyStone);b.cap.castShadow=b.cap.receiveShadow=true}
  }
  b.hits=(b.hits||0)+1;
  b.hp=clamp(100*volume(b.boxes)/volume(b.originalBoxes),0,100);
  b.smashed=!b.obj.children.some(o=>o.isMesh&&(o.geometry.index?.count??o.geometry.attributes.position.count)>0);
  refresh();return true
 }
 function reset(pos){
  for(const b of damaged){
   for(const [o,g] of b.original){if(o.geometry!==g)o.geometry.dispose();o.geometry=g}
   if(b.cap){b.cap.geometry.dispose();b.cap.removeFromParent();b.cap=null}
   b.boxes=b.originalBoxes;b.hits=0;b.smashed=false;b.hp=100;b.original=null;
   for(const q of b.boxes)if(rectDist(pos.x,pos.z,q)<.45&&pos.y<q.top&&pos.y+1.72>q.base)pos.y=q.top+.06
  }
  damaged.clear();refresh();campus.detail(pos)
 }
 return {aim,carve,reset}
}
