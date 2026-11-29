"""Music bed for the "Your website is costing you customers" Reel. Pure numpy.

Video-time cues (VO time + 0.2s):
  0.0          hook hit + low drone
  0.0 - 15.8   tension: minor pads, ticking hats, heartbeat kick
  15.8         "So they leave" -> cut to near silence (reverse swell out)
  17.1/18.1/18.9  single low notes for "No complaint / No message / No second chance"
  19.8         "= LOST OPPORTUNITIES" hit, riser into...
  20.74        the lift: major, bright arps, groove (beat grid locked here)
  26.0         logo resolve, 30.3 DM CTA, fade by 33.7
"""
import os, subprocess, wave
import numpy as np

SR = 44100
DUR = 1012 / 30
N = int(SR * DUR)
BEAT = 20.74 / 38  # ~109.9 BPM, beat 38 lands on the lift
rng = np.random.default_rng(11)
T = np.arange(N) / SR
HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.path.join(HERE, '..', 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffmpeg.exe')

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)

def env(n, a, r):
    e = np.ones(n); na = min(int(a * SR), n); nr = min(int(r * SR), n - na)
    e[:na] = np.linspace(0, 1, na) ** 2
    if nr > 0: e[n - nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e

def add(buf, t0, sig):
    s = int(t0 * SR)
    if s >= buf.shape[-1]: return
    e = min(buf.shape[-1], s + sig.shape[-1])
    buf[..., s:e] += sig[..., : e - s]

def movavg(x, k):
    c = np.cumsum(np.concatenate([[0.0], x])); y = (c[k:] - c[:-k]) / k
    pad = len(x) - len(y)
    return np.concatenate([np.full(pad // 2, y[0]), y, np.full(pad - pad // 2, y[-1])])

def pad_voice(freq, n, bright):
    t = np.arange(n) / SR; out = np.zeros((2, n))
    for det, g in ((-0.004, (0.7, 0.3)), (0.004, (0.3, 0.7)), (0.0, (0.5, 0.5))):
        f = freq * (1 + det); ph = rng.uniform(0, 6.28)
        w = np.sin(2*np.pi*f*t+ph) + bright*0.45*np.sin(4*np.pi*f*t+ph) + bright*0.18*np.sin(6*np.pi*f*t+ph) + bright*0.07*np.sin(8*np.pi*f*t+ph)
        out[0] += w * g[0]; out[1] += w * g[1]
    return out / 3 * (1 + 0.08 * np.sin(2 * np.pi * 0.23 * t))

def chord(buf, t0, t1, bass, notes, bright, a=0.5, r=0.9, gain=0.075, bass_gain=0.12):
    n = int((t1 - t0) * SR); e = env(n, a, r)
    for m in notes: add(buf, t0, pad_voice(mtof(m), n, bright) * e * gain)
    tb = np.arange(n) / SR
    b = np.sin(2*np.pi*mtof(bass)*tb) + 0.25*np.sin(2*np.pi*mtof(bass+12)*tb)
    add(buf, t0, np.vstack([b, b]) * e * bass_gain)

def pluck(freq, dur=0.32, amp=1.0, decay=9):
    n = int(dur * SR); t = np.arange(n) / SR
    w = np.sin(2*np.pi*freq*t) + 0.35*np.sin(4*np.pi*freq*t)*np.exp(-t*18)
    return w * np.exp(-t*decay) * np.minimum(1, t*400) * amp

def kick(depth=1.0):
    n = int(0.45*SR); t = np.arange(n)/SR
    f = 45 + 85*np.exp(-t*28); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*7.5) * np.minimum(1, t*800) * depth

def hat():
    n = int(0.05*SR); t = np.arange(n)/SR; x = rng.standard_normal(n)
    return np.diff(np.diff(x, prepend=0), prepend=0) * np.exp(-t*80)

def boom(dur=2.2):
    n = int(dur*SR); t = np.arange(n)/SR
    b = np.sin(2*np.pi*(36+44*np.exp(-t*10))*t) * np.exp(-t*2.4)
    air = movavg(rng.standard_normal(n), 60) * np.exp(-t*4)
    return np.vstack([b+air, b+air*0.9])

def riser(dur, gain=0.09):
    n = int(dur*SR); t = np.arange(n)/SR; p = t/t[-1]
    noise = rng.standard_normal(n); sm = movavg(noise, 40)
    r = (sm*(1-p**2) + noise*p**2*0.4) * p**2.2
    sw = np.sin(2*np.pi*np.cumsum(200+1400*p**2)/SR) * p**3 * 0.25
    return np.vstack([r+sw, r*0.9+sw]) * gain

M = np.zeros((2, N))

# ---------- tension section ----------
LIFT = 20.74
tension = [  # (t0, t1, bass, notes)
    (0.0, 5.3, 33, [57, 60, 64]),            # Am (low drone under the hook)
    (5.3, 9.0, 41, [57, 60, 65]),            # F
    (9.0, 12.6, 38, [57, 62, 65]),           # Dm
    (12.6, 16.2, 40, [56, 59, 64]),          # E (dominant tension)
]
for i, (a, b, bass, notes) in enumerate(tension):
    chord(M, a, b + 0.6, bass, notes, bright=0.2 if i == 0 else 0.3, a=0.25 if i == 0 else 0.6, r=0.7, gain=0.07, bass_gain=0.1)

# heartbeat kick (double thump) + ticking hats through the problem
b = 4
while b * BEAT < 15.6:
    t0 = b * BEAT
    if b % 2 == 0:
        add(M, t0, np.vstack([kick(0.8)] * 2) * 0.13)
        add(M, t0 + 0.18, np.vstack([kick(0.5)] * 2) * 0.08)
    h = hat() * (0.035 if t0 > 8.8 else 0.025)
    add(M, t0 + BEAT / 2, np.vstack([h * 0.8, h]))
    add(M, t0, np.vstack([h * 0.5, h * 0.4]))
    b += 1

# hook hit
add(M, 0.02, boom(2.6) * 0.22)
# short "glitch" stabs on the stamps: SLOW / OUTDATED / CONFUSING
for ts, m in ((9.6, 69), (12.0, 68), (14.1, 71)):
    p = pluck(mtof(m), dur=0.5, amp=0.9, decay=7)
    add(M, ts, np.vstack([p, p * 0.8]) * 0.07)
    add(M, ts, np.vstack([kick(0.6)] * 2) * 0.09)

# ---------- "So they leave" ----------
# reverse swell into the cut
n = int(0.9 * SR); t = np.arange(n) / SR
rev = movavg(rng.standard_normal(n), 25) * (t / t[-1]) ** 3
add(M, 15.82 - 0.9, np.vstack([rev, rev]) * 0.08)
# hard duck everything after 15.82 for the silence section
cut0, cut1 = int(15.82 * SR), int(LIFT * SR)
fade = np.zeros(cut1 - cut0); k = int(0.12 * SR); fade[:k] = np.linspace(1, 0, k) ** 2
M[:, cut0:cut1] *= fade
# lonely low notes for "No complaint / No message / No second chance"
for ts, m in ((17.1, 45), (18.06, 44), (18.89, 40)):
    p = pluck(mtof(m), dur=1.4, amp=1.0, decay=3.2) + 0.5 * pluck(mtof(m + 12), dur=1.4, amp=1.0, decay=4)
    add(M, ts, np.vstack([p, p]) * 0.07)
# dark drone under the silence
chord(M, 16.0, 20.0, 28, [52], bright=0.1, a=1.2, r=1.0, gain=0.03, bass_gain=0.06)
# = LOST OPPORTUNITIES hit, then riser into the lift
add(M, 19.82, boom(1.2) * 0.14)
add(M, 19.9, riser(LIFT - 19.9, gain=0.1))

# ---------- the lift ----------
lift = [  # beats from LIFT, 8 beats each (~4.4s)
    (0, 8, 41, [53, 57, 60, 64]),        # Fmaj7  (good website)
    (8, 8, 36, [55, 60, 64, 67]),        # C      (logo lands ~26s)
    (16, 8, 41, [53, 57, 60, 64, 67]),   # Fmaj9  (DM CTA, rings to the end)
]
for i, (sb, lb, bass, notes) in enumerate(lift):
    t0 = LIFT + sb * BEAT
    t1 = min(DUR, t0 + lb * BEAT + 0.8)
    chord(M, t0, t1, bass, notes, bright=0.8, a=0.2 if i == 0 else 0.35, r=0.9 if i < len(lift) - 1 else 2.5, gain=0.075, bass_gain=0.13)
add(M, LIFT, boom(1.8) * 0.16)

arp_l = np.zeros(N); arp_r = np.zeros(N)
pattern = [0, 2, 1, 3, 2, 1, 3, 2]
for sb, lb, bass, notes in lift:
    tones = [x + 12 for x in notes[:4]]
    k = 0; bb = sb
    while bb < sb + lb and LIFT + bb * BEAT < DUR - 1.5:
        p = pluck(mtof(tones[pattern[k % 8]]), amp=min(1.0, 0.4 + bb / 6))
        i0 = int((LIFT + bb * BEAT) * SR); i1 = min(N, i0 + len(p))
        arp_l[i0:i1] += p[: i1 - i0] * 0.75; arp_r[i0:i1] += p[: i1 - i0] * 0.55
        bb += 0.5; k += 1
d = int(0.75 * BEAT * SR)
for rep, g in enumerate((0.38, 0.22, 0.12)):
    off = d * (rep + 1); src, dst = (arp_l, arp_r) if rep % 2 == 0 else (arp_r, arp_l)
    dst[off:] += src[:-off] * g
M[0] += arp_l * 0.055; M[1] += arp_r * 0.055

bb = 0
while LIFT + bb * BEAT < DUR - 2.0:
    t0 = LIFT + bb * BEAT
    if bb % 2 == 0: add(M, t0, np.vstack([kick()] * 2) * 0.15)
    h = hat() * 0.045
    add(M, t0 + BEAT / 2, np.vstack([h * 0.8, h]))
    bb += 1
# chime when the logo lands and when the DM is sent
for t0 in (26.0, 31.4):
    for j, m in enumerate([76, 83, 88]):
        p = pluck(mtof(m), dur=1.6, amp=0.6, decay=5)
        add(M, t0 + j * 0.08, np.vstack([p, p]) * 0.045)

# ---------- reverb, duck under VO, master ----------
def reverb(x, secs=2.6, seed=1):
    r = np.random.default_rng(seed); n = int(secs * SR); t = np.arange(n) / SR
    ir = movavg(r.standard_normal(n) * np.exp(-t * 2.6), 8); ir /= np.sqrt(np.sum(ir ** 2))
    m = len(x) + n; nfft = 1 << (m - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]

mix = M * 0.8 + np.vstack([reverb(M[0], seed=1), reverb(M[1], seed=2)]) * 0.45

vo_wav = os.path.join(HERE, 'vo2.wav')
subprocess.run([FF, '-y', '-loglevel', 'error', '-i', os.path.join(HERE, '..', 'public', 'vo2.mp3'), '-ac', '1', '-ar', str(SR), vo_wav], check=True)
with wave.open(vo_wav) as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
vo_full = np.zeros(N); off = int(0.2 * SR); vo_full[off: off + len(vo)] = vo[: N - off]
active = (np.sqrt(movavg(vo_full ** 2, int(0.05 * SR))) > 0.02).astype(float)
mix *= 1 - 0.42 * np.clip(movavg(active, int(0.25 * SR)), 0, 1)

mix *= np.clip((DUR - T) / 2.5, 0, 1)
mix = np.tanh(mix * 1.6) / np.tanh(1.6)
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
out = os.path.join(HERE, '..', 'public', 'music2.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
print('wrote', out, round(DUR, 2), 's')
