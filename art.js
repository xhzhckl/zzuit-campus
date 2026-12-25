'use strict';
// Shared primitives. Coordinates on the campus are in approximate metres, +Z south.
const T=THREE, V=T.Vector3, PI=Math.PI, TAU=PI*2, {sin,cos,abs,min,max,sqrt,hypot,atan2}=Math;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function texture(w,h,draw){
 const c=document.createElement('canvas'); c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
function tiled(map,x,y){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(x,y);return map}
function add(parent,mesh,x=0,y=0,z=0){parent.add(mesh);mesh.position.set(x,y,z);return mesh}
function group(p,x,y,z){return add(p,new T.Group(),x,y,z)}
const pigments=new Map();
function paint(color){
 if(color.isMaterial)return color;
 if(!pigments.has(color))pigments.set(color,new T.MeshLambertMaterial({color}));
 return pigments.get(color);
}
const flat=(color,props={})=>new T.MeshBasicMaterial({color,...props});
const blockGeo=new T.BoxGeometry(),planeGeo=new T.PlaneGeometry(),ballGeo=new T.SphereGeometry(1,16,10);
function mesh(p,g,m,x,y,z,w=1,h=1,d=1){
 const a=add(p,new T.Mesh(g,paint(m)),x,y,z);a.scale.set(w,h,d);return a;
}
const box=(p,m,x,y,z,w,h,d)=>mesh(p,blockGeo,m,x,y,z,w,h,d);
const ball=(p,m,x,y,z,w,h=w,d=w)=>mesh(p,ballGeo,m,x,y,z,w,h,d);
const panel=(p,m,x,y,z,w,h)=>mesh(p,planeGeo,m,x,y,z,w,h);
function ground(p,m,x,y,z,w,d){const a=panel(p,m,x,y,z,w,d);a.rotation.x=-PI/2;return a}
const cyl=(p,m,x,y,z,a,b,h,n=16)=>mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);
const hoop=(p,m,x,y,z,r,s)=>mesh(p,new T.TorusGeometry(r,s,6,44),m,x,y,z);
const UP=new V(0,1,0);
function rod(p,m,a,b,r,s=r,n=7){
 const delta=b.clone().sub(a),mid=a.clone().lerp(b,.5);
 const o=cyl(p,m,mid.x,mid.y,mid.z,s,r,delta.length(),n);o.quaternion.setFromUnitVectors(UP,delta.normalize());return o;
}
function radial(colors){
 return texture(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));c.fillStyle=g;c.fillRect(0,0,128,128)});
}
const blurMap=radial(['#ffffffff','#ffffff98','#ffffff3a','#ffffff0d','#ffffff00']);
function shine(p,color,x,y,z,size,power=.5){
 const s=add(p,new T.Sprite(new T.SpriteMaterial({map:blurMap,color,transparent:true,opacity:power,depthWrite:false,blending:T.AdditiveBlending})),x,y,z);
 s.scale.setScalar(size);return s;
}
// Collapse static colored meshes into indexed batches, while keeping texture UVs.
// A whole building stays an independently selectable, destructible object.
function batch(source){
 source.updateWorldMatrix(true,true);
 const inv=source.matrixWorld.clone().invert(),buckets=new Map(),keep=[];
 source.traverse(o=>{
  if(!(o.isMesh||o.isSprite||o.isLine))return;
  const mat=o.material, transform=inv.clone().multiply(o.matrixWorld), g=o.geometry;
  if(!o.isMesh||o.isInstancedMesh||Array.isArray(mat)||!g.attributes.normal||mat.transparent||mat.vertexColors||transform.determinant()<0){
   keep.push([o,transform]);return;
  }
  const key=mat.map?mat.uuid:mat.type+':'+mat.side+':'+(mat.emissive?.getHex()||0);
  let b=buckets.get(key);
  if(!b){
   const m=mat.clone();m.vertexColors=true;m.color.set(0xffffff);
   buckets.set(key,b={m,v:0,i:0,items:[]});
  }
  b.v+=g.attributes.position.count;b.i+=g.index?.count||g.attributes.position.count;
  b.items.push([g,transform,mat.color,o.propPart]);
 });
 const out=new T.Group(),vec=new V(),nm=new T.Matrix3();
 for(const [o,matrix] of keep){if(o.propPart)o.propPart.direct.push(o);matrix.decompose(o.position,o.quaternion,o.scale);out.add(o)}
 for(const {v,i,items,m} of buckets.values()){
  const g=new T.BufferGeometry(),pos=new Float32Array(v*3),norm=new Float32Array(v*3),color=new Float32Array(v*3),
   uv=m.map?new Float32Array(v*2):null,indices=v>65534?new Uint32Array(i):new Uint16Array(i);
  let j=0,k=0;
  for(const [geo,matrix,col,part] of items){
   if(part){const end=k+(geo.index?.count||geo.attributes.position.count),last=part.ranges.at(-1);
    if(last&&last.geo===g&&last.end===k)last.end=end;else part.ranges.push({geo:g,start:k,end})
   }
   const a=geo.attributes,N=a.position.count; nm.getNormalMatrix(matrix);
   if(geo.index){const idx=geo.index.array;for(let t=0;t<idx.length;t++)indices[k++]=idx[t]+j}
   else for(let t=0;t<N;t++)indices[k++]=j+t;
   for(let t=0;t<N;t++,j++){
    vec.fromBufferAttribute(a.position,t).applyMatrix4(matrix).toArray(pos,3*j);
    vec.fromBufferAttribute(a.normal,t).applyNormalMatrix(nm).toArray(norm,3*j);
    col.toArray(color,j*3);
    if(uv&&a.uv){uv[j*2]=a.uv.getX(t);uv[j*2+1]=a.uv.getY(t)}
   }
  }
  for(const [key,arr,size] of [['position',pos,3],['normal',norm,3],['color',color,3],['uv',uv,2]])if(arr)g.setAttribute(key,new T.BufferAttribute(arr,size));
  g.setIndex(new T.BufferAttribute(indices,1));
  const obj=mesh(out,g,m);obj.castShadow=obj.receiveShadow=!m.isMeshBasicMaterial;
 }
 return out;
}
// Instancing for repeated foliage and street furniture.
function cluster(p,geom,material=new T.MeshLambertMaterial()){
 const temp=new T.Object3D(),items=[],colors=[];
 function put(color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();
  items.push(temp.matrix.clone());colors.push(new T.Color(color));
 }
 put.end=()=>{const a=new T.InstancedMesh(geom,material,items.length);for(let i=0;i<items.length;i++){a.setMatrixAt(i,items[i]);a.setColorAt(i,colors[i])}
 p.add(a);return a};
 return put;
}
