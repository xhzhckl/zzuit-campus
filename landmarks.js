/* East campus landmarks. Units in metres. +Z is the front of each model.
   Photographs and reconstruction notes are in architecture.md.
   All textures, including the repeated window bays, are drawn locally. */
const makeLandmark = (() => {
  const T=THREE, PI=Math.PI, {sin,cos}=Math;
  const materialCache=new Map(), geometryCache=new Map();
  const red=0xb85d4a, brown=0x8c413a, brick=0xc37156, cornice=0xf4d29e, cream=0xffeaca;
  const roof=0x506381, glass=0x377497, stone=0xbfb2a7, iron=0x354b61, gold=0xf3b64a;
  const mats = (key,create) => {
    if(!materialCache.has(key)) materialCache.set(key,create());
    return materialCache.get(key);
  };
  function material(m) {
    if(typeof m!=='number') return m;
    return mats(m,()=>new T.MeshLambertMaterial({color:m}));
  }
  function geo(key,create){
    if(!geometryCache.has(key)) geometryCache.set(key,create());
    return geometryCache.get(key);
  }
  function paint(key,w,h,draw) {
    return mats(key,()=>{
      if(typeof document==='undefined') return new T.MeshLambertMaterial({color:glass});
      const c=document.createElement('canvas');
      c.width=w; c.height=h;
      const g=c.getContext('2d');
      draw(g,w,h);
      const tex=new T.CanvasTexture(c);
      tex.wrapS=tex.wrapT=T.RepeatWrapping; tex.colorSpace=T.SRGBColorSpace;
      tex.anisotropy=4;
      const mat=new T.MeshLambertMaterial({map:tex});
      mat.name='zzuit-'+key;
      return mat;
    });
  }

  // A repeated vertical strip covers an entire bay, including the arched top.
  function bay(style='hall'){
    return paint('bay-'+style,256,1024,(c,w,h)=>{
      const arched=style==='hall'||style==='office', floors=style==='office'?8:style==='hall'?5:6;
      const floor=h/floors;
      const fill=(col,x,y,a,b)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
      fill('#b85d4a',0,0,w,h);
      for(let y=0;y<h;y+=6){
        fill('#e697734c',0,y,256,1);
        for(let x=(y%12===0?0:11);x<w;x+=22)fill('#e6977355',x,y,1,6);
      }
      if(arched){
        fill('#f3d6a8',0,0,w,style==='hall'?h:floor*1.05);
        for(let i=0;i<25;i++)fill('#d5ab89',0,7*i,w,1);
      }
      fill('#cfb9aa',0,h-floor,w,floor);
      for(let i=0;i<floor;i+=17)fill('#af9d91',0,h-i,w,1);
      for(let j=0;j<floors;j++){
        const top=j===0&&arched, x=arched?41:14, y=j*floor+(top?10:floor*.19);
        const a=256-2*x,b=(top?floor*.95:floor*(j===floors-1?.6:.68));
        fill('#f8dcc0',x-5,y+b,a+10,5);
        fill('#5a343251',x-3,y+b+5,a+6,6);
        c.save();c.beginPath();
        c.moveTo(x,y+b);
        if(top)c.arc(w/2,y+a/2,a/2,PI,PI*2);
        else{c.lineTo(x,y);c.lineTo(x+a,y);}
        c.lineTo(x+a,y+b);c.closePath();
        c.lineWidth=8;c.strokeStyle=top?'#ffedce':'#a55140';c.stroke();c.clip();
        const grad=c.createLinearGradient(0,y,0,y+b);
        grad.addColorStop(0,'#244865');
        grad.addColorStop(.17,j<=2?'#539dbd':'#45809f');
        grad.addColorStop(1,'#254261');
        fill(grad,x,y,a,b);
        for(let k=0;k<3;k++) {
          c.fillStyle=['#cbfaf52f','#c1efff16','#edfffc29'][k];
          const u=x+a*(k===0?.07:k===1?.42:.86);
          c.beginPath(); c.moveTo(u,y);c.lineTo(u+a*.17,y);c.lineTo(u-a*.14,y+b);c.lineTo(u-a*.32,y+b);c.fill();
        }
        fill('#274662',x,y,a,8);
        const mullion='#b9d2d5';
        for(let i=1;i<4;i++)fill(mullion,x+i*a/4-1,y,2,b);
        fill(mullion,x,y+(top?a/2:b*.33),a,3);
        fill('#253e55',x,y+b-5,a,5);
        c.restore();
        if(style==='hall'&&j>0&&j<floors-1){
          fill('#ffc989',121,y-8,14,b+16);
          fill('#ffe7b6',123,y-8,4,b+16);
          if(j===floors-2){
            fill('#786557',158,y+b-12,55,28);fill('#d4cbba',158,y+b-13,53,25);
            c.beginPath();c.arc(174,y+b,10,0,Math.PI*2);c.fillStyle='#707b7b';c.fill();
          }
        }
        if(!arched&&j<floors-1)fill('#efcca0',0,(j+1)*floor-4,w,5);
      }
      if(arched){
        for(const k of [0,256]){
          fill('#492e2849',k-20,0,44,h); fill('#f4cb92',k-14,0,28,h);
          fill('#ffeacb',k-15,0,10,h);fill('#dbab7a',k+11,0,5,h);
          for(const y of [floor*.88,h-floor,h-15]){
            fill('#a05c49',k-23,y,46,18);
            fill('#ffeacb',k-23,y,46,11);
          }
        }
      }
      fill('#33293c4f',0,0,w,10);
    });
  }
  function curtain(){
    return paint('turquoise',512,1024,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#82d7e3');g.addColorStop(.45,'#4099b8');g.addColorStop(1,'#214569');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let x=-1;x<8;x++){
        for(let y=0;y<16;y++){
          c.fillStyle='rgba(18,65,90,'+(Math.abs(sin(x*38+y*61))*.2)+')';
          c.fillRect(x*64,y*64,64,64);
        }
        c.fillStyle='#285473';c.fillRect(x*64,0,3,h);
        c.fillStyle='#a8dddf';c.fillRect(x*64+3,0,1,h);
      }
      for(let y=0;y<16;y++){c.fillStyle='#265771';c.fillRect(0,y*64,w,3)}
      c.fillStyle='rgba(221,255,255,.12)';
      c.beginPath();c.moveTo(286,0);c.lineTo(469,0);c.lineTo(250,h);c.lineTo(67,h);c.fill();
    });
  }
  function plaque(s,vertical=false){
    return paint('sign-'+s,vertical?192:1024,vertical?576:144,(c,w,h)=>{
      c.fillStyle=vertical?'#a34d41':'#415768';c.fillRect(0,0,w,h);
      c.fillStyle='#ffe6a7'; c.textAlign='center';c.textBaseline='middle';
      c.shadowColor='#39251b'; c.shadowOffsetX=3; c.shadowOffsetY=4;
      if(vertical){
        c.font='bold 142px KaiTi, STFangsong, serif';
        [...s].forEach((v,i)=>c.fillText(v,96,96+192*i));
      }else {
        c.font='bold '+Math.min(108,930/s.length)+'px KaiTi, serif';
        c.fillText(s,512,78);
        c.strokeStyle='#e1c391';c.lineWidth=3;c.strokeRect(8,8,1008,128);
      }
    });
  }
  function add(p,m,g,x,y,z,sx=1,sy=1,sz=1){
    const o=new T.Mesh(g,material(m));
    o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;
  }
  function group(p,x=0,y=0,z=0,angle=0){
    const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;p.add(g);return g;
  }
  const boxGeo=new T.BoxGeometry();
  function box(p,m,x,y,z,w,h,d){return add(p,m,boxGeo,x,y,z,w,h,d)}
  function panel(p,m,x,y,z,w,h,n=1,angle=0){
    const g=geo('panel'+n,()=>{
      const a=new T.PlaneGeometry(1,1);
      const uv=a.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*n);
      return a;
    });
    const o=add(p,m,g,x,y,z,w,h,1);o.rotation.y=angle;return o;
  }
  function drum(p,m,x,y,z,r,h,sides=32,top=1){
    const g=geo('cyl'+sides+'/'+top,()=>new T.CylinderGeometry(top,1,1,sides));
    return add(p,m,g,x,y,z,r,h,r);
  }
  function ball(p,m,x,y,z,rx,ry=rx,rz=rx){
    return add(p,m,geo('ball',()=>new T.SphereGeometry(1,32,16)),x,y,z,rx,ry,rz);
  }
  function rod(p,m,a,b,r){
    const v=new T.Vector3(...a), w=new T.Vector3(...b), center=v.clone().lerp(w,.5);
    const bar=drum(p,m,center.x,center.y,center.z,r,v.distanceTo(w),6);
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());
    return bar;
  }
  // UVs are stored in geometry rather than shared textures so each
  // independently destructible building can use its own bay count.
  function surface(p,m,rows,repeats=1){
    const xyz=[],uv=[],idx=[],n=rows[0].length;
    for(let k=0;k<rows.length;k++)for(let i=0;i<n;i++){
      xyz.push(...rows[k][i]);uv.push(i/(n-1)*repeats,k/(rows.length-1));
      if(i<n-1&&k<rows.length-1){
        let a=k*n+i;idx.push(a,a+1,a+n,a+n,a+1,a+n+1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return add(p,m,g,0,0,0);
  }
  function sequence(n,f){return Array.from({length:n+1},(_,i)=>f(i/n,i))}
  function facade(p,w,d,h,type,count){
    for(let s of [-1,1]){
      panel(p,bay(type),0,h/2,s*(d/2+.04),w,h,count,s<0?PI:0);
      panel(p,bay(type),s*(w/2+.045),h/2,0,d,h,Math.max(2,Math.round(d/4.3)),s*PI/2);
    }
  }
  function stairs(p,x,z,w,height,count,run){
    for(let i=0;i<count;i++){
      const h=height*(count-i)/count;
      box(p,i%2?0xd4c7b9:0xe8dacb,x,h/2,z+(i+.5)*run,w,h,run);
    }
  }
  function doorway(p,x,y,z,w,h){
    box(p,iron,x,y+h/2,z,w,h,.4);
    const n=Math.round(w/1.9);
    for(let i=0;i<n;i++){
      const a=x+w*((i+.5)/n-.5);
      box(p,i%2?glass:0x416884,a,y+h*.48,z+.22,w/n-.16,h*.87,.1);
      box(p,cream,a+.28,y+h*.42,z+.3,.05,.74,.06);
    }
    box(p,cornice,x,y+h,z+.25,w+1,.25,1.8);
  }
  function hipRoof(p,x,y,z,w,d,rise){
    const cap=group(p,x,y,z),l=w/2,k=d/2,t=Math.max(.1,l-k);
    const eaves=[[-l,0,k],[l,0,k],[l,0,-k],[-l,0,-k],[-l,0,k]];
    const ridge=[[-t,rise,0],[t,rise,0],[t,rise,0],[-t,rise,0],[-t,rise,0]];
    for(let i=0;i<4;i++){
      surface(cap,roof,[[eaves[i],eaves[i+1]],[ridge[i],ridge[i+1]]]);
      rod(cap,iron,eaves[i],ridge[i],.13);
    }
    box(cap,iron,0,rise,0,t*2,.27,.32);box(cap,iron,0,-.15,0,w,.33,d);
  }
  function tower(p,x,z,h,size,spire=false){
    const q=group(p,x,0,z);
    box(q,red,0,.41*h,0,size,.82*h,size);
    box(q,stone,0,1.8,0,size+.44,3.6,size+.44);
    box(q,cornice,0,.86*h,0,size*.95,.14*h,size*.95);
    for(const y of [3.8,.59*h,.79*h,.93*h]){
      box(q,brown,0,y-.25,0,size+.52,.35,size+.52);
      box(q,cream,0,y,0,size+.8,.28,size+.8);
    }
    for(let k=0;k<4;k++){
      const face=group(q,0,0,0,k*PI/2), z0=size/2;
      box(face,cornice,0,.387*h,z0+.06,size*.68,.41*h,.2);
      for(let j=-1;j<=1;j++){
        for(let [lo,hi] of [[.213,.565],[.64,.757],[.823,.9]]){
          box(face,glass,size*.19*j,(lo+hi)*h/2,z0+.13,size*.086,(hi-lo)*h,.21);
        }
      }
      for(let s of [-1,1])box(face,cream,s*size*.415,.86*h,z0,.34,h*.13,.33);
    }
    if(spire){
      // Central tower on the south-west corner, dark pyramidal cap.
      q.scale.y=.843;
      const top=group(p,x,.784*h,z);
      box(top,cornice,0,.019*h,0,size+.9,.035*h,size+.9);
      const roofPiece=drum(top,roof,0,.127*h,0,size*.83,.178*h,4,0);
      roofPiece.rotation.y=PI/4;
      for(let i=0;i<4;i++)rod(top,iron,[cos(PI/4+PI/2*i)*size*.82,.038*h,sin(PI/4+PI/2*i)*size*.82],[0,.216*h,0],.09);
    }
    return q;
  }

  function library(p){
    // A horseshoe of stacks. The ends step down around the court. The
    // tilted glass volume passes through the eastern side of the annulus.
    const arc=(begin,end,h,r=45,inner=24)=>{
      const n=Math.ceil((end-begin)*12);
      const row=(radius,y,reverse=false)=>{
        const a=sequence(n,t=>{
          const b=begin+(end-begin)*t;
          return [sin(b)*radius,y,cos(b)*radius];
        });
        return reverse?a.reverse():a;
      };
      surface(p,bay('library'),[row(r,0),row(r,h)],Math.round(r*(end-begin)/4.2));
      surface(p,bay('library'),[row(inner,0,true),row(inner,h,true)],Math.round(inner*(end-begin)/4.2));
      surface(p,stone,[row(r,h),row(inner,h)]);
      for(let [a,s] of [[begin,-1],[end,1]]){
        const q=group(p,0,0,0,a), z=(inner+r)/2;
        box(q,red,0,h/2,z,.42,h,r-inner);
        box(q,stone,0,1.85,z,.55,3.7,r-inner);
        for(let k of [-1,1]){
          box(q,cornice,0,h*.53,z+k*(r-inner)*.43,.72,h*.93,.46);
          box(q,brown,0,h*.53,z+k*(r-inner)*.39,.62,h*.93,.9);
        }
        if(s<0&&a<1){
          for(let i=-2;i<=2;i++){
            box(q,glass,-.26,12.9,z+i*2.54,.24,17.94,2.21);
            box(q,red,-.42,12.8,z+i*2.54,.14,.7,2.3);
          }
          box(q,cream,-.36,22.7,z,.36,.43,20.4);
        }
      }
      for(let [y,width] of [[3.8,.3],[h-1.3,.23],[h,.5]]){
        const u=r+.2;
        surface(p,cream,[row(u,y),row(u,y+width)]);
        surface(p,cream,[row(u,y+width),row(r-.2,y+width)]);
        surface(p,cornice,[row(inner-.14,y,true),row(inner-.14,y+width,true)]);
      }
      for(let s of [-1,1]) {
        let a=s<0?begin:end;
        const q=group(p,0,0,0,a);
        box(q,cream,0,h+.15,(r+inner)/2,.75,.66,r-inner+.6);
      }
      for(let i=0;i<=n;i+=3){
        let a=begin+i/n*(end-begin),q=group(p,r*sin(a),0,r*cos(a),a);
        box(q,red,0,h*.52,0,1.08,h*.97,.76);
        box(q,cream,0,h+.59,0,1.33,.25,1.1);
        box(q,cornice,0,h*.54,.41,.28,h*.91,.1);
      }
    };
    arc(.78,2.4,25);arc(2.4,3.66,27.6);arc(3.66,5.85,30);
    const q=group(p,-14.55,0,32.6,-.36);
    tower(q,0,0,59,8.6,true);
    doorway(q,0,.04,4.61,3.23,4.5);
    add(q,cream,new T.TorusGeometry(1.82,.16,5,16,PI),0,4.44,4.76);
    for(let s of [-1,1])box(q,cream,s*1.82,2.21,4.75,.28,4.42,.39);
    drum(q,iron,0,59.88,0,.07,2.15,6);
    const signWall=group(p,-20.96,0,37.97,-.31);
    box(signWall,red,0,15,0,6.72,30,5.8);
    box(signWall,stone,0,1.85,0,6.97,3.7,6.15);
    box(signWall,cream,0,30.2,0,7.28,.49,6.25);
    for(let s of [-1,1])box(signWall,cornice,s*2.94,16.87,2.97,.18,26.22,.3);
    panel(signWall,plaque('图书馆',true),0,21.25,2.96,3.7,11.1);
    const t=group(p,28.1,0,22,.68);
    box(t,red,0,15.2,0,10,30.4,10);
    box(t,cornice,0,29.6,0,10.4,5.8,10.4);
    box(t,cream,0,32.55,0,11,.26,11);
    for(let i=0;i<4;i++){
      const side=group(t,0,0,0,i*PI/2);
      for(let j=-1;j<=1;j++)box(side,glass,j*2.4,29.6,5.24,1.33,2.54,.14);
      box(side,glass,2.4,14,5.08,1.33,25.6,.2);
    }
    // Northern elevation behind the Confucius statue. Tall curtain-wall
    // glazing is framed by two flat-topped stair towers.
    const northArc=(y,r)=>sequence(30,u=>{
      const a=PI+(u-.5)*1.17;
      return [r*sin(a),y,r*cos(a)];
    });
    surface(p,curtain(),[northArc(3.9,45.43),northArc(26.65,45.43)],4);
    surface(p,cream,[northArc(26.65,45.54),northArc(27.1,45.54)]);
    for(let i=0;i<11;i++){
      const a=PI+(i/10-.5)*1.17;
      const f=group(p,45.52*sin(a),0,45.52*cos(a),a);
      box(f,red,0,15.64,0,1.09,23.58,.74);
      box(f,stone,0,1.98,0,1.11,3.96,.79);
      if(i===0||i===10)tower(f,0,-2.11,34.85,6.54);
    }
    // Glass reading room with a sloped roofline and dark metal rings.
    const tube=group(p,9.9,0,-7);
    const ring=(t,r=12.2)=>sequence(44,u=>{
      const a=u*2*PI;
      return [r*sin(a)+4.4*t,t*(29.6+1.92*sin(a)),r*cos(a)];
    });
    surface(tube,curtain(),[ring(0),ring(1)],6);
    for(let k=1;k<=6;k++)surface(tube,k===6?iron:0x5299a8,[ring(k/6-.008,12.38),ring(k/6,12.38)]);
    surface(tube,roof,[ring(1,12.38),sequence(44,()=>[4.4,29.6,0])]);
    // South terrace, stepped stairs, canopy and entry bays.
    box(p,stone,0,1.94,13.25,43,3.88,49);
    box(p,0xe5d8c7,0,3.92,13.25,43.3,.19,49.3);
    stairs(p,0,37.9,26,4.02,20,.43);
    for(let s of [-1,1]){
      box(p,0xd3bfa8,s*13.1,4.33,26,.6,.7,24);
      rod(p,cream,[s*13.1,.47,46.5],[s*13.1,4.68,37.8],.35);
      rod(p,iron,[s*12.2,.95,46.5],[s*12.2,5.11,37.8],.07);
    }
    box(p,red,-6.5,4.3,-12.1,20.4,8.6,22.4);
    box(p,cream,-6.49,8.7,-11.96,20.75,.53,22.69);
    doorway(p,-6.6,4.01,-.8,13.9,3.44);
    box(p,glass,-6.6,7.6,.28,15,.26,3.98);
    for(let x of [-13.12,-4.72])drum(p,iron,x,5.68,1.89,.093,3.58,8);
  }

  // One arch is a solid spandrel with a real opening through it.
  function arch(p,x,z,half,r,h,spring,depth,m) {
    const path=new T.Shape();
    path.moveTo(-half,0);path.lineTo(-half,h);path.lineTo(half,h);path.lineTo(half,0);
    path.lineTo(r,0);path.lineTo(r,spring);
    path.absarc(0,spring,r,0,PI,false);path.lineTo(-r,0);path.closePath();
    add(p,m,new T.ExtrudeGeometry(path,{depth,bevelEnabled:false,curveSegments:10}),x,0,z-depth/2);
    for(let s of [-1,1]){
      const front=z+s*(depth/2+.02);
      add(p,cream,new T.TorusGeometry(r+.12,.22,5,18,PI),x,spring,front);
      for(let k of [-1,1]){
        box(p,cream,x+k*(r+.12),spring/2,front,.42,spring,.39);
        box(p,cornice,x+k*(half-.64),h/2,front,.66,h,.42);
        box(p,cream,x+k*(half-.64),h-.12,front,1.18,.55,.69);
        box(p,stone,x+k*(half-.64),.48,front,1.08,.96,.69);
      }
      box(p,cornice,x,spring+r+.09,front,.65,.84,.47);
    }
    box(p,cornice,x,h+.14,z,half*2+.68,.28,depth+.82);
    box(p,cream,x,h+.4,z,half*2+1.1,.23,depth+1);
  }
  function gate(p){
    const pediment=(x,y,z,r,depth)=>{
      const profile=new T.Shape();
      profile.absarc(0,0,r,0,PI,false);profile.closePath();
      add(p,brown,new T.ExtrudeGeometry(profile,{depth,bevelEnabled:false,curveSegments:12}),x,y,z-depth*.5);
      for(let s of [-1,1])add(p,cornice,new T.TorusGeometry(r,.17,5,18,PI),x,y,z+s*depth*.51);
    };
    arch(p,0,-4,9.1,5.55,10.8,2.1,5,brown);
    pediment(0,10,-4,3.87,4.98);
    for(let k of [-1,1]){
      add(p,gold,new T.TorusGeometry(.85,.11,6,24),0,12.29,-4+k*2.62);
      const emblem=drum(p,gold,0,12.29,-4+k*2.6,.52,.13,5);
      emblem.rotation.x=PI/2;
    }
    for(let s of [-1,1]){
      arch(p,s*13.5,-4.25,4.45,2.87,7.33,2.72,4.6,brown);
      pediment(s*12.1,6.33,-4.25,3.44,4.54);
      // The outer two towers line up in the frontal photo. The aerial
      // photo reveals a third, freestanding tower on each side.
      for(const [x,z] of [[30.6,7.2],[47.3,-7.2],[36,-10]]){
        const g=group(p,x*s,0,z);
        if(x===36)g.scale.set(.89,.96,.89);
        box(g,0x87494b,0,8,0,6.1,16,6.1);
        box(g,cornice,0,17.82,0,5.82,3.64,5.82);
        box(g,brown,0,.69,0,6.5,1.38,6.52);
        for(let y of [15.89,19.78])box(g,y>17?cream:brown,0,y,0,6.7,.37,6.7);
        for(let j=0;j<4;j++){
          const f=group(g,0,0,0,j*PI/2);
          box(f,cornice,0,6.1,3.06,4.4,8.27,.16);
          for(let a=-1;a<2;a++){
            box(f,iron,a*1.03,6.5,3.16,.35,7,.11);
            box(f,iron,a*1.03,13.12,3.12,.47,2.68,.1);
          }
          add(f,0xdaac77,new T.TorusGeometry(2.13,.11,4,12,PI),0,16.15,2.98);
          for(let b=-4;b<=4;b++)box(f,0xcb9966,b*.56,19.08,2.93,.12,.8,.09);
        }
      }
      const q=group(p,18*s,0,-4.8,.09*s);
      box(q,brown,13.5*s,4.09,0,28,.78,3.2);
      box(q,cornice,13.5*s,4.55,0,28,.16,3.53);
      for(let j=0;j<=6;j++)box(q,red,4.42*j*s,1.9,0,.76,3.8,2.8);
      for(let j=0;j<=40;j++)box(q,iron,j*.65*s,1.59,0,.08,3.18,.1);
    }
    box(p,stone,0,.39,12,18,.78,1.72);
    box(p,iron,0,1.6,12,17.8,2.15,1.36);
    panel(p,plaque('郑州工业应用技术学院'),0,1.6,12.71,17.56,2.14);
  }

  function office(p){
    const mid=group(p,0,0,-2.8);
    box(mid,red,0,16.65,0,76,33.3,30);
    facade(mid,76,30,33.3,'office',17);
    box(mid,cream,0,33.42,0,76.7,.3,30.6);
    hipRoof(mid,0,33.74,0,77.4,31.6,6.26);
    box(p,iron,0,14.93,12.8,18.7,28,1.15);
    panel(p,curtain(),0,15.68,13.42,18.5,26.6,1);
    for(const i of [-1,1])box(p,brown,i*9.5,15.1,13.4,.65,27.9,.74);
    for(let s of [-1,1]){
      const end=group(p,s*43,0,-1.8);
      box(end,brick,0,11.6,0,10,23.2,25);
      facade(end,10,25,23.2,'library',2);
      box(end,cream,0,23.3,0,10.9,.4,26);
      hipRoof(end,0,23.54,0,11.7,26.2,2);
      for(let i=0;i<=5;i++){
        box(p,red,s*(11.16+i*4.46),14.8,12.42,.87,28.8,.54);
      }
    }
    box(p,stone,0,.63,15.3,75,1.26,5);
    stairs(p,0,17.8,39,1.26,7,.35);
    doorway(p,0,1.26,13.64,9.6,3.48);
    box(p,cornice,0,8.84,12.82,76,.49,1.43);
    box(p,brown,0,8.74,15.36,21,.52,5.4);
    box(p,iron,0,9.11,15.36,21.36,.25,5.58);
    for(let s of [-1,1]){
      for(let i of [7.62,9.26])box(p,red,s*i,4.92,17.1,.91,7.4,1.09);
      rod(p,cream,[s*10.6,9.14,18.1],[0,12.42,18.1],.16);
    }
    surface(p,glass,[[[-10.6,9.14,18.07],[10.6,9.14,18.07]],[[0,12.42,18.07],[0,12.42,18.07]]]);
  }

  function sportsCladding(){
    return paint('sport',768,512,(c,w,h)=>{
      const colors=['#bd2f33','#e04635','#dd4128','#d83636','#e95233','#f7dbb7','#ea5635','#b62532'];
      c.fillStyle='#9c251f';c.fillRect(0,0,w,h);
      for(let x=0;x<24;x++)for(let y=0;y<16;y++){
        c.fillStyle=colors[(x*17+y*43+x*y)%8];
        c.fillRect(x*32,y*32,31.3,31.3);
        if(y%4!==0&&((x%6)>0&&(x%6)<5||x>17)){
          c.fillStyle=y%4===1?'#337399':'#23527a';
          c.fillRect(x*32,y*32,31.3,31.3);
        }
      }
    });
  }
  function sportsHall(p,pool){
    const sx=pool?45:30,sz=pool?36:34,h=pool?21:19;
    const rise=pool?3.8:10.1, base=h-rise;
    const ellipse=(scale,y)=>sequence(56,t=>{
      const a=t*PI*2;return [sin(a)*sx*scale,y,cos(a)*sz*scale];
    });
    const skirt=[ellipse(.92,0),ellipse(.932,base)];
    surface(p,sportsCladding(),skirt,pool?9:8);
    for(let y of [0,base-.65]){
      surface(p,cream,[ellipse(.95,y),ellipse(.95,y+.65)]);
    }
    surface(p,stone,[ellipse(.95,base-.1),ellipse(1,base-.1)]);
    surface(p,stone,[ellipse(1,base-.15),ellipse(1,base+.13)]);
    if(pool){
      box(p,0xb21e2b,0,8.48,sz*.86,21,16.96,6);
      panel(p,curtain(),0,11.45,sz*.86+3.02,17.6,9.1);
      for(const i of [-1,1])box(p,0x951929,7.4*i,11.45,sz*.86+3.08,.9,10.2,.51);
    }
    const roofPoint=(a,t,offset=0)=>{
      const b=t*PI/2;
      return [sx*cos(b)*sin(a),base+rise*sin(b)+offset,sz*cos(b)*cos(a)];
    };
    const roof=sequence(12,j=>sequence(56,i=>roofPoint(PI*2*i,j)));
    surface(p,pool?0xdfe9f1:0xe84c40,roof);
    if(pool){
      // Bow-tie skylight on the long swim-hall roof.
      const strip=sequence(40,v=>sequence(12,u=>{
        const z=Math.sin((v-.5)*2.65),x=(u-.5)*Math.min(.45+.85*z*z,1.75*Math.sqrt(1-z*z));
        return [x*sx,base+rise*Math.sqrt(1-x*x-z*z)+.25,-z*sz];
      }));
      surface(p,0x77c1c8,strip);
      for(let k of [0,6,12])for(let j=0;j<40;j++)rod(p,cream,strip[j][k],strip[j+1][k],.09);
    }else{
      const top=ball(p,0x59859c,0,h-.28,-2,9.1,1.03,9.3);
      const lens=ball(p,0x5c8f9c,8,h-3.81,19,10,1.36,11);
      lens.rotation.x=.3;
      for(let i=0;i<14;i++){
        const a=i*PI*2/14;
        for(let j=0;j<6;j++)rod(p,0xd77855,roofPoint(a,j*.14,.03),roofPoint(a,(j+1)*.14,.03),.08);
      }
    }
    box(p,stone,0,.5,sz*.914,25,1,5.4);
    doorway(p,0,1,sz*.95,16,3.5);
    stairs(p,0,sz*.94,21,1,5,.34);
    const canopy=pool?7.1:4.85;
    box(p,cream,0,canopy,sz*.92,21,.46,7);
    for(let i of [-1,1])drum(p,stone,8.56*i,canopy*.5,sz*.99,.49,canopy,8);
  }
  function stands(p){
    // Z is longitudinal. Twin curved steel trusses carry fan-shaped roofs.
    for(let s of [-1,1]){
      const q=group(p,0,0,0,s<0?PI:0);
      for(let i=0;i<17;i++){
        const hh=1.78+i*.85;
        box(q,0xc8c7bf,50.2+1.54*i,hh/2,0,1.56,hh,123);
        box(q,i===7?0xe16452:i===16?cream:i<7?0x75b2d3:0x4e95b9,50.5+1.54*i,hh+.2,0,1.13,.4,122.7);
      }
      for(let i=-3;i<=3;i++)box(q,0xeee4ca,62,8.98,19.3*i,29,.32,2.28).rotation.z=.5;
      const point=(u,v)=>{
        const z=(v-.5)*188, k=Math.max(0,1-(z/94)**2);
        return [37+55*k**.6*u,7+.3*u+k**.73*(25.6-13.9*u*u),z];
      };
      const rows=sequence(24,v=>sequence(6,u=>point(u,v)));
      surface(q,0xf5f3ea,[...rows].reverse());
      surface(q,0xa8bfcb,rows.map(r=>r.map(([x,y,z])=>[x,y-.36,z])));
      const chords=rows.map(row=>[row[0][0]+2.65,row[0][1]-2.41,row[0][2]]);
      for(let i=0;i<24;i++){
        const a=rows[i], b=rows[i+1];
        for(let j of [0,3,6])rod(q,cream,a[j],b[j],j===0?.33:.14);
        rod(q,iron,chords[i],chords[i+1],.22);
        rod(q,stone,a[0],chords[i],.14);rod(q,cream,a[0],chords[i+1],.17);
        if(i%2===0) {
          rod(q,0x9db3c6,b[6],[b[6][0]-1,0,b[6][2]],.47);
          for(let j=0;j<6;j++)rod(q,0x8fa8bd,b[j],b[j+1],.092);
        }
      }
      for(let i=-3;i<=3;i++)box(q,cream,73,8,19*i,8,16,1.18);
      box(q,red,0,3.4,93.2,71,6.8,11.4);
      panel(q,sportsCladding(),0,3.2,99,70,5.9,2);
      panel(q,curtain(),0,4.2,87.54,70,4,5,PI);
      box(q,cream,0,6.84,93.2,73,1.27,12.1);
      box(q,iron,0,7.19,99.4,21.3,6.4,1.18);
      box(q,0xc12631,0,3.53,99.83,23.15,6.3,1.12);
      doorway(q,0,1,100.47,19.72,4.93);
      for(let j=-4;j<=4;j++)box(q,cornice,8.45*j,3.43,87.3,.58,6.85,.66);
      stairs(q,0,99.1,25,1,7,.56);
    }
  }
  function globe(p){
    const globeMat=paint('planet',512,256,(c,w,h)=>{
      c.fillStyle='#2b74c8';c.fillRect(0,0,w,h);
      const shapes=[
        [[-10,37],[-18,13],[1,4],[13,2],[16,-30],[32,-32],[44,4],[53,11],[40,12],[32,32],[15,37]],
        [[-11,42],[12,57],[49,64],[105,78],[172,65],[148,55],[121,23],[111,15],[98,6],[82,23],[79,6],[67,24],[52,27],[52,17],[37,24],[37,40],[24,43]],
        [[118,-13],[138,-13],[152,-25],[144,-39],[113,-28]],
        [[-160,70],[-91,69],[-55,55],[-80,44],[-81,24],[-94,17],[-106,20],[-124,43]],
        [[-82,8],[-61,10],[-35,-9],[-53,-31],[-70,-55],[-78,-13]]
      ];
      c.fillStyle='#e4ba66';
      for(let shape of shapes){
        c.beginPath();
        for(let [x,y] of shape)c.lineTo(w/2+w*x/360,h/2-h*y/180);
        c.closePath();c.fill();
      }
      c.strokeStyle='#bee9ff7c';c.lineWidth=.8;c.beginPath();
      for(let i=0;i<=24;i++){
        c.moveTo(i*w/24,0);c.lineTo(i*w/24,h);
        c.moveTo(0,i*h/12);c.lineTo(w,i*h/12);
      }
      c.stroke();
    });
    drum(p,iron,0,.48,0,4.06,.96);
    drum(p,stone,0,1.32,0,3.9,.93,28,.81);
    drum(p,iron,0,2.09,0,3.21,.77);
    drum(p,gold,0,2.5,0,3.33,.19);
    const orb=ball(p,globeMat,0,6.72,0,4.2);
    orb.rotation.z=-.33;orb.rotation.y=-.33;
    const ring=add(p,gold,new T.TorusGeometry(6.5,.32,6,52),0,7.1,0);ring.rotation.x=1.32;ring.rotation.z=-.43;
    ring.rotation.order='ZXY';
    const arc=add(p,0xf6e0bc,new T.TorusGeometry(5.96,.15,5,48,4.43),0,7.8,0);
    arc.rotation.y=1.04;arc.rotation.z=-.44;
  }
  // Freestanding metal lettering. Alpha-tested to keep depth writes and
  // allow the sky to show through between the characters.
  function letters(p,text,x,y,z,w,h,color){
    const m=paint('metal-'+text,1024,128,(c)=>{
      c.fillStyle=color;
      c.font='bold '+Math.min(115,980/text.length)+'px KaiTi,serif';
      c.textAlign='center';c.textBaseline='middle';
      c.shadowColor='#282333';c.shadowOffsetY=3;
      c.fillText(text,512,64);
    });
    m.alphaTest=.28;
    panel(p,m,x,y,z,w,h);
    for(let i=0;i<=text.length;i++)box(p,iron,x+w*(i/text.length-.5),y-.53*h,z-.14,.042,h*.98,.04);
    box(p,iron,x,y-h*.35,z-.12,w,.05,.04);
  }
  function eastGate(p){
    const limestone=0xdcdbd1,shade=0xbababc;
    for(const s of [-1,1]){
      box(p,limestone,s*15,2.47,-.27,8,4.94,8.61);
      box(p,stone,s*15,.25,-.27,8.14,.5,8.74);
      box(p,shade,s*15,4.84,-.27,8.46,.23,8.89);
      box(p,cream,s*15,5.03,-.27,8.82,.16,9.18);
      for(const f of [-1,1]){
        panel(p,curtain(),s*14.02,2.26,f*4.37-.27,2.87,2.99,1,f>0?0:PI);
        for(const a of [16.37,17.87])box(p,iron,s*a,2.13,f*4.34-.27,.46,3.11,.16);
        box(p,iron,s*10.93,1.81,f*2.1-.27,.14,3.61,1.56);
        for(const u of [8,14.92]){
          box(p,limestone,s*u,4.02,f*4.29,1.18,8.04,1.21);
          for(let j=1;j<9;j++)box(p,shade,s*u,j*.9,f*4.29,1.19,.037,1.23);
        }
      }
      const sign=paint(s>0?'entry':'exit',128,128,(c)=>{
        c.fillStyle='#2467ad';c.fillRect(0,0,128,128);c.fillStyle='white';
        c.textAlign='center';c.font='bold 48px sans-serif';c.fillText(s>0?'入口':'出口',64,70);
        c.font='22px sans-serif';c.fillText(s>0?'IN':'OUT',64,105);
      });
      panel(p,sign,s*8,2.4,4.92,.91,1.15);
      for(let k=0;k<6;k++)box(p,iron,s*(7.3+k*.2),.55,1.52,.046,1.1,.07);
    }
    box(p,shade,0,8.84,0,32.79,1.67,9.46);
    for(let y of [8.05,9.68])box(p,limestone,0,y,0,33.38,.26,10.07);
    letters(p,'郑州工业应用技术学院',0,11.01,3.57,19.4,2.13,'#fffbea');
    box(p,stone,0,.27,0,2.05,.54,3.02);
    box(p,iron,0,1.71,0,1.69,2.61,2.54);
    for(const s of [-1,1])panel(p,curtain(),0,2.03,s*1.31,1.53,1.52,1,s<0?PI:0);
    box(p,shade,0,3.06,0,1.93,.26,2.93);
  }
  function westGate(p){
    box(p,iron,0,.74,0,10.6,1.48,1.55);
    box(p,stone,0,.12,0,11.41,.24,1.88);
    panel(p,plaque('郑州工业应用技术学院'),0,.89,.8,10.18,1.21);
    for(const s of [-1,1]){
      const q=group(p,21*s,0,-3.54);
      box(q,brown,0,1.85,0,17.55,3.7,6.19);
      box(q,stone,0,3.79,0,17.89,.33,6.55);
      box(q,red,0,4.34,0,5.28,8.68,6.98);
      box(q,stone,0,8.83,0,5.53,.31,7.26);
      box(q,red,6.73*s,1.86,6.66,4.13,3.72,8.47);
      box(q,stone,6.73*s,3.82,6.66,4.46,.31,8.62);
      for(let f of [-1,1]){
        panel(q,curtain(),0,4.52,3.55*f,3.52,6.95,1,f<0?PI:0);
        for(let j=1;j<3;j++)box(q,red,0,2.55*j+.62,3.59*f,3.54,.36,.33);
        panel(q,curtain(),-5.63*s,2.06,3.16*f,3.79,2.33,1,f<0?PI:0);
      }
      box(q,cream,0,.29,0,5.46,.58,7.09);
      box(q,iron,s*6.73,1.46,10.95,2.8,2.92,.18);
      for(let k=0;k<=10;k++)box(q,iron,-s*8.94,.8,-1.53+k*.34,.07,1.6,.07);
    }
  }
  function golf(p){
    const wall=0xf2eee4,metal=0x92a5b0;
    const clubhouse=group(p,46,0,0);
    box(clubhouse,wall,0,4.89,0,41.73,9.78,19.13);
    box(clubhouse,metal,0,9.91,0,42,.28,19.55);
    box(clubhouse,wall,7.67,11.31,-2.56,25,2.62,13);
    box(clubhouse,metal,7.67,12.78,-2.56,25.5,.34,13.5);
    for(let s of [-1,1]){
      panel(clubhouse,curtain(),0,2.04,s*9.62,41.53,3.8,4,s<0?PI:0);
      panel(clubhouse,curtain(),1.4,7.18,s*9.62,37.56,2.62,3,s<0?PI:0);
      panel(clubhouse,curtain(),7.67,11.39,s*6.56-2.56,24.91,2.35,2,s<0?PI:0);
      panel(clubhouse,curtain(),s*20.94,3.21,0,15.1,5.75,2,s*PI/2);
    }
    box(clubhouse,metal,0,4.19,9.63,42.1,.21,1.74);
    box(clubhouse,roof,2.5,7.03,9.7,33.43,.14,2.53).rotation.x=.17;
    for(let k=-3;k<=3;k++)box(clubhouse,wall,k*6.7,2.11,9.86,.41,4.22,.47);
    drum(clubhouse,wall,-19.66,3.02,0,7.09,6.04);
    drum(clubhouse,glass,-19.66,7.36,0,4.47,2.64);
    drum(clubhouse,metal,-19.66,8.72,0,4.66,.19);
    // Covered driving range spanning the water, with individual bays.
    box(p,iron,-21,.15,0,92,.34,10.5);
    box(p,0x639572,-21,.35,0,92,.06,10.23);
    box(p,metal,-21,4.86,0,92,1,10.62);
    for(let s of [-1,1]){
      box(p,wall,-21,4.83,s*5.33,92.25,.88,.12);
      box(p,cream,-21,5.35,s*5.33,92.26,.09,.18);
      for(let k=0;k<6;k++)box(p,wall,-66.5+k*17.36,2.32,s*4.48,.47,4.64,.47);
      for(let k=0;k<23;k++){
        const x=-65+k*4;
        box(p,0x20765a,x,.407,3.14*s,2.36,.07,2.34);
        box(p,cream,x,.46,3.16*s,1.8,.04,.055);
        box(p,stone,x+1.47,.51,3.14*s,.25,.24,2.02);
      }
    }
    for(let i=0;i<6;i++){
      box(p,glass,-59+i*14.54,5.41,0,7.76,.12,7.84);
      for(let k=-1;k<2;k++)box(p,metal,-59+i*14.54+2.57*k,5.49,0,.12,.09,7.96);
    }
    letters(p,'高尔夫学院',-15,6.95,4.87,16.94,3.14,'#923333');
  }
  function startup(p){
    const row=(y,r=1)=>sequence(52,t=>{
      const a=t*PI*2,x=sin(a);
      return [x*32*r,y,r*(cos(a)*13.6*(1+.2*x)+6*x*x-2.2)];
    });
    surface(p,curtain(),[row(0),row(37.72)],10);
    for(let j=0;j<=9;j++){
      const y=j*4.12;
      surface(p,iron,[row(y,1.012),row(y+.63,1.012)]);
      surface(p,cream,[row(y+.5,1.017),row(y+.74,1.017)]);
    }
    surface(p,stone,[row(37.8,1.02),row(37.8,0)]);
    doorway(p,0,.32,11.38,13.8,3.3);
  }
  const models={
    eastGate:[eastGate,38,10,12],westGate:[westGate,60,15,9],golf:[golf,134,21,13],
    library:[library,94,96,59], gate:[gate,102,27,20], admin:[office,98,40,40],
    gym:[p=>sportsHall(p,false),60,70,19],pool:[p=>sportsHall(p,true),91,74,21],
    startup:[startup,65,34,38], stands:[stands,184,208,33], globe:[globe,14,12,14]
  };
  return function makeLandmark(kind,w,d,h){
    const p=new T.Group();p.name=kind;
    if(Object.hasOwn(models,kind)){
      const [build,a,b,c]=models[kind];
      const scale=group(p);
      build(scale);scale.scale.set(w/a,h/c,d/b);
    }else return null;
    return p;
  };
})();
