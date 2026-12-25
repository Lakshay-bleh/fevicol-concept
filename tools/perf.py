"""load size and frame rate over one full 20 s scroll: python tools/perf.py URL"""
import sys,os
from playwright.sync_api import sync_playwright
FPS="""async()=>{const H=document.documentElement.scrollHeight-innerHeight*1.4,T=20000,f=[];let l=performance.now(),t0=l;
await new Promise(d=>{(function k(n){f.push(n-l);l=n;const t=(n-t0)/T;scrollTo(0,H*t);t<1?requestAnimationFrame(k):d()})(l)});
f.sort((a,b)=>a-b);return{fps:+(1000*f.length/f.reduce((a,b)=>a+b)).toFixed(1),p95:+f[f.length*.95|0].toFixed(1),p99:+f[f.length*.99|0].toFixed(1),max:+f.at(-1).toFixed(0),canvas:document.querySelector('#gl').width,dpr:__stat.dpr}}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    for n,kw,thr in(('1513x784',dict(viewport={'width':1513,'height':784}),1),('1920x1080',dict(viewport={'width':1920,'height':1080}),1),('phone 390, cpu/4',dict(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True),4)):
        c=b.new_context(**kw);g=c.new_page();E=[];g.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:200]));g.on('pageerror',lambda e:E.append(str(e)[:300]));sz=[];cd=c.new_cdp_session(g);cd.send('Network.enable');cd.on('Network.loadingFinished',lambda e:sz.append(e['encodedDataLength']))
        if thr>1:cd.send('Emulation.setCPUThrottlingRate',{'rate':thr})
        g.goto(sys.argv[1]);g.wait_for_function("document.documentElement.classList.contains('go')");t=g.evaluate('performance.now()|0');g.wait_for_timeout(2500)
        print(n,'KB',round(sum(sz)/1024),'ready ms',t,g.evaluate(FPS),'overflowX',g.evaluate('document.documentElement.scrollWidth>innerWidth'),E[:3]);c.close()
    b.close()
