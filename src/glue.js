/* The glue. Everything white on this page is one field: capsules and letters are added into a half-size float buffer
   as exp(B*(1-d²/r²)); wherever the sum passes 1 there is glue, so anything close enough runs together. */
import * as T from 'three'
export const B=2.3,MAX=2200
const lerp=(a,b,t)=>a+(b-a)*t
const addMat=o=>new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,side:T.DoubleSide,...o})

export class Glue{
  constructor(gl){
    this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
    this.scene=new T.Scene();this.letters=[];this.n=0
    const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3])
    this.A=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4);this.C=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4);this.J=new T.InstancedBufferAttribute(new Float32Array(MAX*2),2)
    for(const[k,a]of[['a',this.A],['c',this.C],['j',this.J]]){a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}
    this.g=g;this.px={value:.01}
    this.m=new T.Mesh(g,addMat({uniforms:{px:this.px},vertexShader:`attribute vec4 a,c;attribute vec2 j;uniform float px;varying vec3 p;flat varying vec4 A,C;flat varying vec2 J;
     void main(){A=a;C=c;A.w=max(a.w,-a.z*px);C.w=max(c.w,-c.z*px);J=j;vec2 d=c.xy-a.xy;float l=length(d);d=l>1e-5?d/l:vec2(1,0);float R=1.75*max(A.w,C.w);
      p=mix(a.xyz,c.xyz,position.x);p.xy+=d*(position.x*2.-1.)*R+vec2(-d.y,d.x)*position.y*R;gl_Position=projectionMatrix*vec4(p,1.);}`,
     fragmentShader:`varying vec3 p;flat varying vec4 A,C;flat varying vec2 J;
     void main(){vec2 ab=C.xy-A.xy;float L=max(dot(ab,ab),1e-8),l=sqrt(L),t=dot(p.xy-A.xy,ab)/L,k=clamp(t,0.,1.),r=mix(A.w,C.w,k),u=t;
      if(J.x>.5)u=max(u,0.);if(J.y>.5)u=min(u,1.);vec2 d=(p.xy-A.xy-ab*u)/r;float e=.7*r,w=1.;
      if(J.x<.5)w*=smoothstep(-e,e,t*l);if(J.y<.5)w*=smoothstep(-e,e,(1.-t)*l);
      float q=1.-dot(d,d);if(q<-2.||w<.004)discard;w*=exp(${B.toFixed(1)}*q);gl_FragColor=vec4(w,w*d,w*(mix(A.z,C.z,k)+r*sqrt(max(q,0.))));}`}))
    this.m.frustumCulled=false;this.scene.add(this.m)
  }
  begin(){this.n=0}
  cap(ax,ay,az,ar,bx,by,bz,br,s=1,e=1){const i=this.n;if(i>=MAX||az>-.5||bz>-.5)return;this.n++;const a=this.A.array,c=this.C.array,k=i*4;a[k]=ax;a[k+1]=ay;a[k+2]=az;a[k+3]=ar;c[k]=bx;c[k+1]=by;c[k+2]=bz;c[k+3]=br;this.J.array[i*2]=s;this.J.array[i*2+1]=e}
  ball(p,r){this.cap(p.x,p.y,p.z,r,p.x,p.y,p.z,r)}
  /* a string between a and b hanging through m; f0..f1 is the part that is left once it has snapped */
  string(a,b,m,r0,r1,thin,f0=0,f1=1,n=8,bulb=0){let px,py,pz,pr
    for(let i=0;i<=n;i++){const t=lerp(f0,f1,i/n),u=1-t,x=u*u*a.x+2*u*t*m.x+t*t*b.x,y=u*u*a.y+2*u*t*m.y+t*t*b.y,z=u*u*a.z+2*u*t*m.z+t*t*b.z,e=Math.pow(Math.abs(2*t-1),3.2)
      let r=lerp(r0,r1,t)*lerp(thin,1,e);if(bulb&&(i==(f0>0?0:n)))r+=bulb
      if(i)this.cap(px,py,pz,pr,x,y,z,r,i==1?1:0,i==n?1:0);px=x;py=y;pz=z;pr=r}}
  end(gl,cam){this.g.instanceCount=this.n;for(const a of[this.A,this.C,this.J]){a.clearUpdateRanges();a.addUpdateRange(0,this.n*a.itemSize);a.needsUpdate=true}
    gl.setRenderTarget(this.rt);gl.setClearColor(0,0);gl.clear();gl.render(this.scene,cam);gl.setRenderTarget(null)}
}

/* one glyph, blown up like a balloon: solve ∇²u=-1 inside the outline, distance outside it */
const cache={}
export function glyph(ch){
  if(cache[ch])return cache[ch]
  const F=104,P=26,c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});x.font=`${F}px Modak`
  const m=x.measureText(ch),l=Math.ceil(m.actualBoundingBoxLeft),rt=Math.ceil(m.actualBoundingBoxRight),up=Math.ceil(m.actualBoundingBoxAscent),dn=Math.ceil(m.actualBoundingBoxDescent)
  const W=c.width=l+rt+P*2,H=c.height=up+dn+P*2;x.font=`${F}px Modak`;x.fillText(ch,P+l,P+up)
  const px=x.getImageData(0,0,W,H).data,N=W*H,a=new Float32Array(N),u=new Float32Array(N),d=new Float32Array(N).fill(1e4)
  for(let i=0;i<N;i++)a[i]=px[i*4+3]/255
  for(let k=0;k<70;k++)for(let y=1;y<H-1;y++)for(let X=1;X<W-1;X++){const i=y*W+X;if(a[i]<.5)continue;u[i]+=1.86*((u[i-1]+u[i+1]+u[i-W]+u[i+W]+1)/4-u[i])}
  // cheap chamfer distance for the outside
  for(let i=0;i<N;i++)if(a[i]>=.5)d[i]=0;else if(a[i]>.02)d[i]=.5-a[i]+.2
  const S=Math.SQRT2,mn=(i,v)=>{if(v<d[i])d[i]=v}
  for(let y=1;y<H;y++)for(let X=1;X<W-1;X++){const i=y*W+X;mn(i,d[i-1]+1);mn(i,d[i-W]+1);mn(i,d[i-W-1]+S);mn(i,d[i-W+1]+S)}
  for(let y=H-2;y>=0;y--)for(let X=W-2;X>0;X--){const i=y*W+X;mn(i,d[i+1]+1);mn(i,d[i+W]+1);mn(i,d[i+W+1]+S);mn(i,d[i+W-1]+S)}
  const R=13,o=new Float32Array(N);for(let i=0;i<N;i++){const q=2*u[i]/(R*R);o[i]=a[i]>=.5?(q<1?q:1+Math.tanh((q-1)*.5)*.9):1-(1+d[i]/R)**2}
  // soften the pixel stairs
  const b=new Float32Array(N);for(let k=0;k<2;k++){for(let y=1;y<H-1;y++)for(let X=1;X<W-1;X++){const i=y*W+X;b[i]=(o[i]*4+(o[i-1]+o[i+1]+o[i-W]+o[i+W])*2+o[i-W-1]+o[i-W+1]+o[i+W-1]+o[i+W+1])/16}
    for(let y=1;y<H-1;y++)for(let X=1;X<W-1;X++)o[y*W+X]=b[y*W+X]}
  const h=new Uint16Array(N);for(let y=0;y<H;y++)for(let X=0;X<W;X++)h[(H-1-y)*W+X]=T.DataUtils.toHalfFloat(Math.max(-6,o[y*W+X]))
  const t=new T.DataTexture(h,W,H,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true
  return cache[ch]={t,W,H,P,F,l,dn,up,w:rt+l,adv:m.width,R,ix0:P/W,ix1:1-P/W}
}
const LG=new T.PlaneGeometry(1,1,4,14)
export class Letter{
  constructor(G,ch){const g=this.g=glyph(ch);this.ch=ch
    this.u={t:{value:g.t},sz:{value:new T.Vector2(g.W/g.F,g.H/g.F)},tx:{value:new T.Vector2(1/g.W,1/g.H)},pos:{value:new T.Vector3()},k:{value:1},lag:{value:new T.Vector2()},ro:{value:0},rp:{value:g.R},rw:{value:g.R/g.F},sq:{value:new T.Vector2(1,1)}}
    this.m=new T.Mesh(LG,addMat({uniforms:this.u,vertexShader:`uniform vec2 sz,lag,sq;uniform vec3 pos;uniform float k,ro;varying vec2 q;varying float z;
      void main(){q=uv;vec2 p=position.xy*sz*k*sq;float c=cos(ro),s=sin(ro);p=mat2(c,s,-s,c)*p;float w=lag.y>0.?1.-uv.y:uv.y;p-=lag*w*w;z=pos.z;gl_Position=projectionMatrix*vec4(pos.xy+p,pos.z,1.);}`,
     fragmentShader:`uniform sampler2D t;uniform vec2 tx;uniform float rp,rw,k;varying vec2 q;varying float z;
      void main(){float L=texture2D(t,q).r;if(L<-2.||k<.02)discard;vec2 e=tx*1.5;vec2 g=vec2(texture2D(t,q-vec2(e.x,0)).r-texture2D(t,q+vec2(e.x,0)).r,texture2D(t,q-vec2(0,e.y)).r-texture2D(t,q+vec2(0,e.y)).r)/3.*rp*.5;
       float w=exp(${B.toFixed(1)}*min(L,1.6));gl_FragColor=vec4(w,w*g,w*(z+rw*k*sqrt(max(L,0.))));}`}))
    this.m.frustumCulled=false;this.m.visible=false;G.scene.add(this.m);this.p=new T.Vector3();this.v=new T.Vector3();this.k=0;this.kv=0;this.init=false}
}

/* how it looks: wet, thick, white, lit by two studio windows and by the wall behind it */
export function skin(G,WALL){return new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,uniforms:{f:{value:G.rt.texture},wall:WALL,P:{value:new T.Vector2()},hot:{value:0}},
 vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D f;uniform vec3 wall;uniform vec2 P;uniform float hot;varying vec2 q;
 float box(vec2 p,vec2 c,vec2 h,float s){vec2 d=abs(p-c)-h;return smoothstep(s,-s,max(d.x,d.y));}
 void main(){vec4 v=texture2D(f,q);if(v.x<.6)discard;float L=log(v.x),e=max(fwidth(L),.02),a=smoothstep(-.75*e,.75*e,L);if(a<.01)discard;
  vec2 g=v.yz/v.x;float h=sqrt(max(L,0.)/${B.toFixed(1)});vec3 n=normalize(vec3(g,h*.92+.04));float z=v.w/v.x;
  float up=n.y*.5+.5,key=clamp(dot(n,normalize(vec3(-.5,.72,.62))),0.,1.),rim=pow(1.-n.z,3.);
  vec3 c=mix(wall*.55+.16,vec3(1.),smoothstep(-.25,.75,key*.8+up*.42-.12));
  c=mix(c,vec3(1.,.995,.975),smoothstep(.1,.8,key));c+=wall*rim*.32*(1.-up);c*=mix(.84,1.,smoothstep(0.,.45,h));
  vec3 r=reflect(vec3(0,0,-1),n);float s=box(r.xy/(1.05+r.z*.35),vec2(-.5,.56),vec2(.15,.2),.035);s+=.55*box(r.xy/(1.05+r.z*.35),vec2(-.14,.62),vec2(.07,.15),.035);s+=.3*box(r.xy,vec2(.82,-.1),vec2(.05,.5),.08);
  c=mix(c,vec3(1.25),clamp(s,0.,1.)*.92);c=mix(c,vec3(1.,.62,.3),hot*.35*(1.-up));
  gl_FragColor=linearToOutputTexel(vec4(min(c,vec3(1.)),1.));gl_FragColor.a=a;float zc=(P.x*z+P.y)/-z;gl_FragDepth=clamp(zc*.5+.5,0.,1.);}`}))}
