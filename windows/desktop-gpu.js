// PC world post-processing runs before HUD, dialogue, weather and interaction labels.
(() => {
  'use strict';
  const installed=location.protocol==='finny:';
  if(!installed && new URLSearchParams(location.search).get('preview')!=='windows')return;
  window.FinnyDesktop=true;
  if(!installed){
    const link=document.getElementById('pcPreview');
    link.href='./';link.textContent='기본 웹판으로';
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
  uniform float strength,light,warmth;
  out vec4 pixel;
  void main() {
    vec2 pos=vec2(uv.x,1.-uv.y)*size;
    vec2 player=subjects[0].xy/size;
    float band=abs(pos.y/size.y-player.y);
    float focus=1.;
    for(int i=0;i<16;i++){
      if(i>=count)break;
      focus=min(focus,smoothstep(.64,1.18,length((pos-subjects[i].xy)/subjects[i].zw)));
    }
    float radius=smoothstep(.13,.53,band)*strength*focus*clamp(size.y/820.,.7,1.6);
    vec3 raw=texture(scene,uv).rgb, color=raw;
    if(radius>.15){
      vec3 sum=raw*2.;
      for(int i=0;i<12;i++){
        float n=float(i)+.5,angle=n*2.399963;
        vec2 offset=vec2(cos(angle),sin(angle))*sqrt(n/12.)*radius/size;
        sum+=texture(scene,uv+offset).rgb;
      }
      color=sum/14.;
    }
    if(light>0.){
      vec3 glow=vec3(0.);
      for(int i=0;i<6;i++){
        float a=float(i)*1.0472;
        vec3 s=texture(scene,uv+vec2(cos(a),sin(a))*5./size).rgb;
        glow+=s*smoothstep(.75,1.,dot(s,vec3(.2126,.7152,.0722)));
      }
      color+=glow/6.*.075*light*vec3(1.,.93,.79);
      float luminance=dot(color,vec3(.2126,.7152,.0722));
      color+=warmth*light*(smoothstep(.36,.91,luminance)*vec3(.025,.009,-.009)
        +(1.-smoothstep(.10,.48,luminance))*vec3(-.009,0.,.015));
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
    for(const name of ['scene','size','subjects[0]','count','strength','light','warmth'])u[name]=gl.getUniformLocation(program,name);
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
        for(const p of npcs)actor(p);
        for(const e of visual.enemies||[])if(!e.dead&&e.hp>0)actor(e);
        const state=renderer.lastState,settings=renderer.presentation;
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,world);
        gl.uniform2f(u.size,width,height);gl.uniform1i(u.count,n);gl.uniform4fv(u['subjects[0]'],points);
        gl.uniform1f(u.strength,settings.edgeBlur==='strong'?6:settings.edgeBlur==='soft'?3:0);
        gl.uniform1f(u.light,settings.lighting?1:0);
        gl.uniform1f(u.warmth,state.weather==='rain'?.2:Math.min(1,Math.abs(state.minutes-750)/360));
        gl.drawArrays(gl.TRIANGLES,0,3);fx.visible(true);
      },destroy(){fx.visible(false);gl.deleteTexture(texture);gl.deleteProgram(program);top.remove();layer.remove();}};
    layer.addEventListener('webglcontextlost',e=>{e.preventDefault();fx.visible(false);});
    layer.addEventListener('webglcontextrestored',()=>{fx.destroy();world.dispatchEvent(new Event('pc-restore'));});
    return fx;
  }
  window.WorldRenderer=class extends Base{
    constructor(...args){super(...args);this.canvas.addEventListener('pc-restore',()=>{this.pcLayer=undefined;this.focusCompositor=undefined;});}
    edgeFocus(c,visual,player,npcs){
      if(this.pcLayer===undefined){
        try{this.pcLayer=makeLayer(this.canvas);}catch(error){console.warn('PC graphics',error);this.pcLayer=null;}
      }
      if(!this.pcLayer)return super.edgeFocus(c,visual,player,npcs);
      this.focusCompositor=this.pcLayer;
      if(this.presentation.quality==='low'){this.pcLayer.visible(false);return;}
      this.pcLayer.draw(this,visual,player,npcs);
    }
  };
})();
