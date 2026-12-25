/* 原创角色「岚」 · 全部网格由本地截面曲线生成，单位为米
 * 角色分色与线稿参考
 * https://80.lv/articles/creating-a-2d-looking-fantasy-anime-style-character-using-an-n-gon-first-modeling-approach
 * 能量特效的形状、配色与节奏参考
 * https://80.lv/articles/vfx-staples-shape-color-and-motion
 * https://80.lv/articles/using-unreal-engine-to-make-an-anime-inspired-stylized-fire-beam-vfx
 */
function makeHero() {
  const T = THREE, V = T.Vector3, PI = Math.PI, {sin, cos, max, min, sqrt} = Math;
  const mix = (a,b,k) => a + (b-a)*k;
  const sat = n => max(0,min(1,n));
  const unitColor = hex => new T.Color(hex);
  const ink=0x10192d, navy=0x202e4c, denim=0x334564, edge=0x536782;
  const white=0xfff9e6, pearl=0xdbe3ec, teal=0x0db7ac, marine=0x056282;
  const gold=0xffbd44, sun=0xffea90, red=0xe92c30, orange=0xff5829;
  const skin=0xffbf91, cheek=0xe88a71;
  // Negative values are animated swatches, shared by every joint.
  const HAIR=-1, LOCK=-2, SHINE=-3, GLOW=-4;
  const palettes = [
    [0x102144,0x18446b,0x26b6ce,0x5efff1],
    [0x872d24,0xff8127,0xffdb59,0xffae32],
    [0x512183,0xbe42af,0xff7fb6,0xff54cc],
    [0x3189c6,0x9bfaff,0xffffff,0x58edff]
  ];
  const colors = palettes[0].map(unitColor);
  const uniforms = {swatch:{value:colors}, power:{value:0}};
  // A stable key light keeps the graphic shadow breaks legible indoors and out.
  const paint = new T.ShaderMaterial({
    uniforms, side:T.DoubleSide,
    vertexShader:`
      attribute vec3 tint;
      attribute float slot;
      uniform vec3 swatch[4];
      varying vec3 N,C,V;
      varying float lit;
      void main(){
        C=tint;
        if(slot==1.) C=swatch[0];
        if(slot==2.) C=swatch[1];
        if(slot==3.) C=swatch[2];
        if(slot==4.) C=swatch[3];
        lit=step(3.5,slot);
        N=normalMatrix*normal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        V=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 N,C,V;
      varying float lit;
      uniform float power;
      uniform vec3 swatch[4];
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
        float key=dot(n,normalize(vec3(-.42,.85,.58)));
        float rim=1.-abs(dot(n,normalize(V)));
        vec3 shade=mix(vec3(.48,.5,.66),vec3(.89,.91,.98),smoothstep(-.07,-.015,key));
        shade+=smoothstep(.58,.64,key)*vec3(.17,.15,.09);
        vec3 c=mix(C*shade,C*1.4,lit);
        c+=smoothstep(.74,.82,rim)*max(.0,n.y+.22)*(.12+power*.12)*mix(vec3(.7,.8,1.),swatch[3],power);
        c+=swatch[3]*power*.32*smoothstep(.4,.96,rim);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const outline = new T.ShaderMaterial({
    side:T.BackSide,
    vertexShader:`
      attribute float pen;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*pen,1.);
        gl_Position.z+=.000015*gl_Position.w;
      }`,
    fragmentShader:`
      void main(){
        gl_FragColor=vec4(.004,.008,.028,1.);
        #include <colorspace_fragment>
      }`
  });
  function joint(parent,x=0,y=0,z=0) {
    const g=new T.Group();
    if(parent) parent.add(g);
    g.position.set(x,y,z);
    return g;
  }
  // Each moving bone owns one surface batch and a thin inverted hull.
  const batches=new Map();
  function batch(g) {
    if(!batches.has(g)) batches.set(g,{p:[],tint:[],slot:[],pen:[],index:[],ink:[]});
    return batches.get(g);
  }
  function surface(g,c,points,idx,width=0) {
    const b=batch(g), start=b.p.length/3;
    const color=unitColor(c<0?0xffffff:c);
    for(const pt of points) {
      b.p.push(...pt);
      b.tint.push(color.r,color.g,color.b);
      b.slot.push(c<0?-c:0);
      b.pen.push(width);
    }
    for(const i of idx) {
      b.index.push(start+i);
      if(width) b.ink.push(start+i);
    }
  }
  function finish() {
    for(const [g,b] of batches) {
      const geo=new T.BufferGeometry();
      for(const k of ['p','tint','slot','pen'])
        geo.setAttribute(k==='p'?'position':k,new T.Float32BufferAttribute(b[k],k==='p'||k==='tint'?3:1));
      geo.setIndex(b.index);
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,paint);
      mesh.castShadow=true;
      g.add(mesh);
      if(b.ink.length){
        const line=new T.BufferGeometry();
        for(const k of ['position','normal','pen']) line.setAttribute(k,geo.getAttribute(k));
        line.setIndex(b.ink);
        g.add(new T.Mesh(line,outline));
      }
    }
    batches.clear();
  }
  function hull(g,c,rings,width) {
    const n=rings[0].length, idx=[], last=(rings.length-1)*n;
    for(let j=0;j<last;j+=n) for(let i=0;i<n;i++){
      const a=j+i, b=j+(i+1)%n;
      idx.push(a,b,a+n,b,b+n,a+n);
    }
    for(let i=1;i<n-1;i++) idx.push(0,i+1,i,last,last+i,last+i+1);
    surface(g,c,rings.flat(),idx,width);
  }
  // Horizontal sections from the bottom upwards, [y, radiusX, radiusZ, offsetZ, offsetX].
  function loft(g,c,profile,n=12,width=.0038){
    hull(g,c,profile.map(([y,rx,rz=rx,z=0,x=0])=>
      Array.from({length:n},(_,i)=>[x+sin(i*2*PI/n)*rx,y,z+cos(i*2*PI/n)*rz])
    ),width);
  }
  function oval(g,c,x,y,z,rx,ry,rz,width=0,n=10) {
    loft(g,c,[-1.53,-.97,-.48,0,.48,.97,1.53].map(a=>
      [y+ry*sin(a),rx*cos(a),rz*cos(a),z,x]),n,width);
  }
  // Elliptic cross sections perpendicular to a curved spine.
  function sweep(g,c,path,width=0,n=8){
    let axis=new V(1,0,0);
    const rings=path.map(([x,y,z,r,d=r],i)=>{
      const a=new V(...path[max(i-1,0)]), b=new V(...path[min(i+1,path.length-1)]);
      const tangent=b.sub(a).normalize();
      if(Math.abs(axis.dot(tangent))>.97) axis.set(0,0,1);
      const cross=new V().crossVectors(axis,tangent).normalize();
      axis.crossVectors(tangent,cross).normalize();
      return Array.from({length:n},(_,j)=>new V(x,y,z)
        .addScaledVector(axis,r*sin(j*2*PI/n)).addScaledVector(cross,d*cos(j*2*PI/n)).toArray());
    });
    hull(g,c,rings,width);
  }
  function patch(g,c,...p){
    const idx=[];
    for(let i=1;i<p.length-1;i++) idx.push(0,i,i+1);
    surface(g,c,p,idx);
  }
  const root=joint(), hips=joint(root,0,.855), body=joint(hips), head=joint(body,0,.723,-.014);
  const eyes=joint(head), hair=joint(head);
  const limbs=[];
  loft(hips,navy,[[-.091,.135,.083],[-.05,.177,.108],[.064,.155,.097],[.118,.141,.091]]);
  loft(body,ink,[[.035,.165,.109],[.101,.162,.105],[.25,.149,.089]]);
  loft(body,gold,[[.062,.17,.112],[.083,.168,.111]],16,0);
  loft(body,marine,[[.105,.179,.12],[.138,.186,.123],[.156,.171,.114]]);
  loft(body,white,[[.136,.197,.133],[.19,.186,.116],[.246,.178,.112],
    [.372,.224,.139],[.448,.228,.129],[.487,.198,.113],[.511,.1,.095]],16);
  loft(body,teal,[[.404,.227,.14],[.456,.233,.134],[.487,.201,.116],[.51,.135,.102]],16);
  loft(body,navy,[[.499,.093,.092],[.566,.084,.083],[.615,.077,.074]]);
  // Deep indigo kite-shaped back panel and a gold swallow in flight.
  const back=(x,y,d=0)=>[x,y,.148-.028*Math.abs(.38-y)/.22-.21*Math.abs(x)+d];
  for (const s of [-1,1]) {
    patch(body,navy,back(0,.167,.015),back(s*.169,.389,.004),back(s*.12,.457,.009),back(0,.472,.004));
    patch(body,marine,back(0,.164,.018),back(s*.169,.39,.008),back(s*.103,.273,.006));
    patch(body,teal,back(0,.189,.019),back(s*.133,.351,.016),back(s*.052,.229,.006));
    patch(body,gold,back(0,.264,.024),back(s*.123,.406,.019),back(s*.032,.368,.022));
    patch(body,sun,back(s*.019,.321,.026),back(s*.114,.391,.021),back(s*.061,.329,.023));
    patch(body,gold,back(s*.029,.302,.023),back(s*.074,.323,.024),back(s*.013,.263,.023));
    patch(body,marine,[s*.019,.153,-.136],[s*.085,.431,-.134],[s*.0,.469,-.144]);
    sweep(body,gold,[[s*.012,.146,-.136,.005],[s*.008,.342,-.142,.005],[s*.008,.474,-.139,.005]]);
  }
  patch(body,GLOW,back(0,.399,.025),back(.021,.36,.026),back(0,.319,.026),back(-.021,.36,.026));
  loft(body,red,[[.449,.111,.151,-.002],[.486,.177,.154],[.539,.147,.126],[.557,.103,.11]],16);
  loft(body,orange,[[.498,.159,.148,-.015],[.522,.17,.146,-.009],[.559,.135,.126],[.568,.116,.109]],16,.002);
  oval(body,red,-.092,.515,.123,.078,.061,.062,.003);
  // Angular jaw, ears, brows, irises, nose and a short, asymmetric smile.
  loft(head,skin,[[-.158,.027,.034,-.065],[-.131,.081,.077,-.045],
    [-.078,.133,.121,-.017],[-.023,.15,.143,-.006],[.039,.156,.151],
    [.086,.137,.132],[.131,.084,.078],[.146,.01,.01]],20,.0034);
  oval(head,cheek,0,-.068,-.141,.009,.009,.01);
  sweep(head,0x793739,[[-.035,-.099,-.133,.0007],[-.014,-.103,-.135,.0027],[.027,-.102,-.133,.0014]],0,5);
  for (const s of [-1,1]){
    oval(head,cheek,s*.146,-.046,.002,.025,.042,.026,.002);
    oval(head,gold,s*.157,-.079,-.008,.011,.015,.011);
    const face=(x,y,d=0)=>[s*x,y,-.154+.41*(x-.02)+.09*y-d];
    patch(eyes,0xfffbf5,face(.022,-.026),face(.102,-.009),face(.098,-.044),face(.048,-.047));
    oval(eyes,ink,s*.061,-.03,-.139,.021,.025,.009);
    oval(eyes,teal,s*.061,-.034,-.145,.017,.019,.006);
    oval(eyes,ink,s*.061,-.025,-.149,.011,.015,.004);
    oval(eyes,0xffffff,s*.061-.007,-.018,-.154,.006,.006,.003);
    patch(eyes,ink,face(.019,-.028,.003),face(.062,-.011,.012),face(.114,.001,.005),face(.099,-.015,.006));
    patch(head,ink,face(.013,.002,.001),face(.088,.033,.008),face(.108,.025,.005),face(.031,-.005,.001));
    patch(head,cheek,face(.084,-.059),face(.116,-.05),face(.097,-.064));
  }
  loft(hair,HAIR,[[-.123,.073,.074,.087],[-.065,.156,.117,.057],[.024,.174,.172,.008],
    [.102,.169,.166,.018],[.165,.125,.127,.024],[.196,.036,.043,.039]],16);
  // Layered tapered locks sweep across the crown and around the back.
  for(let i=-3;i<=3;i++){
    const a=i*.446, x=sin(a), z=cos(a), k=cos(i*4.1);
    sweep(hair,i%2?HAIR:LOCK,[
      [.097*x,.136,.021+.101*z,.06,.056],[.146*x,.068,.026+.148*z,.073,.05],
      [.166*x,-.024,.029+.164*z,.057,.039],[.169*x+.012,-.084,.034+.151*z,.04,.025],
      [.211*x+.024,-.131+.024*k,.056+.151*z,.001]],.0028);
    sweep(hair,i===-2?SHINE:(i===1?HAIR:LOCK),[
      [.046*x,.161,.024+.045*z,.047],[.123*x,.13,.04+.138*z,.057,.052],
      [.16*x+.018,.081,.044+.166*z,.056,.039],[.202*x+.066,.014+.043*k,.079+.199*z,.0008]],.002);
    if(i%2) sweep(hair,LOCK,[
      [.048*x,.13,.028+.058*z,.051],[.127*x+.024,.146+.016*k,.04+.135*z,.061,.046],
      [.169*x+.058,.112,.04+.161*z,.034,.029],[.219*x+.067,.118+.043*k,.079+.178*z,.0008]],.0026);
  }
  for(const s of [-1,1]){
    sweep(hair,LOCK,[[s*.086,.138,-.055,.07],[s*.143,.081,-.079,.049],[s*.156,.01,-.091,.029],[s*.149,-.075,-.098,.001]],.002);
    sweep(hair,s===1?SHINE:HAIR,[[s*.07,.153,-.085,.055],[s*.124,.087,-.122,.048],[s*.127,.031,-.146,.023],[s*.109,-.038,-.151,.001]],.002);
  }
  for(let i=-2;i<=2;i++){
    const x=i*.043;
    sweep(hair,i===-1?SHINE:LOCK,[
      [x+.062,.147,.034,.055],[x+.027,.165,-.068,.055],
      [x-.018,.107,-.134,.046],[x-.028,.072,-.159,.034],[x-.012,.009+.03*sin(i*3.8),-.186,.0008]],.0024);
  }
  sweep(hair,LOCK,[[-.086,.109,-.035,.067],[-.008,.184,.007,.071,.042],[.09,.19,.044,.051,.037],[.212,.211,.129,.001]],.0028);
  sweep(hair,SHINE,[[-.048,.177,-.016,.024],[.032,.221,.017,.029,.012],[.115,.251,.084,.0008]],.0016);
  sweep(hair,LOCK,[[-.071,.146,-.011,.034],[-.107,.202,.028,.031,.014],[-.105,.228,.038,.015],[-.076,.25,.059,.0008]],.0014);
  sweep(hair,SHINE,[[.027,.163,.13,.018],[.084,.158,.184,.012],[.162,.11,.219,.0005]]);
  for(const z of [-.008,.021]) sweep(hair,gold,[[-.185,.026,z-.022,.006],[-.182,.086,z+.028,.007]],.001);
  for(const s of [-1,1]) {
    const arm=joint(body,s*.226,.438), elbow=joint(arm,0,-.269), palm=joint(elbow,0,-.232);
    const fingers=joint(palm,0,-.092,-.017);
    const thigh=joint(hips,s*.099), knee=joint(thigh,0,-.369), shoe=joint(knee,0,-.368);
    limbs.push({s,arm,elbow,palm,fingers,thigh,knee,shoe});
    loft(arm,white,[[-.256,.086],[-.213,.102],[-.171,.09],[-.082,.104],[-.026,.107],[.042,.08],[.071,.039]]);
    loft(arm,teal,[[-.182,.098],[-.138,.102],[-.104,.106]],12,.002);
    loft(arm,marine,[[-.197,.104],[-.174,.1]],12,.001);
    loft(arm,navy,[[-.292,.068],[-.259,.089],[-.239,.093]]);
    oval(arm,navy,s*.093,-.071,0,.019,.052,.05,.001);
    oval(arm,gold,s*.108,-.068,0,.009,.031,.03);
    loft(elbow,navy,[[-.233,.053],[-.127,.061],[-.066,.075],[.006,.067],[.045,.046]]);
    loft(elbow,teal,[[-.22,.063],[-.192,.07],[-.104,.071],[-.084,.078]]);
    loft(elbow,gold,[[-.225,.064],[-.203,.069]],12,.0015);
    loft(elbow,ink,[[-.18,.071],[-.152,.074]],12,.001);
    oval(elbow,GLOW,s*.061,-.161,.013,.019,.018,.02);
    loft(palm,ink,[[-.099,.033,.06,-.022],[-.077,.045,.07,-.021],[-.047,.047,.062,-.013],[.018,.048,.053]]);
    for(let j=0;j<4;j++){
      const z=-.047+.031*j, y=[-.061,-.075,-.067,-.051][j];
      sweep(fingers,skin,[[0,.008,z,.018],[0,-.024,z*1.12,.016],[-s*.007,y*.8,z*1.24,.015],
        [-s*.016,y,z*1.32,.011],[-s*.02,y-.004,z*1.33,.004]],0,6)
    }
    oval(palm,skin,-s*.033,-.064,-.077,.026,.034,.032,.0014);
    loft(thigh,navy,[[-.392,.079,.089],[-.348,.1,.108],[-.321,.087,.101],
      [-.245,.112,.119],[-.125,.103,.113],[-.04,.1,.101],[.035,.081,.094]]);
    loft(thigh,ink,[[-.288,.106,.116],[-.259,.113,.122]],12,.001);
    sweep(thigh,teal,[[s*.093,.004,.015,.008],[s*.102,-.134,.009,.011],[s*.111,-.241,.003,.009]]);
    loft(thigh,denim,[[-.222,.029,.064,.02,s*.096],[-.196,.043,.073,.02,s*.096],[-.11,.036,.071,.02,s*.096]],8,.0025);
    loft(thigh,edge,[[-.149,.042,.073,.022,s*.098],[-.111,.041,.076,.022,s*.098]],8,.001);
    oval(thigh,gold,s*.14,-.135,.024,.004,.01,.01);
    loft(knee,navy,[[-.306,.061],[-.223,.068,.075,.012],[-.147,.091,.098,.018],
      [-.107,.081,.089,.012],[-.069,.091,.095],[.011,.081,.089],[.054,.056]]);
    loft(knee,ink,[[-.293,.066],[-.26,.076,.079,.005],[-.235,.076,.079,.01]]);
    loft(knee,teal,[[-.245,.077,.081,.01],[-.223,.079,.085,.01]],12,.0015);
    loft(shoe,ink,[[-.116,.079,.146,-.052],[-.102,.089,.158,-.052],[-.091,.083,.148,-.052]],16);
    loft(shoe,white,[[-.099,.091,.16,-.054],[-.067,.093,.161,-.054],[-.052,.082,.143,-.054]],16,.002);
    loft(shoe,marine,[[-.064,.09,.155,-.054],[-.019,.083,.143,-.046],[.024,.077,.094,-.013],[.086,.076,.082]],16);
    loft(shoe,teal,[[.011,.083,.103,-.01],[.033,.081,.09],[.076,.083,.085]],14,.0015);
    loft(shoe,orange,[[.047,.086,.091],[.072,.086,.09]],14,.0014);
    oval(shoe,white,0,-.044,-.143,.075,.043,.073,.0017);
    oval(shoe,gold,0,.011,.086,.032,.035,.013,.0022);
    for(let j=0;j<3;j++) sweep(shoe,white,[[-.05,.021-j*.012,-.074-j*.016,.007],[0,.03-j*.012,-.094-j*.016,.009],[.05,.021-j*.012,-.074-j*.016,.007]]);
  }
  finish();
  // Two free tails use continuous strips so the scarf can twist in flight.
  function scarf(length,offset) {
    const n=26,p=new T.BufferAttribute(new Float32Array((n+1)*4*3),3);
    const geo=new T.BufferGeometry(),idx=[],hues=[];
    for(let i=0;i<=n;i++){
      for(let j=0;j<4;j++){
        const goldTip=(i===n-3||i===n-4);
        hues.push(...unitColor(goldTip?gold:[0x991638,red,orange,0xffad4e][j]).toArray());
        if(j===3||i===n) continue;
        const k=4*i+j;
        idx.push(k,k+1,k+4,k+1,k+5,k+4);
      }
    }
    geo.setIndex(idx);
    geo.setAttribute('position',p);
    geo.setAttribute('color',new T.Float32BufferAttribute(hues,3));
    const tail=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
    tail.frustumCulled=false;
    body.add(tail);
    // A damped chain follows the shoulder, preserving its length through abrupt
    // accelerations. Disturbances take longer to travel to the tips.
    const spine=Array.from({length:n+1},()=>new V()),velocity=spine.map(()=>new V());
    const goal=new V(),delta=new V(),anchor=new V(-.087,.51,.148);
    const widths=[-1,-.81,.77,1];
    let phase=offset,started=false;
    return (dt,wind,lean,turn,lift)=>{
      phase+=dt*(4.4+6.2*wind);
      for(let i=0;i<=n;i++) {
        const u=i/n, wave=phase-u*6.4+offset;
        const twist=.43+.4*sin(wave+.6);
        const w=(.058-.025*offset)*(1-.49*u)*(1-.95*sat(8*u-7));
        const h=.13-1.24*u*(1-wind)+.22*sin(wave)-.29*offset+.55*lift;
        const l=.57+.67*wind+.16*cos(wave)+.13*offset;
        goal.set(-.79+.56*wind+.14*sin(wave+.8)-offset*.18+turn*u*.34,
            h*cos(lean)-l*sin(lean),l*cos(lean)+h*sin(lean)).setLength(u*length).add(anchor);
        const v=velocity[i],point=spine[i];
        if(!started||!i)point.copy(goal);
        else {
          const frequency=27-11*u;
          const step=min(.032,dt);
          v.addScaledVector(delta.subVectors(goal,point),frequency*frequency*step)
           .multiplyScalar(Math.exp(-frequency*1.21*step));
          point.addScaledVector(v,step);
          point.sub(spine[i-1]).setLength(length/n).add(spine[i-1]);
        }
        const {x,y,z}=point;
        for(let j=0;j<4;j++){
          const d=w*widths[j];
          p.setXYZ(i*4+j,x+d*sin(twist),y+d*cos(twist),z+(j===1||j===2?.014:0));
        }
      }
      started=true;
      p.needsUpdate=true;
    };
  }
  const tails=[scarf(.71,0),scarf(.52,.82)];
  const glow=new T.MeshBasicMaterial({color:colors[3],transparent:true,opacity:.84,
    side:T.DoubleSide,toneMapped:false,depthWrite:false,blending:T.AdditiveBlending});
  const core=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1,0),glow,36);
  sparks.frustumCulled=false;
  root.add(sparks);
  const scratch=new T.Object3D(), aura=joint(root);
  const streamMaterial=glow.clone();
  streamMaterial.blending=T.NormalBlending;
  streamMaterial.opacity=.44;
  const flare=[];
  for(let j=0;j<9;j++) {
    const p=[],idx=[];
    for(let i=0;i<=16;i++){
      const u=i/16,w=sin(PI*u);
      for(const sign of [-1,1]){
        const a=u*.89+.12*sin(u*6)+sign*.12*w;
        const r=.25+.32*w+.19*u-.12*sign*w;
        p.push(r*sin(a),1.95*u,r*cos(a));
      }
      const k=i*2;
      if(i) idx.push(k-2,k-1,k,k-1,k+1,k);
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(idx);
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    const streak=new T.Mesh(geo,j%2?glow:streamMaterial);
    aura.add(streak);
    flare.push(streak);
  }
  const wings=[];
  for(const s of [-1,1]) for(let i=0;i<3;i++){
    const fin=joint(body,s*.13,.353-i*.043,.14);
    const reach=.5-i*.068, rise=.32-i*.145;
    const path=[[0,0,0],[s*.196,rise*.25-.038,.113],[s*reach,rise,.218],[s*.188,rise*.25+.053,.105]];
    const geom=new T.BufferGeometry().setFromPoints(path.map(v=>new V(...v)));
    geom.setIndex([0,1,3,1,2,3]);
    fin.add(new T.Mesh(geom,streamMaterial));
    const inner=new T.Mesh(geom,glow);
    inner.scale.set(.82,.82,.86);
    fin.add(inner);
    wings.push({fin,s,i});
  }
  const charge=joint(body,0,.435,-.715);
  charge.name='双掌聚能点';
  // Convert each palm's contact point up the animated joint chain. The
  // charge sprite and the external beam share precisely the same socket.
  const palmTip=new V();
  function alignCharge(){
    charge.position.set(0,0,0);
    for(const {arm,elbow,palm,s} of limbs){
      palmTip.set(-s*.024,-.097,-.016);
      palmTip.applyQuaternion(palm.quaternion).add(palm.position);
      palmTip.applyQuaternion(elbow.quaternion).add(elbow.position);
      palmTip.applyQuaternion(arm.quaternion).add(arm.position);
      charge.position.add(palmTip);
    }
    charge.position.multiplyScalar(.5)
  }
  function beamOrigin(out=new V()){
    return body.localToWorld(out.copy(charge.position))
  }
  const aimQ=new T.Quaternion(), thrustQ=new T.Quaternion(), aimDir=new V(), thrust=new V(), forward=new V(0,0,-1);
  const blue=unitColor(0x59dfff),shell=glow.clone(),circles=streamMaterial.clone();
  shell.opacity=.6;
  const spark=new T.Mesh(new T.IcosahedronGeometry(.077,1),core);
  charge.add(spark);
  charge.add(new T.Mesh(new T.IcosahedronGeometry(.127,1),shell));
  for(let i=0;i<2;i++){
    const ring=new T.Mesh(new T.TorusGeometry(.19,.009,4,36),circles);
    ring.rotation.y=i?1:-1;
    charge.add(ring);
  }
  const gather=new T.InstancedMesh(new T.OctahedronGeometry(1,0),shell,24);
  gather.frustumCulled=false;
  body.add(gather);
  // Two-bone IK in the parent frame. Bend toward a pole instead of locking
  // elbows and knees to a fixed plane. The tip orientation is independent.
  const down=new V(0,-1,0), ray=new V(), mid=new V(), along=new V(), target=new V(), pole=new V();
  const firstQ=new T.Quaternion(),lastQ=new T.Quaternion(),relative=new T.Quaternion();
  const tipQ=new T.Quaternion(), invHips=new T.Quaternion(), angles=new T.Euler();
  function solve(upper,lower,end,weight){
    const a=-lower.position.y,b=-end.position.y;
    ray.subVectors(target,upper.position);
    const dist=min(a+b-.0004,max(Math.abs(a-b)+.001,ray.length()));
    ray.normalize();
    const m=(dist*dist+a*a-b*b)/(2*dist);
    pole.addScaledVector(ray,-pole.dot(ray)).normalize();
    mid.copy(ray).multiplyScalar(m).addScaledVector(pole,sqrt(max(0,a*a-m*m)));
    along.copy(ray).multiplyScalar(dist).sub(mid).normalize();
    firstQ.setFromUnitVectors(down,mid.normalize());
    lastQ.setFromUnitVectors(down,along);
    upper.quaternion.slerp(firstQ,weight);
    lower.quaternion.slerp(relative.copy(firstQ).invert().multiply(lastQ),weight);
    end.quaternion.slerp(relative.copy(lastQ).invert().multiply(tipQ),weight);
  }
  const curve=u=>u*u*(3-2*u);
  // The vortex, floor shock and discharges only draw during a transformation.
  // Uniforms, the discharge strip and all lifted fragments are reused.
  const field=joint(root), force={
    hue:{value:new T.Color()},stamp:{value:0},flux:{value:0},wave:{value:0},stage:{value:1}
  };
  const shared='uniform vec3 hue; uniform float stamp, flux, wave, stage;\n';
  function energySheet(geometry,vs,fs){
    const shader=new T.ShaderMaterial({uniforms:force,transparent:true,side:T.DoubleSide,
      forceSinglePass:true,depthWrite:false,toneMapped:false,vertexShader:shared+vs,fragmentShader:shared+fs});
    const o=new T.Mesh(geometry,shader);o.frustumCulled=false;field.add(o);return o
  }
  const floorRing=energySheet(new T.PlaneGeometry(2,2),
    `varying vec2 p;
     void main(){
       float extent=wave>=1.?2.55:2.85+(1.7+stage*.49)*wave;
       p=position.xy*extent;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,.0,p.y,1.);
     }`,
    `varying vec2 p;
     void main(){
       float radius=length(p);
       vec2 n=p/max(radius,.001);
       float bands=sin(16.*n.y+5.*sin(n.x*9.+stamp*2.5)+stamp*3.);
       float d=radius+.026*bands;
       float core=1.-smoothstep(.15,1.6+stage*.18,radius);
       float ramp=fract(.99*stamp+2.*flux);
       float pulse=1.-smoothstep(.018,.12,abs(d-(2.35-1.8*ramp)));
       float spread=.1+wave*(3.35+stage*.66);
       float outer=1.-smoothstep(.017,.14,abs(d-spread));
       float trail=smoothstep(-.64,.0,d-spread)*(1.-smoothstep(.0,.1,d-spread));
       float inner=1.-smoothstep(.015,.071,abs(d-spread*.79));
       float burst=1.-smoothstep(.26,1.,wave);
       float light=(pulse*sin(ramp*3.1416)*.69+core*.66)*flux;
       float ripples=burst*(.76*outer+.42*inner+(.21+.11*bands)*trail);
       vec3 tint=mix(hue,vec3(1.),.29*core+.61*outer);
       gl_FragColor=vec4(tint,clamp(light+ripples,.0,.89));
       #include <colorspace_fragment>
     }`);
  const blades=new T.BufferGeometry(),knots=[],strip=[];
  for(let j=0;j<19;j++)for(let i=0;i<=16;i++){
    const k=knots.length/3;
    knots.push(-1,i/16,j,1,i/16,j);
    if(i)strip.push(k-2,k-1,k,k-1,k+1,k)
  }
  blades.setAttribute('position',new T.Float32BufferAttribute(knots,3));blades.setIndex(strip);
  energySheet(blades,
    `varying vec3 grade;
     void main(){
       float u=position.y, j=position.z, edge=position.x;
       float phase=fract(.618034*j+stamp*(.69+.26*flux));
       float crest=sin(phase*3.14159);
       float impulse=1.-smoothstep(.02,.97,wave);
       float amp=max(flux,impulse);
       float kind=mod(j,3.);
       float offset=j*2.39996;
       float a=offset+stamp*.63+u*(.63+.57*kind)+.143*sin(8.*u+phase*6.28+j);
       float cut=sin(3.14159*u);
       a+=edge*(.25-.073*kind)*cut;
       float radius=(.39+.225*kind+.28*cut+.09*sin(u*9.-stamp*7.+j));
       radius*=.81+.17*amp+.1*stage+.55*impulse;
       radius*=1.-.27*pow(u,4.);
       float altitude=(.3+.74*crest+.26*impulse)*amp;
       float height=.02+phase*.51+u*altitude*(1.54+.32*stage+.62*sin(j*4.6));
       vec3 p=vec3(sin(a)*radius,height,cos(a)*radius);
       float nearFace=smoothstep(.05,.68,p.z)*(1.-smoothstep(.18,.58,abs(p.x)));
       grade=vec3(edge,(.6+.4*kind)*amp*crest*(1.-.85*nearFace),cut);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    `varying vec3 grade;
     void main(){
       float edge=smoothstep(.45,.91,grade.x);
       float width=.5+.5*grade.x;
       vec3 tint=mix(hue*.73,vec3(1.),.25*grade.z+.64*edge);
       gl_FragColor=vec4(tint,grade.y*sqrt(max(.0,grade.z))*(.13+.27*width+.31*edge));
       #include <colorspace_fragment>
     }`);
  const paths=8,steps=13,wire=new T.BufferGeometry(),stream=[],uvs=[];
  const points=new T.BufferAttribute(new Float32Array(paths*(steps+1)*6),3).setUsage(T.DynamicDrawUsage);
  for(let j=0;j<paths;j++)for(let i=0;i<=steps;i++){
    const k=(j*(steps+1)+i)*2;
    uvs.push(-1,i/steps,1,i/steps);
    if(i)stream.push(k-2,k-1,k,k-1,k+1,k)
  }
  wire.setAttribute('position',points);wire.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));wire.setIndex(stream);
  const arcs=energySheet(wire,
    `varying vec2 line;
     void main(){
       line=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    `varying vec2 line;
     void main(){
       float core=1.-smoothstep(.14,.55,abs(line.x));
       float opacity=max(smoothstep(.28,1.,flux),1.-smoothstep(.31,1.,wave));
       gl_FragColor=vec4(mix(hue,vec3(1.),core),opacity*(.71+.29*core)*(1.-pow(abs(line.x),4.)));
       #include <colorspace_fragment>
     }`);
  const rubble=new T.InstancedMesh(new T.OctahedronGeometry(1,0),
    new T.MeshLambertMaterial({flatShading:true}),28);
  for(let i=0;i<rubble.count;i++)rubble.setColorAt(i,unitColor([0x866148,0x594747,0xb6a293,0x71695e][i%4]));
  rubble.frustumCulled=false;field.add(rubble);
  const nextHue=new T.Color();
  function pressure(t,form,flex,flash,grounded){
    field.visible=flex>.014||flash>0;
    if(!field.visible)return;
    const lift=curve(sat(flex*2.8)),burst=1-flash;
    const strength=lift*(.39+.61*flex);
    const targetStage=min(3,form+1);
    nextHue.setHex(palettes[targetStage][3]);
    force.hue.value.copy(colors[3]).lerp(nextHue,lift*(1-flash));
    force.stamp.value=t;force.flux.value=strength;force.wave.value=burst;
    force.stage.value=mix(form,targetStage,lift*(1-flash));
    floorRing.position.y=grounded?.073:.32;
    arcs.visible=strength>.28||flash>.05;
    if(arcs.visible){
      const count=min(paths,2+Math.ceil(force.stage.value*2));
      wire.setDrawRange(0,count*steps*6);
      for(let j=0;j<count;j++){
        const a=j*2.399+t*(1.07+.19*(j%3)),r=.48+.18*(j%3)+.49*flash;
        const profile=.58+.42*sin(9*t+j*4.24);
        const reach=.47+.41*(j%2)+.37*strength;
        for(let i=0;i<=steps;i++){
          const u=i/steps,s=sin(u*PI),w=s*(.022+.013*form)*profile;
          const phase=a+.69*u+.13*sin(i*2.3+t*13.1+j);
          const len=r+.095*s*sin(t*14.7+i*8.38+j*6.8);
          const x=len*sin(phase),z=len*cos(phase);
          const y=.17+.47*(j%4)+reach*u+.046*sin(i*2.86+21*t);
          const k=((steps+1)*j+i)*2,dx=w*cos(a),dz=w*sin(a);
          points.setXYZ(k,x-dx,y-w*.41,z+dz);points.setXYZ(k+1,x+dx,y+w*.41,z-dz)
        }
      }
      points.needsUpdate=true;
    }
    rubble.visible=grounded;
    if(grounded){
      for(let i=0;i<rubble.count;i++){
        const a=i*2.399+t*.68;
        const d=.64+.19*(i%7)+.09*sin(t*4+i);
        const r=d+.53*(1-lift)+(flash>0?burst*(2.8+.37*(i%3)):0);
        const u=(i*.618+t*.58)%1;
        const rise=lift*(.15+.14*(i%6))*sin(u*PI);
        const forceUp=flash>0?max(0,.44+burst*(3+.35*(i%4))-5.2*burst*burst):0;
        scratch.position.set(r*sin(a),.04+max(rise,forceUp),r*cos(a));
        scratch.scale.set(.049,.038,.064).multiplyScalar((.57+.16*(i%5))*max(lift*sin(u*PI),curve(flash)));
        scratch.rotation.set(4*t+i,.6*i,t*3.1);
        scratch.updateMatrix();rubble.setMatrixAt(i,scratch.matrix)
      }
      rubble.instanceMatrix.needsUpdate=true
    }
  }
  let phase=0,run=0,air=0,fly=0,blast=0,prev=-1,flash=0,clock=0;
  let gait=0, gatherPose=0, orb=0, flex=0, twist=0, previousYaw=0, turn=0;
  let lean=0, touchdown=0, falling=false, gaitClock=0;
  function update(dt,state={}) {
    const form=min(3,max(0,state.form|0)), speed=sat(state.speed??(state.moving?1:0));
    clock=state.time??(clock+dt);
    const t=clock, smooth=1-Math.exp(-dt*12);
    if(form!==prev){
      for(let i=0;i<4;i++) colors[i].setHex(palettes[form][i]);
      uniforms.power.value=form/3;
      glow.color.copy(colors[3]);
      streamMaterial.color.copy(colors[3]);
      flash=prev>=0&&form>prev?1:0;
      prev=form;
    }
    flash=max(0,flash-1.38*dt);
    const damp=rate=>1-Math.exp(-rate*dt);
    const attack=sat(state.attack||0), hold=sat(state.charge||0), power=sat(state.powerUp||0);
    const yaw=root.rotation.y,change=yaw-previousYaw;
    turn=mix(turn,dt?sat(.5+Math.atan2(sin(change),cos(change))/(dt*12))*2-1:0,damp(8));
    previousYaw=yaw;
    run=mix(run,speed,smooth);
    fly=mix(fly,state.flying?1:0,damp(state.flying?6.7:10));
    air=mix(air,state.grounded===false&&!state.flying?1:0,damp(10));
    const airborne=sat(air+fly);
    if(falling&&state.grounded)touchdown=1;
    falling=state.grounded===false;
    touchdown=max(0,touchdown-dt*4.1);
    const land=sin(touchdown*PI)*touchdown;
    const recoil=max(0,attack-.64)*2.78;
    const firing=!!state.beamTarget;
    blast=mix(blast,firing?1:curve(sat(attack*3.45)),damp(firing?23:attack>.3?38:17));
    gatherPose=mix(gatherPose,hold>0?1:0,damp(attack?34:14));
    const windup=(firing?1:gatherPose)*(1-blast), action=sat(blast+windup);
    orb=mix(orb,hold,damp(attack?6:11));
    flex=mix(flex,power,damp(13));
    const compression=curve(sat((flex-.48)*2.15));
    const strong=curve(sat(flex*2.5))*(1-action)*(1-.71*flash);
    const surge=curve(flash);
    uniforms.power.value=sat(form/3+.85*flex+.7*surge);
    pressure(t,form,flex*(1-action),flash,state.grounded!==false&&!state.flying);
    const brace=sat(action+.77*strong);
    const motion=1-airborne;
    gait=mix(gait,min(10,Math.abs(state.gaitSpeed??(speed*5.1))),damp(19));
    const stride=curve(sat(gait/1.3));
    const sprint=curve(sat((gait-1.8)/2.42));
    const cadence=.76+.76*sat(gait/4.4)+.29*sat((gait-4.4)/5.6);
    const duty=min(.618,.68*cadence/max(.1,gait));
    const travel=min(.695,gait*duty/cadence);
    gaitClock=(gaitClock+dt*cadence*stride*motion)%1;
    phase=gaitClock*PI*2;
    const moving=stride*motion*(1-brace*.93),rest=(1-stride)*(1-brace)*motion;
    const rock=cos(phase-PI*duty+.64)*moving, breathe=sin(t*3.5);
    const support=cos(phase-PI*duty);
    const bounce=mix(.017,-.043,sprint)*cos(phase*2-2*PI*duty);
    lean=mix(lean,fly*(.12+1.04*run)*(1-.87*brace),damp(9.4));
    twist=mix(twist,-1.07*windup+.055*blast,damp(firing?35:22));
    hips.position.set(.031*support*moving-.041*windup,
      .837+(.036*fly*sin(t*3.7))+(bounce-.033)*moving-.14*windup-.072*blast
      -(.081+.077*compression)*strong-.08*land+.006*flex*sin(t*26),.064*windup+.026*recoil);
    hips.rotation.set(-lean,.094*rock-.115*rest-.18*windup,
      .032*support*moving+.021*rest+.22*turn*lean);
    invHips.copy(hips.quaternion).invert();
    body.position.y=.006*breathe+.008*flex*sin(t*37);
    const incline=.048*rest+(.091+.182*sprint)*moving+.12*windup+.087*air+.15*land;
    const aimIncline=sat(.5+(state.pitch||0)*.37)-.5;
    body.rotation.set(-incline+.091*recoil-(.102+aimIncline)*blast-.19*strong+.21*surge,
      -.295*rock+.222*rest+twist,.013*sin(t*1.7)-.048*support*moving-.068*rest-.135*windup+.115*turn*moving);
    head.rotation.set(.78*incline+.79*lean+.026*sin(t*2.1)-.15*strong+.18*surge-aimIncline*blast,
      .166*rock+.079*sin(t*1.35)*rest-.1*rest-.87*twist+.166*turn,.017*breathe+.074*rest+.085*windup);
    const blink=sat(1-Math.abs((t+.7)%3.9-1.95)*16);
    eyes.scale.y=1-.96*blink;
    eyes.position.y=-.029*blink;
    hair.scale.set(1+.034*form,1+form*.061+.02*run+.05*flash+.106*flex,1+.083*form+.036*run);
    hair.rotation.x=.049*run+.018*breathe+.019*form*sin(t*7)+.08*flex;
    const throwRatio=action>.002?blast/action:0;
    if(action>.001){
      if(firing){
        body.worldToLocal(aimDir.copy(state.beamTarget));
        aimDir.y-=.438;aimDir.normalize();
        // Avoid hyperextending the shoulders during an abrupt camera turn.
        aimDir.z=min(-.19,aimDir.z);aimDir.normalize()
      }else aimDir.copy(forward);
      aimQ.setFromUnitVectors(forward,aimDir)
    }
    for(const {s,arm,elbow,palm,fingers,thigh,knee,shoe} of limbs){
      // Constant backward travel during support cancels the player's forward
      // motion. Recover the ankle in a high arc and roll from heel to toe.
      const cycle=(gaitClock+(s===1?0:.5))%1;
      const planted=cycle<duty, u=planted?cycle/duty:(cycle-duty)/(1-duty);
      const heel=.18+.056*(1-sprint), toe=.37+.38*sprint;
      let z, lift=0, pitch;
      if(planted){
        z=travel*(u-.418);
        pitch=heel*(1-curve(sat(u*3.4)))-toe*curve(sat((u-.58)/.42));
      }else{
        z=travel*(.582-curve(sat((u-.133)/.74))+.143*sin(u*2*PI));
        lift=(.089+.196*sprint)*sin(PI*u)*(1+.36*cos(PI*u));
        pitch=mix(-toe,heel,curve(sat((u-.236)/.65)))-.32*sprint*sin(PI*u);
      }
      const plant=stride*(1-brace);
      pitch*=plant;
      const ankle=.116*cos(pitch)+max(.087*sin(pitch),-.203*sin(pitch));
      target.set(s*(.145-.063*plant+.156*brace),ankle+lift*plant,
        z*plant+s*(.11*(1-stride)*(1-brace)+.222*action+.076*strong));
      target.sub(hips.position).applyQuaternion(invHips);
      pole.set(s*(.088+.354*brace),0,-1).applyQuaternion(invHips);
      tipQ.setFromEuler(angles.set(pitch,-s*(.113-.072*plant+.25*brace),0,'YXZ')).premultiply(invHips);
      const hover=s===1?.59:.094;
      thigh.rotation.set(hover+.063*breathe+.081*fly*run,0,s*.147);
      knee.rotation.set(-.27-hover*.86,0,0);
      shoe.rotation.set(-.46-.16*run,0,-s*.092);
      solve(thigh,knee,shoe,1-airborne);
      const swing=s*cos(phase-PI*duty+1.04);
      const amplitude=.47+.46*sprint;
      arm.rotation.order='YXZ';
      arm.rotation.set(
        mix(-.126-.03*breathe-.196*s*rest+(-amplitude*swing-.316*sprint)*moving-.53*air-.52*fly+.42*fly*run,-.52-.39*compression,strong),
        s*(.134*moving+.119*strong),
        s*(.156+.03*breathe+.276*air+.34*fly+.28*flash+(.079+.094*s)*rest+
          .064*(1+swing)*moving+.273*strong));
      elbow.rotation.set(mix(.24+moving*(.29+.699*sprint-.21*swing)+.24*fly+.074*(1+s)*rest,1.48+.38*compression,strong),0,0);
      palm.rotation.set(.07*strong,0,-s*.068*strong);
      fingers.rotation.z=-s*(1.26-.86*windup-1.31*blast+.24*strong);
      if(action>.001){
        const gap=.151+.055*orb;
        const reach=.464-.038*recoil;
        thrust.set(s*.137,0,-reach).applyQuaternion(aimQ);
        thrust.y+=.438;
        target.set(.036+s*gap,.19+s*.048,-.257).lerp(thrust,throwRatio);
        pole.set(s*.91,-.74,.72);
        tipQ.setFromEuler(angles.set(1.5-s*.16,-s*.36,s*.12,'YXZ'));
        thrustQ.setFromEuler(angles.set(1.57,-s*.61,s*.104,'YXZ')).premultiply(aimQ);
        tipQ.slerp(thrustQ,throwRatio);
        solve(arm,elbow,palm,action);
      }
    }
    alignCharge();
    for(const tail of tails)tail(dt,sat(.82*run+.27*fly+.08*form+.43*action+.86*flex),
      lean+incline,turn,flex);
    charge.visible=action>.23;
    shell.color.copy(colors[3]).lerp(blue,firing?1:curve(sat(.41*windup+orb)));
    circles.color.copy(shell.color);
    charge.scale.setScalar((.54+.8*orb+.64*blast-.27*blast*orb+.047*sin(t*25))*action);
    charge.rotation.z=t*9;
    gather.count=windup>.02?Math.ceil(23*windup):0;
    gather.visible=gather.count>0;
    for(let i=0;i<gather.count;i++){
      const a=i*2.399+t*2.1,u=1-(i*.618+t*(1.52+.75*orb))%1;
      scratch.position.set(cos(a),sin(a),-1.12+.31*(i%6)).normalize();
      scratch.quaternion.setFromUnitVectors(down,scratch.position);
      scratch.position.multiplyScalar(.121+.492*u*u).add(charge.position);
      scratch.scale.set(.007,.086,.007).multiplyScalar(sin(u*PI)*windup);
      scratch.updateMatrix();
      gather.setMatrixAt(i,scratch.matrix);
    }
    gather.instanceMatrix.needsUpdate=true;
    sparks.count=min(36,form*9+(flash>0?6:0)+Math.round(24*flex));
    sparks.visible=sparks.count>0;
    for(let i=0;i<sparks.count;i++){
      const a=i*2.398+t*.92;
      const u=(t*(.64+.04*(i%7))+.618*i)%1;
      const r=.38+.068*(i%5)+.5*flash+.26*flex;
      scratch.position.set(r*sin(a),u*(2.28+.78*flex),r*cos(a));
      scratch.scale.set(.014,.044+.023*(i%3),.014).multiplyScalar(sin(PI*u));
      scratch.rotation.set(.19*sin(a),a,-.25*cos(a));
      scratch.updateMatrix();
      sparks.setMatrixAt(i,scratch.matrix);
    }
    sparks.instanceMatrix.needsUpdate=true;
    aura.visible=form>0||flex>.08;
    for(let i=0;i<flare.length;i++){
      const f=flare[i],u=(t*1.26+.618*i)%1;
      f.visible=i<max(form*3,Math.ceil(9*flex));
      f.rotation.y=t*1.54+i*2.399+flex*1.72;
      f.position.y=.014+.84*u;
      const w=.67+.21*sin(u*PI)+.14*form+.55*flash+.48*flex;
      f.scale.set(w,(.18+.196*form+.52*flex)*sin(u*PI),w);
    }
    for(const {fin,s,i} of wings){
      fin.visible=form>=2&&(i===0||form===3);
      fin.rotation.y=-s*(.38*run+.18*sin(t*4.4+i*.6));
      fin.rotation.z=s*(.088*breathe+.31*flash);
      fin.scale.setScalar((.27*form+.24)+.144*fly);
    }
  }
  update(0);
  return {root,update,beamOrigin};
}
