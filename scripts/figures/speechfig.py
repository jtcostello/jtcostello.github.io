import numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
rng=np.random.default_rng(7)
fig=plt.figure(figsize=(4,4),dpi=200); ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,1); ax.set_ylim(0,1); ax.axis('off')
blue='#2f6fd6'; dark='#1f2328'
# spike raster
x0,x1=0.07,0.93; top=0.885
for i in range(10):
    y=top-i*0.03
    ts=rng.uniform(0,1,rng.poisson(rng.uniform(8,24)))
    for c in rng.uniform(0.1,0.9,2): ts=np.concatenate([ts,rng.normal(c,0.04,rng.integers(2,7))])
    ts=ts[(ts>0)&(ts<1)]
    ax.vlines(x0+(x1-x0)*ts,y-0.011,y+0.011,color=blue,lw=1.1,alpha=0.55+0.45*(i%3==0))
# decoder
ax.add_patch(FancyArrowPatch((0.5,0.575),(0.5,0.525),arrowstyle='-|>',mutation_scale=16,lw=1.8,color=dark))
ax.add_patch(FancyBboxPatch((0.25,0.405),0.5,0.11,boxstyle='round,pad=0.01,rounding_size=0.03',fc='white',ec=dark,lw=1.8))
ax.text(0.5,0.46,'Decoder',ha='center',va='center',fontsize=15,color=dark,family='DejaVu Sans')
ax.add_patch(FancyArrowPatch((0.5,0.395),(0.5,0.345),arrowstyle='-|>',mutation_scale=16,lw=1.8,color=dark))
# words
words=['I','want','a','glass','of','water']
tot=sum(0.032+0.026*len(w)+0.02 for w in words)-0.02; x=(1-tot)/2; y=0.29
for w in words:
    wd=0.032+0.026*len(w)
    ax.add_patch(FancyBboxPatch((x,y-0.04),wd,0.08,boxstyle='round,pad=0.004,rounding_size=0.02',fc='#eaf0fb',ec=blue,lw=1.2))
    ax.text(x+wd/2,y,w,ha='center',va='center',fontsize=10.5,color=dark,family='DejaVu Sans')
    x+=wd+0.02
# crop to content
fig.savefig('/home/user/jtcostello.github.io/src/assets/img/publication_preview/costello2026asr.png',facecolor='white')
# Trim whitespace and pad back to a square
from PIL import Image, ImageChops
p='/home/user/jtcostello.github.io/src/assets/img/publication_preview/costello2026asr.png'
im=Image.open(p).convert('RGB'); bb=ImageChops.difference(im,Image.new('RGB',im.size,'white')).getbbox()
im=im.crop(bb); s=max(im.size)+60; sq=Image.new('RGB',(s,s),'white'); sq.paste(im,((s-im.size[0])//2,(s-im.size[1])//2)); sq.save(p)
