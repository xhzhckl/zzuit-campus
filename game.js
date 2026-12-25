'use strict';
function startGame(){
 const $=id=>document.getElementById(id),canvas=$('game'),hud=$('hud');
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
 catch(e){$('status').textContent='无法启动 WebGL，请使用已开启硬件加速的 Chrome 或 Edge。';return}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.055,2200);
 const hero=makeHero(),room=buildRoom(),campus=buildCampus(),audio=createAudio();
 scene.add(room.root,campus.world,campus.outside,hero.root);
 const hemi=new T.HemisphereLight(0xfff4e7,0xf9bab8,1.98);
 const sun=new T.DirectionalLight(0xffefc5,2.07);sun.position.set(-3,8,4);
 const lamp=new T.PointLight(0xff9739,15,10),edge=new T.DirectionalLight(0xfff8d9,1.6);
 edge.position.set(0,3,-7);lamp.position.set(0,3.4,1.45);
 scene.add(sun,sun.target,hemi,lamp,edge);scene.background=new T.Color(0xffdfa6);
 // Re-bake directional shadows only on a scene or building change.
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 const shadow=ground(scene,flat(0x251331,{map:blurMap,transparent:true,opacity:.84,depthWrite:false}),0,.04,0,1.65,1.08);
 const focus=shine(room.root,0xffdf63,.06,1.49,-.5,1.34,.67);
 const halo=hoop(room.root,litMaterial(),.06,1.485,-.5,.25,.006);halo.rotation.x=PI/2;
 function litMaterial(){return flat(0xffef8a,{transparent:true,opacity:.84,depthWrite:false})}
 const forms=['初始形态','一阶 · 曦光','二阶 · 绯星','三阶 · 苍穹'],palette=[0x5efff1,0xffae32,0xff54cc,0x58edff];
 let ascent=0,hover=false,pos=new V(),heading=0,pitch=0,range=0,vy=0,flying=false,grounded=true,form=0,energy=100,nextShot=0,attack=0;
 let clock=0,out=false,transition=null,speed=0,shake=0,label='',muted=false,popup='',toastTime=0,startup=true;
 let beamTarget=null,beamRoot=null,shock=0,shoulder=.75,charge=0,powerUp=0,charging=false,released=0,gaitSpeed=0;
 const velocityVec=new V();
 const showPower=$('charge');
 function stopChannel(){
  audio.channel(0,0);
  charge=0;powerUp=0;charging=false;released=0;showPower.hidden=true;$('pressure').style.opacity=0
 }
 function chargeBeam(){
  if(beamTarget||!out||transition||popup||clock<nextShot||energy<14||charging)return;
  charging=true;previewAt=0;charge=.02;powerUp=0;audio.cue('click');hero.root.rotation.y=heading
 }
 function releaseBeam(){
  if(!charging)return;
  const strength=charge;
  charging=false;charge=0;showPower.hidden=true;
  if(!popup&&!transition&&out)fire(true,strength)
 }
 function channel(dt){
  if(charging){
   const prev=charge;
   charge=min(1,charge+dt*.54);
   if(charge===1&&prev<1)audio.cue('discover');
   hero.root.rotation.y=heading;
  }else if(held.KeyQ&&form<3){
   powerUp+=dt/(1+form*.31);
   if(powerUp>=1){setForm(form+1);powerUp=0;energy=100}
  }else powerUp=max(0,powerUp-dt*2);
  audio.channel(charge,powerUp);
  $('pressure').style.opacity=String(min(.92,powerUp*1.16+shock*.87+charge*.38));
  showPower.hidden=!(powerUp||charging);
  if(!showPower.hidden){
   showPower.firstChild.textContent=charging?(charge>=1?'蓄力完成 · 松开发射':'星流光束 · 松开发射'):'爆气 · '+forms[form+1];
   showPower.querySelector('i').style.width=(charging?charge:powerUp)*100+'%'
  }
 }
 const held={},joy={x:0,y:0},effects=[],fracture=createFracture(campus);
 const wet=new T.Fog(0xd8e5ee,109,905);
 let quality=1,frameMean=0;
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?72:54;camera.updateProjectionMatrix();
  const ratio=min(devicePixelRatio,1.55,Math.sqrt(2600000/(innerWidth*innerHeight)))*quality;
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
 }
 window.addEventListener('resize',resize);resize();
 function lightScene(){
  room.root.visible=lamp.visible=edge.visible=!out;scene.fog=out?wet:null;
  hemi.color.set(out?0xfffcf7:0xfff4e7);hemi.groundColor.set(out?0xc4ddff:0xe8a29a);hemi.intensity=out?1.92:1.78;
  sun.intensity=out?2.13:1.34;sun.color.set(out?0xfff1da:0xffe5ad);
  sun.position.set(...(out?[270,820,921]:[-3,5,2]));
  sun.target.position.set(...(out?[600,0,520]:[0,0,0]));
  // Ceiling would cast a solid shadow across the reading room.
  sun.castShadow=out;
  Object.assign(sun.shadow.camera,{left:-800,right:800,bottom:-820,top:820,near:1,far:2200});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00026;sun.shadow.normalBias=.28;
  renderer.shadowMap.needsUpdate=true;
 }
 function toast(s,t=2){$('notice').textContent=s;toastTime=clock+t;$('notice').style.opacity=1}
 function clearKeys(){resetLook();stopChannel();velocityVec.set(0,0,0);gaitSpeed=0;for(const k of Object.keys(held))held[k]=false;joy.x=joy.y=0;$('stick').firstChild.style.transform=''}
 function setForm(n,play=true){
  form=n;$('form').textContent=forms[n];document.body.style.setProperty('--energy','#'+palette[n].toString(16).padStart(6,'0'));
  if(play){shock=1;audio.cue('form',n);shake=.055+n*.014;toast(forms[n],1.2)}
 }
 function where(name){
  if(name!==label){
   label=name;$('area').textContent=name;
   if(out&&name!=='东校区'&&name!=='图书馆南广场'&&!transition)audio.cue('discover')
  }
 }
 function resetMotion(){
  clearKeys();hover=false;ascent=vy=speed=attack=shake=0;flying=false;grounded=true;nextShot=0;
  hero.root.rotation.set(0,heading,0);hero.root.scale.setScalar(1)
 }
 function go([name,x,z,r]){shoulder=1.12;
  pos.set(x,walkway(x,z),z);heading=r;pitch=name==='H2 宿舍楼'?-.343:name==='山顶亭'?-.224:name==='医学院'?-.159:
   name==='信科楼'||name==='文华楼'||name==='建筑工程学院'?-.115:-.042;range=camera.aspect<1?6.7:5.25;
  resetMotion();where(name);cameraUpdate(0)
 }
 function setScene(isCampus){
  out=isCampus;camera.far=out?2100:32;camera.near=out?.24:.055;camera.updateProjectionMatrix();
  campus.miniature(out===false);document.body.classList.toggle('out',out);audio.scene(out?'campus':'room');
  $('chapter').textContent=out?'郑州工业应用技术学院':'序章　·　春日入卷';
  $('placeIcon').firstChild.setAttribute('href',out?'#pin':'#openbook');lightScene();
  if(out){go(bookmarks[1])}
  else{
   heading=0;pitch=.349;range=4.1;pos.set(camera.aspect<1?-.54:-1.06,.028,4.55);resetMotion();where('图书收藏室');
   $('task').hidden=false;energy=100;setForm(0,false);$('notice').style.opacity=0;clearFX();cameraUpdate(0)
  }
 }
 function enter(){
  if(transition||out)return;transition={t:0,startAngle:hero.root.rotation.y,origin:pos.clone(),camera:camera.position.clone(),aim:camera.getWorldDirection(new V()).multiplyScalar(4).add(camera.position)};
  audio.cue('enter');clearKeys();$('task').hidden=true;$('guide').hidden=true;
 }
 function travel(dt){
  // The miniature and the campus are the same scene. Change units only when
  // the frame is inside the case, transforming the lens and the hero together.
  const a=transition,t=a.t+=dt,s=.00386;
  grounded=false;
  const target=new V(778,.09,1040),origin=new V(-600*s,1.038,-534*s);
  const scaled=v=>v.clone().multiplyScalar(s).add(origin);
  const ease=(x,d)=>smooth(clamp(x/d));
  const m=ease(t,1.96),zoom=ease(t-.53,2.18);
  const size=Math.exp(Math.log(s)*zoom);
  if(t<2.71){
   camera.near=max(.00018,.053*size);camera.updateProjectionMatrix();
   const land=scaled(target.clone().add(new V(0,10,0)));
   pos.lerpVectors(a.origin,land,m);pos.y+=1.37*sin(PI*m)+.46*sin(PI*zoom);
   const q=ease(t,1.5);
   hero.root.rotation.y=mix(a.startAngle,-.16,q);
   hero.root.scale.setScalar(size);shadow.visible=false;
   campus.world.scale.y=mix(.0067,s,q);
   if(zoom>.67&&!a.details){a.details=true;campus.scenery.update(target)}
   const d=a.camera.clone().sub(a.origin);
   d.lerp(new V(-3.35,5.85,9.5),ease(t,2.63));
   camera.position.copy(pos).addScaledVector(d,size);
   camera.position.y+=.19*sin(PI*m);
   const aim=pos.clone().addScaledVector(new V(1.03,1.68,-.38),size);
   camera.lookAt(a.aim.clone().lerp(aim,ease(t,1.08)));camera.updateMatrixWorld();
  }else{
   if(!out){setScene(true);$('guide').hidden=true}
   const u=ease(t-2.71,1.24);
   const h=10*(1-u*u);
   pos.copy(target);pos.y+=h;grounded=h<.02;
   heading=-.205;pitch=-.082;range=6.36;hero.root.rotation.y=heading;
   cameraUpdate(dt);
   const end=camera.getWorldDirection(new V()).multiplyScalar(range).add(camera.position);
   const w=ease(t-2.71,1.54);
   camera.position.lerpVectors(pos.clone().add(new V(-3.35,5.85,9.5)),camera.position.clone(),w);
   camera.lookAt(pos.clone().add(new V(1.03,1.68,-.38)).lerp(end,w));camera.updateMatrixWorld();
   if(u===1&&!a.landed){a.landed=true;audio.cue('land');shake=.066}
   if(w>=1){
    transition=null;clearKeys();$('guide').hidden=false;toast(matchMedia('(pointer:coarse)').matches?'南门　·　长按爆气提升形态':'南门　·　按住 Q 爆气　 F 飞行　 M 导览',3.4)
   }
  }
 }
 let preview=null,previewAt=0;
 const anchor=new V(),cameraBoxes=[];
 let boom=0,zoomRange=0,eyeHeight=0;
 // Measure from the player's centre first so the shoulder pivot cannot orbit through a wall.
 function cameraSpace(x,y,z,reach){
  cameraBoxes.length=0;
  if(!out)return min(5.07-abs(x),z+5.1,8.38-z);
  let space=reach;
  for(const q of campus.boxes){
   const dx=x-q.x,dz=z-q.z,r=q.hw+q.hd+reach;
   if(q.building.smashed||abs(dx)>r||abs(dz)>r||y<q.base-reach||y>q.top+reach)continue;
   const u=max(0,abs(dx*q.c-dz*q.s)-q.hw),v=max(0,abs(dz*q.c+dx*q.s)-q.hd);
   const gap=hypot(u,v,max(0,q.base-y,y-q.top));
   if(gap>reach)continue;
   space=min(space,gap);cameraBoxes.push(q)
  }
  return space
 }
 function cameraGap(x,y,z){
  if(!out)return min(5.07-abs(x),z+5.1,8.38-z,y-.22,5.52-y);
  let nearest=Infinity;
  for(const q of cameraBoxes){
   const dx=x-q.x,dz=z-q.z;
   const u=max(0,abs(dx*q.c-dz*q.s)-q.hw),v=max(0,abs(dz*q.c+dx*q.s)-q.hd);
   const h=max(0,q.base-y,y-q.top);
   nearest=min(nearest,u*u+v*v+h*h)
  }
  return Math.sqrt(nearest)
 }
 // A widening margin blends grazing angles into a shorter boom. The solid core
 // exceeds half a sample step, so even a thin post cannot fall between probes.
 function safeBoom(p,d,length){
  if(out&&!cameraBoxes.length)return length;
  let safe=length;
  for(let t=.2;t<=safe+.2;t+=.2){
   const gap=cameraGap(p.x+d.x*t,p.y+d.y*t,p.z+d.z*t);
   const weight=clamp((gap-.15)/(.04+t*.4));
   if(weight<1)safe=min(safe,mix(max(.16,t-.2),length,smooth(weight)))
  }
  return safe
 }
 function cameraUpdate(dt){
  const ease=dt?1-Math.exp(-dt*9):1;
  shoulder=mix(shoulder,charging||attack>0?2.02:1.12,ease);
  eyeHeight=mix(eyeHeight,out?(flying?1.66:1.99)-(camera.aspect<1?.26:0):1.82,ease);
  shock=max(0,shock-2.6*dt);
  const pressure=powerUp*powerUp;
  zoomRange=mix(zoomRange,range,ease);
  const requested=zoomRange+(out?shock*.75-pressure*.48:0);
  const space=cameraSpace(pos.x,pos.y+eyeHeight,pos.z,1.5*requested+2.5);
  const offset=min(max(0,(space-.43)*.6),out?shoulder*(camera.aspect<1?.58:1):camera.aspect<1?.54:1.02);
  const target=pos.clone().add(new V(cos(heading)*offset,eyeHeight,-sin(heading)*offset));
  const ground=out?max(campusY(pos.x,pos.z),campus.hill.height(pos.x,pos.z)):0;
  const d=new V(sin(heading)*cos(pitch),sin(pitch),cos(heading)*cos(pitch));
  // Shorten the boom on upward aim instead of losing the pitch input at ground level.
  const limit=d.y<-.001?min(requested,max(.16,(target.y-ground-.28)/-d.y)):requested;
  const safe=safeBoom(target,d,limit);
  const dist=boom=min(safe,mix(boom,safe,ease));
  camera.position.copy(target).addScaledVector(d,dist);
  if(out&&pressure>.01){
   const impact=pressure*min(1,dist/3);
   camera.position.x+=impact*.037*sin(clock*47);camera.position.y+=impact*(.024*cos(clock*53)-.29)
  }
  camera.position.y=max(camera.position.y,(out?max(campusY(camera.position.x,camera.position.z),campus.hill.height(camera.position.x,camera.position.z)):0)+.28);
  if(out){
   // At 325 m a .045 m near plane rounds multiple road and lake elevations to one depth.
   const y=camera.position.y,near=min(max(.23,y*.014),dist*.48,2.7);
   if(abs(near-camera.near)>.001){camera.near=near;camera.updateProjectionMatrix()}
   wet.near=109+.81*y;wet.far=905+.99*y
  }
  if(shake>0){
   const amplitude=shake*min(1,dist/3);
   camera.position.x+=amplitude*sin(clock*123);camera.position.y+=amplitude*.7*cos(clock*171);
   shake=max(0,shake-dt*.93)
  }
  camera.lookAt(target);camera.updateMatrixWorld();
  if(!out){
   anchor.copy(focus.position).project(camera);
   $('task').hidden=anchor.z>1||Boolean(transition);$('task').style.left=anchor.x*50+50+'%';$('task').style.top=clamp(50-anchor.y*50,19,91)+'%';
  }
 }
 function onFootbridge(x,z){
  const dx=x-833,dz=z-655;return abs(.735*dx-.678*dz)<1.81&&abs(.678*dx+.735*dz)<19.6
 }
 function wetFeet(x,z){
  if(x<680||z<53||campus.crossings.height(x,z)>0||onFootbridge(x,z))return false;
  if((abs(x-811)<1.7&&abs(z-615)<13)||hypot(x-811,z-635)<14.5)return false;
  for(const pts of lakes.slice(0,2)){
   let inside=false;
   for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    const [u,v]=pts[i],[a,b]=pts[j];
    if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)inside=!inside
   }if(inside)return true
  }return false
 }
 function walkway(x,z){
  const deck=campus.crossings.height(x,z);if(deck>0)return deck;
  if(hypot(x-811,z-635)<9.7)return .6;
  if(hypot(x-811,z-635)<14.5||onFootbridge(x,z))return .47;
  if(abs(x-811)<1.6&&abs(z-615)<12)return .48;
  if(abs(x-790)<4.5&&abs(z-778)<2.5)return .69;
  if(x>233&&x<351&&z>207&&z<283){
   for(let i=0;i<3;i++){
    const u=x-254-i*39,v=z-223-i*22;
    if(abs(u*.873+v*.488)<16.6&&abs(v*.873-u*.488)<3.8)return .52
   }
  }
  return max(campusY(x,z)+.09,campus.hill.height(x,z))
 }
 function nearby(){
  const {x,z}=pos;
  if(hypot(x-528,z-367)<33){where(campus.hill.pavilion.broken?'山顶亭 · 遗址':'山顶亭');return}
  if(hillPark.plaza(x,z)){where('英才广场');return}
  if(hypot(x-790,z-932)<12){where(campus.crossings.emperorStatue.broken?'人文大道':'轩辕黄帝像');return}
  if(hypot(x-655,z-303)<12){where(campus.crossings.confucius.broken?'文化广场':'孔子像');return}
  if(abs(x-1040)<57&&abs(z-365)<12){where('东门桥');return}
  if(abs(x-900)<11&&abs(z-676)<19){where('秋月塘东桥');return}
  if(hypot(x-811,z-635)<68&&z<683){where('秋月塘');return}
  if(abs(x-1090)<72&&abs(z-510)<73){where('高尔夫学院');return}
  if(abs(x-790)<53&&z>=730&&z<798){where('行政楼前广场');return}
  if(abs(x-655)<36&&z>453&&z<526){where('图书馆南广场');return}
  let name='东校区',distance=40;
  for(const b of campus.boxes){
   if(abs(pos.x-b.x)>distance+b.hw+b.hd||abs(pos.z-b.z)>distance+b.hw+b.hd)continue;
   const d=rectDist(pos.x,pos.z,b);
   if(d<distance){name=b.building.name+(b.building.smashed?' · 遗迹':'');distance=d}
  }
  if(abs(x-506)<19&&z>657&&z<720&&distance>=35)name='H2 宿舍楼';
  else if(distance>=40){
   for(const [title,x,z,r] of [['图书馆南广场',655,489,110],['人文大道',790,890,100],['秋月塘',813,636,72],['英才广场',423,337,58],['文化广场',696,757,31],['篮球场',313,569,60],['东门',1172,366,34],['北门',649,61,28],['西门',220,202,31]])if(hypot(pos.x-x,pos.z-z)<r){name=title;break}
  }
  where(name)
 }
 function toggleFly(){
  flying=!flying;vy=0;grounded=false;
  if(flying){ascent=.46;range=max(6.4,range)}
  else range=min(5.25,range);
  audio.cue(flying?'fly':'land',form);
  toast(flying?'飞行　·　空格上升　 C 下降':'降落中',1.4)
 }
 const obstacles=campus.hill.obstacles;
 function avoidLandmarks(){
  campus.scenery.push(pos);
  if(pos.y>16||campus.hill.pavilion.broken)return;
  for(const [x,z,r,h] of obstacles){
   const u=pos.x-x,v=pos.z-z,k=r+.34;
   if(pos.y>=h||abs(u)>=k||abs(v)>=k)continue;
   const d=hypot(u,v);
   if(d<k){pos.x=x+k*(d?u/d:1);pos.z=z+k*(d?v/d:0)}
  }
 }
 let pendingYaw=0,pendingPitch=0,firstMouse=true;
 function resetLook(){
  pointer=null;pendingYaw=pendingPitch=0;firstMouse=true
 }
 function queueLook(yaw,tilt){
  if(!Number.isFinite(yaw+tilt))return;
  viewUntil=performance.now()+210;
  pendingYaw=clamp(pendingYaw+yaw,-.85,.85);
  pendingPitch=clamp(pendingPitch+tilt,-.85,.85)
 }
 function move(dt){
  // Consume bursts once per rendered frame, preserving small movements and their total angle.
  const amount=hypot(pendingYaw,pendingPitch);
  if(amount){
   const part=amount<.00005?1:min(1-Math.exp(-dt/.018),min(.18,11*dt)/amount);
   heading+=pendingYaw*part;pitch+=pendingPitch*part;
   pendingYaw*=1-part;pendingPitch*=1-part
  }
  heading+=((held.ArrowLeft||0)-(held.ArrowRight||0))*dt*2;
  pitch=clamp(pitch+((held.ArrowDown||0)-(held.ArrowUp||0))*dt*1.4,out?-1.21:-.38,1.33);
  let x=(held.KeyD||0)-(held.KeyA||0)+joy.x,z=(held.KeyS||0)-(held.KeyW||0)+joy.y;
  const n=hypot(x,z),boost=held.ShiftLeft||held.ShiftRight;
  const velocity=(out?(flying?30+form*8:5.1+form*.7):2.7)*(boost?1.73:1)*(charging?.12:powerUp?.18:1);
  speed=mix(speed,min(1,n),1-Math.exp(-dt*14));x/=max(1,n);z/=max(1,n);
  velocityVec.lerp(new V(x*cos(heading)+z*sin(heading),0,z*cos(heading)-x*sin(heading)).multiplyScalar(velocity),1-Math.exp(-dt*(n?10:14)));
  const dx=velocityVec.x*dt,dz=velocityVec.z*dt;
  gaitSpeed=velocityVec.length();speed=clamp(gaitSpeed/(out?5.1:3.8));
  const facing=beamTarget?atan2(pos.x-beamTarget.x,pos.z-beamTarget.z):n>.01&&attack<=.1&&!charging&&powerUp<.01?atan2(-dx,-dz):heading;
  hero.root.rotation.y+=atan2(sin(facing-hero.root.rotation.y),cos(facing-hero.root.rotation.y))*(1-Math.exp(-dt*14));
  shadow.visible=true;
  if(!out){
   pos.x=clamp(pos.x+dx,-4.72,4.72);pos.z=clamp(pos.z+dz,-4.8,7.78);
   if(abs(pos.x)<2.84&&abs(pos.z)<2.87)enter();
   shadow.position.set(pos.x,.03,pos.z);return
  }
  ascent=max(0,ascent-dt);
  const lift=ascent>0?10.5*sin(PI*ascent/.46):0;
  const desired=((held.Space||0)-(held.KeyC||0))*(boost?54:24);
  vy=flying?mix(vy,desired+lift,1-Math.exp(-dt*12)):max(-46,vy-28*dt);
  const steps=max(1,Math.ceil(max(abs(dx),abs(dz),abs(vy*dt))/.32));
  campus.scenery.nearby(pos);
  let floor=.09;
  for(let i=0;i<steps;i++){
   pos.x=clamp(pos.x+dx/steps,13,1187);pos.z=clamp(pos.z+dz/steps,38,1057);avoidLandmarks();floor=walkway(pos.x,pos.z);
   let ceil=325;
   for(const b of campus.boxes){
    if(b.building.smashed||abs(b.x-pos.x)>125||abs(b.z-pos.z)>125)continue;
    const [u,v]=localXZ(pos.x,pos.z,b),a=b.hw+.43-abs(u),k=b.hd+.43-abs(v);
    if(a<=0||k<=0)continue;
    if(pos.y>=b.top-.48){floor=max(floor,b.top+.035);continue}
    if(pos.y+1.72<=b.base){ceil=min(ceil,b.base-1.73);continue}
    const du=a<k?Math.sign(u||1)*a:0,dv=a>=k?Math.sign(v||1)*k:0;
    pos.x+=du*b.c+dv*b.s;pos.z+=dv*b.c-du*b.s
   }
   if(hypot(pos.x-790,pos.z-759)<9.59||hypot(pos.x-696,pos.z-757)<9.59)floor=max(floor,.91);
   pos.y+=vy*dt/steps;
   if(pos.y>=ceil){pos.y=ceil;vy=0}
   if(pos.y<=floor){pos.y=floor;vy=0;if(flying&&held.KeyC){flying=false;audio.cue('land')}}
  }
  hover=wetFeet(pos.x,pos.z)&&!flying&&pos.y<1.38;
  if(hover){pos.y=mix(pos.y,1.04+.11*sin(clock*2.6),1-Math.exp(-dt*10));vy=0}
  grounded=!hover&&pos.y<=floor+.05;shadow.position.set(pos.x,floor+.01,pos.z);shadow.visible=!hover&&pos.y-floor<7;
  nearby()
 }
 // Effects keep their own temporary meshes. Dispose their private GPU resources on expiry.
 function removeFX(obj){
  obj.removeFromParent();
  obj.traverse(m=>{if(m.geometry&&![blockGeo,ballGeo,planeGeo].includes(m.geometry)&&!m.isSprite)m.geometry.dispose();if(m.isInstancedMesh)m.dispose();m.material?.dispose()})
 }
 function effect(root,life,anim,finish){
  effects.push({root,life,anim,t:0,finish})
 }
 function clearFX(){
  for(const fx of effects)removeFX(fx.root);
  effects.length=0;beamTarget=beamRoot=null;shock=0
 }
 const rubble=impactDebris(campus,effect,wetFeet,walkway);
 function burst(point,r,color,rocks){
  const g=group(scene,...point.toArray()),a=shine(g,color,0,0,0,r*4.4,.75);
  const core=ball(g,flat(0xfff9de,{transparent:true,depthWrite:false}),0,0,0,r);
  const rings=[];
  for(let j=0;j<3;j++){
   const o=hoop(g,flat(j===0?0xfffeca:color,{transparent:true,depthWrite:false}),0,0,0,r,.035*r);
   o.rotation.set(j===0?PI/2:j*.51,j*.76,0);rings.push(o)
  }
  const shards=cluster(g,new T.OctahedronGeometry(1),flat(0xffffff,{transparent:true,depthWrite:false}));
  for(let i=0;i<31;i++){let x=Math.random()-.5,y=Math.random()-.42,z=Math.random()-.5;
   shards(i%2?color:0xfff3c0,r*3*x,r*3*y,r*3*z,r*.034,r*.23,r*.04,z,0,-x*3)}
  const spark=shards.end();
  effect(g,rocks?.72:.56,t=>{
   core.scale.setScalar((1-t)*r*.56);core.material.opacity=.8*(1-t);a.material.opacity=.73*(1-t);
   for(let i=0;i<3;i++){rings[i].scale.setScalar(.12+sqrt(t)*(1.2+i*.44));rings[i].material.opacity=1-t}
   spark.scale.setScalar(.15+t*1.15);spark.material.opacity=1-t*t
  });
 }
 function hit(result,r,level,color){
  const b=result.building;
  burst(result.point,min(6,r*1.15),color,true);
  const removed=campus.scenery.damage(result,r),fractured=b&&fracture.carve(result,r);
  if(!removed.length&&!fractured)return;
  if(!result.normal)result.normal=UP.clone();
  if(r>4||removed.length){audio.cue('blast',level);toast(removed.length?removed[0].name+'　·　已击碎':b.name+'　·　局部破损',1.12)}
  rubble.spawn(result,r,removed);
  shadowDirty=true
 }
 let shadowDirty=false,shadowAfter=0;
 function fire(beam,strength=0){
  const cost=beam?min(energy,14+strength*26):5;
  if(beamTarget||charging||popup||!out||transition||nextShot>clock||energy<cost)return;
  released=beam?strength:0;nextShot=clock+(beam?.48:.22);energy-=cost;attack=1;shake=beam?.15:.039;audio.cue(beam?'beam':'bolt',form);
  hero.root.rotation.y=heading;
  const src=beam?hero.beamOrigin():pos.clone().add(new V(-sin(heading)*.89,1.19,-cos(heading)*.89));
  const target=fracture.aim(camera,beam?strength*(1.8+form*.62):0,src),dest=target.point;
  preview=target.prop||target.building;
  const color=beam?0x59dfff:palette[form],g=group(scene);
  if(beam){
   const width=(.16+.044*form)*(1+strength*2.1),dir=new V(),life=.35+strength*.44;
   beamTarget=dest;beamRoot=g;g.name='掌心光束';let landed=false;
   const glow=shine(g,color,0,0,0,width*6,1);
   const core=ball(g,flat(0xeaffff,{transparent:true,depthWrite:false}),0,0,0,width*.52);
   const rays=[],rings=[];
   for(let k=0;k<3;k++){
    const mat=flat(k===0?0xffffff:color,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const w=width*(1+k*.91);
    rays.push(cyl(g,mat,0,0,0,1.5*w,.24*w,1,18))
   }
   for(let j=1;j<6;j++){
    const ring=hoop(g,flat(0xb8faff,{transparent:true,depthWrite:false}),0,0,0,width*1.22,.031);
    ring.rotation.x=PI/2;rings.push(ring)
   }
   effect(g,life,t=>{
    hero.beamOrigin(g.position);dir.subVectors(dest,g.position);
    const travel=smooth(clamp(t*life/.089)),len=max(.001,dir.length()*travel);
    g.quaternion.setFromUnitVectors(UP,dir.normalize());
    const fade=1-smooth(clamp((t-.54)/.46));
    core.material.opacity=glow.material.opacity=fade;
    for(let i=0;i<3;i++){
     const o=rays[i];o.position.y=len*.5;o.scale.set(1,len,1);
     o.material.opacity=fade*[.95,.5,.135][i]
    }
    for(let j=0;j<rings.length;j++){
     const o=rings[j],f=(j+1+t*2)%6/6;
     o.position.y=f*len;o.scale.setScalar(.25+1.7*f);o.material.opacity=.63*fade
    }
    if(!landed&&travel===1){landed=true;hit(target,2.35+strength*(3.34+form*1.25),form,color)}
   },()=>{beamTarget=beamRoot=null});
  }else{
   const r=.28+form*.09;
   ball(g,flat(0xffffff),0,0,0,r);shine(g,color,0,0,0,r*10,1.4);
   ball(g,flat(color,{transparent:true,opacity:.53}),0,0,0,r*1.55);
   const level=form;
   effect(g,max(.09,src.distanceTo(dest)/176),t=>g.position.lerpVectors(src,dest,t),()=>hit(target,1.89+level*.53,level,color))
  }
 }
 function tickFX(dt){
  for(let i=effects.length-1;i>=0;i--){
   const a=effects[i];a.t+=dt;const t=min(a.t/a.life,1);
   a.anim(t);if(t===1){removeFX(a.root);effects.splice(i,1);a.finish?.()}
  }
  if(shadowDirty&&clock>=shadowAfter){
   renderer.shadowMap.needsUpdate=true;shadowDirty=false;shadowAfter=clock+.55
  }
 }
 function restore(){
  stopChannel();preview=null;nextShot=attack=shake=0;
  clearFX();rubble.clear();campus.scenery.reset();fracture.reset(pos);shadowDirty=false;
  energy=100;renderer.shadowMap.needsUpdate=true;audio.cue('restore');toast('校园已复原')
 }

 function paintMap(){
  const c=$('planArt').getContext('2d');
  c.drawImage(campus.map.image,0,0,1280,1280);
  for(const b of campus.buildings)for(const q of b.boxes){
   if(!b.hits&&b.stepped&&(q.base>b.y+.01||q.top-b.y<10))continue;
   if(!b.hits&&b.kind==='southCourt'){
    if(q!==b.boxes[0])continue;
    for(const v of b.parts){
     c.save();c.translate(b.x+v.x,b.z+v.z);
     c.fillStyle='#a75443';c.strokeStyle='#ffe2aa';c.lineWidth=1.45;
     c.beginPath();
     if(v.type==='octagon'){
      const r=v.w/2/cos(PI/8);
      for(let j=0;j<8;j++)c.lineTo(r*cos((j+.5)*PI/4),r*sin((j+.5)*PI/4))
     }else c.rect(-v.w/2,-v.d/2,v.w,v.d);
     c.closePath();c.fill();c.stroke();c.restore()
    }
    continue
   }
   if(b.academy&&!b.hits&&q!==b.boxes[0]&&!(b.kind==='gallery'&&q===b.boxes[1]))continue;
   c.save();c.translate(q.x,q.z);c.rotate(-Math.atan2(q.s,q.c));
   c.fillStyle=b.hits?'#bb7746':'#a75443';c.strokeStyle='#ffe2aa';c.lineWidth=2;
   c.fillRect(-q.hw,-q.hd,q.hw*2,q.hd*2);c.strokeRect(-q.hw,-q.hd,q.hw*2,q.hd*2);c.restore()
  }
  c.save();c.translate(pos.x,pos.z);c.rotate(-heading);
  c.beginPath();c.moveTo(0,-36);c.lineTo(23,25);c.lineTo(0,15);c.lineTo(-23,25);c.closePath();
  c.fillStyle='#ffdf4c';c.strokeStyle='#172236';c.lineWidth=6;c.fill();c.stroke();c.restore()
 }
 for(const mark of bookmarks){
  const [name,x,z]=mark,btn=document.createElement('button');
  btn.textContent=name;btn.style.left=(x/12)+'%';btn.style.top=((name==='图书馆'?366:name==='信科楼'||name==='文华楼'?469:name==='行政楼'?700:name==='文华餐厅'?678:z)/10.68)+'%';
  const positions={'北门':[54,6],'东门':[93,34],'高尔夫学院':[87,50],'图书馆':[53,34],'南门':[65,94],'行政楼':[62,71],'秋月塘':[74,61],'文华楼':[67,44],'宿舍区':[68,26],'艺术楼':[43,21],'英才广场':[25.5,31.3],'山顶亭':[39.2,35],'综合体育场':[15,40]};
  if(positions[name]){btn.style.left=positions[name][0]+'%';btn.style.top=positions[name][1]+'%'}
  if(name==='H2 宿舍楼'){btn.style.left='39%';btn.style.top='57%'}
  if(name==='西门')btn.style.top='13%';if(name==='游泳馆')btn.style.top='23%';if(name==='信科楼')btn.style.left='41.8%';if(name==='文华楼')btn.style.left='67.4%';
  if(name==='文华餐厅'){btn.style.left='43%';btn.style.top='64%'}
  if(name==='建筑工程学院'||name==='医学院'){btn.style.top='82%';btn.style.left=name==='医学院'?'78%':'48%'}
  if(name==='信科楼'||name==='文华楼'){
   const sub=document.createElement('span');sub.textContent=name==='信科楼'?'信息工程学院':'管理学院';
   btn.appendChild(sub);btn.title='前往'+name+' · '+sub.textContent
  }
  btn.onclick=()=>{menu('');go(mark);toast('已抵达　'+name,1.4);audio.cue('discover')};
  $('plan').append(btn)
 }
 function menu(which){
  if(transition)return;popup=which;clearKeys();$('window').hidden=!which;
  if(which)releaseMouse();else if(desktopFull())captureMouse();
  $('manual').hidden=which!=='help';$('mapView').hidden=which!=='map';if(which==='map')paintMap()
 }
 function press(code){
  if(code==='Escape'&&windowLook&&!popup){windowLook=false;document.body.classList.remove('windowLook');releaseMouse();return}
  if(code==='Escape'&&document.pointerLockElement===canvas){releaseMouse();return}
  if(code==='Escape'||code==='KeyH'){menu(popup?'':'help');return}
  if(transition)return;
  if(out&&code==='KeyM'){menu(popup==='map'?'':'map');return}
  if(popup||!out)return;
  if(code==='Space'&&!flying&&grounded){vy=9.6;grounded=false;audio.cue('fly')}
  if(code==='KeyF')toggleFly();if(code==='KeyB'){restore();setScene(false)}
  if(code==='KeyR')restore();
  if(/^Digit[0-4]$/.test(code))setForm(code==='Digit4'?(form+1)%4:Number(code.at(-1)));
  if(code==='KeyJ')fire(false);if(code==='KeyK')chargeBeam();
 }
 function toggleSound(){muted=!muted;audio.setEnabled(!muted);if(!muted)audio.unlock();$('sound').firstChild.firstChild.setAttribute('href',muted?'#off':'#on')}
 $('sound').onclick=toggleSound;
 $('help').onclick=()=>menu('help');$('atlas').onclick=()=>menu('map');
 $('resume').onclick=$('close').onclick=()=>menu('');
 $('fix').onclick=()=>{menu('');restore()};$('back').onclick=()=>{menu('');restore();setScene(false)};
 $('window').onclick=e=>{if(e.target===$('window'))menu('')};
 let viewUntil=0,freeMouse=false,waitingLock=false,openingFull=false,windowLook=false;
 const desktop=()=>!matchMedia('(pointer:coarse)').matches;
 const desktopFull=()=>desktop()&&(!!document.fullscreenElement||windowLook||matchMedia('(display-mode: fullscreen)').matches);
 function captureMouse(){
  if(!desktop()||popup||waitingLock||document.pointerLockElement===canvas||!canvas.requestPointerLock)return;
  freeMouse=false;waitingLock=true;
  try{const p=canvas.requestPointerLock();p?.catch(()=>{waitingLock=false})}
  catch{waitingLock=false}
 }
 function releaseMouse(){
  resetLook();
  if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 $('fullscreen').onclick=async()=>{
  try{
   if(windowLook){windowLook=false;releaseMouse();document.body.classList.remove('windowLook');return}
   if(document.fullscreenElement){releaseMouse();await document.exitFullscreen()}
   else{
    freeMouse=false;openingFull=true;captureMouse();
    await document.documentElement.requestFullscreen()
   }
  }catch{
   windowLook=desktop();document.body.classList.toggle('windowLook',windowLook);
   toast(windowLook?'浏览器未允许全屏，已启用鼠标转向　·　Esc 退出':'当前窗口未允许全屏',3)
  }finally{openingFull=false}
 };
 document.addEventListener('fullscreenchange',()=>{
  resetLook();freeMouse=false;resize();
  if(!desktopFull())releaseMouse();
  else if(!popup)toast('移动鼠标转向　·　Esc 释放鼠标　·　H 帮助',2.6)
 });
 document.addEventListener('pointerlockchange',()=>{
  waitingLock=false;resetLook();
  if(document.pointerLockElement===canvas){
   if(popup||(!openingFull&&!desktopFull())){releaseMouse();return}
   freeMouse=false
  }else if(desktopFull()&&!popup){
   clearKeys();freeMouse=true;toast('点击画面继续控制视角',2.4)
  }
 });
 document.addEventListener('pointerlockerror',()=>{waitingLock=false});
 document.addEventListener('mousemove',e=>{
  if(popup||transition||freeMouse||!desktopFull())return;
  if(document.pointerLockElement!==canvas&&e.target!==canvas)return;
  const dx=e.movementX,dy=e.movementY;
  // Ignore cursor warps on lock/focus changes and implausible single-event deltas.
  const limit=firstMouse?96:clamp(innerWidth*.25,160,320);
  firstMouse=false;
  if(max(abs(dx),abs(dy))>limit)return;
  queueLook(-dx*.00265,dy*.0024)
 });
 window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.repeat)return;audio.unlock();held[e.code]=true;press(e.code)
 });
 window.addEventListener('keyup',e=>{held[e.code]=false;if(e.code==='KeyK')releaseBeam()});
 window.addEventListener('blur',clearKeys);
 window.addEventListener('resize',resetLook);
 document.addEventListener('visibilitychange',()=>{last=performance.now();clearKeys()});
 window.addEventListener('pointerdown',()=>audio.unlock(),true);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 let pointer=null;
 canvas.onpointerdown=e=>{
  if(popup||transition)return;
  if(e.pointerType==='mouse'&&desktopFull()){
   if(freeMouse){captureMouse();freeMouse=false;return}
   if(e.button===2)chargeBeam();else if(e.button===0)fire(false);return
  }
  if(e.button===2)chargeBeam();pointer={id:e.pointerId,x:e.clientX,y:e.clientY,length:0,beam:e.button===2};canvas.setPointerCapture(e.pointerId)
 };
 canvas.onpointermove=e=>{
  if(!pointer||pointer.id!==e.pointerId||popup||transition)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.x=e.clientX;pointer.y=e.clientY;pointer.length+=abs(dx)+abs(dy);
  queueLook(-dx*.005,dy*.004)
 };
 canvas.onpointerup=e=>{
  if(e.pointerType==='mouse'&&desktopFull()){if(e.button===2)releaseBeam();return}
  if(pointer?.id!==e.pointerId)return;
  if(pointer.beam)releaseBeam();else if(pointer.length<8&&!popup)fire(false);
  pointer=null
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(pointer?.id===e.pointerId){resetLook();stopChannel()}
 };
 canvas.onwheel=e=>range=clamp(range+e.deltaY*.005,out?2.3:3.4,out?19:5.6);
 const stick=$('stick');
 function joystick(e){
  const box=stick.getBoundingClientRect(),x=(e.clientX-box.x-box.width/2)/44,y=(e.clientY-box.y-box.height/2)/44;
  const d=max(1,hypot(x,y));joy.x=x/d;joy.y=y/d;stick.firstChild.style.transform='translate('+joy.x*39+'px,'+joy.y*39+'px)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joystick(e)};
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joystick(e)};
 stick.onpointercancel=stick.onpointerup=()=>{joy.x=joy.y=0;stick.firstChild.style.transform=''};
 for(const btn of document.querySelectorAll('[data-key]')){
  const key=btn.dataset.key;
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);held[key]=true;press(key)};
  btn.onpointercancel=btn.onpointerup=()=>{held[key]=false;if(key==='KeyK')releaseBeam()}
 }
 function frame(dt){
  clock+=dt;
  if(transition)travel(dt);
  else {move(dt);cameraUpdate(dt)}
  if(out){
   campus.breeze(dt,clock,pos);
   if(!transition)channel(dt);if(held.KeyJ)fire(false);
   energy=min(100,energy+dt*(13+form*2.5));$('power').firstChild.style.width=energy+'%';
   const mode=hover?'悬浮':flying?'飞行':grounded?'步行':'腾空';
   if($('mode').textContent!==mode)$('mode').textContent=mode;
   if(charging&&clock>=previewAt){
    // Use the same line of fire as release, but cap HUD queries at ten per second.
    const aimed=fracture.aim(camera,charge*(1.8+form*.62),hero.beamOrigin());
    preview=aimed.prop||aimed.building;previewAt=clock+.1
   }
   const b=(!charging&&attack<=0)||transition||preview?.broken?null:preview;
   $('target').hidden=!b;
   if(b)$('target').firstChild.textContent=b.name+(b.hits?' · 局部破损':'');
  }else{
   room.specks.position.set(.18*sin(clock*.48),.13*sin(clock*.84),0);
   focus.material.opacity=.46+.2*sin(clock*3);
   halo.scale.setScalar(1+.27*sin(clock*2))
  }
  if(clock>toastTime)$('notice').style.opacity=0;
  hero.root.position.copy(pos);
  hero.update(dt,{time:clock,speed,flying:flying||hover,form,attack,grounded,charge,powerUp,gaitSpeed,beamTarget,pitch});
  attack=max(0,attack-dt*(2.86-released));tickFX(dt)
 }
 let last=performance.now(),samples=0;
 function loop(now){
  requestAnimationFrame(loop);
  const elapsed=max(.001,(now-last)/1000);
  if(popup||document.hidden){last=now;return}
  // Bound idle work on fast displays, without slowing the simulation.
  const resting=now>viewUntil&&!transition&&!charging&&attack===0&&!powerUp&&!flying&&!effects.length&&speed<.001&&
   !Object.values(held).some(Boolean)&&!joy.x&&!joy.y&&grounded&&!pointer;
  if(!startup&&resting&&elapsed<.030)return;
  last=now;
  if(!startup&&!resting&&elapsed<.25){
   frameMean+=elapsed;samples++;
   if(samples>=70){if(frameMean/samples>.043&&quality>.68){quality*=.82;resize()}frameMean=samples=0}
  }
  frame(min(.085,elapsed));if(out)campus.updateWater(clock,renderer,scene,camera,pos);renderer.render(scene,camera);
  if(startup){startup=false;hud.hidden=false;$('loading').hidden=true}
 }
 setScene(false);requestAnimationFrame(loop);
 // The optional local test harness uses the same input paths as play.
 if(location.hash==='#test')window.checkGame={hero,hit,restore,get beam(){return beamRoot},frame,renderer,scene,camera,campus,go,fracture,walkway,wetFeet,get state(){return {charge,powerUp,gaitSpeed,out,pos,form,energy,flying,transition:!!transition,label,range,heading,pitch,props:campus.scenery.dirty.size,damaged:campus.buildings.filter(b=>b.hits).length,broken:campus.buildings.filter(b=>b.smashed).length,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls}}}
}
requestAnimationFrame(()=>setTimeout(startGame,20));

