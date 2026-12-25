// Heights are artistic grades in local metres. The two ponds share a level datum.
// All actors, vehicles, props and buildings query the triangles used for rendering.
const surfaceGrid=new Float32Array(161*161);
function campusY(x,z){
 const u=clamp(x/8,0,159.99999),v=clamp(z/8,0,159.99999),i=u|0,j=v|0;
 const k=161*j+i,a=u-i,b=v-j,g=surfaceGrid;
 return a+b<=1?g[k]*(1-a-b)+g[k+1]*a+g[k+161]*b:
  g[k+162]*(a+b-1)+g[k+1]*(1-b)+g[k+161]*(1-a)
}
function createRelief(buildings,island,map){
 const grade=d=>smooth(clamp(d));
 const knolls=[
  [355,470,82,81,4.25],[439,526,63,58,2.68],[551,605,78,62,2.9],
  [463,689,86,57,3.76],[397,631,75,70,2.26],[511,753,68,79,3.43],
  [625,190,160,127,2.48],[821,228,156,172,3.2],[730,430,94,82,1.65],
  [861,404,76,86,2.06],[897,947,99,66,2.16],[654,929,93,78,2.3],
  [478,135,78,85,2.43],[229,542,72,69,2.25],[604,637,52,59,1.39],
  [331,291,52,45,1.51],[930,837,100,71,2.18],[697,815,49,65,1.68]
 ];
 function raw(x,z){
  let h=0;
  for(const [a,b,w,d,y] of knolls){
   const t=1-((x-a)/w)**2-((z-b)/d)**2;
   if(t>0)h+=y*t*t
  }
  return h
 }
 // Flat pads keep courts, entrances, water, large buildings and formal promenades level.
 const pads=[[196,395,100,114,-.51],[314,570,42,53,-.53],[948,416,35,37,0],
  [790,752,126,49,0],[790,899,39,89,0],[655,526,26,98,0],[655,303,19,19,0],
  [474,340,117,72,0],[294,245,117,23,-.51],[790,1013,100,36,0],
  [831,606,155,91,0],[800,682,224,22,0],[1083,475,107,565,0]
 ].map(([x,z,hw,hd,r])=>({x,z,hw,hd,c:cos(r),s:sin(r),h:0}));
 for(const b of buildings){
  if(b.academy){
   pads.push({x:b.x,z:b.z,hw:b.w/2+1,hd:b.kind==='gallery'?20:b.d/2+3,c:cos(b.angle),s:sin(b.angle),h:0});continue
  }
  const elevated=['dorm','tower','food','center','shed','slab'].includes(b.kind)&&b.x<904;
  pads.push({x:b.x,z:b.z,hw:b.w*.53,hd:b.d*.53,c:cos(b.angle),s:sin(b.angle),h:elevated?min(2.1,raw(b.x,b.z)):0})
 }
 for(let j=0;j<=160;j++)for(let i=0;i<=160;i++){
  const x=i*8,z=j*8;let h=raw(x,z);
  if(x>1010||z>1050||z<40||x<80)continue;
  for(let k=pads.length-1;k>=0;k--){
   const p=pads[k],dx=x-p.x,dz=z-p.z;
   const gap=max(abs(dx*p.c-dz*p.s)-p.hw,abs(dx*p.s+dz*p.c)-p.hd);
   if(gap<44)h=mix(p.h,h,grade((gap-10)/34))
  }
  surfaceGrid[j*161+i]=h
 }
 // Flatten all intersecting pads to the same level and smooth their approaches.
 const heights=surfaceGrid;
 for(const b of buildings){
  const h=campusY(b.x,b.z);
  for(let j=max(0,Math.floor((b.z-160)/8));j<=min(160,(b.z+160)/8);j++)
   for(let i=max(0,Math.floor((b.x-160)/8));i<=min(160,(b.x+160)/8);i++){
    const dx=i*8-b.x,dz=j*8-b.z,c=cos(b.angle),s=sin(b.angle);
    if(abs(dx*c-dz*s)<b.w*.5+9&&abs(dx*s+dz*c)<b.d*.5+9)heights[j*161+i]=h
   }
 }
 const p=[],uv=[],idx=[],edge=[];
 for(let j=0;j<=160;j++)for(let i=0;i<=160;i++){
  p.push(i*8,heights[j*161+i],j*8);uv.push(i/160,1-j/160)
 }
 // Merge flat cells in 4x4 blocks. Keep a separate draw range for the tabletop.
 for(let z=0;z<160;){
  const d=min(4,z<133?133-z:160-z);
  for(let x=0;x<160;){
   const w=min(4,x<150?150-x:160-x),target=x<150&&z<133?idx:edge;
   let flat=true;for(let a=x;a<=x+w&&flat;a++)for(let b=z;b<=z+d;b++)if(heights[b*161+a]!==0){flat=false;break}
   const span=flat?w:1,step=flat?d:1;
   for(let j=z;j<z+d;j+=step)for(let i=x;i<x+w;i+=span){
    const k=j*161+i,t=k+step*161;target.push(k,t,k+span,k+span,t,t+span)
   }
   x+=w
  }
  z+=d
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(idx.concat(edge));geo.computeVertexNormals();
 const terrain=mesh(island,geo,new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetUnits:2}));
 terrain.receiveShadow=true;
 terrain.mini=on=>geo.setDrawRange(0,on?idx.length:idx.length+edge.length);
 for(const b of buildings){b.y=campusY(b.x,b.z);for(const q of b.boxes){q.base+=b.y;q.top+=b.y}}
 return terrain
}
