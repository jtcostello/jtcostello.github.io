import numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
rng=np.random.default_rng(3)
fig=plt.figure(figsize=(4,4),dpi=200); ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,1); ax.set_ylim(0,1); ax.axis('off')
blue='#2f6fd6'; dark='#1f2328'; red='#d6453d'
# EMG channels: noisy bursts
t=np.linspace(0,1,600)
for k,(y0,c0,w) in enumerate([(0.88,0.35,0.22),(0.78,0.55,0.25),(0.68,0.30,0.18)]):
    env=0.004+0.03*np.exp(-((t-c0)/w)**2*3)+0.02*np.exp(-((t-c0-0.4)/0.1)**2)
    sig=rng.standard_normal(t.size)*env
    ax.plot(0.08+0.84*t, y0+sig, color=blue, lw=0.7, alpha=[1,.8,.6][k])
ax.text(0.08,0.965,'EMG',fontsize=11,fontweight='bold',color=dark,va='center',family='DejaVu Sans')
# arrow to decoder
ax.add_patch(FancyArrowPatch((0.5,0.60),(0.5,0.52),arrowstyle='-|>',mutation_scale=16,lw=1.8,color=dark))
box=FancyBboxPatch((0.25,0.39),0.5,0.12,boxstyle='round,pad=0.01,rounding_size=0.03',fc='white',ec=dark,lw=1.8)
ax.add_patch(box); ax.text(0.5,0.45,'Decoder',ha='center',va='center',fontsize=15,color=dark,family='DejaVu Sans')
ax.add_patch(FancyArrowPatch((0.5,0.38),(0.5,0.30),arrowstyle='-|>',mutation_scale=16,lw=1.8,color=dark))
# finger position outputs
x=np.linspace(0,1,400)
def steps(pts):
    y=np.interp(x,[p[0] for p in pts],[p[1] for p in pts])
    k=np.exp(-np.linspace(-3,3,31)**2); k/=k.sum()
    return np.convolve(np.pad(y,15,mode='edge'),k,mode='valid')
f1=steps([(0,.2),(.12,.2),(.22,.85),(.42,.85),(.52,.35),(.7,.35),(.8,.9),(1,.9)])
f2=steps([(0,.6),(.18,.6),(.28,.15),(.5,.15),(.6,.7),(.78,.7),(.88,.3),(1,.3)])
for f,c in [(f1,red),(f2,'#e39a2d')]:
    ax.plot(0.08+0.84*x, 0.05+0.2*f, color=c, lw=2.2)
ax.plot([0.08,0.92],[0.04,0.04],color='#9aa0a6',lw=1)
ax.text(0.08,0.30,'Fingers',fontsize=9,color=dark,va='center',family='DejaVu Sans')
fig.savefig('/home/user/jtcostello.github.io/src/assets/img/publication_preview/lee2026.png',facecolor='white')
