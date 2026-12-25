/* 原创配乐与音效。首次鼠标、触摸或键盘输入时调用 unlock()。
 * scene('room' | 'campus') 切换环境，cue(name, level) 触发短音效。
 * 全部使用 Web Audio 实时合成，无外部请求，也可从 file:// 启动。
 */
function createAudio() {
  let ctx, master, ambience, noise, echo, timer, nextPhrase=0;
  let enabled=true, location='room';
  const last=new Map();
  const rand=(lo,hi)=>lo+(hi-lo)*Math.random();
  const hz=key=>440*Math.pow(2,(key-69)/12);
  const audible=()=>enabled&&!document.hidden;
  const gain=(volume,destination)=>{
    const node=ctx.createGain();
    node.gain.value=volume;
    node.connect(destination);
    return node;
  };
  function unlock() {
    if(!enabled) return;
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      try { ctx=new Audio({latencyHint:'interactive'}); }
      catch { return; }
      const limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-11;
      limiter.knee.value=8;
      limiter.ratio.value=7;
      limiter.attack.value=.003;
      limiter.release.value=.21;
      limiter.connect(ctx.destination);
      master=gain(0,limiter);
      // Short, damped echoes for the archive and the transformation chimes.
      echo=ctx.createDelay(.5);
      echo.delayTime.value=.247;
      const damp=ctx.createBiquadFilter();
      damp.type='lowpass';
      damp.frequency.value=2350;
      echo.connect(damp);
      damp.connect(gain(.14,master));
      damp.connect(gain(.23,echo));
      noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=rand(-1,1);
      document.addEventListener('visibilitychange',sync);
      sync();
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted') ctx.resume().catch(()=>{});
  }
  function sync() {
    if(!ctx) return;
    const t=ctx.currentTime;
    if(!audible()||location==='room')channel(0,0);
    clearTimeout(timer);
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(audible()?.77:0,t,.018);
    if(ambience){
      const previous=ambience;
      previous.gain.setTargetAtTime(0,t,.145);
      setTimeout(()=>previous.disconnect(),1100);
      ambience=null;
    }
    if(audible()){
      ambience=gain(1,master);
      if(location==='room') ambience.connect(echo);
      timer=setTimeout(background,480);
    }
  }
  function setEnabled(on) {
    if(enabled===!!on) return;
    enabled=!!on;
    sync();
  }
  function scene(name){
    if(name===location||(name!=='campus'&&name!=='room')) return;
    location=name;
    sync();
  }
  function shape(node,bus,t,length,level,attack,pan,hold=0){
    const g=ctx.createGain();
    node.connect(g);
    if(pan&&ctx.createStereoPanner){
      const stereo=ctx.createStereoPanner();
      stereo.pan.value=pan;
      g.connect(stereo);
      stereo.connect(bus);
    } else g.connect(bus);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(level,t+attack);
    if(hold) g.gain.linearRampToValueAtTime(level*.78,t+attack+hold);
    g.gain.exponentialRampToValueAtTime(.00003,t+length);
    g.gain.linearRampToValueAtTime(0,t+length+.01);
    return g;
  }
  function voice(bus,t,f,end,length,level,type='sine',attack=.007,pan=0,hold=0){
    const osc=ctx.createOscillator();
    osc.type=type;
    osc.frequency.setValueAtTime(f,t);
    if(f!==end) osc.frequency.exponentialRampToValueAtTime(end,t+length*.8);
    shape(osc,bus,t,length,level,attack,pan,hold);
    osc.start(t);
    osc.stop(t+length+.018);
    return osc.frequency;
  }
  function air(bus,t,f,end,length,level,attack=.012,pan=0,q=1.1){
    const grains=ctx.createBufferSource();
    grains.buffer=noise;
    grains.loop=true;
    const filter=ctx.createBiquadFilter();
    filter.type='bandpass';
    filter.Q.value=q;
    filter.frequency.setValueAtTime(f,t);
    filter.frequency.exponentialRampToValueAtTime(end,t+length*.77);
    grains.connect(filter);
    shape(filter,bus,t,length,level,attack,pan,length*.14);
    grains.start(t,rand(0,2.9));
    grains.stop(t+length+.018);
  }
  function bell(bus,t,key,level,pan=0){
    const f=hz(key);
    voice(bus,t,f,f,1.64,level,'sine',.011,pan);
    voice(bus,t,2.014*f,2.006*f,.91,level*.33,'sine',.005,pan);
    voice(bus,t,3.89*f,3.91*f,.46,level*.088,'sine',.003,pan);
  }
  function piano(t,key,level){
    const f=hz(key), pan=(key-63)/85;
    voice(ambience,t,f,f,2.94,level,'sine',.009,pan);
    voice(ambience,t,f*1.003,f*1.001,2.4,level*.38,'triangle',.016,pan+.1);
    voice(ambience,t,f*2.002,f*2,1.32,level*.23,'sine',.004,pan);
    voice(ambience,t,f*3.008,f*3,.42,level*.095,'sine',.004,pan);
  }
  // Original pentatonic phrases with a little space left between them.
  const phrases=[
    [50,57,62,66,69,76,73,69],
    [47,54,62,66,73,69,66,64],
    [43,50,59,62,69,71,74,78],
    [45,52,61,64,71,69,66,62]
  ];
  function background(){
    if(!ambience||!audible()) return;
    const t=ctx.currentTime+.06;
    if(location==='room'){
      const notes=phrases[nextPhrase++%phrases.length];
      const beats=[0,.41,.83,1.06,1.68,2.48,3.08,3.7];
      notes.forEach((key,i)=>piano(t+beats[i],key,i===0?.072:i===4?.06:.043));
      bell(ambience,t+4.54,notes[7]+12,.024,.26);
      timer=setTimeout(background,rand(10900,14300));
    } else {
      // A breeze with short calls on alternating sides of the listener.
      const pan=rand(-.76,.76), f=rand(1690,2450);
      air(ambience,t,420,1350,7.2,.067,1.77,-pan,.59);
      air(ambience,t+.68,1500,660,6.4,.037,1.96,pan,.77);
      if(Math.random()>.18){
        const start=t+rand(.36,1.76);
        const count=2+Math.floor(rand(0,3));
        for(let i=0;i<count;i++){
          const a=start+i*.16, base=f*(1+.105*Math.sin(i*1.84));
          const chirp=voice(ambience,a,base,base,.135,.022,'sine',.027,pan,.036);
          chirp.exponentialRampToValueAtTime(base*1.29,a+.054);
          chirp.exponentialRampToValueAtTime(base*.94,a+.126);
        }
        voice(ambience,start+.91,f*1.18,f*.83,.29,.011,'sine',.02,-pan,.067);
      }
      timer=setTimeout(background,rand(4100,6200));
    }
  }
  function cue(name,level=0){
    if(!ctx||!audible()) return;
    const t=ctx.currentTime+.008, k=Math.max(0,Math.min(3,level|0));
    const gap={blast:.086,beam:.28,bolt:.062,discover:.61,form:.11,enter:.45}[name]||.036;
    if(t-(last.get(name)??-1)<gap) return;
    last.set(name,t);
    const run=(notes,step,amp,delay=0)=>notes.forEach((key,i)=>
      bell(master,t+delay+i*step,key,amp,Math.sin(i*2.3)*.21));
    switch(name){
      case 'click':
        voice(master,t,863,625,.078,.068);
        break;
      case 'discover':
        run([78,81],.093,.052);
        break;
      case 'enter':
        air(master,t,380,3100,1.75,.18,.54);
        voice(master,t,99,397,1.22,.076,'sine',.34);
        run([62,69,74,78,83,88],.129,.069,.1);
        break;
      case 'form':
        if(!k) {run([78,74,69],.074,.05);break;}
        // A fast pressure drop under the first crest, then a much softer
        // outward crackle and a pitched tail keyed to the new form.
        voice(master,t,156+13*k,39+k*2,.96,.208,'sine',.006,0,.089);
        voice(master,t+.007,178,83,1.18,.093,'triangle',.014,0,.18);
        air(master,t,1140,95,1.38,.51,.015,0,.47);
        air(master,t+.071,265,2550,.84,.213,.14,.09,.95);
        for(let i=0;i<1+k;i++){
          air(master,t+.037+i*.076,3300+i*170,770,.132,.135,.003,i%2?.43:-.43,.83)
        }
        run([[57,69,76],[59,71,78],[62,74,81]][k-1],.092,.043,.127);
        break;
      case 'bolt':
        voice(master,t,670+53*k,94,.247,.118,'triangle',.003);
        voice(master,t,182,69,.177,.112);
        air(master,t,2280,420,.18,.175);
        break;
      case 'beam':
        voice(master,t,176,660,.21,.089,'sine',.081);
        voice(master,t+.082,225,51,1.04,.132,'triangle',.021,0,.272);
        voice(master,t+.078,395,100,.87,.079,'sine',.028,.16,.172);
        air(master,t+.076,2600,260,1.09,.28,.042);
        break;
      case 'blast':
        voice(master,t,141,39,.59,.226,'sine',.004);
        air(master,t,1400,105,.633,.39,.005,0,.59);
        air(master,t+.067,270,65,1.06,.49,.047,-.18,.7);
        air(master,t+.14,3400,510,.46,.096,.011,.17);
        break;
      case 'restore':
        run([57,62,66,69,74,81],.082,.06);
        air(master,t,440,2100,.81,.091,.28);
        break;
      case 'fly':
        air(master,t,275,1800,.64,.195,.092);
        voice(master,t,116,462,.49,.073,'sine',.04);
        break;
      case 'land':
        voice(master,t,141,52,.26,.133);
        air(master,t,661,128,.25,.18);
        break;
    }
  }
  // Start the sustained sources only while a skill is held. Release their
  // buses after the short tail so idle play never processes a silent filter.
  let bank;
  function channel(charge,power){
    if(!ctx)return;
    const t=ctx.currentTime;
    if(!audible()||(!charge&&!power)){
      if(!bank)return;
      bank.bus.gain.setTargetAtTime(0,t,.023);
      for(const node of bank.sources)node.stop(t+.16);
      const old=bank;
      old.sources[0].onended=()=>old.bus.disconnect();
      bank=null;return
    }
    if(!bank){
      const bus=gain(0,master),pitched=gain(0,bus),rumble=gain(0,bus),wind=gain(0,bus);
      const base=ctx.createOscillator(),sub=ctx.createOscillator();
      base.type='triangle';base.connect(pitched);
      sub.type='sine';sub.connect(rumble);
      const gust=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
      gust.buffer=noise;gust.loop=true;filter.type='bandpass';filter.Q.value=.83;
      gust.connect(filter);filter.connect(wind);
      const sources=[base,sub,gust];
      for(const node of sources)node.start(t);
      bus.gain.setTargetAtTime(1,t,.047);
      bank={sources,bus,base,sub,filter,pitched,rumble,wind,previous:2}
    }
    const strength=Math.max(charge,power),progress=charge?-charge:power;
    if(Math.abs(progress-bank.previous)<.002)return;
    bank.previous=progress;
    bank.base.frequency.setTargetAtTime(charge?124+289*charge:69+89*power,t,.043);
    bank.sub.frequency.setTargetAtTime(charge?66+25*charge:71-24*power,t,.067);
    bank.filter.frequency.setTargetAtTime(charge?780+1180*charge:177+633*power*power,t,.063);
    bank.pitched.gain.setTargetAtTime(.018+strength*.062,t,.046);
    bank.rumble.gain.setTargetAtTime(.016+.095*power+.041*charge,t,.058);
    bank.wind.gain.setTargetAtTime(.049+.284*power+.081*charge,t,.062);
  }
  return {unlock,setEnabled,scene,cue,channel};
}
