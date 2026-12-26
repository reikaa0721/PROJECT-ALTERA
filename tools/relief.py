"""Rebuild the portal's topographic plate from the republic atlas. Requires NumPy, SciPy, Pillow."""
from pathlib import Path
import json,re
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import zoom,distance_transform_edt, gaussian_filter
base=Path(__file__).resolve().parents[1]
paths=json.loads((base/'src/atlasData.ts').read_text().split('provinces=')[1].split(';')[0])
points=re.findall(r'\[([0-9]+), ([0-9]+)\]',(base/'src/Atlas.tsx').read_text().split('const capitals = [')[1].split('//')[0])[:12]
w,h=2500,1300
mask=Image.new('L',(w,h))
draw=ImageDraw.Draw(mask)
for path in paths:
 for ring in re.findall(r'M([^Z]+)Z',path):
  draw.polygon([(int(x)*w/4000,int(y)*h/2080) for x,y in re.findall(r'(\d+),(\d+)',ring)],255)
land=np.array(mask)>0
dist=distance_transform_edt(land)
ocean=distance_transform_edt(~land)
rng=np.random.default_rng(1972)
def field(n):
 a=rng.standard_normal((max(4,h//n),w//n),dtype=np.float32)
 return zoom(a,(h/a.shape[0],w/a.shape[1]),order=3)
Y,X=np.mgrid[:h,:w].astype('float32')/2.5
def bump(x,y,rx,ry):
 return np.exp(-((X-x)/rx)**2-((Y-y)/ry)**2)
shelf=1-np.exp(-dist/35)
ridge=(1.3*bump(426,116,169,72)+.86*bump(216,210,110,100)+.88*bump(600,200,133,85)+.8*bump(420,363,120,64)+.9*bump(736,301,100,65))
a=np.zeros((h,w));weight=1
for n in (120,62,29,15,8,4,2):
 v=(1.26-np.minimum(1.26,np.abs(field(n))))**1.6
 a+=v*weight*n**.85
 weight=np.clip(.45+v*.73,.5,1.6)
height=shelf*(.12+ridge**1.3)*(a+3.4*field(2))*.34+np.minimum(1,dist/14)*7
y,x=np.gradient(height)
illum=np.clip((-.7*x-.58*y+1)/(1+x*x+y*y)**.5,-1,1)
rough=field(1)
tone=illum*48+height*.62-18+rough*5+.48*dist**.7
ink=np.stack([30+tone*.9,78+tone,78+tone*.87],axis=-1)
shade=(1-np.minimum(1,(a+height)/180))*.45
ink*=1-shade[:,:,None]
# Port lights, road junctions and settlements clustered around the regional capitals
lum=np.zeros((h,w),np.float32)
for idx,(cx,cy) in enumerate(points):
 for k,r in [(860,34),(610,11),(185,3)]:
  if idx in (0,9):k*=3
  u,v=rng.normal(0,r,(2,k))
  u=(int(cx)+u)*2.5; v=(int(cy)+v*.67)*2.5
  lum[v.astype(int).clip(0,h-1),u.astype(int).clip(0,w-1)]=rng.random(k)**3
lum+=((rng.random((h,w))>.9978)*rng.random((h,w))**3)*.64
lum*=land
lights=gaussian_filter(lum,1)*6+gaussian_filter(lum,6)*2+lum*.46
ink+=lights[:,:,None]*np.array([315,164,42])
surf=np.exp(-ocean/19)
contour=np.maximum(0,np.sin((ocean+.45*field(7))/3.15))**15*np.exp(-ocean/45)
water=np.stack([8+11*surf+53*contour,29+58*surf+76*contour,33+51*surf+68*contour],axis=-1)
plate=np.where(land[:,:,None],ink,water)
alpha=np.where(land,255,255*np.exp(-ocean/80))
# Feather only the surrounding ocean so the live web grid runs to the coast.
rgba=np.dstack([plate,alpha]).clip(0,255).astype('uint8')
Image.fromarray(rgba).save(base/'public/relief.webp',quality=91,method=5)
