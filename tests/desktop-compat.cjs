'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const U=require('../windows/updater.cjs');
function fixture(t){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'finny-'));
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
  const root=path.join(tmp,...Array(12).fill('피니의 밭 (저장 경로) #123456789'));
  fs.mkdirSync(root,{recursive:true});
  const link=path.join(tmp,'외장 드라이브');
  fs.symlinkSync(root,link,process.platform==='win32'?'junction':'dir');
  const bundleDir=path.join(link,'game'),dataDir=path.join(root,'updates');
  fs.mkdirSync(bundleDir);fs.mkdirSync(dataDir);
  const raw={'index.html':'<script src="windows/desktop-gpu.js?v=1"></script><script src="game.js?v=2"></script>',
    'game.js':'window.loaded=true;','windows/desktop-gpu.js':'window.pc=true;'};
  const hash=key=>U.gitBlobSha(Buffer.from(raw[key]));
  const files={};
  for(const [key,val] of Object.entries(raw)){
    const name=U.gamePath(key);
    fs.writeFileSync(path.join(bundleDir,name),key==='index.html'?U.transformIndex(Buffer.from(val)):val);
    files[name]=hash(key);
  }
  const bundleManifest={commit:'a'.repeat(40),date:'2026-01-01',files};
  const opts={bundleDir,dataDir,bundleManifest};
  const next='b'.repeat(40);
  const fetchImpl=async url=>{
    if(url.includes('/commits/'))return Response.json({sha:next,commit:{committer:{date:'2026-01-02'}}});
    if(url.includes('/git/trees/'))return Response.json({tree:Object.keys(raw).map(path=>({path,type:'blob',sha:hash(path),size:raw[path].length}))});
    return new Response(raw[url.split(next+'/')[1]]||'',{status:200});
  };
  return {opts,raw,fetchImpl};
}
test('Long Unicode paths and linked installation roots survive offline update checks',async t=>{
  const {opts}=fixture(t);
  const result=await U.check({...opts,fetchImpl:async()=>{throw Error('offline');}});
  assert.equal(result.status,'skipped');
  assert.equal(U.resolve(opts).source,'bundle');
});
test('Incomplete cached update falls back to the installed game',async t=>{
  const {opts,fetchImpl}=fixture(t);
  assert.equal((await U.check({...opts,fetchImpl})).status,'updated');
  const version=U.resolve(opts);assert.equal(version.source,'update');
  fs.unlinkSync(path.join(version.root,'game.js'));
  assert.equal(U.resolve(opts).source,'bundle');
});
test('Local corruption is not copied to the next release',async t=>{
  const {opts,fetchImpl,raw}=fixture(t);
  fs.writeFileSync(path.join(opts.bundleDir,'game.js'),'bad');
  assert.equal((await U.check({...opts,fetchImpl})).status,'updated');
  assert.equal(fs.readFileSync(path.join(U.resolve(opts).root,'game.js'),'utf8'),raw['game.js']);
});
test('Interrupted download never replaces the previous game',async t=>{
  const {opts,fetchImpl,raw}=fixture(t);
  raw['game.js']='new version';
  const res=await U.check({...opts,fetchImpl:url=>url.endsWith('/game.js')?Promise.reject(Error('offline')):fetchImpl(url)});
  assert.equal(res.status,'skipped');
  assert.equal(U.resolve(opts).source,'bundle');
  assert(!fs.readdirSync(opts.dataDir).some(n=>n.endsWith('.tmp')));
});
test('A damaged entry point or a missing referenced script cannot activate',async t=>{
  const {opts,fetchImpl,raw}=fixture(t);
  assert.equal((await U.check({...opts,fetchImpl})).status,'updated');
  const active=U.resolve(opts);
  fs.writeFileSync(path.join(active.root,'index.html'),'partial');
  assert.equal(U.resolve(opts).source,'bundle');
  raw['index.html']+='<script src="absent.js?v=3"></script>';
  assert.equal((await U.check({...opts,fetchImpl})).status,'skipped');
  assert.equal(U.resolve(opts).source,'bundle');
});
