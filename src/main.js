import './style.css'
import * as T from 'three'
import {Glue,Letter,skin} from './glue.js'
import {geo,material} from './things.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement,PI=Math.PI
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const NAMES={chair:'Chair',matka:'Matka',trunk:'Trunk',cycle:'Cycle',ladder:'Ladder',stool:'Stool',bucket:'Balti',umbrella:'Umbrella',fan:'Fan'}
$('.kinds').innerHTML=Object.entries(NAMES).map(([k,n],i)=>`<button data-k="${k}" aria-pressed="${!i}">${n}</button>`).join('')
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still/.test(location.search)
let gl;if(!still)try{gl=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,depth:false,powerPreference:'high-performance'});if(!gl.extensions.has('EXT_color_buffer_float')&&!gl.extensions.has('EXT_color_buffer_half_float'))gl=null}catch(e){gl=null}
if(gl)root.classList.add('live'),Promise.race([document.fonts.load('100px Modak','LETGONFI,'),new Promise(r=>setTimeout(r,3000))]).then(start)

function start(){
const END=10.7,coarse=matchMedia('(pointer: coarse)').matches,small=coarse||innerWidth<700
let dpr=Math.min(devicePixelRatio,1.5),w=1,h=1,asp=1,tall=false,squat=false
const spacer=document.body.appendChild(document.createElement('div'));$('main').after(spacer)

/* Our own multisampled buffer, copied to the screen: the browser's built-in one drops draws on some NVIDIA + OpenGL setups. */
const buf=new T.WebGLRenderTarget(4,4,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true
const cpU={t:{value:buf.texture},heat:{value:0},time:{value:0}},cp=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:cpU,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;uniform float heat,time;varying vec2 q;void main(){vec2 p=q;p.x+=heat*.0035*sin(q.y*70.-time*7.)*sin(q.x*9.+time*1.3);p.y+=heat*.0025*sin(q.x*34.+q.y*22.-time*5.);gl_FragColor=vec4(texture2D(t,p).rgb,1.);}'})),cpS=new T.Scene();cp.frustumCulled=false;cpS.add(cp)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NoToneMapping;gl.autoClear=true
const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.5,140),TAN=Math.tan(12*PI/180)
{const s=new T.Scene(),q=(c,i,x,y,z,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=new T.Color('#aebcc0');q('#fff',7,-6,7,5,4,5);q('#fff',4,-2,8,5,2,5);q('#ffe6ee',2.5,9,1,2,2,9);q('#7d8a90',.6,0,-8,0,16,16)
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(s,.03).texture;scene.environmentIntensity=.62;pm.dispose()}
const sun=new T.DirectionalLight('#fff6ea',2.9);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;sun.shadow.radius=5;scene.add(sun,sun.target)

const G=new Glue(gl),WALL={value:new T.Color('#f2508a')}
const WALLS=['#f2508a','#16181a','#4cc4cc','#1fa873','#f2508a'].map(c=>new T.Color(c)),WIPE=[[.86,1.2],[2.14,2.5],[8.06,8.5],[9.54,9.92]],INKS=['','#fff','','',''],hot=new T.Color('#ff6a2b'),quick=new T.Color('#ffc93c'),deep=new T.Color('#3f8fd8'),tint=WALLS[2].clone()
const BG={a:{value:WALLS[0].clone()},b:{value:WALLS[1].clone()},Y:{value:2},asp:{value:1},f:{value:G.rt.texture},res:{value:new T.Vector2()}}
const edge=x=>.07*Math.sin(x*2.3+1)+.05*Math.sin(x*5.1+2.2)+.035*Math.sin(x*9.7)
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:BG,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`uniform vec3 a,b;uniform float Y,asp;uniform sampler2D f;varying vec2 q;float g(vec2 o){return smoothstep(-.9,.9,log(max(texture2D(f,q+o*vec2(1./asp,1.)).x,.01)));}
 float n(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 void main(){vec2 p=q*2.-1.;float x=p.x*asp,e=Y+.07*sin(x*2.3+1.)+.05*sin(x*5.1+2.2)+.035*sin(x*9.7);vec3 c=mix(a,b,step(e,p.y));
  c*=1.05-.13*dot(p*vec2(.7,.8)+vec2(.25,-.3),p*vec2(.7,.8)+vec2(.25,-.3));
  float s=(g(vec2(-.018,.03))+g(vec2(-.026,.042))+g(vec2(-.012,.045))+g(vec2(-.03,.026)))*.25;c*=1.-.3*s;
  gl_FragColor=linearToOutputTexel(vec4(c,1.));gl_FragColor.rgb+=(n(gl_FragCoord.xy)-.5)/90.;}`}))
bg.frustumCulled=false;bg.renderOrder=-10;scene.add(bg)
const WZ=-1.9,shM=new T.ShadowMaterial({color:'#04222c',opacity:.3,depthWrite:false}),wall=new T.Mesh(new T.PlaneGeometry(140,60).translate(30,29.9,WZ),shM),floor=new T.Mesh(new T.PlaneGeometry(140,16).rotateX(-PI/2).translate(30,0,WZ+8),shM)
for(const m of[wall,floor]){m.receiveShadow=true;m.renderOrder=-5;scene.add(m)}
const SK=skin(G,WALL);SK.frustumCulled=false;SK.renderOrder=5;scene.add(SK)
const WA={Y:{value:-1.4},time:{value:0},asp:{value:1}},water=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:WA,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform float Y,time,asp;varying vec2 q;void main(){float x=q.x*asp,e=Y+.018*sin(x*5.+time*2.1)+.012*sin(x*11.-time*3.),d=e-q.y;if(d<0.)discard;
 float l=smoothstep(.014,.008,d),r=.5+.5*sin(x*6.+q.y*3.+sin(q.y*7.+time)*.9+time*.7);float cl=floor(x*5.);vec2 c=vec2(x*5.,q.y*5.-time*(.8+.6*fract(sin(cl*12.9)*437.5))+cl*3.7);vec2 i=floor(c);float k=fract(sin(dot(i,vec2(41.3,17.7)))*4375.5);float b=length(fract(c)-.5-vec2(sin(k*40.+time)*.2,0));float R=.05+.09*k;float u=k>.74?smoothstep(.03,0.,abs(b-R)):0.;
 vec3 o=mix(vec3(.05,.36,.62),vec3(.12,.62,.8),smoothstep(1.2,0.,d));o=mix(o,vec3(1.),max(l*.85,u*.7*step(.2,d))+r*r*r*.09*smoothstep(.9,.1,d));gl_FragColor=linearToOutputTexel(vec4(o,1.));gl_FragColor.a=max(.46,max(l,u*.8));}`}))
water.frustumCulled=false;water.renderOrder=9;water.visible=false;scene.add(water)

/* ---------- bodies: each one hangs on its parent by a stiff, springy joint, so the pile sways and cannot fall ---------- */
const mat=material(),qI=new T.Quaternion(),mA=new T.Matrix4(),mB=new T.Matrix4(),mC=new T.Matrix4(),q1=new T.Quaternion(),e1=new T.Euler(),v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),ONE=V(1,1,1),I=new T.Matrix4()
const rnd=(a=1,b=0)=>b+Math.random()*(a-b)
function body(k){const m=new T.Mesh(geo(k),mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.visible=false;scene.add(m);return{k,m,par:null,piv:V(),rest:new T.Matrix4(),D:new T.Matrix4(),th:V(),om:V(),kk:rnd(95,55),cc:rnd(3,2),str:[],dabs:[],on:0,spin:rnd(6),lv:1}}
function join(b,wp,seed=Math.random){ // glue between b and whatever it touches, around the rest-space point wp
  b.piv.copy(wp);const near=(o,M,n)=>o.map(p=>v1.copy(p).applyMatrix4(M).clone()).sort((x,y)=>x.distanceToSquared(wp)-y.distanceToSquared(wp)).slice(0,n)
  const B=near(b.m.geometry.pts,b.rest,46),A=b.par?near(b.par.m.geometry.pts,b.par.rest,34):Array.from({length:20},()=>b.onWall?V(wp.x+(seed()-.5)*1.5,Math.max(.05,wp.y+(seed()-.5)*1.5),WZ+.03):V(wp.x+(seed()-.5)*1.7,.02,wp.z+(seed()-.5)*1.2))
  b.str=[];for(let i=0;i<8;i++){const a=A[(seed()*A.length)|0],c=B[(seed()*B.length)|0];if(a.distanceTo(c)<2.2)b.str.push({a,b:c,m:null,v:V(),sag:.08+seed()*.22,r:.028+seed()**2*.05})}
  b.dabs=Array.from({length:5},(_,i)=>({p:V((seed()-.5)*.34,(seed()-.5)*.24,(seed()-.5)*.3+.05).add(wp),r:.1+seed()*.1}))
  b.drip={p:wp.clone().add(V((seed()-.5)*.3,-.08,.16)),l:.3+seed()*.55,x:.12+seed()*.12}
}
const TW=[ // kind, parent, touch point on parent, touch point on itself, turn, lands at
 ['matka',-1,[0,0,0],[0,-.7,0],[0,0,0],2.68],
 ['chair',0,[0,.68,0],[-.56,-1.15,.5],[.06,.45,-.2],2.68],
 ['trunk',1,[-.1,1.08,-.62],[.18,-.55,0],[0,-.28,.15],3.5],
 ['cycle',2,[.55,.56,0],[-1.16,-1.03,0],[0,.3,.42],3.86],
 ['ladder',3,[-.55,.92,0],[0,-.35,.08],[0,.12,1.5],4.28],
 ['bucket',4,[-.02,2.14,0],[0,.76,.16],[0,.3,.06],4.6],
 ['stool',4,[.36,-2.12,0],[.1,-.52,0],[.1,.4,-.2],4.86],
 ['umbrella',4,[.36,-.5,0],[-.03,-1.42,0],[.1,.3,.14],5.12],
 ['fan',7,[0,1.46,0],[0,.6,0],[PI-.12,.2,.1],5.42]]
let sd=5;const sr=()=>(sd=sd*16807%2147483647)/2147483647
const tower=[];TW.forEach(([k,pi,pl,lp,r,t],i)=>{const b=body(k);b.i=i;b.t=t;b.par=pi<0?null:tower[pi];tower.push(b);const q=new T.Quaternion().setFromEuler(new T.Euler(...r)),wp=b.par?V(...pl).applyMatrix4(b.par.rest):V();
  const p=wp.clone().sub(V(...lp).applyQuaternion(q));b.rest.compose(p,q,ONE);b.rp=p;b.rq=q;b.off=V((i%2?1:-1)*(k=='fan'?1.5:9.5),k=='fan'?9:3.4+sr()*2,1.5);b.ax=V(sr()-.5,sr()-.5,sr()+.4).normalize();b.kk=60+sr()*45;b.cc=2+sr();b.lv=.55+i*.09;join(b,wp,sr)})

/* the toy */
const TX=60,mess=[],HI=r=>q1.setFromEuler(new T.Euler(rnd(6),rnd(6),rnd(6)))
let kind='chair',flying=[]
function throwIt(at){
  if(mess.length>=34)return say('That’s 34 things. The wall needs a rest. Scrape it off?')
  const b=body(kind);b.toy=1;b.on=1;b.m.visible=true;b.p=V(at.x+(at.x<TX?1:-1)*rnd(3,1.5),Math.max(1.2,at.y*.4),cam.position.z*.62);b.q=new T.Quaternion().setFromEuler(new T.Euler(rnd(1.2,-1.2),rnd(3,-3),rnd(1.2,-1.2)))
  const t=.5;b.vel=at.clone().sub(b.p).multiplyScalar(1/t);b.vel.y+=.5*13*t;b.w=V(rnd(5,-5),rnd(5,-5),rnd(5,-5));b.age=0;b.rest.compose(b.p,b.q,ONE);flying.push(b)
}
function land(b,o,at,where){b.par=o;b.onWall=where=='wall';b.age=9;b.rest.compose(b.p,b.q,ONE);const c=at.clone();if(o){mA.copy(o.D).invert();b.rest.premultiply(mA);c.applyMatrix4(mA)}
  b.t=null;b.born=now;join(b,c);for(let q=b,n=0;q&&n<6;q=q.par,n++)q.om.add(V(rnd(1,-1),rnd(.6,-.6),-b.vel.x*.09).multiplyScalar(1/(n*.6+1)));mess.push(b);say(mess.length==1?'Stuck. Throw another.':`${mess.length} things, one thing.`)}
function fly(b,dt){b.age+=dt;b.vel.y-=13*dt;b.p.addScaledVector(b.vel,dt);const wl=b.w.length();if(wl>.01)b.q.premultiply(q1.setFromAxisAngle(v1.copy(b.w).divideScalar(wl),wl*dt));b.rest.compose(b.p,b.q,ONE);b.D.identity()
  const pts=b.m.geometry.pts,R=b.m.geometry.boundingSphere.radius;b.wp??=pts.map(()=>V());let lo=null,back=null;for(let i=0;i<pts.length;i++){const p=b.wp[i].copy(pts[i]).applyMatrix4(b.rest);if(p.y<.03&&(!lo||p.y<lo.y))lo=p;if(p.z<WZ+.06&&(!back||p.z<back.z))back=p}
  if(lo&&b.p.z>.7){b.p.y-=lo.y-.03;b.vel.y=Math.max(b.vel.y,.4);lo=null} // still on its way in: skim, don't land at the visitor's feet
  for(const o of mess){const g=o.m.geometry;v2.setFromMatrixPosition(o.m.matrix);if(v2.distanceTo(b.p)>R+g.boundingSphere.radius)continue
    o.wc??=g.pts.map(()=>V());for(let i=0;i<g.pts.length;i++)o.wc[i].copy(g.pts[i]).applyMatrix4(o.m.matrix)
    for(const p of b.wp){if(p.distanceTo(v2)>g.boundingSphere.radius+.2)continue;for(const q of o.wc)if(p.distanceToSquared(q)<.03)return land(b,o,p.clone().add(q).multiplyScalar(.5),'thing'),true}}
  if(lo){b.p.y-=lo.y-.01;return land(b,null,V(lo.x,.02,lo.z),'floor'),true}
  if(back){b.p.z+=WZ-back.z+.02;return land(b,null,V(back.x,back.y,WZ+.05),'wall'),true}
  if(b.age>3||Math.abs(b.p.x-TX)>14){scene.remove(b.m);return true}}
const say=t=>{$('#hint').textContent=coarse?t.replace('Click','Tap'):t}
function seedMess(){const b=body('stool');b.toy=1;b.on=1;b.m.visible=true;b.p=V(TX+.5,.56,-.2);b.q=new T.Quaternion().setFromEuler(new T.Euler(0,.5,0));b.vel=V();land(b,null,V(TX+.4,.02,.2),'floor');const put=(k,p,e,o,c,wh)=>{const n=body(k);n.toy=n.on=1;n.m.visible=true;n.p=p;n.q=new T.Quaternion().setFromEuler(new T.Euler(...e));n.vel=V();n.rest.compose(n.p,n.q,ONE);land(n,o,c,wh);return n};put('matka',V(TX+.55,1.8,-.2),[.1,0,-.16],b,V(TX+.5,1.13,-.1),'thing');if(!tall)put('chair',V(TX+3,3.1,WZ+1.2),[PI/2-.1,.5,.2],null,V(TX+3,3.1,WZ+.05),'wall');say('Pick a thing. Click where it should live.')}
$$('.kinds button').forEach(b=>b.onclick=e=>{kind=b.dataset.k;$$('.kinds button').forEach(x=>x.setAttribute('aria-pressed',x==b));if(!e.detail)throwIt(V(TX+rnd(2,-2),rnd(3,1),-.3))})
$('#clear').onclick=()=>{mess.concat(flying).forEach(b=>scene.remove(b.m));mess.length=flying.length=0;seedMess();say('Scraped. It took a week.')}
$('#save').onclick=()=>{const c=document.createElement('canvas'),x=c.getContext('2d');hideThreads=true;frame(performance.now(),true);const W=c.width=gl.domElement.width,H=gl.domElement.height,b=Math.max(44,Math.round(W*.034));c.height=H+b;x.drawImage(gl.domElement,0,0);hideThreads=false;x.fillStyle='#1b0d13';x.fillRect(0,H,W,b);x.fillStyle='#fff';let f=b*.44;const t='Unofficial concept by Lakshay Jain, not affiliated with Fevicol or Pidilite';do x.font=`700 ${f}px Baloo`;while(x.measureText(t).width>W*.94&&(f-=1)>8);x.textBaseline='middle';x.fillText(t,W*.03,H+b*.53)
  c.toBlob(k=>{const a=document.createElement('a');a.href=URL.createObjectURL(k);a.download='my-mess.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);say('Saved. It’s stuck in your downloads.')})}

/* ---------- ways to ruin it ---------- */
const FACT={drown:'Fevicol Marine. Bonded plywood was unaffected after 48 hours in water.',cook:'Fevicol HeatX. Heat resistant up to 170°C.',rush:'Fevicol SpeedX. Settles in 2 hours. This took two seconds.'}
let mode='',wet=0,heat=0,rush=9,rushC=0,shakes=0
const setMode=m=>{mode=mode==m&&m!='rush'?'':m;$$('.ways button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==mode));$('#fact').textContent=FACT[mode]||'There’s a glue for each of these.';if(mode=='rush')rush=0;if(mode)tower.forEach(b=>b.om.z+=rnd(1,-1))}
$$('.ways button').forEach(b=>b.onclick=()=>setMode(b.dataset.m))

/* ---------- camera ---------- */
const K=[ // s, look at, azimuth, elevation, fit w,h, shift | upright phone: look at, fit w,h, shift
 [0,0,2,0,0,4,8,6,0,0,       2,5,8,0,0],
 [2.3,0,1.9,0,-16,5,8.4,5.0,.17,-.02, 1.9,4.4,7.4,0,-.14],
 [3.3,0,1.9,0,-6,5,8.2,5.2,.17,-.02,  1.9,4.4,7.4,0,-.14],
 [3.56,0,2.9,0,4,5,8.6,6.4,.17,-.02,  2.8,5,9,0,-.14],
 [4.0,0,4.4,0,14,4,9.4,7.8,.17,-.02,  4.2,5.6,10.5,0,-.13],
 [4.5,.2,6.2,0,8,3,10.6,8.4,.17,-.03,  6,6.6,12,0,-.13],
 [5.0,.2,7.4,0,-6,3,10.6,8.6,.17,-.03, 7.2,6.6,12.4,0,-.13],
 [5.6,.2,9.1,0,-14,2,10.6,8.4,.17,-.03, 8.6,6.6,12.6,0,-.13],
 [6.2,.2,6.05,0,-4,3,9,14.2,.17,-.055,  6.05,6.8,18.2,0,-.135],
 [8.0,.2,6.05,0,9,3,9,14.2,.17,-.055,   6.05,6.8,18.2,0,-.135],
 [8.5,TX,2.3,0,0,5,9,6.9,.05,.035,    2.7,5.2,9.6,0,-.05],
 [9.55,TX,2.3,0,0,5,9,6.9,.05,.035,   2.7,5.2,9.6,0,-.05],
 [10,TX+30,2.3,0,0,5,9,6.2,0,0,       2.7,5.4,9.5,0,0]]
const cs={t:V(),d:20},ck=Array(9)
function camera(s){let i=0;while(i<K.length-2&&K[i+1][0]<s)i++;const a=K[i],b=K[i+1],t=ss(a[0],b[0],s),L=j=>lerp(a[j],b[j],t),fw=tall?L(11):L(6),fh=tall?L(12):L(7),sq=squat?ss(8.1,8.5,s):0,d=(1+sq*.14)*Math.max(fh/2/TAN,fw/2/TAN/asp),az=(L(4)+px*3)*PI/180,el=(L(5)-py*1.2)*PI/180
  cs.t.set(L(1),tall?L(10):L(2),L(3));cs.d=d;cam.position.set(cs.t.x+Math.sin(az)*Math.cos(el)*d,cs.t.y+Math.sin(el)*d,cs.t.z+Math.cos(az)*Math.cos(el)*d);cam.lookAt(cs.t)
  cam.setViewOffset(w,h,-(tall?L(13):L(8))*w,((tall?L(14):L(9))+sq*.06)*h,w,h);cam.updateMatrixWorld()
  Z=d*.62;hH=Z*TAN;hW=hH*asp;ox=(tall?L(13):L(8))*2*hW;oy=((tall?L(14):L(9))+sq*.06)*2*hH
  sun.position.set(cs.t.x-5,cs.t.y+8,cs.t.z+9);sun.target.position.copy(cs.t);const r=Math.max(fw/2*1.3,fh/2*1.15,d*TAN*Math.min(asp,1.9)*.9);if(Math.abs(r-sc)>.05){sc=r;Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:50});sun.shadow.camera.updateProjectionMatrix()}}
let Z=10,hH=1,hW=1,ox=0,oy=0,sc=0,px=0,py=0
const X=x=>(x/w*2-1)*hW-ox,Y=y=>(1-y/h*2)*hH-oy,U=n=>n/h*2*hH // screen pixels -> letter plane

/* ---------- the big words ---------- */
const mk=t=>[...t].filter(c=>c!=' ').map(c=>new Letter(G,c)),words=[{sets:[['LET GO'],['LET','GO']],in:-9,out:.5},{sets:[['NO']],in:1.16,out:2.0},{sets:[['FINE, GO'],['FINE,','GO']],in:9.86,out:99}]
words.forEach(o=>{o.L=mk(o.sets[0][0]);o.L.forEach((l,i)=>{l.i=i;l.sn=[]});o.gap=o.sets.length>1})
function layout(){const top=$('.top').getBoundingClientRect().bottom+(squat?0:6),bot=h-(squat?44:tall?92:78),gut=Math.max(tall?14:26,w*.03)
  for(const o of words){let best=null;for(const set of o.sets){const rows=set.map((r,ri)=>{let x=0,L=[];[...r].forEach(c=>{if(c==' '){x+=.3;return}const l=o.L.find(l=>l.ch==c&&!L.some(q=>q.l==l)&&!l.took);l.took=1;const g=l.g;L.push({l,x:x+(g.W/2-g.P)/g.F,y:(g.up+g.P-g.H/2)/g.F});x+=g.w/g.F+.05});return{L,w:x-.05}});o.L.forEach(l=>l.took=0)
      const cap=o.L[0].g.up/o.L[0].g.F,last=rows.at(-1),dot=.52,lw=rows.map((r,i)=>r.w+(i==rows.length-1?dot+.06:0)),W=Math.max(...lw),H=rows.length*cap+(rows.length-1)*.1+.12,F=Math.min((w-gut*2)/W,(bot-top)/H,h*.95);if(!best||F>best.F*1.02)best={F,rows,lw,cap,H}}
    const{F,rows,lw,cap,H}=best,cy=(top+bot)/2,y0=cy-(H-.12)*F/2;o.F=F;rows.forEach((r,i)=>{const x0=(w-lw[i]*F)/2,base=y0+(cap+i*(cap+.1))*F;r.L.forEach(q=>{q.l.sx=x0+q.x*F;q.l.sy=base-q.y*F;q.l.foot=base});if(i==rows.length-1)o.dot={x:x0+(r.w+.06+.25)*F,y:base-.23*F,r:.25*F}})}}

/* ---------- strings that follow the cursor ---------- */
let ptr={x:0,y:0,on:false,t:-9,px:0,py:0},threads=[],hideThreads=false
const pv=V()
function hang(b,a,m,v,sag,dt){v3.copy(a).add(b).multiplyScalar(.5);v3.y-=sag;if(!m)return v3.clone();v.addScaledVector(v4.copy(v3).sub(m),dt*150).multiplyScalar(Math.exp(-dt*7));m.addScaledVector(v,dt);return m}
function cursor(dt){if(hideThreads)return;const live=ptr.on&&now-ptr.t<2.6&&scrollY<spacer.offsetHeight-h*1.02;pv.set(X(ptr.x),Y(ptr.y),-Z);const u=hH
  if(live&&!drag.on&&!ptr.ui&&Math.hypot(ptr.x-ptr.px,ptr.y-ptr.py)>h*.11){ptr.px=ptr.x;ptr.py=ptr.y;let L=null,dl=1e9;for(const l of active)if(l.k>.5){const d=Math.hypot(l.p.x-pv.x,l.p.y-pv.y);if(d<dl){dl=d;L=l}}
    const st=L&&dl<L.k*.5?L:null;threads.push({l:st,a:st?pv.clone().sub(st.p):pv.clone(),z:-Z,m:null,v:V(),t:now,r:u*rnd(.02,.012),sn:0});if(threads.length>7)threads[0].sn||(threads[0].sn=now,threads[0].e=pv.clone())}
  for(const t of threads){const A=t.l?v1.copy(t.l.p).add(t.a):v1.copy(t.a).multiplyScalar(Z/-t.z);A.z=-Z;const a=A.clone(),e=t.sn?t.e:pv,len=a.distanceTo(e);t.m=hang(e,a,t.m,t.v,u*.05+len*.12,Math.min(dt,.03))
    if(!t.sn&&(len>u*1.05||now-t.t>3||!live||ptr.ui||drag.on||t.l&&!active.includes(t.l))){t.sn=now;t.e=pv.clone()}
    if(t.sn){const k=(now-t.sn)/.38;if(k>=1){t.dead=1;continue}const c=.5*(1-k*k);G.string(a,e,t.m,t.r*2,t.r*2,.45,0,c,5,t.r*1.2*(1-k));if(live)G.string(a,e,t.m,t.r*2,t.r*2,.45,1-c,1,5,t.r*1.2*(1-k))}
    else{G.string(a,e,t.m,t.r*2.6,t.r*2,clamp(.5-len/u*.35,.12,.5));if(t.l)t.l.pull=pv}
    if(!t.l&&!t.sn)G.ball(a,t.r*2.4)}
  threads=threads.filter(t=>!t.dead);if(live&&!ptr.ui)G.ball(pv,u*.042);
  if(drag.on&&drag.b){const a=v1.copy(drag.l).applyMatrix4(drag.b.D).applyMatrix4(cam.matrixWorldInverse).clone(),e=pv.clone().multiplyScalar(-a.z/Z);drag.m=hang(e,a,drag.m,drag.v,.1,Math.min(dt,.03));const k=-a.z/Z*u,l=a.distanceTo(e)/k;G.string(a,e,drag.m,k*.045,k*.04,clamp(.6-l*.4,.15,.6));G.ball(a,k*.05);G.ball(e,k*.045)}}

/* ---------- the blob ---------- */
const blob={p:V(0,0,-10),v:V(),r:1,init:false},bt=V(),active=[]
const pivot=(i,out)=>{const b=tower[i];return out.copy(b.piv).applyMatrix4(b.par?b.par.D:I).applyMatrix4(cam.matrixWorldInverse)}
const HOPS=[[2.68,1,.5],[3.5,2,.34],[3.86,3,.32],[4.28,4,.32],[4.6,5,.24],[4.86,6,.24],[5.12,7,.26],[5.42,8,.3]]
function blobAt(s,o){const D=n=>{const d=words[n].dot;return bt.set(X(d.x),Y(d.y),-Z)},mid=v5.set(X(w/2),Y((h+60)/2),-Z)
  if(s<2.1){o.p.copy(D(0));let r=U(words[0].dot.r);const a=ss(.5,.95,s);o.p.lerp(mid,a);r=lerp(r,hH*.52,ss(.62,1.05,s));const c=ss(1.18,1.5,s);o.p.lerp(D(1),c);r=lerp(r,U(words[1].dot.r),c);const e=ss(1.96,2.14,s);o.p.lerp(mid.set(X(w/2),Y((h+60)/2),-Z),e);o.r=lerp(r,hH*.42,e);return}
  if(s<8.1){const s0=2.14;let i=0;while(i<HOPS.length&&HOPS[i][0]<=s)i++;const n=HOPS[Math.min(i,HOPS.length-1)],q=HOPS[i-1];pivot(n[1],bt);let r=n[2]
    if(!q){const t=ss(s0,2.5,s);o.p.copy(mid).lerp(bt,t);o.r=lerp(hH*.42,.62,t);return}
    if(i>=HOPS.length){v4.set(0,-.72,.1).applyMatrix4(tower[8].m.matrix).applyMatrix4(cam.matrixWorldInverse);o.p.copy(bt).lerp(v4,ss(5.5,5.75,s));o.r=lerp(.3,.5,ss(5.5,5.75,s));return}
    const t=ss(q[0]+.06,Math.min(n[0]-.04,q[0]+.34),s);pivot(q[1],v4);o.p.copy(v4).lerp(bt,t);o.p.y+=Math.sin(t*PI)*.5;o.p.z+=Math.sin(t*PI)*1.2;o.r=lerp(q[2],r,t);return}
  if(s<9.6){v4.set(TX-.75,.2,.9).applyMatrix4(cam.matrixWorldInverse);o.p.copy(v4);o.r=.42;return}
  const t=ss(9.6,9.9,s);o.p.copy(mid).lerp(D(2),ss(9.92,10.25,s));o.r=lerp(hH*.4,U(words[2].dot.r),ss(9.92,10.25,s))*t+.01}
const want={p:V(),r:1}
function drawBlob(s,dt,jump){blobAt(s,want);const p=blob.p;if(jump||!blob.init){p.copy(want.p);blob.v.set(0,0,0);blob.r=want.r;blob.init=true}
  const n=dt>.02?2:1,h2=dt/n;for(let i=0;i<n;i++){blob.v.addScaledVector(v1.copy(want.p).sub(p),h2*260).multiplyScalar(Math.exp(-h2*17));p.addScaledVector(blob.v,h2)}blob.r=lerp(blob.r,want.r,1-Math.exp(-dt*14))
  const r=blob.r*.86;v1.copy(blob.v).multiplyScalar(.045);if(v1.length()>r*1.3)v1.setLength(r*1.3);G.ball(p,r);G.ball(v2.copy(p).sub(v1),r*.72);G.ball(v2.copy(p).addScaledVector(v1,-1.9),r*.42)
  for(let i=0;i<4;i++){const a=i*1.57+now*(.35+i*.06),q=r*(.42+.1*Math.sin(now*1.3+i*2));G.ball(v2.set(p.x+Math.cos(a)*q,p.y+Math.sin(a*1.1+i)*q,p.z+.1*r),r*.55)}}

function drawWords(s,dt,jump){active.length=0;const f=Math.min(dt,.033)
  words.forEach((o,wi)=>{const vis=s>o.in-.02&&s<o.out+.55;o.L.forEach((l,i)=>{l.m.visible=vis;if(!vis){l.init=false;return}
    const born=o.in<0?1:ss(o.in+i*.045,o.in+.2+i*.045,s),gone=o.out>50?0:ss(o.out+i*.05,o.out+.17+i*.05,s),k0=U(o.F),rx=X(l.sx),ry=Y(l.sy)
    let tx=rx,ty=ry;if(wi==0){const u=ss(.04,.52,s);ty+=u*k0*(.11+.08*Math.sin(i*2.1+1));tx+=u*k0*.05*Math.sin(i*3)}
    const k=k0*born*(1-gone);tx=lerp(blob.p.x,lerp(tx,blob.p.x,gone),born);ty=lerp(blob.p.y,lerp(ty,blob.p.y,gone),born)
    if(l.pull){tx+=clamp((l.pull.x-l.p.x)*.22,-k0*.12,k0*.12);ty+=clamp((l.pull.y-l.p.y)*.22,-k0*.12,k0*.12);l.pull=null}
    if(jump||!l.init){l.p.set(tx,ty,-Z);l.v.set(0,0,0);l.k=k;l.init=true}
    l.p.z=-Z;for(let n=0;n<2;n++){const d=f/2;l.v.x+=(tx-l.p.x)*230*d;l.v.y+=(ty-l.p.y)*230*d;l.v.multiplyScalar(Math.exp(-d*11));l.p.addScaledVector(l.v,d)}l.p.z=-Z;l.k=k
    const g=k0*.3;l.u.pos.value.copy(l.p);l.u.k.value=Math.max(k,.0001);l.m.visible=k>k0*.03;l.u.lag.value.set(clamp(l.v.x*.05,-g,g),clamp(l.v.y*.05,-g,g));l.u.ro.value=(l.p.x-rx)/k0*-.12+Math.sin(now*1.1+i*1.7)*.012+(wi==0?ss(.04,.5,s)*.1*Math.sin(i*2.7):0);const b=1+Math.sin(now*1.7+i)*.008;l.u.sq.value.set(b,2-b)
    if(l.k>.3*k0)active.push(l)
    // feet stay on the wall: strings from where the letter was to where it is
    if(k>k0*.05){const fy=Y(l.foot);for(let j=0;j<2;j++){const q=l.sn[j]??={v:V(),m:null},x=(j-.5)*l.g.w/l.g.F*.52,a=v1.set(rx+x*k0*.8,fy-k0*(.02+.03*j),-Z).clone(),e=v2.set(l.p.x+x*k,l.p.y-(l.sy-l.foot)*-1/h*2*hH*(k/k0)+k*.16,-Z).clone(),len=a.distanceTo(e)/k0;if(jump)q.m=null;q.m=hang(e,a,q.m,q.v,0,f)
      if(len>.24&&len<1.15&&born>.98){const R=k0*.05;if(gone<.5)G.string(a,e,q.m,R*1.5,R*1.4,clamp(.75-len*.7,.14,.8));G.ball(a,R*1.7)}else if(wi==0&&s>.15&&s<1.1){const z=1-ss(.72,1,s);if(z>0)G.ball(a,k0*.075*z)}}}
    // and neighbours hold hands
    const nx=o.L[i+1];if(nx&&nx.init&&nx.foot==l.foot&&k>k0*.5&&nx.k>k0*.5){const q=l.nb??={v:V(),m:null},a=v1.set(l.p.x+l.g.w/l.g.F*k*.3,l.p.y-k*.1,-Z).clone(),e=v2.set(nx.p.x-nx.g.w/nx.g.F*k*.3,nx.p.y-k*.14,-Z).clone();if(jump)q.m=null;q.m=hang(e,a,q.m,q.v,k0*(.2+.1*Math.sin(i*4)),f);G.string(a,e,q.m,k0*.06,k0*.06,.42)}
  })})}

/* ---------- glue on the pile ---------- */
const tv=(p,M,o)=>o.copy(p).applyMatrix4(M).applyMatrix4(cam.matrixWorldInverse),a1=V(),b1=V(),m1=V()
function drawJoint(b,g,dt){const P=b.par?b.par.D:I,sz=b.toy?.85:1;for(const d of b.dabs){tv(d.p,P,a1);G.ball(a1,d.r*g*sz)}
  for(const t of b.str){a1.copy(t.a).applyMatrix4(P);b1.copy(t.b).applyMatrix4(b.m.matrix_);const L=a1.distanceTo(b1);t.m=hang(b1,a1,t.m,t.v,t.sag*(.5+L*.5),dt);m1.copy(t.m).applyMatrix4(cam.matrixWorldInverse);a1.applyMatrix4(cam.matrixWorldInverse);b1.applyMatrix4(cam.matrixWorldInverse);G.string(a1,b1,m1,t.r*1.7*g,t.r*1.7*g,clamp(.62-L*.22,.2,.6),0,1,6)}
  const d=b.drip,l=d.l*g*(1+.06*Math.sin(now+b.spin));if(d.p.y>.6&&!b.onWall){tv(d.p,P,a1);b1.copy(a1);b1.y-=l;m1.copy(a1).add(b1).multiplyScalar(.5);G.string(a1,b1,m1,.13*g,.085*g,.42,0,1,5);b1.y-=.02;G.ball(b1,.085*g);if(d.x>.18){a1.x+=d.x;b1.x+=d.x;b1.y+=l*.45;m1.copy(a1).add(b1).multiplyScalar(.5);G.string(a1,b1,m1,.1*g,.06*g,.4,0,1,4)}}}
function sway(b,dt,bx,bz){const n=Math.max(1,Math.ceil(dt/.009)),d=dt/n,wob=b.toy?.008:.011;for(let i=0;i<n;i++){const tz=-bx*b.lv*.17+Math.sin(now*.9+b.spin)*wob,tx=bz*b.lv*.1+Math.sin(now*.7+b.spin*2)*wob*.7;b.om.z+=((tz-b.th.z)*b.kk-b.om.z*b.cc)*d;b.om.x+=((tx-b.th.x)*b.kk-b.om.x*b.cc)*d;b.om.y+=(-b.th.y*b.kk-b.om.y*b.cc)*d;b.th.addScaledVector(b.om,d)}
  b.th.x=clamp(b.th.x,-.3,.3);b.th.y=clamp(b.th.y,-.3,.3);b.th.z=clamp(b.th.z,-.34,.34)
  mA.makeTranslation(b.piv.x,b.piv.y,b.piv.z);mB.makeRotationFromEuler(e1.set(b.th.x,b.th.y,b.th.z));mC.makeTranslation(-b.piv.x,-b.piv.y,-b.piv.z);b.D.copy(b.par?b.par.D:I).multiply(mA).multiply(mB).multiply(mC)}
const drag={on:false,x:0,y:0,bx:0,bz:0,vx:0,mv:0,s0:0}
let fanA=0
function drawBodies(s,dt){const show=s>2.2&&s<8.62;fanA+=dt*(mode=='rush'?16:2.2)
  for(const b of tower){if(!show){b.m.visible=false;continue}
    let u=clamp((s-(b.t-.4))/.4);if(rush<2.2&&s>5.9)u=clamp((rush-b.i*.2)/.16);const t=u*u*(1.6-.6*u);if(u>=1&&!b.hit){b.hit=1;const k=dt>0?1:0;b.om.z+=k*(b.off.x>0?1:-1)*1.3;if(b.par)b.par.om.z+=k*(b.off.x>0?1:-1)*1;blob.v.y-=k*2}else if(u<1)b.hit=0
    b.m.visible=u>0;b.u=u;sway(b,dt,drag.bx,drag.bz);if(u<=0)continue;b.m.matrix_??=new T.Matrix4();b.m.matrix.copy(b.D)
    if(u<1){v1.copy(b.rp).addScaledVector(b.off,(1-t)*(b.k=='fan'?1:Math.max(1,(cs.d*TAN*asp+3)/11)));v1.y-=Math.sin(u*PI)*(b.k=='fan'?0:.8);q1.setFromAxisAngle(b.ax,(1-t)*3.4).multiply(b.rq);b.m.matrix.multiply(mA.compose(v1,q1,ONE))}else b.m.matrix.multiply(b.rest)
    b.m.matrix_.copy(u<1?I:b.D);if(b.k=='fan')b.m.matrix.multiply(mA.makeRotationY(fanA));b.m.matrixWorldNeedsUpdate=true
    if(u>=1)drawJoint(b,rush<2.2?1:ss(b.t-.01,b.t+.1,s),Math.min(dt,.03))}
  const t=s>8.0&&s<10;for(const b of mess){b.m.visible=t;if(!t)continue;sway(b,dt,drag.bx,drag.bz);b.m.matrix_??=new T.Matrix4();b.m.matrix_.copy(b.D);b.m.matrix.copy(b.D).multiply(b.rest);b.m.matrixWorldNeedsUpdate=true;const g=clamp((now-b.born)/.25);drawJoint(b,g*(2-g)*(1+.35*Math.sin(g*PI)),Math.min(dt,.03))}
  flying=flying.filter(b=>{b.m.visible=t;const n=Math.max(1,Math.ceil(dt/.007));for(let i=0;i<n;i++)if(fly(b,dt/n))return false;b.m.matrix.copy(b.rest);b.m.matrixWorldNeedsUpdate=true;return true})}

/* a curtain of glue carries each change of colour */
function curtain(s){let i=WIPE.findIndex(q=>s<q[1]);if(i<0)i=WIPE.length-1;const[a,b]=WIPE[i],t=clamp((s-a)/(b-a)),y=lerp(1.75,-1.45,t);const A=k=>k==2?tint:WALLS[k];BG.a.value.copy(A(i));BG.b.value.copy(A(i+1));BG.Y.value=t<=0?3:t>=1?-3:y;const n=y<.72?i+1:i;WALL.value.copy(y<0?BG.b.value:BG.a.value)
  if(n!=curtain.n){curtain.n=n;INKS[n]?document.body.style.setProperty('--ink',INKS[n]):document.body.style.removeProperty('--ink');$('meta[name=theme-color]').content='#'+WALLS[n].getHexString()}
  if(t<=0||t>=1)return;const z=-(cs.d+1),H=-z*TAN,oX=ox*H/hH,oY=oy*H/hH,N=26;let pX,pY;for(let j=0;j<=N;j++){const x=(j/N*2-1)*asp*1.06,yy=y+edge(x),vx=x*H-oX,vy=yy*H-oY;if(j)G.cap(pX,pY,z,H*.062,vx,vy,z,H*.062,j==1,j==N);pX=vx;pY=vy
    if(j%3==1){const l=H*(.16+.34*Math.abs(Math.sin(j*7.3)))*Math.sin(Math.min(t*2.2,1)*PI/2);a1.set(vx,vy,z);b1.set(vx+H*.01,vy-l,z);m1.set(vx,vy-l*.5,z);G.string(a1,b1,m1,H*.085,H*.045,.42,0,1,5);b1.y-=H*.02;G.ball(b1,H*.045)}}}

/* ---------- input ---------- */
addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.t=now;ptr.ui=e.target.id!='gl';if(!ptr.on){ptr.on=true;ptr.px=ptr.x;ptr.py=ptr.y}if(drag.on&&e.pointerId==drag.id){const k=2.4/Math.min(w,900);drag.mv=Math.max(drag.mv,Math.hypot(e.clientX-drag.x,e.clientY-drag.y));drag.bx=clamp((e.clientX-drag.x)*k,-1.2,1.2);drag.bz=clamp((e.clientY-drag.y)*k,-1,1)
   const g=Math.sign(e.movementX);if(Math.abs(drag.bx)>.35&&g&&g!=drag.dir){drag.dir=g;if(now-(drag.ct||0)>.12){drag.ct=now;bump()}}}},{passive:true})
document.addEventListener('pointerleave',()=>ptr.on=false)
const bump=()=>{if(S>5.9&&S<8){$('#shakes').textContent=++shakes}}
const grab=s=>s>2.6&&s<8.05||s>8.45&&s<9.55
$('#gl').addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&e.button)return;ptr.x=e.clientX;ptr.y=e.clientY;ptr.t=now;ptr.on=true;if(!grab(S))return;if(e.pointerType=='mouse')e.preventDefault();Object.assign(drag,{on:true,id:e.pointerId,x:e.clientX,y:e.clientY,mv:0,dir:0,b:null,m:null,v:V()});{const f=aim(e.clientX,e.clientY,true);let d=9;for(const b of S<8.2?tower:mess){if(!b.m.visible)continue;for(const p of b.m.geometry.pts){v1.copy(p).applyMatrix4(b.m.matrix);const q=Math.hypot(v1.x-f.x,v1.y-f.y);if(q<d){d=q;drag.b=b;drag.l=v1.clone().applyMatrix4(mA.copy(b.D).invert())}}}if(d>2.5)drag.b=null}root.classList.add('grab');try{$('#gl').setPointerCapture(e.pointerId)}catch(x){}})
const drop=(e,ok)=>{if(!drag.on||e.pointerId!=drag.id)return;drag.on=false;root.classList.remove('grab');if(Math.abs(drag.bx)>.2)bump();drag.bx=drag.bz=0;if(ok&&drag.mv<9&&S>8.45&&S<9.55)throwIt(aim(e.clientX,e.clientY))}
addEventListener('pointerup',e=>drop(e,true));addEventListener('pointercancel',e=>drop(e,false))
const ray=new T.Raycaster();function aim(x,y,raw){if(!raw){y=clamp(y,h*.2,h*.86);if(!tall&&y<h*.5)x=Math.max(x,w*.3);if(tall)y=Math.max(y,h*.36);x=clamp(x,w*.08,w*.92)}ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),cam);const o=ray.ray.origin,d=ray.ray.direction,t=(-.2-o.z)/d.z;const p=o.clone().addScaledVector(d,t);if(!raw)p.y=Math.max(.5,p.y);return p}
// buttons lean after the pointer, then let go
$$('.cap button').forEach(b=>{let x=0,y=0,vx=0,vy=0,tx=0,ty=0,run=0;const step=()=>{vx=(vx+(tx-x)*.16)*.8;vy=(vy+(ty-y)*.16)*.8;x+=vx;y+=vy;b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;if(tx||ty||Math.abs(vx)+Math.abs(vy)+Math.abs(x)>.1)requestAnimationFrame(step);else{run=0;b.style.transform=''}}
  b.addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;const r=b.getBoundingClientRect();tx=clamp((e.clientX-r.left+x-r.width/2)*.28,-14,14);ty=clamp((e.clientY-r.top+y-r.height/2)*.3,-8,8);if(!run){run=1;step()}});b.addEventListener('pointerleave',()=>tx=ty=0)})
const goTo=s=>{scrollTo(0,s*unit)};$$('[data-s]').forEach(a=>a.onclick=e=>{e.preventDefault();goTo(+a.dataset.s)})

/* ---------- run ---------- */
const caps=$$('[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,o:-1}))
let unit=1,S=0,now=0,last=0,slow=0,nF=0,lw=0
function fit(){w=innerWidth;const H=$('#gl').clientHeight;if(coarse&&w==lw&&Math.abs(H-h)<130&&h>1){return}lw=w;h=H;asp=w/h;tall=asp<.8;squat=h<480;unit=Math.min(innerHeight,1000)*(squat?1.5:1);spacer.style.height=END*unit+innerHeight+'px';cam.aspect=asp;cam.updateProjectionMatrix();gl.setPixelRatio(dpr);gl.setSize(w,h,false);const W=gl.domElement.width,Q=gl.domElement.height;buf.setSize(W,Q);const g=clamp(620/Math.min(W,Q),.5,.8);G.rt.setSize(Math.round(W*g),Math.round(Q*g));BG.asp.value=WA.asp.value=asp;layout()}
function frame(t,once){
  if(!once)requestAnimationFrame(frame);if(document.hidden||(!once&&scrollY>spacer.offsetHeight+4)){last=t;return}
  const raw=(t-last)/1000,dt=once?0:clamp(raw,0,.05);last=t;now+=dt;const goal=clamp(scrollY/unit,0,END),jump=Math.abs(goal-S)>1.1||once&&!nF;S=jump?goal:S+(goal-S)*(1-Math.exp(-dt*9));const s=S
  px=lerp(px,ptr.on?ptr.x/w*2-1:0,1-Math.exp(-dt*4));py=lerp(py,ptr.on?ptr.y/h*2-1:0,1-Math.exp(-dt*4))
  if(mode&&(s<6.9||s>8.12))setMode(mode=='rush'?'':mode),mode&&(mode='');rush+=dt
  wet=lerp(wet,mode=='drown'?1:0,1-Math.exp(-dt*(mode=='drown'?1.5:4)));heat=lerp(heat,mode=='cook'?1:0,1-Math.exp(-dt*2.5));rushC=lerp(rushC,mode=='rush'?1:0,1-Math.exp(-dt*6));tint.copy(WALLS[2]).lerp(hot,heat).lerp(quick,rushC);cpU.heat.value=heat;cpU.time.value=now;SK.material.uniforms.hot.value=heat;water.visible=wet>.01;WA.Y.value=lerp(-1.15,tall?.1:.46,wet);WA.time.value=now;if(wet>.3&&!drag.on)drag.wx=Math.sin(now*1.1)*.16*wet
  if(!drag.on)drag.bx=drag.wx||0;drag.wx=0
  camera(s);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();G.px.value=TAN*2/G.rt.height*1.1;G.begin();curtain(s);drawBodies(s,dt);drawBlob(s,dt,jump);drawWords(s,dt,jump);cursor(dt)
  SK.material.uniforms.P.value.set(cam.projectionMatrix.elements[10],cam.projectionMatrix.elements[14]);G.end(gl,cam)
  wall.visible=floor.visible=s>2.2&&s<9.9;gl.shadowMap.autoUpdate=wall.visible
  for(const c of caps){const o=Math.min(ss(c.a,c.a+.1,s),1-ss(c.b-.08,c.b,s));if(Math.abs(o-c.o)>.004||o==0&&c.o!=0||o==1&&c.o!=1){c.o=o;c.e.style.opacity=o.toFixed(3);c.e.style.visibility=o>.02?'visible':'hidden'}}
  gl.setRenderTarget(buf);gl.setClearColor(0,1);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(cpS,cam)
  if(!once&&(nF++>90||t>7000)&&raw<.4){slow=lerp(slow,Math.min(raw,.1),.03);if(slow>.021&&dpr>.8){dpr=Math.max(.8,dpr*(raw>.034?.7:.85));slow=.012;lw=0;fit()}}
  if(nF==2)root.classList.add('go');window.__stat={n:nF,dpr,caps:G.n}}
fit();addEventListener('resize',fit);tower.forEach(b=>{b.m.matrix_=new T.Matrix4();sway(b,0,0,0);b.m.matrix.copy(b.rest)});seedMess();S=clamp(scrollY/unit,0,END)
for(const m of[wall,floor,...tower.map(b=>b.m)])m.visible=true;gl.compile(scene,cam)
if(location.hash){const a=$(`[data-s][href="${location.hash}"]`);if(a)goTo(+a.dataset.s)}
requestAnimationFrame(frame)
window.__go=goTo
window.__d={hide:v=>hideThreads=v,set:goTo,beats:()=>[0,1.65,3,3.8,4.65,5.55,6.5,7.5,9,END],throwAt:(k,x,y)=>{kind=k;throwIt(aim(x,y))},mode:setMode,kick:x=>tower.forEach(b=>b.om.z+=x),n:()=>mess.length,
 bounds(){const box=(n,pts)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of pts){const x=(p.x+1)/2*w,y=(1-p.y)/2*h;a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y)}return[n,a,b,c,d]}
  return{nav:$('.top').getBoundingClientRect().bottom,title:active.map(l=>{const a=l.g.w/l.g.F/2*l.k,b=(l.g.up+l.g.dn)/l.g.F/2*l.k;return box(l.ch,[[-1,-1],[1,1]].map(q=>V(l.p.x+q[0]*a,l.p.y+q[1]*b,-Z).applyMatrix4(cam.projectionMatrix)))}).concat(active.length?[box('dot',[[-1,-1],[1,1]].map(q=>V(blob.p.x+q[0]*blob.r,blob.p.y+q[1]*blob.r,blob.p.z).applyMatrix4(cam.projectionMatrix)))]:[]),
   things:tower.concat(mess).filter(b=>b.m.visible&&(b.toy||b.u>=1)).map(b=>box(b.k,b.m.geometry.pts.map(p=>p.clone().applyMatrix4(b.m.matrix).project(cam))))}}}
}
