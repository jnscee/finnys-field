// PC world post-processing runs before HUD, dialogue, weather and interaction labels.
(() => {
  'use strict';
  const installed=location.protocol==='finny:';
  if(!installed && new URLSearchParams(location.search).get('preview')!=='windows')return;
  window.FinnyDesktop=true;
  // 구 설치판은 알림을 먼저 붙일 수도 있다. 이미 있는 알림과 나중에 추가된 알림을 모두 처리한다.
  if(installed){
    const watch=()=>{
      const title=document.getElementById('startScreen'),modal=document.getElementById('modal'),loading=document.getElementById('loading');
      const hidden=el=>el?.classList.contains('hidden');
      const ready=()=>document.readyState==='complete' && window.GardenScene && hidden(loading);
      // 슬롯 선택과 지도 준비 중에도 타이틀이 뒤에 남아 있다.
      const idle=()=>ready() && title && !hidden(title) && hidden(modal) && !document.hidden;
      const observer=new MutationObserver(check);
      let timer,box;
      function finish(){
        clearTimeout(timer);
        observer.disconnect();
        window.removeEventListener('load',check);
        document.removeEventListener('visibilitychange',check);
        title?.removeEventListener('pointerdown',manual,true);
      }
      function manual(){
        finish();
        const text=box.querySelector('span');
        if(text)text.textContent='새 버전을 받았습니다. 다시 시작하면 적용됩니다.';
        for(const b of box.querySelectorAll('button'))b.style.display='';
      }
      function check(){
        box ??= document.getElementById('finnyUpdate');
        if(!box)return;
        if(!box.isConnected)return finish();
        // 최소화된 동안에는 자동 재시작을 보류하고, 다시 보일 때 1.2초를 온전히 준다.
        if(document.hidden){clearTimeout(timer);timer=0;return;}
        if(timer){
          if(!idle())manual();
          return;
        }
        if(!ready()){box.style.display='none';return;}
        box.style.display='flex';
        if(!idle())return manual();
        const text=box.querySelector('span');
        if(text)text.textContent='새 버전을 받았습니다. 바로 다시 시작합니다…';
        // 버튼과 저장 핸들러를 그대로 보관해 시작 직전 입력에도 선택권을 남긴다.
        for(const b of box.querySelectorAll('button'))b.style.display='none';
        title.addEventListener('pointerdown',manual,true);
        timer=setTimeout(()=>{
          if(document.hidden)return check();
          if(!box.isConnected || !idle())return manual();
          const request=new CustomEvent('finny-save-before-update',{cancelable:true,detail:{auto:true,ready:false}});
          if(!window.dispatchEvent(request) || !request.detail.ready)return manual();
          finish();
          title.inert=true;
          location.href='finny://garden/__restart';
        },1200);
      }
      observer.observe(document.body,{childList:true});
      for(const el of [title,modal,loading])if(el)observer.observe(el,{attributes:true,attributeFilter:['class']});
      if(document.readyState!=='complete')window.addEventListener('load',check,{once:true});
      document.addEventListener('visibilitychange',check);
      check();
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});
    else watch();
  }
  if(!installed){
    const link=document.getElementById('pcDownload');
    if(link){link.href='./';link.removeAttribute('download');link.textContent='기본 웹판으로';}
    document.title+=' · Windows판 미리보기';
  }
  const Base = window.WorldRenderer;
  const vs = `#version 300 es
  out vec2 uv;
  void main() {
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    uv=p; gl_Position=vec4(p*2.-1.,0.,1.);
  }`;
  const fs = `#version 300 es
  precision highp float;
  in vec2 uv;
  uniform sampler2D scene;
  uniform vec2 size;
  uniform vec4 subjects[16];
  uniform int count;
  uniform float strength,light,warmth,daylight;
  uniform vec2 sunlight;
  uniform float dusk;
  out vec4 pixel;
  void main() {
    vec2 pos=vec2(uv.x,1.-uv.y)*size;
    vec2 player=subjects[0].xy/size;
    float depth=pos.y/size.y-player.y;
    // Top-down mode uses exact texel colours, with no simulated focal plane.
    float nearField=smoothstep(.20,.46,depth);
    float farField=smoothstep(.22,.46,-depth);
    float band=max(nearField,farField);   // 위·아래를 넓고 깊게 흐린다(틸트시프트)
    float focus=strength>0.?1.:0.;
    for(int i=0;i<16;i++){
      if(i>=count||strength==0.)break;
      focus=min(focus,smoothstep(.64,1.18,length((pos-subjects[i].xy)/subjects[i].zw)));
    }
    float radius=band*strength*focus*clamp(size.y/820.,.7,1.6);
    vec3 raw=texelFetch(scene,ivec2(gl_FragCoord.xy),0).rgb, color=raw;
    if(radius>.15){
      vec3 sum=raw*2.;
      for(int i=0;i<20;i++){
        float n=float(i)+.5,angle=n*2.399963;
        vec2 offset=vec2(cos(angle),sin(angle))*sqrt(n/20.)*radius/size;
        sum+=texture(scene,uv+offset).rgb;
      }
      color=mix(raw,sum/22.,.95);
    }
    if(light>0.){
      const vec3 luma=vec3(.2126,.7152,.0722);
      float value=dot(color,luma);
      // Dark contours receive much less scattered light than the lit surfaces.
      float receive=smoothstep(.08,.60,value);
      float shade=1.-smoothstep(.13,.62,value);
      vec3 graded=mix(vec3(value),color,.90)*1.05;   // 채도는 살짝만 낮추고 명도는 조금 올린다
      graded+=(graded-.5)*.30*(1.-abs(value*2.-1.));
      graded*=mix(vec3(.86,.90,1.),vec3(1.05,1.0,.90),smoothstep(.25,.85,value));   // 그늘은 차갑게, 밝은 곳은 따뜻하게
      graded*=mix(vec3(1.),vec3(.85,.92,.98),shade);
      // Separate the grass and earth midtones without tinting neutral stone.
      float green=smoothstep(.015,.17,color.g-max(color.r*.9,color.b));
      float ochre=smoothstep(.04,.25,color.r-color.b)*(1.-green);
      graded+=daylight*value*(1.-value)*
        (green*vec3(-.06,.04,-.08)+ochre*vec3(.12,.05,-.08));
      vec2 screen=pos/size;
      float beamX=screen.x-sunlight.x-(.5-sunlight.x)*screen.y*.56;
      float beam=exp(-beamX*beamX/(.011+.028*screen.y))*
        exp(-1.8*screen.y)*sunlight.y;
      graded+=warmth*smoothstep(.32,.87,value)*(1.-graded)*vec3(.22,.105,.015);
      graded+=beam*receive*(.24+.76*value)*(1.-graded)*vec3(.56,.32,.115);
      // Wide and tight highlight halos share a disk kernel; dark ink emits no light.
      vec3 halo=vec3(0.);
      for(int i=0;i<16;i++){
        float n=float(i)+.5;
        vec2 dir=vec2(cos(n*2.399963),sin(n*2.399963));
        float radius=(i%2==0?7.:29.)*sqrt(n/16.)*clamp(size.y/800.,.7,1.6);
        vec3 tap=texture(scene,uv+dir*radius/size).rgb;
        halo+=tap*smoothstep(.64,.94,dot(tap,luma));
      }
      halo*=receive*(strength>0.?1.:.35)/16.;
      graded+=halo*(.19+.25*beam)*(1.-graded)*vec3(1.,.83,.57);
      graded=mix(graded,vec3(.69,.70,.68),farField*focus*.03*daylight);
      // Low western sunlight crosses the frame from upper right to lower left.
      float axis=screen.x+.76*screen.y;
      float shaft=exp(-pow(abs(axis-.92)/.16,2.))+.32*exp(-pow(abs(axis-1.22)/.07,2.));
      float scatter=shaft*(1.-.50*screen.y)*(.40+.60*value)*receive;
      vec3 twilight=graded*vec3(.79,.54,.48)+shade*vec3(.038,.018,.052);
      twilight+=sunlight.y*smoothstep(.34,.90,value)*vec3(.23,.083,.009);
      twilight+=(1.-twilight)*scatter*vec3(.62,.34,.10);
      twilight+=halo*vec3(.18,.10,.035);
      vec2 vig=screen-.5;graded*=1.-.30*smoothstep(.18,.62,dot(vig,vig)*1.6);   // 가장자리를 어둡게(비네트)
      twilight*=1.-.30*smoothstep(.18,.62,dot(vig,vig)*1.6);
      color=mix(color,mix(graded,twilight,dusk),light);
    }
    pixel=vec4(color,1.);
  }`;
  function makeLayer(world){
    const layer=document.createElement('canvas'), top=document.createElement('canvas');
    const gl=layer.getContext('webgl2',{alpha:false,depth:false,stencil:false,antialias:false,powerPreference:'high-performance'});
    const ctx=top.getContext('2d');
    if(!gl||!ctx)return null;
    const program=gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(kind);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u={};
    for(const name of ['scene','size','subjects[0]','count','strength','light','warmth','daylight','sunlight','dusk'])u[name]=gl.getUniformLocation(program,name);
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    world.after(layer,top);
    for(const [i,canvas] of [layer,top].entries()){
      canvas.setAttribute('aria-hidden','true');
      Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:String(i+1),display:'none'});
    }
    let width=0,height=0;
    const points=new Float32Array(64);
    const fx={ctx,isVisible:false,visible(on){if(on!==fx.isVisible){fx.isVisible=on;layer.style.display=top.style.display=on?'block':'none';}},
      draw(renderer,visual,player,npcs){
        if(gl.isContextLost()){fx.visible(false);return;}
        if(width!==world.width||height!==world.height){
          width=world.width;height=world.height;layer.width=top.width=width;layer.height=top.height=height;
          gl.viewport(0,0,width,height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        }
        let n=0;
        function protect(x,y,rx,ry){
          if(n<16&&x+rx>=0&&x-rx<=width&&y+ry>=0&&y-ry<=height){points.set([x,y,rx,ry],n*4);n++;}
        }
        function actor(p){const q=renderer.projectGround(p.x,p.y),s=q.scale||1;protect(q.x,q.y-32*s,48*s,76*s);}
        actor(player);
        if(renderer.focusPlot){const p=renderer.focusPlot;protect(p.x,p.y,50*p.scale,42*p.scale);}
        // 사용인·손님 그림도 가장자리에서는 함께 흐려진다(선명하게 지키는 것은 피니안·적·고른 밭뿐).
        for(const e of visual.enemies||[])if(!e.dead&&e.hp>0)actor(e);
        const state=renderer.lastState,settings=renderer.presentation;
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,world);
        gl.uniform2f(u.size,width,height);gl.uniform1i(u.count,n);gl.uniform4fv(u['subjects[0]'],points);
        gl.uniform1f(u.strength,settings.edgeBlur==='strong'?7:settings.edgeBlur==='soft'?4:0);   // 가장자리 흐림은 원근과 따로
        gl.uniform1f(u.light,settings.lighting?1:0);
        const phase=Math.max(0,Math.min(1,(state.minutes-345)/825));
        const elevation=renderer.iActive?0:Math.sin(Math.PI*phase);
        const clear=state.weather==='rain'?.16:1;
        const day=Math.min(1,elevation*3.8)*clear;
        const golden=day*(1.-elevation*.84);
        gl.uniform1f(u.dusk,renderer.iActive?0:window.FarmModel.duskLight(state));
        gl.uniform1f(u.daylight,day);
        gl.uniform1f(u.warmth,renderer.iActive?.4:.38*day+.62*golden);
        gl.uniform2f(u.sunlight,.16+.68*phase,golden);
        gl.drawArrays(gl.TRIANGLES,0,3);fx.visible(true);
      },destroy(){fx.visible(false);gl.deleteTexture(texture);gl.deleteProgram(program);top.remove();layer.remove();}};
    layer.addEventListener('webglcontextlost',e=>{e.preventDefault();fx.visible(false);});
    layer.addEventListener('webglcontextrestored',()=>{fx.destroy();world.dispatchEvent(new Event('pc-restore'));});
    return fx;
  }
  window.WorldRenderer=class extends Base{
    constructor(...args){super(...args);this.canvas.addEventListener('pc-restore',()=>{this.pcLayer=undefined;this.focusCompositor=undefined;});}
    viewFor(map,state,visual){
      super.viewFor(map,state,visual);
      if(this.presentation.perspective && this.presentation.quality!=='low')this.bView.focal=2050;
    }
    turf(c,w,h,forest,frost){
      super.turf(c,w,h,forest,frost);
      // World-space shadow pools stay anchored while the camera travels.
      // Paths, worked soil, buildings and beds are painted over this layer.
      c.save();
      let seed=forest?4187:7329;
      const sample=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
      for(let n=0;n<Math.ceil(w*h/19500);n++){
        const x=sample()*w*2,y=sample()*h*2;
        c.save();c.translate(x,y);c.rotate(-.45);c.scale(100+sample()*130,32+sample()*55);
        const pool=c.createRadialGradient(0,0,0,0,0,1);
        pool.addColorStop(0,'rgba(34,62,69,.23)');
        pool.addColorStop(1,'rgba(34,62,69,0)');
        c.fillStyle=pool;c.fillRect(-1,-1,2,2);c.restore();
        for(let j=0;j<5;j++){
          const bx=Math.round((x+(sample()-.5)*105)/2)*2,by=Math.round((y+(sample()-.5)*45)/2)*2;
          c.fillStyle='rgba(39,56,38,.34)';c.fillRect(bx-8,by,20,4);
          for(let k=-2;k<=2;k++){
            const height=5+Math.floor(sample()*9),root=bx+k*3;
            c.fillStyle=frost?'#a1bab1':forest?'#496842':'#65813f';
            c.beginPath();c.moveTo(root-3,by+1);c.lineTo(root+k*2,by-height);
            c.lineTo(root+3,by);c.fill();
            c.fillStyle=frost?'#dce8d7':forest?'#99af65':'#b9cd72';
            c.fillRect(root+k*2,by-height,2,4);
          }
        }
      }
      c.restore();
    }
    edgeFocus(c,visual,player,npcs){
      if(this.presentation.quality==='low'){this.focusCompositor?.visible(false);return;}
      if(this.pcLayer===undefined){
        try{this.pcLayer=makeLayer(this.canvas);}catch(error){console.warn('PC graphics',error);this.pcLayer=null;}
      }
      if(!this.pcLayer)return super.edgeFocus(c,visual,player,npcs);
      this.focusCompositor=this.pcLayer;

      this.pcLayer.draw(this,visual,player,npcs);
    }
  };
})();
