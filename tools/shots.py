"""contact sheets: python tools/shots.py URL OUT.jpg w h s1,s2,..."""
import sys,os,io
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
url,out,w,h,ss=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),[x for x in sys.argv[5].split(',')]
cell=int(sys.argv[6]) if len(sys.argv)>6 else 480
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    m=w<700 or h<480
    c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1);pg=c.new_page();E=[]
    pg.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:400]));pg.on('pageerror',lambda e:E.append(str(e)[:300]))
    pg.goto(url);pg.wait_for_timeout(3500);im=[]
    for x in ss:
        wait=1500
        if ':' in x:x,wait=x.split(':');wait=int(wait)
        pg.evaluate(f'window.__go?__go({float(x)}):0') if float(x)<99 else pg.evaluate('scrollTo(0,1e6)')
        pg.wait_for_timeout(wait);im.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    print(E[:4]);b.close()
ch=round(cell*h/w);n=max(1,1920//cell) if w>700 else 8;s=Image.new('RGB',(n*cell,-(-len(im)//n)*ch))
for i,x in enumerate(im):s.paste(x.resize((cell,ch),Image.LANCZOS),(i%n*cell,i//n*ch))
s.save(out,quality=82)
