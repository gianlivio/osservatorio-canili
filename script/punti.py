# Dispone 4.982 punti (uno per contratto) sulla foto del cane: Voronoi pesato sul tono. Uso: punti.py foto.webp uscita.json
import sys,json,numpy as np
from PIL import Image,ImageOps
from scipy.spatial import cKDTree
N=4982
i=Image.open(sys.argv[1]).convert('RGBA');i=i.crop(i.getbbox());k=700/max(i.size);i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS)
a=np.asarray(i).astype(float);g=a[...,:3].mean(-1)/255;al=a[...,3]/255
m=al>.5;lo,hi=np.percentile(g[m],[3,97]);g=np.clip((g-lo)/(hi-lo),0,1)
from scipy.ndimage import gaussian_filter as gf
mm=gf(m.astype(float),22)+1e-6;loc=gf(np.where(m,g,0),22)/mm;g=np.clip(g+(g-loc)*1.1,0,1)
# contorno: un filo di densità in più dove finisce la figura
from scipy.ndimage import gaussian_filter as gf
bordo=np.clip(m-gf(m.astype(float),5),0,1)
w=np.where(m,.05+(1-g)**1.7+bordo*.9,0);
H,W=w.shape;ys,xs=np.nonzero(w>0);pw=w[ys,xs];P=np.c_[xs,ys].astype(float)
r=np.random.default_rng(7);p=P[r.choice(len(P),N,False,pw/pw.sum())]+r.random((N,2))
for t in range(70):
    _,q=cKDTree(p).query(P);s=np.bincount(q,pw,N);ok=s>0
    for d in(0,1):p[ok,d]=(np.bincount(q,pw*P[:,d],N)[ok]/s[ok])
im=Image.new('L',(W*2,H*2),240)
from PIL import ImageDraw
D=ImageDraw.Draw(im)
for x,y in p*2:D.ellipse((x-2.9,y-2.9,x+2.9,y+2.9),fill=18)
im.save(sys.argv[2]+'.png')
json.dump({'w':W,'h':H,'p':[int(round(v)) for xy in p for v in(xy[0]*10,xy[1]*10)]},open(sys.argv[2],'w'),separators=(',',':'))
