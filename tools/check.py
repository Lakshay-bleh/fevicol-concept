# At every settled beat: letters, tower and text inside the safe area, no text on a letter or an object, text big enough.
import sys,json,os
from playwright.sync_api import sync_playwright
URL=sys.argv[1];SH=sys.argv[2] if len(sys.argv)>2 else None
SIZES=[(1513,784),(1366,650),(1920,1080),(390,844),(844,390)]
TXT='''()=>{const o=[];const vis=e=>{for(let q=e;q&&q!==document.body;q=q.parentElement){const c=getComputedStyle(q);if(c.visibility=='hidden'||c.display=='none'||+c.opacity<.5)return false}return true};
const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode;if(!n.data.trim())continue;const e=n.parentElement;if(e.closest('.word,script,footer')||!vis(e))continue;const r=document.createRange();r.selectNodeContents(n);const lead=e.tagName=='H2'?.24*parseFloat(getComputedStyle(e).fontSize):0;/* Modak's line box starts well above its letters */for(const b of r.getClientRects())o.push([n.data.trim().slice(0,28),b.left,b.top+lead,b.right,b.bottom,parseFloat(getComputedStyle(e).fontSize),e.closest('header,.banner')?1:e.closest('.toy')?2:0])}return o}'''
def hit(a,b,p=0):return a[0]<b[2]-p and b[0]<a[2]-p and a[1]<b[3]-p and b[1]<a[3]-p
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    for W,H in SIZES:
        m=min(W,H)<500;c=b.new_context(viewport={'width':W,'height':H},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1);g=c.new_page();er=[]
        g.on('console',lambda m:er.append(m.text[:300]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:er.append(str(e)[:300]))
        g.goto(URL);g.wait_for_timeout(2500);out=[]
        for v in g.evaluate('__d.beats()'):
            g.evaluate(f'__d.set({v})');g.wait_for_timeout(1400);B=g.evaluate('__d.bounds()');X=g.evaluate(TXT);n=B['nav'];f=[]
            for t in B['title']:
                if t[1]<6 or t[3]>W-6 or t[2]<n-6 or t[4]>H:f.append(('title',t))
            for t in X:
                r=t[1:5]
                if r[0]<6 or r[2]>W-6 or r[1]<0 or r[3]>H:f.append(('text off',t))
                if t[6]!=1:
                    if t[5]<(16 if m else 18)-.1:f.append(('small',t))
                    if r[1]<n-4:f.append(('under nav',t))
                    for u in B['title']:
                        if hit(r,u[1:],4):f.append(('text/title',t[0],u))
                    if t[6]==0:
                        for u in B['things']:
                            if hit(r,u[1:],6):f.append(('text/'+u[0],t[0],[round(z) for z in r],u))
            if v in(3,6.5,7.5,9):
                for u in B['things']:
                    if u[1]<0 or u[3]>W or u[2]<n-34 or u[4]>H+4:f.append(('object cut',u))
            if f:out.append((round(v,2),len(f),f[:3]))
            if SH:g.screenshot(path=f'{SH}/{W}_{v:.2f}.png')
        bad+=len(out)+len(er);print(f'{W}x{H}','PASS' if not out else '',er[:2]);[print('  ',json.dumps(o)[:380]) for o in out];c.close()
    b.close()
print('ALL PASS' if not bad else f'{bad} problems');sys.exit(bool(bad))
