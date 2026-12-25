const run=require('./test.cjs');
const assert=require('node:assert/strict');
run(async({js,shot,key,tap,sleep,call})=>{
 for(let i=0;i<150;i++){if(await js('!!window.checkGame'))break;await sleep(150)}
 const state=()=>js('checkGame.state');
 const advance=async(n=1)=>js('for(let i=0;i<'+n+';i++)checkGame.frame(1/30);true');
 const capture=async name=>{await sleep(140);await shot('tools/'+name+'.jpg');const s=await state();console.log(name,s.label,s.form,s.gaitSpeed,s.charge,s.broken,s.pos,s.triangles,s.calls)};
 const go=async target=>{await js('checkGame.go('+JSON.stringify(target)+');true');await advance(4)};
 await capture('entry');
 await key('KeyW');await advance(33);await key('KeyW',true);
 await capture('shrink1');await advance(22);await capture('shrink2');await advance(16);await capture('shrink3');
 await advance(93);await capture('arrival');assert.equal((await state()).label,'南门');
 await key('KeyQ');await advance(44);await capture('level1');await advance(90);await key('KeyQ',true);
 assert.equal((await state()).form,3);await capture('level3');
 await key('KeyK');await advance(61);assert.equal((await state()).charge,1);await capture('charge');
 await key('KeyK',true);await capture('release');await advance(50);await capture('destroyed');assert.ok((await state()).damaged);assert.equal((await state()).broken,0);
 await tap('KeyR');await advance();assert.equal((await state()).damaged,0);
 await tap('Digit0');await advance(80);await go(['图书馆',646,490,-.05]);await capture('lib');
 await go(['喷泉',781,775,-.37]);await capture('fountain');
 await go(['秋月塘',840,662.6,.745]);await capture('water');
 await go(['水上高尔夫',1156,571,.69]);await capture('golf');
 await go(['英才广场',395,338,-1.82]);await capture('plaza');
 await go(['山顶亭',496,367,-1.57]);await capture('pavilion');
 await go(['山顶亭',521,367,-1.57]);await capture('pavilionTop');
 await go(['东门桥',986,365,-1.57]);await capture('eastbridge');
 await go(['轩辕黄帝像',785,952,-.21]);await capture('statue');
 await go(['东门',1185,365,1.57]);await capture('east');
 await go(['西门',186,185,-2.09]);await capture('west');
 await go(['北门',649,40,3.14]);await capture('north');
 const dist=await js("(()=>{const bus=checkGame.campus.outside.children.find(c=>c.isGroup&&c.children.length===6&&c.children[0].isGroup);if(!bus)return -1;const initial=bus.position.clone();for(let i=0;i<30;i++)checkGame.frame(1/30);return initial.distanceTo(bus.position)})()");console.log('bus movement',dist);
 await tap('KeyM');await capture('newmap');await tap('KeyM');
 await tap('KeyB');await advance(3);assert.equal((await state()).out,false);console.log('PASS');
},process.argv[2]||'index.html',1280,720).catch(e=>{console.error(e);process.exitCode=1})
