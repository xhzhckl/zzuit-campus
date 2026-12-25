const {spawn} = require('node:child_process');
const fs=require('fs'),path=require('path'),os=require('os'),url=require('url');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function run(callback,filename='index.html',W=1440,H=900){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'spring-test-'));
 const proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[
 '--headless=new','--enable-unsafe-swiftshader','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-sync','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'
 ],{windowsHide:true,stdio:['ignore','ignore','pipe']});
 proc.stderr.on("data",chunk=>{if(/FATAL/.test(chunk))console.error(String(chunk))});
 try{
 let data;
 for(let i=0;i<120;i++){
 try{const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0].trim(); data=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');if(data)break}catch{}
 await sleep(100);
 }
 if(!data)throw Error("Chrome unavailable");
 const socket=new WebSocket(data.webSocketDebuggerUrl);
 await new Promise(r=>socket.onopen=r);
 let n=0, cbs={};
 socket.onmessage=e=>{const {id,result,method,params,error}=JSON.parse(e.data);if(id&&cbs[id]){cbs[id](result||error);delete cbs[id]}
 if(method==='Runtime.exceptionThrown')console.error(params.exceptionDetails.exception?.description||params);
 if(method==='Runtime.consoleAPICalled')console.log(params.type,...params.args.map(a=>a.value??a.description));
 if(method==='Log.entryAdded'&&params.entry.level==='error')console.log(params.entry.text)};
 const call=(method,params={})=>new Promise(r=>{cbs[++n]=r;socket.send(JSON.stringify({method,params,id:n}))});
 for(const m of ['Runtime.enable','Page.enable','Log.enable'])await call(m);
 await call('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
 const js=async expression=>{const a=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(a.exceptionDetails)throw Error(a.exceptionDetails.exception?.description);return a.result?.value};
 const shot=async (file)=>fs.writeFileSync(file,Buffer.from((await call('Page.captureScreenshot',{format:'jpeg',quality:92})).data,'base64'));
 const key=(code,up=false)=>call('Input.dispatchKeyEvent',{type:up?'keyUp':'keyDown',code,key:code.replace('Key','').replace('Digit','').toLowerCase()});
 const tap=async(code,duration=80)=>{await key(code);await sleep(duration);await key(code,true)};
 await call('Page.navigate',{url:url.pathToFileURL(path.resolve(filename)).href+'#test'});
 for(let i=0;i<100;i++){await sleep(100);if(await js("document.readyState==='complete'&&location.protocol==='file:'"))break;}
 try{await callback({call,js,shot,key,tap,sleep})}finally{socket.send(JSON.stringify({id:++n,method:'Browser.close'}));socket.close();await sleep(400)}
 }finally{proc.kill()}
}
module.exports=run;
if(require.main===module)run(async({shot,sleep})=>{await sleep(1400);await shot(process.argv[3]||'tools/test.jpg')},process.argv[2],+(process.argv[4]||1366),+(process.argv[5]||768)).catch(e=>{console.error(e);process.exitCode=1});
