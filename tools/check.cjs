// Run after building the game and recording the browser tests.
// Ensures that the distributed HTML uses exactly the reviewed sources.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),zlib=require('node:zlib');
process.chdir(path.resolve(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8'),data=f=>JSON.parse(read('tools/'+f+'.json'));
const entry=read('index.html'),standalone=read('春日入卷.html');
assert.doesNotMatch(standalone,/<script src=|<link rel="stylesheet"/);
const sources=[...entry.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>read(m[1]));
assert.ok(standalone.includes(read('game.css'))&&standalone.includes(read('vendor/LICENSE-three.txt')));
const payload=standalone.match(/atob\("([A-Za-z0-9+/=]+)"\)/);
assert.ok(payload);
const unpacked=zlib.gunzipSync(Buffer.from(payload[1],'base64')).toString('utf8');
assert.ok(unpacked===sources.join('\n;\n'),'Rebuild standalone HTML after editing source files');
require('node:vm').createScript(unpacked);
console.log('offline sources',sources.length,'size',Buffer.byteLength(standalone));
console.log('Historical garden comparison (triangles, calls and milliseconds)');
const before=data('old-bench').bench,after=data('new-bench').bench,paired=data('paired');
const builds=Object.keys(paired);
assert.equal(builds.length,2);
const med=a=>{assert.equal(a.length,10);const m=a.slice().sort((x,y)=>x-y);return ((m[4]+m[5])/2).toFixed(2)};
for(const k of ['archive','gate','pond','overhead']){
 console.log(k,before[k].tri,after[k].tri,before[k].calls,after[k].calls,...builds.map(b=>med(paired[b][k])))
}
console.log('Academy comparison (before and after, milliseconds)');
const academy=data('academy-paired'), versions=Object.keys(academy);
assert.equal(versions.length,2);
for(const k of ['archive','gate','pond','overhead','academies','court']){
 console.log(k,...versions.map(b=>med(academy[b][k])))
}
console.log('Southern buildings comparison (before and after, milliseconds)');
const south=data('south-paired'), files=Object.keys(south);
assert.equal(files.length,2);
for(const k of ['archive','gate','pond','overhead','engineering','medicine','h2']){
 console.log(k,...files.map(f=>med(south[f][k])))
}
const water=data('water-after');
assert.equal(water.length,4);
for(const test of water)assert.ok(test.peak<288*86*.01,'Inspect low lake views for abrupt pixel changes');
assert.equal(after.patches.length,6);
for(const test of after.patches)assert.ok(test.changed/test.samples<.001,'Inspect high-altitude road and lake views');
console.log('PASS');
