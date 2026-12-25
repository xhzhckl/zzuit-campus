// A static object owns ranges of the shared index buffers. Hitting a bench
// invalidates only that bench's ranges and never rebuilds its neighbours.
function interactiveScenery(island){
 const items=[],tiles=new Map(),cells=new Map(),moving=[],blocked=[],dirty=new Set();
 const key=(x,z)=>Math.floor(x/32)+64*Math.floor(z/32);
 function register(root,name,radius=0,proxy=null,mobile=false){
  if(!mobile)root.position.y+=campusY(root.position.x,root.position.z);
  root.updateWorldMatrix(true,true);
  const box=new T.Box3().setFromObject(root),sphere=box.getBoundingSphere(new T.Sphere());
  const item={name,root,radius,box,sphere,broken:false,ranges:[],direct:[],mobile};
  items.push(item);
  if(mobile){item.direct.push(root);moving.push(item);return item}
  const {x,z}=root.position;
  if(radius>0){
   const k=key(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(item)
  }
  // Smaller fixtures disappear before they become noisy subpixel lines.
  // Keep silhouettes of vehicles, pavilions and monuments on the tabletop.
  const small=sphere.radius<4.55&&name!=='轿车',size=small?182:275;
  const id=Math.floor(x/size)+10*Math.floor(z/size)+(proxy?200:0)+(small?400:0);
  if(!tiles.has(id))tiles.set(id,{near:new T.Group(),far:proxy?new T.Group():null,small});
  const tile=tiles.get(id);item.tile=tile;
  function insert(obj,to){
   obj.traverse(o=>{if(o.isMesh)o.propPart=item});to.add(obj)
  }
  insert(root,tile.near);
  if(proxy){proxy.position.copy(root.position);proxy.quaternion.copy(root.quaternion);insert(proxy,tile.far)}
  return item
 }
 function finish(){
  for(const tile of tiles.values()){
   tile.bound=new T.Box3().setFromObject(tile.near);
   tile.near=batch(tile.near);island.add(tile.near);
   if(tile.far){tile.far=batch(tile.far);island.add(tile.far)}
  }
 }
 function update(pos){
  for(const tile of tiles.values()){
   const dist=pos?tile.bound.distanceToPoint(pos):Infinity;
   tile.active=tile.small?dist<(tile.active?298:275):!pos||dist<695;
   if(tile.far){
    tile.near.visible=tile.active&&dist<(tile.near.visible?121:97);
    tile.far.visible=tile.active&&!tile.near.visible
   }else tile.near.visible=tile.active
  }
  for(const t of moving){
   if(t.broken)continue;
   t.root.updateWorldMatrix(true,true);t.sphere.center.copy(t.root.position);t.sphere.center.y+=1.49;t.sphere.radius=4.44
  }
 }
 function nearby(pos){
  blocked.length=0;if(pos.y>21)return;
  const k=key(pos.x,pos.z);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const row=cells.get(k+i+j*64);if(row)for(const it of row)if(!it.broken)blocked.push(it)
  }
 }
 function push(pos){
  for(const it of blocked){
   if(it.broken||pos.y>=it.box.max.y||pos.y+1.68<it.box.min.y)continue;
   const u=pos.x-it.root.position.x,v=pos.z-it.root.position.z,r=it.radius+.31;
   if(abs(u)>r||abs(v)>r)continue;
   const d=hypot(u,v);
   if(d<r){pos.x=it.root.position.x+r*(d?u/d:1);pos.z=it.root.position.z+r*(d?v/d:0)}
  }
 }
 function cast(ray,best,width){
  const hits=[];
  for(const it of items){
   if(it.broken||it.tile?.active===false||!ray.ray.intersectsSphere(it.sphere))continue;
   if(!it.mobile&&!ray.ray.intersectsBox(it.box))continue;
   ray.far=best.distance;
   hits.length=0;ray.intersectObject(it.root,true,hits);
   const hit=hits.find(a=>!a.object.material.transparent&&a.point.y>.012);
   if(!hit||hit.distance>=best.distance)continue;
   const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
   if(normal.dot(ray.ray.direction)>0)normal.negate();
   best={prop:it,building:null,normal,dir:ray.ray.direction.clone(),point:hit.point,distance:hit.distance}
  }
  return best
 }
 function show(it,visible){
  if(visible!==it.broken)return;
  it.broken=!visible;
  for(const o of it.direct)o.visible=visible;
  for(const part of it.ranges){
   const {geo,start,end}=part,index=geo.index;
   if(!visible){part.original=index.array.slice(start,end);index.array.fill(0,start,end)}
   else{index.array.set(part.original,start);part.original=null}
   index.needsUpdate=true
  }
  it.root.userData.onBreak?.(!visible);
  if(!visible)dirty.add(it)
 }
 function damage(result,radius){
  const removed=[];
  for(const item of items){
   if(item.broken)continue;
   if(item!==result.prop){
    if(radius<2.25||item.sphere.distanceToPoint(result.point)>radius*.78)continue;
    if(item.mobile?item.root.position.distanceTo(result.point)>radius:item.box.distanceToPoint(result.point)>radius*.72)continue
   }
   show(item,false);removed.push(item)
  }
  return removed
 }
 function reset(){for(const it of dirty)show(it,true);dirty.clear()}
 return {register,finish,items,moving,cast,damage,reset,update,nearby,push,dirty}
}
