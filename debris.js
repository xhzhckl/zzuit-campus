// Shared, bounded rubble and transient ballistic fragments. The record that
// changes a wall only owns the affected triangles. Debris never enters the collider list.
function impactDebris(campus,effect,wetFeet,walkway){
 const rubble=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshLambertMaterial(),168);
 rubble.count=0;rubble.frustumCulled=false;rubble.visible=false;
 rubble.instanceMatrix.setUsage(T.DynamicDrawUsage);campus.outside.add(rubble);
 let cursor=0,serial=0;
 const temp=new T.Object3D();
 function clear(){cursor=0;rubble.count=0;rubble.visible=false}
 const masonry=[0x9f5e49,0xb7a58a,0x685e56,0xb97451,0x908c86,0xa9cad0],
       steel=[0x454d54,0x374255,0x8b9a9d,0x69767d,0x262729,0x78a6b8],
       sandstone=[0xbba98b,0xc1b399,0x7e766a,0x918780,0xafa38c];
 function spawn(result,r,removed){
  const name=removed[0]?.name||'',metal=/车|灯|牌|球架/.test(name);
  const palette=metal?steel:/像|石|雕/.test(name)?sandstone:masonry;
  const rand=seed(13297*++serial),g=group(campus.outside,...result.point.toArray());
  const count=min(42,15+Math.ceil(r*3)),size=min(.78,r*.115),normal=result.normal;
  const chunks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),count);
  chunks.frustumCulled=false;g.add(chunks);
  const dust=[];
  for(let i=0;i<5;i++){
   const cloud=new T.Sprite(new T.SpriteMaterial({map:blurMap,color:metal?0x75777a:0xc8ae8c,transparent:true,opacity:0,depthWrite:false,rotation:rand()*TAU}));
   g.add(cloud);dust.push([cloud,(rand()-.5)*r,(rand()-.32)*r,(rand()-.5)*r])
  }
  const lifetime=clamp(.95+sqrt(max(0,result.point.y)*.14),1.85,4.4);
  const data=Array.from({length:count},(_,i)=>{
   const c=new T.Color(palette[i%palette.length]);chunks.setColorAt(i,c);
   const k=size*(.16+.88*rand()),s=1.3+r*.61;
   const a=rand()*TAU,h=s*(.35+rand()),x=cos(a)*h+normal.x*s,z=sin(a)*h+normal.z*s;
   const vy=(rand()-.15)*6+normal.y*3;
   let y=walkway(g.position.x,g.position.z)-g.position.y,t=0;
   for(let j=0;j<2;j++){
    t=max(.03,(vy+sqrt(max(0,vy*vy-24*y)))/12);
    y=walkway(g.position.x+x*t,g.position.z+z*t)+k*.21-g.position.y
   }
   return {k,x,z,vy,y,t,c,spin:2+rand()*8,done:false}
  });
  effect(g,lifetime,t=>{
   const age=t*lifetime;
   for(const [cloud,x,y,z] of dust){
    cloud.position.set(x*(.55+age)+normal.x*.6,y*.49+age*1.82,z*(.55+age)+normal.z*.6);
    cloud.scale.setScalar(min(7,r)*(.74+age*1.3));cloud.material.opacity=.36*smooth(clamp(age*8))*(1-smooth(clamp(age*.76)))
   }
   for(let j=0;j<count;j++){
    const v=data[j],u=min(v.t,age),bounce=clamp((age-v.t)*3.25);
    const f=u+bounce*.051;
    const y=age<v.t?max(v.y,u*(v.vy-6*u)):v.y+sin(bounce*PI)*min(.48,.09+v.t*.24);
    temp.position.set(v.x*f,y,v.z*f);temp.rotation.set(f*v.spin,v.spin+u*5,u*3.9);
    const s=v.k*(1-smooth(clamp(5*t-4)));
    temp.scale.set(1,j%5===0?.13:.61,j%3===1?.45:.86).multiplyScalar(s);
    temp.updateMatrix();chunks.setMatrixAt(j,temp.matrix);
    if(j%3===0&&!v.done&&bounce===1){
     v.done=true;temp.position.add(g.position);
     if(!wetFeet(temp.position.x,temp.position.z)){
      temp.scale.set(v.k*.86,v.k*.41,v.k*.74);temp.updateMatrix();
      rubble.setMatrixAt(cursor,temp.matrix);rubble.setColorAt(cursor,v.c);
      cursor=(cursor+1)%168;rubble.count=min(168,rubble.count+1);
      rubble.instanceMatrix.needsUpdate=rubble.instanceColor.needsUpdate=true;rubble.visible=true
     }
    }
   }
   chunks.instanceMatrix.needsUpdate=true
  })
 }
 return {clear,spawn}
}
