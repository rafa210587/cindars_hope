import numpy as np, math
from PIL import Image
from pathlib import Path
p=Path(__file__).parent
N=48
names=['cauda','patas','tronco','cabeca','orelhas','expressao']
sheets=[Image.new('RGBA',(18*N,5*N)) for _ in names]
colors=[
['211d21','332a2b','45312b','584034','70503b','89674a','a37d58','b9946d','ccac82'],
['282326','3a2d2b','503831','654735','7a5840','916c50','aa8361','bc9b74','cfae88'],
['322b29','4e4137','695949','897662','ad977c','c2ab8e','d6c1a3','e6d6be','efdfca'],
['261d24','382a2a','48302d','573a31','684a3a','805a42','8e6951','a27d65','b09078'],
['31252b','453139','62444a','785458','8c6868','a17d76','b59083','c7a092','cfa99d'],
['26302c','34483e','415e4d','58745a','748e6b','90a181','a7b794','bbccb1','cad8bd']]
pal=np.array([[tuple(bytes.fromhex(c)) for c in v] for v in colors])
Y,X=np.indices((N,N))
for row,yaw in enumerate(np.linspace(0,np.pi,5)):
 for frame in range(18):
  Z=np.full((N,N),-1e4); L=np.full((N,N),-1); out=np.zeros((N,N,4),np.uint8)
  sy,cy=np.sin(yaw),np.cos(yaw); st,ct=.42,np.sqrt(1-.42**2)
  right=np.array([sy,cy,0]); front=np.array([cy*ct,-sy*ct,st]); up=np.cross(right,front)
  # Screen basis: standing height runs upward, ground depth moves toward camera.
  down=np.array([cy*st,-sy*st,-ct])
  scale=1.23; origin=np.array([.5+N/2,35.5])
  rays=(X[...,None]+.5-origin[0])/scale*right+(Y[...,None]+.5-origin[1])/scale*down
  light=-.43*right-.74*down+.50*front
  phase=frame/8 if frame<8 else 0.
  sit=[.18,.62,.94,1,1,1,.88,.65,.38,.12][frame-8] if frame>=8 else 0.
  breathe=(.23*np.sin(frame*1.6) if frame>=8 else .24*np.cos(phase*4*np.pi))
  def blob(layer,pos,rad,material=1,pattern=None):
   pos=np.asarray(pos); rad=np.asarray(rad); rr=(rays-pos)/rad; v=front/rad
   a=np.sum(v*v); b=np.sum(rr*v,axis=2); c=np.sum(rr*rr,axis=2)-1; d=b*b-a*c
   t=(-b+np.sqrt(np.maximum(0,d)))/a
   m=(d>=0)&(t>Z)
   if not m.any():return
   loc=rays[m]+t[m,None]*front-pos; n=loc/(rad*rad); n/=np.linalg.norm(n,axis=1)[:,None]
   lit=n@light
   # Small palette clusters model fur, broader bands describe tabby markings.
   lev=np.clip(np.floor(3.7+4.1*lit+.22*np.sin(loc[:,0]*1.2+loc[:,2])),0,8).astype(int)
   mat=np.full(len(lev),material)
   if pattern=='tabby':
    x,y,z=loc.T
    stripe=(np.cos(x*1.59+abs(y)*.65+z*.20)>.43)&(z>-.65)
    mat[stripe]=3;lev[stripe]=np.maximum(0,lev[stripe]-1)
   if pattern=='face':
    x,y,z=loc.T
    stripe=(np.cos(y*2.4+x*.3)>.45)&(z>.9)
    mat[stripe]=3;mat[(z<-.7)&(x>1.4)]=2
   Z[m]=t[m];L[m]=layer;out[m,:3]=pal[mat,lev];out[m,3]=255
  def tube(l,a,b,r1,r2,mat):
   a=np.array(a);b=np.array(b); steps=max(3,math.ceil(np.linalg.norm(b-a)*1.4))
   for j,u in enumerate(np.linspace(0,1,steps)):
    r=r1*(1-u)+r2*u;blob(l,a*(1-u)+b*u,(r,r,r),mat)
  hip=9.6-5.5*sit+breathe; sh=10.1+1*sit+breathe
  for side in (-1,1):
   for fore in (0,1):
    x=4.9 if fore else -5.7;y=side*(2.65 if fore else 2.7)
    cycle=(phase+(.5 if side>0 else 0)+(.78 if fore else 0))%1
    slide=(2.8-5.6*cycle/.62 if cycle<.62 else -2.8+5.6*(cycle-.62)/.38)*(1-sit)
    lift=(1.9*np.sin(np.pi*(cycle-.62)/.38) if cycle>.62 else 0)*(1-sit)
    base=(x,y,sh-.5 if fore else hip)
    paw=(x+slide+(1.1 if fore else 2.2+2.8*sit),y,.9+lift)
    knee=(x+(-1.2 if fore else 2.85)+slide*.25,y,6.3-2*sit+lift*.35)
    hock=(paw[0]-.8 if fore else x-1.3+slide*.55,y,2.5+lift)
    tube(1,base,knee,2.1,1.35,1);tube(1,knee,hock,1.4,.92,1)
    tube(1,hock,paw,.95,.85,2 if fore else 1);blob(1,paw,(1.8,1.23,.94),2 if fore or side<0 else 1)
  tail=[]
  for j in range(17):
   u=j/16
   tail.append((-7-8*u+1.8*u**3+12*sit*u*u,2*u*np.sin(phase*6.28+.8*u)+5.5*sit*np.sin(u*np.pi*.75),hip+.7+9*np.sin(u*1.45)*(1-sit)-5.9*sit*u-2*u**5+1.1*u*np.sin(phase*6.28-u*3)))
  for j,(a,b) in enumerate(zip(tail,tail[1:])):tube(0,a,b,1.43-.038*j,1.40-.038*j,3 if j in (5,6,10,11,15) else 1)
  blob(2,(-4.5,0,hip),(5.6,3.65,4.15),1,'tabby')
  blob(2,(.2,0,(hip+sh)/2),(7.3,3.35,3.65),1,'tabby')
  blob(2,(4.6,0,sh),(3.9,3.44,4.05),1,'tabby')
  blob(2,(6,0,sh+1.6),(2.55,2.8,3.9),2)
  hx=7.1-1.2*sit; hz=sh+4.1+.23*np.sin(phase*np.pi*2)
  blob(3,(hx,0,hz),(3.75,3.83,3.55),1,'face')
  for side in (-1,1):
   # successive, tapered sections keep both ear tips pointed
   for j in range(8):
    u=j/8;y=side*(2.2+.56*u);x=hx-.3-.6*u;z=hz+2.15+3*u
    blob(4,(x,y,z),(1.78*(1-u)+.24,1.32*(1-u)+.2,.58),3)
    if j<6:blob(4,(x+.99*(1-u),y,z+.06),(.78*(1-u),.85*(1-u),.36),4)
   blob(3,(hx+2.95,side*1.0,hz-.83),(1.75,1.52,1.20),2)
   blob(5,(hx+2.65,side*2.45,hz+.18),(.91,.90,.87),0)
   if frame!=12:
    blob(5,(hx+3.13,side*2.48,hz+.25),(.50,.58,.64),5)
  blob(5,(hx+4.72,0,hz-.42),(.51,.73,.44),4)
  mask=L>=0
  edge=mask & (~np.roll(mask,-1,axis=0)|~np.roll(mask,-1,axis=1))
  out[edge,:3]=(out[edge,:3]*.66).astype(np.uint8)
  for r,im in enumerate(sheets):
   data=out.copy();data[L!=r]=0;im.paste(Image.fromarray(data),(frame*N,row*N))
for n,im in zip(names,sheets):im.save(p/(n+'.png'))
