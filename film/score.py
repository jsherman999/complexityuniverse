"""Original stereo score for Complexity Universe. Render to a WAV path given on the command line."""
import sys
from math import pi
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io.wavfile import write

rate, seconds, beat = 48000, 54, .75
n = rate*seconds
rng = np.random.default_rng(3530)
out = np.zeros((n,2))
def wave(t, f):
    return np.sin(t*2*pi*f)
def time(d):
    return np.arange(round(d*rate))/rate
def hz(m):
    return 440*2**((m-69)/12)
def add(s,y,pan=0):
    i=round(s*rate)
    j=min(n,i+len(y))
    out[i:j]+=y[:j-i,None]*np.sqrt([1-pan,1+pan])
def filtered(y, freq, kind='low'):
    return sosfilt(butter(2,freq,btype=kind,fs=rate,output='sos'),y)
def pad(s,m,d,v,p):
    t=time(d)
    for detune,k in [(-.065,-.45),(.052,.45)]:
        f=hz(m+detune)
        a=np.sin(pi*(t/d)**.88)**1.55
        theta=t*f*2*pi+.14*wave(t,.18)+rng.uniform(-pi,pi)
        y=np.sin(theta)+.23*np.sin(2*theta+.4*wave(t,.4))+.09*np.sin(3*theta)
        y+=.04*np.sin(4*theta+.5*wave(t,.5))
        add(s,y*a*v*(.9+.1*wave(t,.33)),p+k)
def piano(s,m,v,pan,bell=False):
    f=hz(m)
    t=time(6)
    h=np.zeros_like(t)
    for k,weight in enumerate([1,.43,.2,.073,.06,.012],1):
        freq=k*f*(1+.00006*k*k)
        if bell and k>1: freq*=1.001*k**.08
        decay=np.exp(-t*(.5+(f/1400)+k*.13)*(.7 if bell else 1))
        h+=weight*decay*(wave(t,freq)+.5*wave(t,freq*1.0014))
    h+=filtered(rng.normal(size=len(t)),2800)*np.exp(-t*27)*.09
    add(s,v*h*(1-np.exp(-t*(95 if bell else 260)))*np.minimum(1,(6-t)*3),pan)
def breath(s,d,v):
    t=time(d)
    for side in [-.65,.65]:
        air=filtered(rng.normal(size=len(t)),[280,3100],'band')
        add(s,air*v*np.sin(pi*(t/d)**1.45)**3,side)
def pulse(s,v):
    t=time(2.4)
    add(s,np.sin(2*pi*(t*46-1.9*np.exp(-t*16)))*v*(1-np.exp(-t*42))*np.exp(-t*2.5))

# 18 bars, 80 bpm. A rising three-note figure appears at each change of scale.
chords=[
 (38,50,57,64,66),(38,50,57,61,64),(35,50,54,57,62),(35,50,57,61,66),
 (31,47,54,57,62),(33,49,52,59,64),(35,50,54,61,66),(30,49,54,57,64),
 (31,50,54,57,59),(33,49,52,57,64),(35,50,57,61,66),(38,52,57,62,66),
 (31,50,54,59,66),(33,52,57,61,64),(35,50,54,61,69),(31,47,54,57,62),
 (38,50,57,64,66),(38,50,57,61,64)]
for i,chord in enumerate(chords):
    s=i*3
    amp=[.55,.6,.7,.73,.62,.62,.6,.62,.7,.7,.8,.82,.85,.9,.89,.72,.62,.27][i]
    for j,m in enumerate(chord):
        pad(max(0,s-1.45)+.07*j,m,6.2 if i!=17 else 4.4,amp*(.096 if j==0 else .041),[0,-.32,.33,-.28,.29][j])
    if i in [0,2,4,6,8,10,12,13,14,16]: pulse(s,.20 if i!=14 else .32)
    if i in [6,7,8,9,11,12,13,14,15]:
        for j,k in enumerate([1,2,3,2,4,3,2,3]):
            piano(s+.5*j*beat+.02,chord[k]+(0 if i<10 else 12),(.033+.009*(j%2))*(1-j*.045),np.sin(j*1.3)*.58,True)
notes=[(1,62),(2.5,64),(4,69),(8,66),(11,61),(12,62),(16,59),(18,62),(20,64),
       (24,74),(25,76),(26.5,81),(29,76),(31,73),(32,71),(34,69),(37,64),(38,69),
       (40,66),(41.5,69),(43,74),(44,76),(47,74),(48,71),(50,69),(52,73),(54,76),
       (56,81),(57.5,78),(59,76),(60,74),(62,69),(64,62),(65,69),(66,76)]
for i,(b,m) in enumerate(notes):
    piano(beat*b,m,.114 if m<70 else .083,.25*np.cos(i*3),b>=64 or 24<=b<40)
for s in [6,12,18,27,33,42,48]:
    breath(s-2.4,3.3,.053)
    if s in [6,18,33,42,48]:
        piano(s,86,.033,-.28,True)
        piano(s+.04,81,.055,.36,True)

# Diffuse stereo tails with a short pre-delay and a warm high frequency roll-off.
for channel in range(2):
    t=time(5.2)
    ir=filtered(rng.normal(size=len(t)),4900)*np.exp(-t*1.27)
    ir[t<.042]=0
    ir/=np.linalg.norm(ir)
    out[:,channel]+=fftconvolve(out[:,channel],ir)[:n]*.20
    out[:,channel]=filtered(out[:,channel],30,'high')
t=time(seconds)
out*=np.minimum(1,t/.9)[:,None]*(.5-.5*np.cos(pi*np.clip((seconds-t)/3.8,0,1)))[:,None]
out=np.tanh(out*.94)
write(sys.argv[1],rate,(out/np.max(abs(out))*28200).astype('int16'))
