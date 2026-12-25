function northEntrance(){
 const p=new T.Group();
 for(let s of [-1,1]){
  const x=s*10;
  box(p,0x933f34,x,1.99,0,7.6,3.98,6.1);box(p,0xedd7ab,x,4.11,0,8.9,.46,7.5);
  for(let a of [-1,1]){
   box(p,0x36556a,x,2.15,a*3.08,5.8,2.32,.13);
   for(let dx=-2;dx<=2;dx++)box(p,0xc0c6c5,x+dx,2.1,a*3.18,.087,2.34,.09)
  }
  box(p,0xb3ae9a,x,.37,0,7.91,.74,6.47);
  box(p,0x7e3229,s*6.4,2.4,2.6,1.42,4.8,1.74);
  box(p,0xefe5ca,s*6.4,4.86,2.6,1.68,.26,1.88)
 }
 return p
}
// Repeatable brick, stone and fine aggregate maps in building-local metres.
function detailMaterials(buildings,groundMesh){
 const r=seed(749);
 function grain(brick){
  const tex=texture(512,512,(c,w,h)=>{
   c.fillStyle=brick?'#a39989':'#9fa1a2';c.fillRect(0,0,w,h);
   const n=brick?16:6,m=brick?32:6;
   for(let j=0;j<m;j++)for(let i=-1;i<n;i++){
    const x=(i+(brick&&j%2?.5:0))*w/n,y=j*h/m;
    const b=brick?Math.floor(145+46*r()):Math.floor(170+16*r());
    c.fillStyle='rgb('+[b,b,b].join(',')+')';c.fillRect(x+1,y+1,w/n-1.35,h/m-1.22);
    c.fillStyle='#ffffff33';c.fillRect(x+1,y+1,w/n-1.3,1.1);
    c.fillStyle='#11111166';c.fillRect(x,y,w/n,.9)
   }
   const a=c.getImageData(0,0,w,h);
   for(let k=0;k<a.data.length;k+=4){
    const v=(r()-.5)*(brick?30:50);
    a.data[k]+=v;a.data[k+1]+=v;a.data[k+2]+=v
   }c.putImageData(a,0,0)
  });
  tex.colorSpace=T.NoColorSpace;return tiled(tex,1,1)
 }
 const red=grain(true),slab=grain(false);
 function walls(shader){
  shader.uniforms.brickMap={value:red};shader.uniforms.slabMap={value:slab};
  shader.vertexShader='varying vec3 vLocal; varying vec3 vWall;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLocal=position; vWall=normal;');
  shader.fragmentShader='varying vec3 vLocal; varying vec3 vWall; uniform sampler2D brickMap,slabMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 n=abs(normalize(vWall));
    vec2 a=n.y>.65?vLocal.xz:vec2(n.x>n.z?vLocal.z:vLocal.x,vLocal.y);
    vec3 pigment=diffuseColor.rgb;
    bool brick=pigment.r>1.68*pigment.g && pigment.r>.10 && pigment.r<.69;
    float ca=texture2D(brickMap,a/5.0).r;
    float cb=texture2D(slabMap,a/5.0).r;
    float large=texture2D(slabMap,a/31.).r;
    diffuseColor.rgb*=brick?clamp((ca-.43)*2.15+.36,.55,1.28):(.95+(cb-.68)*1.31);
    diffuseColor.rgb*=.92+.12*large;
    diffuseColor.rgb*=.71+.29*smoothstep(.0,2.1,vLocal.y);
    if(pigment.b>pigment.r*1.54 && pigment.b>.055){
      float refl=smoothstep(.02,1.,fract(vLocal.y*.245+vLocal.x*.009));
      diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.53,.63,.78),vec3(.27,.47,.65),refl*.35);
    }
   `);
 }
 for(const b of buildings)b.obj.traverse(o=>{if(o.material?.isMeshLambertMaterial)o.material.onBeforeCompile=walls});
 // Use irregular blade strokes on the lawn and reserve paving joints for stone.
 const grass=tiled(texture(256,256,c=>{
  c.fillStyle='#9c9c9c';c.fillRect(0,0,256,256);
  for(let i=0;i<9800;i++){
   const x=r()*256,y=r()*256,l=1.3+4*r();
   c.fillStyle=['#31313199','#57575799','#bdbdbd99','#ebebebaa','#f9f9f9aa'][i%5];
   c.beginPath();c.ellipse(x,y,l,.51+r()*.86,r()*PI,0,TAU);c.fill();
  }
 }),1,1);
 grass.colorSpace=T.NoColorSpace;
 groundMesh.material.onBeforeCompile=shader=>{
  shader.uniforms.slabMap={value:slab};shader.uniforms.grassMap={value:grass};
  shader.vertexShader='varying vec2 vPlace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPlace=uv*1280.;');
  shader.fragmentShader='varying vec2 vPlace; uniform sampler2D slabMap,grassMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 base=diffuseColor.rgb;
   float sod=smoothstep(.018,.076,min(base.g-base.r,base.g-base.b));
   float grit=texture2D(slabMap,vPlace*.28).r;
   float g2=texture2D(slabMap,vPlace*.062).r;
   float lawn=texture2D(grassMap,vPlace*.219).r;
   float marble=clamp(.95+1.56*(grit-.69)+.61*(g2-.69),.59,1.24);
   diffuseColor.rgb*=mix(vec3(marble),vec3(.82,.95,.75)*clamp(.93+1.64*(lawn-.61),.42,1.57),sod);
  `);
 }
}
function paintClouds(c,w,h){
 const rand=seed(444),grid=Float32Array.from({length:65536},()=>rand());
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
  const ix=(i&255),iy=(j&255)*256,nx=(i+1)&255,ny=((j+1)&255)*256;
  return mix(mix(grid[ix+iy],grid[nx+iy],u),mix(grid[ix+ny],grid[nx+ny],u),v)
 }
 const im=c.createImageData(w,h);
 for(let j=0;j<h;j++){
  const fy=clamp(j/(h*.512)),z=fy**2;
  for(let i=0;i<w;i++){
   const x=i/w*TAU,depth=2.2/(1.2-fy);
   let f=0,amp=.55;
   for(let k=0,m=1;k<6;k++,m*=2){
    f+=amp*noise((cos(x)*depth+32)*m,(sin(x)*depth+34)*m);amp*=.54
   }
   const glow=Math.pow(max(0,cos(x-4.47)),18)*Math.exp(-12*(fy-.67)**2);
   const cloud=smooth(clamp(3.6*(f-.495)))*(.35+.62*fy),t=(i+w*j)*4;
   im.data[t]=mix(31+171*z*z,249,cloud)+glow*89;
   im.data[t+1]=mix(89+133*z,248,cloud)+glow*66;
   im.data[t+2]=mix(156+80*fy,249,cloud)+glow*35;im.data[t+3]=255;
  }
 }
 c.putImageData(im,0,0);
}
// Shared foliage atlas. Each planted tree has a permanent trunk and crown.
// Extra leaf sprays and forked branches only need instances close to the camera.
function botanical(p,map,lawn,hill){
 const rnd=seed(671),plants=[],beds=[];
 const wind={value:0};
 const palette=[
  ['#18382a','#254a28','#3a6529','#558035','#70a438','#97c24b','#bee173'],
  ['#6d4046','#994b5a','#b56074','#d97d94','#f59fb2','#ffc6ca','#ffeddf'],
  ['#1c3c2b','#355528','#58752b','#71962e','#90af40','#a9c943','#d0de6f'],
  ['#132c26','#173e32','#205339','#346d3a','#417f40','#65993a','#8cb541']
 ];
 const atlas=texture(1024,1024,c=>{
  function leaf(x,y,a,b,angle,col){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);c.fill()
  }
  for(let t=0;t<4;t++){
   const hues=palette[t],willow=t===2;
   c.save();c.translate((t&1)*512,t>1?512:0);
   // Unequal lobes rather than a circular canopy silhouette.
   for(let j=0;j<115;j++){
    const a=2.39996*j,r=sqrt(rnd())*(.84+.16*sin(5*a+t));
    const x=253+r*cos(a)*196,y=(willow?153:250)+r*sin(a)*(willow?102:186);
    const l=26+rnd()*36,n=clamp(Math.floor(1+3*(1-y/440)+rnd()*2-x/512),1,5);
    leaf(x,y,l*.82,l*.64,a,hues[n-1]);
    for(let i=0;i<135;i++){
     const u=rnd()*TAU,v=l*sqrt(rnd()),dx=cos(u)*v,dy=sin(u)*v*.85;
     const h=clamp(n+(dy<-l*.2?1:0)-(dy>l*.27?1:0)+(rnd()>.84?1:0),0,6);
     leaf(x+dx,y+dy,1.6+3.1*rnd(),3+4.7*rnd(),u,hues[h])
    }
   }
   if(willow)for(let j=0;j<210;j++){
    const x=256+378*(rnd()-.5),y=75+rnd()*99+.0018*(x-256)**2;
    const length=min(481-y,73+335*rnd()),n=1+Math.floor(rnd()*4);
    for(let k=0;k<length;k+=5){
     const a=k/length,bend=(x-256)*.166*sin(a*1.82)+sin(a*7+j)*4;
     leaf(x+bend+(rnd()-.5)*(15-10*a),y+k,1.8,9,.47*(rnd()-.5),hues[n+(rnd()>.63?1:0)])
    }
   }
   c.restore()
  }
 });
 atlas.anisotropy=1;
 const material=flat(0xffffff,{map:atlas,alphaTest:.38,side:T.DoubleSide});
 material.onBeforeCompile=shader=>{
  shader.uniforms.leafTime=wind;
  shader.vertexShader='attribute float tile; uniform float leafTime;\n'+shader.vertexShader
   .replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv=.005+.49*vMapUv+.5*vec2(mod(tile,2.),1.-step(2.,tile));')
   .replace('#include <project_vertex>',`
    vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    vec2 w=instanceMatrix[0].xy,h=instanceMatrix[1].xy;
    // Above the canopy a narrow poplar shows its crown, not its full height.
    h*=mix(1.,length(w)/max(.01,length(h)),abs(viewMatrix[1].z));
    vec2 offset=(position.x*w+position.y*h)*length(modelMatrix[0].xyz);
    offset.x+=.015*(position.y+.51)*length(w)*sin(leafTime*1.24+.33*instanceMatrix[3].x+.17*instanceMatrix[3].z)*length(modelMatrix[0].xyz);
    mvPosition.xy+=offset*sign(viewMatrix[1].y);
    gl_Position=projectionMatrix*mvPosition;
   `)
 };
 const shadeMap=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,4,64,64,64);
  g.addColorStop(0,'#101a25ca');g.addColorStop(.52,'#1b2c3988');g.addColorStop(1,'#18322400');
  c.fillStyle=g;c.fillRect(0,0,128,128);
  for(let j=0;j<193;j++){
   const a=rnd()*TAU,r=rnd()*51;c.beginPath();c.arc(64+r*sin(a),64+r*cos(a),2+7*rnd(),0,TAU);
   c.fillStyle='#1129350b';c.fill()
  }
 });
 // Bake soft contact shadows into the terrain once. They follow the hills
 // without floating dark quads or depth conflicts.
 const shadow=map.image.getContext('2d');
 shadow.save();shadow.setTransform(map.image.width/1280,0,0,map.image.height/1280,0,0);shadow.globalAlpha=.4;
 const wood=cluster(p,new T.CylinderGeometry(.39,1,1,4,1,true));
 function tree(x,z,type=-1,k=1,y=0){
  const hillY=y;y+=campusY(x,z);
  const t=type>=3?min(3,type-2):0;
  const w=[8.7,9.8,10.3,4.3][t]*k,h=[7.7,7.0,9.3,10.6][t]*k;
  const top=y+[6.15,5.43,5.48,6][t]*k,angle=rnd()*TAU;
  const col=new T.Color().setHSL(.20+rnd()*.22,.35,.84+rnd()*.155);
  plants.push({x,z,y,k,t,w,h,top,angle,col});
  if(hillY<.05)shadow.drawImage(shadeMap.image,x+1.12*k-w*.8,z-.99*k-w*.72,w*1.6,w*1.44);
  wood(t===1?0x553e3c:0x635043,x,y+2.97*k,z,.313*k,6.24*k,.313*k,.014,angle,.018)
 }
 function pool(g,m,n){
  const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;
  p.add(o);return o
 }
 const temp=new T.Object3D(),color=new T.Color();
 function leaves(n){
  const g=planeGeo.clone();g.setAttribute('tile',new T.InstancedBufferAttribute(new Float32Array(n),1));
  return pool(g,material,n)
 }
 function crown(o,b,x,y,z,w,h,a,light){
  const i=o.count++;temp.position.set(x,y,z);temp.scale.set(w,h,1);temp.rotation.set(0,0,a);temp.updateMatrix();
  o.setMatrixAt(i,temp.matrix);o.setColorAt(i,color.copy(b.col).multiplyScalar(light));
  o.geometry.attributes.tile.setX(i,b.t)
 }
 // Forked boughs share a compact open triangular stem mesh.
 const fork=new T.Group();
 for(let i=0;i<5;i++){
  const a=i*TAU/5,base=new V(0,1.96+i*.41,0),mid=new V(cos(a)*1.24,base.y+1.51,sin(a)*1.24);
  rod(fork,0x634938,base,mid,.16,.095,4);
  for(const s of [-1,1])rod(fork,0x614433,mid,new V(2.73*cos(a+s*.29),mid.y+1.27+.53*s,2.73*sin(a+s*.29)),.095,.027,3)
 }
 const branch=batch(fork).children[0];
 function flowerPatches(){
  // Crossed flower sprays and an overhead petal layer, all sharing one map.
  const blooms=texture(256,256,c=>{
   function stroke(x,y,dx,dy,w,col){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
   }
   for(let j=0;j<185;j++){
    const x=15+rnd()*226,y=98+142*rnd(),dx=rnd()*50-25;
    stroke(x,y,dx,69,2,'#42612a');
    for(let s of [-1,1]){
     c.fillStyle=['#315323','#537934','#789b47','#91b154'][j%4];c.beginPath();
     c.ellipse(x+s*7,y+13,4+rnd()*4,11+rnd()*6,s*.82,0,TAU);c.fill()
    }
   }
   for(let i=0;i<35;i++){
    const x=24+207*rnd(),y=22+rnd()*144+.002*(x-128)**2,size=6+5*rnd();
    stroke(x,y,rnd()*30-15,135,1.7,'#567738');
    for(let j=0;j<5;j++){
     const a=i+TAU*j/5;c.fillStyle=['#ffc1cd','#fff1ec','#ffdae0','#fffcf6','#ffc9ce'][j];
     c.beginPath();c.ellipse(x+cos(a)*size,y+sin(a)*size,size*.93,size*.68,a,0,TAU);c.fill()
    }
    c.fillStyle='#ffbc45';c.beginPath();c.arc(x,y,size*.54,0,TAU);c.fill()
   }
  });
  const geom=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  for(let i=0;i<3;i++){
   const q=4*i,a=i*PI/2;
   for(const [x,z] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){
    if(i===2)pos.push(x*.93,.7,z-.5);
    else pos.push(x*cos(a),z,x*sin(a));
    uv.push(x+.5,z)
   }
   idx.push(q,q+1,q+2,q,q+2,q+3)
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);geom.computeVertexNormals();
  const o=pool(geom,flat(0xffffff,{map:blooms,side:T.DoubleSide,alphaTest:.48}),1250);
  return o
 }
 // Textured, bevelled foliage ridges keep the same planted footprint at any range.
 const bedGeo={pos:[],uv:[],idx:[]};
 tree.bed=(x,z,w,d)=>{
  const dx=w>=d,wide=min(w,d),long=max(w,d),{pos,uv,idx}=bedGeo;
  const profile=[[-.51,-.03],[-.5,.25],[-.35,.44],[.33,.44],[.5,.25],[.51,-.03]];
  const first=pos.length/3;
  const count=Math.ceil(long/3);
  for(let i=0;i<=count;i++){
   const v=long*(i/count-.5);
   for(const [j,[r,h]] of profile.entries()){
    const u=r*wide,px=x+(dx?v:u),pz=z+(dx?u:v);
    pos.push(px,campusY(px,pz)+h+.026*sin(i*11+j*5),pz);uv.push(v*.53,(r+.5)*wide*.64+j*.21)
   }
   if(i>0)for(let j=0;j<5;j++){
    const k=first+i*6+j;
    idx.push(k,k+1,k-6,k+1,k-5,k-6)
   }
  }
  for(const i of [first,first+count*6])for(let j=1;j<5;j++)idx.push(i,i+j,i+j+1);
  for(let i=0,m=Math.ceil(long/.92);i<m;i++)for(let j=0,n=Math.ceil(wide/.78);j<n;j++){
   const u=wide*((j+.42+.16*rnd())/n-.5),v=long*((i+.42+.16*rnd())/m-.5);
   const px=x+(dx?v:u),pz=z+(dx?u:v);
   const col=[0xff628f,0xffa1bb,0xffea87,0xfffced,0xeb73a2][Math.floor(i/5+j*2)%5];
   beds.push({x:px,y:campusY(px,pz)+.195,z:pz,h:.45+.32*rnd(),a:TAU*rnd(),col})
  }
 };
 tree.end=()=>{
  const core=leaves(plants.length);
  for(const b of plants)crown(core,b,b.x,b.top,b.z,b.w,b.h,sin(b.angle)*.093,1);
  core.geometry.attributes.tile.needsUpdate=true;
  const trunks=wood.end();shadow.restore();map.needsUpdate=true;
  const grass=springGrass(p,lawn,hill,wind);
  const sprays=leaves(1400),boughs=pool(branch.geometry,branch.material,165),flowers=flowerPatches();
  const baseTex=tiled(texture(256,256,c=>{
   c.fillStyle='#354925';c.fillRect(0,0,256,256);
   for(let i=0;i<3900;i++){
    c.fillStyle=['#315324','#466628','#4a772f','#5d8638','#789738'][i%5];c.beginPath();
    c.ellipse(rnd()*256,rnd()*256,2+rnd()*2,4+rnd()*5,rnd()*PI,0,TAU);c.fill()
   }
  }),1,1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(bedGeo.pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(bedGeo.uv,2));g.setIndex(bedGeo.idx);g.computeVertexNormals();
  const ridge=mesh(p,g,new T.MeshLambertMaterial({map:baseTex,side:T.DoubleSide}));
  const previous=new V(9999,9999,9999);
  function update(pos,mini,time=0){
   wind.value=time;grass(pos,mini);
   trunks.visible=!mini&&pos.y<221;
   sprays.visible=boughs.visible=flowers.visible=ridge.visible=!mini;
   if(mini){previous.y=9999;return}
   if(previous.distanceToSquared(pos)<9)return;
   previous.copy(pos);
   sprays.count=boughs.count=flowers.count=0;
   for(const b of plants){
    const {x,z,y,k,t,w,h,top,angle}=b,d=(x-pos.x)**2+(z-pos.z)**2+(top-pos.y)**2;
    if(d>128*128||sprays.count>1392)continue;
    const scale=max(.001,smooth(clamp((128-sqrt(d))/51)));
    for(let i=0;i<6;i++){
     const a=angle+i*2.4,side=i===5?.07:.31,above=i===5?.245:sin(a*1.72)*.113;
     crown(sprays,b,x+w*cos(a)*side,top+h*above,z+w*sin(a)*side,
      w*(i===5?.64:.54)*scale,h*(t===2?.87:.59)*scale,t===2?0:sin(a)*.24,.94+above*.83)
    }
    if(d<64*64&&boughs.count<165){
     temp.position.set(x,y,z);temp.scale.set(w/9,k,w/9);temp.rotation.set(0,angle,0);temp.updateMatrix();
     boughs.setMatrixAt(boughs.count++,temp.matrix)
    }
   }
   for(const b of beds){
    const d=(b.x-pos.x)**2+(b.z-pos.z)**2+(pos.y-b.y)**2;
    if(d>68*68||flowers.count>=1250)continue;
    const scale=max(.001,smooth(clamp((68-sqrt(d))/23)));
    temp.position.set(b.x,b.y,b.z);temp.rotation.set(0,b.a,0);temp.scale.set(1.27,b.h,1.21).multiplyScalar(scale);
    temp.updateMatrix();flowers.setMatrixAt(flowers.count,temp.matrix);flowers.setColorAt(flowers.count++,color.setHex(b.col))
   }
   for(const o of [boughs,sprays,flowers])if(o.count){
    o.instanceMatrix.needsUpdate=true;
    if(o.instanceColor)o.instanceColor.needsUpdate=true
   }
   sprays.geometry.attributes.tile.needsUpdate=true
  }
  return update
 };
 return tree
}
