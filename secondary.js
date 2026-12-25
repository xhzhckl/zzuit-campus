/* 东校区生活区、艺术楼群、实训建筑。+Z 为南，X 为东西向。
 * 窗格、砖缝与屋顶均在本地生成。外轮廓依据见 secondary.md。
 */
const makeSecondary = (() => {
  const T=THREE, {sin,cos,PI}=Math;
  const brick=0xa35348, ox=0x7b3f3b, cream=0xf8dfa8, band=0xd7bd94;
  const glass=0x286789, stone=0xb6a898, slate=0x515e68, coal=0x354452;
  const cache=new Map(), cube=new T.BoxGeometry();
  function material(type){
    if(cache.has(type))return cache.get(type);
    const mat=new T.MeshLambertMaterial();
    if(typeof type==='number')mat.color.setHex(type);
    else if(typeof document==='undefined')mat.color.setHex(glass);
    else {
      // Four by four bays. Slightly different interiors, curtains and reflected sky.
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=512;
      const c=canvas.getContext('2d');
      let rng=813;
      function random(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
      function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
      const glassWall=type==='curtain', residential=type==='dorm'||type==='tower';
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){
        c.save();
        c.translate(col*128,row*128);
        const base=residential?'#93443e':type==='light'?'#e9cd9e':'#ac564a';
        rect(base,0,0,128,128);
        for(let y=0;y<128;y+=4){
          rect('#47212020',0,y,128,.74);
          for(let x=y%8?-8:0;x<128;x+=16)rect('#f5d3ad24',x,y,.75,4);
        }
        const slim=residential&&(col===0||col===3);
        if(residential&&!slim)rect('#d9a971',0,0,128,128);
        if(type==='granite'){
          rect('#4a4b50',0,0,128,128);
          for(let r=0;r<10;r++)for(let i=-1;i<3;i++)
            rect(random()>.5?'#716d6d':'#656467',i*43+(r%2)*20,r*13,42,11);
        }
        const x=glassWall?2:residential?(slim?42:7):19,y=glassWall?2:residential?(slim?29:6):16;
        const width=128-2*x, height=glassWall?124:residential?(slim?53:86):85;
        rect('#522e38',x-4,y-3,width+8,height+10);
        rect(residential?'#5b372a':'#eedbc1',x-4,y-5,width+8,height+9);
        const sky=c.createLinearGradient(0,y,0,y+height);
        const tint=random();
        sky.addColorStop(0,tint<.15?'#467b94':'#73b6cd');
        sky.addColorStop(.45,tint<.18?'#2b4966':'#336f89');
        sky.addColorStop(1,tint<.3?'#16324a':'#295370');
        rect(sky,x,y,width,height);
        rect('#132f4b99',x,y,width,6);
        rect('#28394e99',x,y,5,height);
        c.beginPath();
        c.moveTo(x+width*.25,y+6);
        c.lineTo(x+width*.8,y+6);
        c.lineTo(x+width*.54,y+height*.38);
        c.lineTo(x,y+height*.38);
        c.fillStyle='#c7eff91d';c.fill();
        const trim=glassWall||residential?'#173749':'#d6d5bb';
        if(tint>.64&&!glassWall)rect(tint>.9?'#ffd5a9ad':'#a4c7d4ba',x+2,y+7,width*.26,height-9);
        if(!slim)for(let i=1;i<3;i++)rect(trim,x+i*width/3-1.4,y,2.8,height);
        rect(trim,x,y+height*.26,width,3);
        if(!glassWall){
          rect('#503b3f70',x-6,y+height+5,width+12,5);
          rect('#f7ddbc',x-6,y+height+2,width+12,5);
          if(!residential&&type!=='granite'){
            rect('#e0ba8f',0,122,128,6);
            rect('#3c233656',0,0,128,5);
            rect('#fff0ca',0,0,6,128);
            rect('#a27158',6,0,3,128);
          }else if(residential&&!slim){
            rect('#88453c',0,0,8,128);
            rect('#573a35',8,0,4,128);
            rect('#efe4d7',48,98,38,23);
            rect('#796e62',46,121,43,4);
            c.fillStyle='#576064';c.beginPath();c.arc(63,109,9,0,PI*2);c.fill();
          }
        }
        c.restore();
      }
      mat.map=new T.CanvasTexture(canvas);
      mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping;
      mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4;
    }
    cache.set(type,mat);
    return mat;
  }
  function build(kind,w,d,h,register){
    const slabs=[];
    function support(x,z,W,D,top,base=0){
      if(register)slabs.push({x,z,W,D,top,base})
    }
    const root=new T.Group(), group=new T.Group();
    root.add(group);
    const put=(geometry,c,x,y,z)=>{
      const o=new T.Mesh(geometry,material(c));
      o.position.set(x,y,z);
      group.add(o);
      return o;
    };
    function block(c,x,y,z,W,H,D){
      const o=put(cube,c,x,y,z);
      o.scale.set(W,H,D);
      return o;
    }
    function glazed(type,x,z,W,D,bottom,top,floors,pitch=4){
      const geometry=cube.clone(),uv=geometry.attributes.uv;
      for(let i=0;i<uv.count;i++){
        const side=Math.floor(i/4);
        const bays=Math.max(1,Math.round((side<2?D:W)/pitch));
        uv.setXY(i,uv.getX(i)*bays/4,uv.getY(i)*floors/4);
      }
      const o=put(geometry,type,x,(bottom+top)/2,z);
      o.scale.set(W,top-bottom,D);
    }
    function wing(x,z,W,D,H,floors,type='brick',pitch=4.1){
      block(stone,x,.48,z,W+.46,.96,D+.46);
      const cap=(H-.96)/floors;
      if(type==='dorm')glazed('granite',x,z,W+.08,D+.08,.38,cap+.68,1,3.1);
      glazed(type,x,z,W,D,type==='dorm'?cap+.65:.96,H-cap,floors-(type==='dorm'?2:1),type==='dorm'?2.55:pitch);
      glazed('light',x,z,W+.1,D+.1,H-cap,H-.18,1,pitch);
      block(band,x,H-cap,z,W+.46,.44,D+.46);
      block(cream,x,H-.07,z,W+.79,.44,D+.79);
      block(slate,x,H+.16,z,W-.32,.23,D-.32);
    }
    function hip(x,z,W,D,H,peak,c=slate){
      const u=W*.5,v=D*.5,r=Math.min(u,v)*.78;
      const verts=[[-u,0,-v],[u,0,-v],[u,0,v],[-u,0,v],
        [-u+r,peak,-v+r],[u-r,peak,-v+r],[u-r,peak,v-r],[-u+r,peak,v-r]];
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));
      geo.setIndex([0,4,1,1,4,5, 1,5,2,2,5,6, 2,6,3,3,6,7, 3,7,0,0,7,4, 4,7,5,5,7,6]);
      const g=geo.toNonIndexed();g.computeVertexNormals();
      // The upper quadrilateral is closed with the same finish as the slopes.
      put(g,c,x,H,z);
    }
    function entry(x,z,size,overhang=3,level=4.35){
      const width=size*.9;
      support(x,z+overhang*.5,size+.35,overhang+.97,level+.35,level-.27);
      for(const s of [-1,1])support(x+s*size*.41,z+overhang-.31,.99,.99,level);
      for(let i=0;i<3;i++)support(x,z+overhang*.5,size+1-i*.5,overhang+3.1-i*.8,(i+1)*.222);
      glazed('curtain',x,z,width,.38,.45,level,1,3.6);
      block(cream,x,level,z+overhang*.5,size,.54,overhang+.68);
      block(ox,x,level+.27,z+overhang*.5,size+.35,.16,overhang+.97);
      for(const s of [-1,1]){
        block(band,x+s*size*.41,level/2,z+overhang-.31,.64,level,.64);
        block(stone,x+s*size*.41,.82,z+overhang-.31,.99,1.64,.99);
        block(cream,x+s*size*.41,level-.52,z+overhang-.31,1.08,.6,1.08);
      }
      for(let i=0;i<3;i++)block(stone,x,(i+1)*.111,z+overhang*.5,size+1-i*.5,.222*(i+1),overhang+3.1-i*.8);
    }
    function pilasters(x,z,W,H,n,shade=cream){
      for(let i=0;i<=n;i++){
        const px=x+W*(i/n-.5);
        block(shade,px,H*.49,z,.52,H*.98,.56);
        block(band,px,H-.6,z,.85,.76,.82);
        block(stone,px,.69,z,.91,1.38,.88);
      }
    }
    function steps(x,z,W,n=6,depth=.39){
      for(let i=1;i<=n;i++)block(0xc1bcb3,x,i*.082,z+(n-i)*depth*.5,
        W-i*.09,i*.164,(n-i+1)*depth);
    }
    function sign(text,x,y,z,W,H,base='#583638',font='#fff5cd'){
      if(typeof document==='undefined')return;
      const key=text+base;
      if(!cache.has(key)){
        const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;
        const c=canvas.getContext('2d');
        c.fillStyle=base;c.fillRect(0,0,1024,128);
        c.font='bold 91px "Microsoft YaHei", sans-serif';c.textAlign='center';
        c.fillStyle=font;c.fillText(text,512,96,978);
        const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        cache.set(key,new T.MeshLambertMaterial({map}));
      }
      put(new T.PlaneGeometry(W,H),key,x,y,z);
    }
    function cap(x,z,W,D,y,ht){
      support(x,z,W+.77,D+.77,y+ht+.26,y)
      block(band,x,y+ht/2,z,W,ht,D);
      block(cream,x,y+ht,z,W+.77,.39,D+.77);
      block(coal,x,y+ht+.2,z,W-.6,.12,D-.6);
    }
    function endWall(x,z,D,H){
      // Gable end with narrow vertical glazing between solid brick piers.
      block(brick,x,H*.434,z,.49,H*.813,D*.914);
      block(cream,x,H*.9,z,.52,H*.147,D*.948);
      for(const s of [-1,1]){
        block(ox,x,H*.422,z+s*D*.307,.55,H*.76,.86);
        block(cream,x,H*.419,z+s*D*.111,.676,H*.789,.45);
      }
      block(glass,x,H*.435,z,.55,H*.754,D*.174);
      block(band,x,H*.425,z,.61,H*.793,.15);
    }
    function oval(c,x,z,W,D,lo,hi,floors=1,pitch=4){
      const glazed=typeof c==='string';
      const g=new T.CylinderGeometry(.5,.5,1,40,1,glazed);
      if(glazed){
        const uv=g.attributes.uv, turns=Math.round(PI*(W+D)/2/pitch);
        for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*turns/4,uv.getY(i)*floors/4);
      }
      const o=put(g,c,x,(lo+hi)/2,z);o.scale.set(W,hi-lo,D);
    }
    if(kind==='dorm'){
      // Two long gabled arms, the east return and a shorter spur on the court side.
      const H=h*.873;
      for(const s of [-1,1]){
        const z=s*d*.392;
        wing(-w*.063,z,w*.865,d*.194,H,6,'dorm',3.74);
        hip(-w*.063,z,w*.874,d*.203,H+.26,h*.11,coal);
        for(const t of [-1,1]){
          const x=(-.063+t*.385)*w;
          block(brick,x,H*.405,z,w*.046,H*.81,d*.203);
          block(cream,x,H*.84,z,w*.056,H*.14,d*.208);
        }
        block(cream,-w*.497,H*.879,z,.53,.75,d*.209);
        endWall(-w*.497,z,d*.194,H);
      }
      wing(w*.411,0,w*.166,d*.946,H*.999,6,'dorm',3.65);
      hip(w*.411,0,w*.179,d*.957,H+.25,h*.089,slate);
      wing(-w*.337,d*.166,w*.166,d*.278,H*.996,6,'dorm',3.65);
      hip(-w*.337,d*.166,w*.178,d*.29,H+.22,h*.085,slate);
      for(const x of [-.337,.41]){
        const z=(x<0?.035:.354)*d;
        cap(w*x,z,w*.11,6,H-.53,3.41);
      }
      const Z=d*.494;
      block(0x4e5054,0,2.27,Z,11,4.54,.96);
      block(0x232930,0,2.81,Z+.49,5,3.5,.17);
      block(band,0,4.77,Z,11.53,.66,1.88);
      block(cream,0,5.48,Z,9.58,.23,.58);
      for(let i=-3;i<=3;i++)block(band,i*1.49,5.24,Z,.24,.62,.47);
      steps(0,Z+.86,6.44,7);
    }else if(kind==='tower'){
      // Offset shaft and lower return wings. H2 and H8 use identical dimensions.
      const Hbase=h*.48;
      support(0,-d*.12,w*.96+.46,d*.54+.46,Hbase+.275);
      wing(0,-d*.12,w*.96,d*.54,Hbase,Math.round(Hbase/3.45),'tower',2.36);
      const keys=[[-.352,.271,.46,.19],[.041,.418,.93,.071],[.365,.242,.42,-.162]];
      for(const [u,v,k,b] of keys){
        const W=w*v,D=d*(k>.9?.83:.62),H=h*k,x=w*u,z=d*b;
        support(x,z,W+.65,D+.65,H+.33);
        const floors=Math.round(H/3.37);
        glazed('tower',x,z,W,D,3.25,H-3.3,floors-2,2.22);
        glazed('light',x,z,W+.14,D+.14,H-3.3,H,1,3.11);
        block(cream,x,H-3.3,z,W+.92,.52,D+.92);
        glazed('granite',x,z,W+.65,D+.65,0,3.25,1,3.3);
        block(cream,x,H,z,W+1,.66,D+1);
        const crown=k>.9?3.32:1.91;
        cap(x,z,W*.78,D*.76,H+.18,crown);
        cap(x,z,W*.52,D*.5,H+crown+.38,1.86);
        if(k>.9)cap(x,z,W*.31,D*.33,H+crown+2.42,1.47);
        for(const s of [-1,1]){
          const a=x+s*W*.446;
          block(brick,a,H*.5,z,W*.081,H,D+.55);
          block(cream,a,H*.96,z,W*.132,H*.09,D+1.1);
          block(ox,a,H*.448,z,W*.036,H*.881,D+.71);
        }
        if(k>.9){
          block(band,x,H*.442,z,W+.24,.48,D+.64);
          entry(x,z+D*.5,W*.53,3.26,5.22);
        }
      }
    }else if(kind==='arts'){
      // A rectangular central light well remains open through the perimeter roof.
      const H=h*.892;
      for(const s of [-1,1]){
        const z=s*d*.34;
        wing(0,z,w*.905,d*.305,H,5);
        hip(0,z,w*.92,d*.321,H+.26,1.56);
        const x=s*w*.344;
        wing(x,0,w*.213,d*.387,H-.16,5);
        hip(x,0,w*.221,d*.4,H+.19,1.29);
        wing(-w*.44,z,w*.104,d*.249,H+.43,5,'light');
        cap(-w*.44,z,4.42,d*.18,H+.48,1.74);
        endWall(w*.452,z,d*.298,H);
      }
      block(stone,0,.15,0,w*.51,.3,d*.44);
      const Z=d*.495;
      for(let i=-5;i<=5;i++){
        const x=i*w*.078;
        block(brick,x,H*.394,Z,.71,H*.75,.83);
        block(cream,x,H*.887,Z,.57,H*.27,.55);
        block(band,x,H*1.021,Z,.91,.51,.91);
        block(cream,x,H*1.048,Z,.51,.83,.55);
      }
      // The arts entrance is a low glass pavilion with a broad flight of steps.
      const mid=w*.203, W=w*.541;
      glazed('curtain',mid,Z+1.13,W,3.08,1.11,9.03,2,4.47);
      block(0xc8cac7,mid,9.09,Z+1.6,W+.91,.5,4.52);
      pilasters(mid,Z+2.8,W,8.99,8,0xd5d0c4);
      block(0x394651,mid,5.27,Z+3.08,11.9,.5,1.26);
      steps(mid,Z+2.91,W*.844,12,.45);
    }else if(kind==='music'){
      // Elliptical auditorium around a dark recessed roof and a raised lantern.
      const H=h*.86;
      oval(stone,0,0,w,d,0,1.25);
      oval('brick',0,0,w*.965,d*.972,1.22,H,4,4.25);
      oval(cream,0,0,w,d,H-.58,H+.25);
      oval(slate,0,0,w*.94,d*.946,H+.24,H+.45);
      oval(coal,0,0,w*.656,d*.703,H+.42,H+.61);
      for(let i=0;i<26;i++){
        const a=(i+.5)*PI/13;
        const pillar=block(band,w*.483*sin(a),H*.485,d*.487*cos(a),.88,H*.97,.87);
        pillar.rotation.y=a;
        if(i%3!==0){
          const buttress=block(brick,w*.474*sin(a),H*.483,d*.478*cos(a),1.95,H*.951,1.34);
          buttress.rotation.y=Math.atan2(d*sin(a),w*cos(a));
        }
      }
      for(let i=1;i<=3;i++)oval(band,0,0,w*.995,d*.99,H*i/4,H*i/4+.32);
      cap(0,0,w*.304,d*.41,H+.54,h*.11);
      block(cream,-w*.119,H+h*.129,0,1.19,.55,d*.403);
      const Z=d*.482;
      block(brick,0,4.37,Z,w*.326,8.38,1.45);
      for(const s of [-1,1]){
        glazed('curtain',s*3.06,Z+.86,4.74,.38,.14,3.7,1,2.16);
        glazed('curtain',s*3.06,Z+.86,4.74,.38,5.43,8.24,1,2.28);
        block(0xe8ad65,s*7.27,5.46,Z,.72,10.89,2.31);
        block(stone,s*7.27,.61,Z,.88,1.22,2.53);
      }
      block(0x462e2a,0,3.77,Z+.96,11.51,.57,1.02);
      sign('音 乐 厅',0,4.62,Z+.76,6.82,1.01,'#a35348','#1d1d22');
      steps(0,Z+.91,13.02,2);
    }else if(kind==='food'){
      // 文华餐厅 with a slim connector on the west and a raised covered hall.
      wing(0,0,w*.88,d*.94,h*.565,2,'curtain',4.8);
      for(const s of [-1,1])wing(0,s*d*.356,w*.96,d*.26,h*.875,3,'brick',4.55);
      wing(-w*.368,0,w*.201,d*.52,h*.889,3);
      hip(-w*.017,-.015*d,w*.548,d*.402,h*.582,1.22,0x92aeb1);
      oval(cream,-.34*w,-d*.346,w*.291,d*.286,h*.887,h*.953);
      oval(slate,-.34*w,-d*.346,w*.279,d*.275,h*.95,h*.973);
      oval('curtain',w*.41,0,w*.205,d*.372,.4,h*.317);
      oval(cream,w*.41,0,w*.225,d*.376,h*.312,h*.35);
      entry(.067*w,.484*d,w*.307,3.43);
    }else if(kind==='center'){
      // 锦绣餐厅 has a round south-east corner and a recessed west service court.
      const H=h*.861;
      wing(.039*w,-.112*d,w*.864,d*.728,H,3,'brick',4.46);
      wing(.023*w,.27*d,w*.683,d*.276,H-.38,3,'brick',4.6);
      wing(-w*.419,.251*d,w*.137,d*.419,H-.63,3,'light');
      oval('curtain',w*.271,d*.259,w*.43,d*.49,.35,H,3,4);
      for(let i=0;i<=3;i++)oval(i?cream:stone,w*.271,d*.259,w*.448,d*.503,H*i/3-.04,H*i/3+.31);
      oval(slate,w*.271,d*.259,w*.425,d*.486,H+.19,H+.42);
      cap(-w*.04,-d*.028,w*.473,d*.411,H+.22,h*.103);
      entry(-w*.048,d*.407,w*.253,3.64);
    }else if(kind==='lab'){
      const H=h*.868;
      wing(0,0,w*.81,d*.92,H,3);
      hip(0,0,w*.831,d*.94,H+.26,h*.106,coal);
      for(const s of [-1,1]){
        wing(s*w*.436,0,w*.108,d*.966,H+.14,3,'light');
        cap(s*w*.436,-d*.352,w*.089,d*.173,H+.18,1.68);
        endWall(s*w*.49,0,d*.961,H);
      }
      const Z=d*.465;
      glazed('curtain',0,Z,w*.777,.44,.75,H*.697,2,4.56);
      block(band,0,H*.814,Z,w*.78,H*.303,.59);
      for(let i=-15;i<=15;i++){
        const x=i*w*.0248;
        block(brick,x,H*.369,Z+.42,.64,H*.65,.64);
        block(0x36485b,x,H*.811,Z+.33,.89,H*.136,.19);
        block(cream,x,H*.98,Z,.37,.94,.63);
      }
      const width=w*.269;
      glazed('curtain',0,Z+.79,width,1.29,.05,H*1.018,2,5.71);
      for(const s of [-1,1]){
        block(brick,s*width*.499,H*.539,Z+.92,1.7,H*1.078,2.08);
        block(brick,s*width*.265,H*.366,Z+1.86,1.37,H*.732,1.65);
      }
      block(brick,0,H*1.023,Z+.92,width+1.68,H*.139,2.09);
      block(brick,0,H*.692,Z+1.86,width*.53,2.28,1.66);
      block(0x1e2324,0,2.49,Z+1.7,width*.457,4.98,.7);
      block(0x462e2a,0,5.24,Z+2.81,width*.59,.52,1.61);
      sign('建 工 实 验 中 心',0,H*.694,Z+2.71,width*.48,1.27,'#a35348');
    }else if(kind==='shed'){
      const high=h>=17,H=h*(high?.875:.839);
      wing(0,0,w*.957,d*.938,H,high?6:2,high?'brick':'curtain',4.57);
      block(cream,0,H+.21,0,w*.99,.52,d*.981);
      const angle=Math.atan2(h*.087,w*.491);
      for(const s of [-1,1]){
        const roof=block(s<0?0x619cd1:0x85b7e4,s*w*.245,H+.48+h*.044,0,w*.498,.33,d*.978);
        roof.rotation.z=-s*angle;
        for(let i=1;i<=4;i++){
          const f=i/5;
          block(0x79abd7,s*w*.49*f,H+.64+h*.087*(1-f),0,.23,.155,d*.975);
        }
      }
      block(0x9bc9ef,0,H+.49+h*.087,0,.62,.42,d*.99);
      if(high){
        for(const s of [-1,1])for(const t of [-1,1]){
          const x=s*w*.414,z=t*d*.438;
          block(brick,x,H*.502,z,8.31,H,9);
          block(cream,x,H*.516,z,3.47,H*.686,9.22);
          block(0x136392,x,H*.516,z,3.01,H*.652,9.36);
          cap(x,z,8.42,9.36,H-.38,2.47);
          for(let i=-3;i<=3;i++)block(cream,x+i*.87,H+1.28,z,.48,1.47,9.59);
        }
        const Z=d*.47;
        for(let i=-6;i<=6;i++){
          const x=i*w*.054;
          block(brick,x,H*.491,Z,.93,H*.983,.83);
          block(band,x,H*.999,Z,1.12,.42,.91);
        }
        block(band,0,H*.376,Z,w*.722,.59,2.28);
        block(cream,0,H*.388,Z,w*.722,.18,2.84);
        const stonewall=0xc0bbb4;
        block(stonewall,0,H*.253,Z+1.19,15.93,H*.506,3.29);
        for(const s of [-1,1]){
          glazed('curtain',s*6.15,Z+2.91,2.21,.34,.91,H*.467,2,2.22);
          block(0x7d7d80,s*3.67,H*.284,Z+3.1,1.15,H*.568,1.52);
        }
        block(0x37353b,0,H*.267,Z+2.96,6.58,H*.533,.24);
        glazed('curtain',0,Z+3.23,5.11,.44,1,4.32,1,1.81);
        block(0x95928d,0,H*.561,Z+3.04,9.18,.61,2.34);
        block(cream,0,H*.583,Z+3.04,9.63,.28,2.59);
        steps(0,Z+3.44,21.66,7,.49);
        sign('国际学术交流中心',0,H+.74,Z+.05,18.98,1.87,'#f1d2a0','#9c3431');
      }else entry(0,d*.469,w*.315,3.72);
    }else if(kind==='slab'&&w===65){
      // 学生事务综合服务中心 — bowed brick hall, lantern end towers, glazed lobby.
      const H=h*.809;
      wing(0,-d*.11,w*.97,d*.706,H,3,'brick',4.03);
      for(const s of [-1,1]){
        const x=s*w*.422;
        block(brick,x,H*.53,0,7,H*1.061,d*.693);
        glazed('curtain',x,d*.349,5.84,.24,1,H*.921,3,3.42);
        cap(x,0,7.54,d*.722,H*1.032,1.92);
      }
      oval('brick',0,d*.062,w*.512,d*.657,.17,H,3,4.14);
      oval(cream,0,d*.062,w*.516,d*.664,H-.24,H+.08);
      oval(slate,0,d*.062,w*.503,d*.645,H+.07,H+.18);
      const Z=d*.401;
      block(0x413e3b,0,H*.615,Z,10.53,4.14,.44);
      sign('综合一站式服务',0,H*.61,Z+.24,8.28,1.22,'#413e3b','#fdd297');
      glazed('curtain',0,Z,15.56,3.06,.73,5.13,1,2.31);
      block(0x655649,0,5.46,Z,16.67,1.11,3.59);
      sign('学生事务综合服务中心',0,5.52,Z+1.82,14.53,1.03,'#655649','#fffef6');
      steps(0,Z+1.54,19.39,5,.43);
    }else{
      const H=h*.91;
      wing(0,0,w*.948,d*.957,H,3,'brick',4.18);
      hip(0,0,w*.974,d*.968,H+.25,h*.079,slate);
      for(const s of [-1,1])endWall(s*w*.474,0,d*.949,H);
      entry(0,d*.478,Math.min(10,w*.45),1.74,3.66);
    }
    // Include eaves and entrance platforms in the declared collision bounds.
    const bounds=new T.Box3().setFromObject(group);
    const size=bounds.getSize(new T.Vector3()), center=bounds.getCenter(new T.Vector3());
    group.scale.set(w/size.x,h/size.y,d/size.z);
    group.position.set(-center.x,-bounds.min.y,-center.z).multiply(group.scale);
    if(register){
      const k=group.scale,o=group.position;
      for(const b of slabs)register(o.x+b.x*k.x,o.z+b.z*k.z,b.W*k.x,b.D*k.z,o.y+b.top*k.y,0,o.y+b.base*k.y)
    }
    return root;
  }
  return build;
})();
