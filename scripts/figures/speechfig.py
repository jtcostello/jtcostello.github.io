import numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
from matplotlib.path import Path
from matplotlib.patches import PathPatch
rng=np.random.default_rng(7)
fig=plt.figure(figsize=(4,4),dpi=200); ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,1); ax.set_ylim(0,1); ax.axis('off'); ax.set_aspect('equal')
blue='#2f6fd6'; dark='#1f2328'; gray='#7a8088'
# --- brain (lateral view), top-left
def cr(pts,n=30,closed=True):
    P=np.array(pts); out=[]
    m=len(P)
    for k in range(m if closed else m-3):
        p0,p1,p2,p3=P[(k-1)%m],P[k%m],P[(k+1)%m],P[(k+2)%m]
        for tt in np.linspace(0,1,n,endpoint=False):
            out.append(0.5*((2*p1)+(-p0+p2)*tt+(2*p0-5*p1+4*p2-p3)*tt**2+(-p0+3*p1-3*p2+p3)*tt**3))
    return np.array(out)
def tr(pts,cx=0.03,cy=0.66,s=0.33): return [(cx+s*x,cy+s*y) for x,y in pts]
outline=tr([(0.10,0.36),(0.05,0.55),(0.18,0.72),(0.45,0.80),(0.72,0.74),(0.90,0.58),(0.95,0.42),(0.82,0.30),(0.62,0.26),(0.48,0.14),(0.30,0.16),(0.18,0.26)])
o=cr(outline)
cb=cr(tr([(0.66,0.26),(0.80,0.30),(0.90,0.24),(0.86,0.12),(0.72,0.10),(0.62,0.17)]))
ax.fill(cb[:,0],cb[:,1],fc='#ece9e4',ec=gray,lw=1.2,zorder=0)
for yy in (0.15,0.19,0.23):
    q=np.array(tr([(0.66,yy),(0.86,yy+0.01)])); ax.plot(q[:,0],q[:,1],color=gray,lw=0.6,alpha=.6,zorder=0)
bp=ax.fill(o[:,0],o[:,1],fc='#f3f1ee',ec=gray,lw=1.4,zorder=1)[0]
def line(pts,lw=1.1,a=1):
    q=cr(pts,closed=False) if len(pts)>3 else np.array(pts)
    ln,=ax.plot(q[:,0],q[:,1],color=gray,lw=lw,alpha=a,zorder=2); ln.set_clip_path(bp)
line(tr([(0.20,0.30),(0.22,0.32),(0.40,0.38),(0.62,0.46),(0.66,0.47)]))           # lateral fissure
line(tr([(0.52,0.82),(0.50,0.78),(0.46,0.66),(0.48,0.56),(0.43,0.44),(0.42,0.41)])) # central sulcus
line(tr([(0.40,0.80),(0.38,0.76),(0.34,0.64),(0.36,0.54),(0.31,0.44),(0.30,0.40)]),0.9,.7) # precentral
line(tr([(0.62,0.78),(0.60,0.74),(0.58,0.64),(0.62,0.56),(0.60,0.50),(0.60,0.48)]),0.9,.7)
line(tr([(0.15,0.62),(0.14,0.60),(0.24,0.56),(0.20,0.48),(0.26,0.44),(0.27,0.43)]),0.9,.6)
line(tr([(0.70,0.66),(0.69,0.64),(0.78,0.58),(0.74,0.48),(0.82,0.42),(0.83,0.41)]),0.9,.6)
line(tr([(0.30,0.24),(0.31,0.25),(0.42,0.27),(0.56,0.31),(0.62,0.33)]),0.9,.6)      # temporal sulcus
cx,cy=0.03+0.33*0.36,0.66+0.33*0.55
# arrays on speech motor cortex
for (ax_,ay_) in [(cx-0.005,cy-0.02),(cx+0.02,cy+0.015)]:
    ax.add_patch(plt.Rectangle((ax_-0.011,ay_-0.011),0.022,0.022,fc=blue,ec='white',lw=0.8,zorder=3))
# --- spike raster, top-right
x0,x1=0.43,0.95
for i in range(9):
    y=0.95-i*0.032
    rate=rng.uniform(6,22); n=rng.poisson(rate)
    ts=np.sort(rng.uniform(0,1,n))
    burst=rng.uniform(0.2,0.8); ts=np.concatenate([ts,rng.normal(burst,0.05,rng.integers(3,9))])
    ts=ts[(ts>0)&(ts<1)]
    ax.vlines(x0+(x1-x0)*ts,y-0.011,y+0.011,color=blue,lw=1.1,alpha=0.55+0.45*(i%3==0))
ax.add_patch(FancyArrowPatch((0.36,0.84),(0.42,0.84),arrowstyle='-|>',mutation_scale=12,lw=1.4,color=gray))
# --- decoder
ax.add_patch(FancyArrowPatch((0.5,0.6),(0.5,0.53),arrowstyle='-|>',mutation_scale=16,lw=1.8,color=dark))
ax.add_patch(FancyBboxPatch((0.25,0.40),0.5,0.12,boxstyle='round,pad=0.01,rounding_size=0.03',fc='white',ec=dark,lw=1.8))
ax.text(0.5,0.46,'Decoder',ha='center',va='center',fontsize=15,color=dark,family='DejaVu Sans')
ax.add_patch(FancyArrowPatch((0.5,0.39),(0.5,0.32),arrowstyle='-|>',mutation_scale=16,lw=1.8,color=dark))
# --- words
words=['I','want','a','glass','of','water']
tot=sum(0.032+0.026*len(w)+0.02 for w in words)-0.02; x=(1-tot)/2; y=0.18
for w in words:
    wd=0.032+0.026*len(w)
    ax.add_patch(FancyBboxPatch((x,y-0.04),wd,0.08,boxstyle='round,pad=0.004,rounding_size=0.02',fc='#eaf0fb',ec=blue,lw=1.2))
    ax.text(x+wd/2,y,w,ha='center',va='center',fontsize=10.5,color=dark,family='DejaVu Sans')
    x+=wd+0.02
fig.savefig('/home/user/jtcostello.github.io/src/assets/img/publication_preview/costello2026asr.png',facecolor='white')
