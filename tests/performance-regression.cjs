const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
const box={console,window:{},performance,Float64Array,Int32Array};
vm.createContext(box);
const source=fs.readFileSync(path.join(root,'model.js'),'utf8');
// Expose the private query only inside this test VM.
vm.runInContext(source.replace('function outdoorPath(mapId,from,to,opts){','window.__pathStandQuery=pathStandQuery;\n  function outdoorPath(mapId,from,to,opts){'),box);
const F=box.window.FarmModel, query=box.window.__pathStandQuery;
let count=0;
F.registerBeds(id=>id==='garden'?[[3.5,4.5,1.25,2]]:[]);
for(const [id,m] of Object.entries(F.MAPS)){
  const stand=query(id);
  for(let y=0;y<m.h*48;y+=17)for(let x=0;x<m.w*48;x+=19){
    for(const r of [0,10,24]){assert.equal(stand(x,y,r),F.canStand(id,x,y,r),id+' '+x+','+y+' r='+r);count++;}
  }
}
const m=F.MAPS.garden, before=query('garden'), obj={x:4,y:4,w:1,h:1};
m.solids.push(obj);const after=query('garden');
assert.equal(after(4.5*48,4.5*48),F.canStand('garden',4.5*48,4.5*48));
m.solids.pop();
assert.equal(before(4.5*48,4.5*48),query('garden')(4.5*48,4.5*48));
console.log('Collision parity:',count,'checks');
// Test projected draw bounds and exact clipping of perspective source columns.
for(const f of ['renderer.js','renderer-b.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),box);
const renderer=Object.create(box.window.WorldRenderer.prototype);
Object.assign(renderer,{bOutdoor:true,bView:{x:800,y:800,ox:400,oy:300,zoom:1,pitch:.69,focal:2700},width:800,height:600,presentation:{perspective:true,quality:'standard'}});
assert.equal(renderer.effectVisible({kind:'warning',x:800,y:800,radius:100}),true);
assert.equal(renderer.effectVisible({kind:'warning',x:-5000,y:800,radius:100}),false);
assert.equal(renderer.effectVisible({kind:'warning',x:1300,y:800,radius:300}),true);
let strips=0,cropped=0;
renderer.floorImage({drawImage:(img,sx,sy,sw,sh,dx,dy,dw,dh)=>{
  assert.ok(sx>=0&&sw>0&&sx+sw<=img.width);assert.ok(dw>0&&dh>0);
  if(sw<img.width)cropped++;strips++;
}},{width:960,height:960},{w:40,h:40});
assert.ok(strips>0&&cropped===strips);
console.log('Perspective source crop:',strips,'strips');
