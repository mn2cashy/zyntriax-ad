"""Music for the contact-form Reel (original script; adapted from Reel 02)

Original notes for Reel 02 "3 signs your website needs a redesign". Pure numpy.

Upbeat 120 BPM groove. Per the brief: one tick on each sign, and the beat changes at
the moment the website goes from bad to good. While a bad site is on screen the groove
is stripped back and darker (no arps, no claps, muffled pad); at each fix it opens up.
Video-time cues (VO time + 0.2s):
  sign ticks: 3.0, 12.9, 21.55     bad->good: 11.1, 17.8, 29.65     end card: 32.45
"""
import os, subprocess, wave
import numpy as np

SR = 44100
DUR = 1032 / 30
N = int(SR * DUR)
BEAT = 0.5
rng = np.random.default_rng(23)
T = np.arange(N) / SR
HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.path.join(HERE, '..', 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffmpeg.exe')

TICKS = [6.44, 6.64, 7.26, 7.52, 8.04, 8.38, 9.32, 9.9, 10.2, 10.5, 10.75, 11.0]  # one tick per form box
HITS = [3.52, 12.9, 13.8, 14.8, 16.7, 17.78, 22.22, 22.66, 22.94, 23.84, 24.96, 27.26, 28.24, 29.42, 31.8]
GOOD = [20.06]  # the fix: beat flips from tense to bright
BAD = [(0.0, 20.06)]  # stripped-back tension through the problem half

def is_bad(t): return any(a <= t < b for a, b in BAD)

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)

def env(n, a, r):
    e = np.ones(n); na = min(int(a * SR), n); nr = min(int(r * SR), n - na)
    e[:na] = np.linspace(0, 1, na) ** 2
    if nr > 0: e[n - nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e

def add(buf, t0, sig):
    s = int(t0 * SR)
    if s >= buf.shape[-1] or s < 0: return
    e = min(buf.shape[-1], s + sig.shape[-1]); buf[..., s:e] += sig[..., : e - s]

def movavg(x, k):
    c = np.cumsum(np.concatenate([[0.0], x])); y = (c[k:] - c[:-k]) / k
    pad = len(x) - len(y)
    return np.concatenate([np.full(pad // 2, y[0]), y, np.full(pad - pad // 2, y[-1])])

def pad_voice(freq, n, bright):
    t = np.arange(n) / SR; out = np.zeros((2, n))
    for det, g in ((-0.004, (0.7, 0.3)), (0.004, (0.3, 0.7)), (0.0, (0.5, 0.5))):
        f = freq * (1 + det); ph = rng.uniform(0, 6.28)
        w = np.sin(2*np.pi*f*t+ph) + bright[:n]*0.45*np.sin(4*np.pi*f*t+ph) + bright[:n]*0.18*np.sin(6*np.pi*f*t+ph)
        out[0] += w * g[0]; out[1] += w * g[1]
    return out / 3

def pluck(freq, dur=0.3, amp=1.0, decay=10):
    n = int(dur * SR); t = np.arange(n) / SR
    w = np.sin(2*np.pi*freq*t) + 0.4*np.sin(4*np.pi*freq*t)*np.exp(-t*18)
    return w * np.exp(-t*decay) * np.minimum(1, t*400) * amp

def kick(depth=1.0):
    n = int(0.4*SR); t = np.arange(n)/SR
    f = 48 + 90*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*8) * np.minimum(1, t*800) * depth

def hat(d=0.045):
    n = int(d*SR); t = np.arange(n)/SR; x = rng.standard_normal(n)
    return np.diff(np.diff(x, prepend=0), prepend=0) * np.exp(-t*85)

def clap():
    n = int(0.22*SR); t = np.arange(n)/SR; x = rng.standard_normal(n)
    x = x - movavg(x, 6)  # bright
    e = np.exp(-t*22) + 0.6*np.exp(-np.maximum(0, t-0.012)*30)*(t > 0.012) + 0.4*np.exp(-np.maximum(0, t-0.024)*30)*(t > 0.024)
    return x * e * 0.5

def tick():
    n = int(0.12*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*2400*t) + 0.5*np.sin(2*np.pi*3600*t)) * np.exp(-t*60)

def whoosh(dur=0.7):
    n = int(dur*SR); t = np.arange(n)/SR; p = t/t[-1]
    x = rng.standard_normal(n); k = (40 - 36*p).astype(int)
    sm = np.array([0.0]*n); c = np.cumsum(np.concatenate([[0], x]))
    for i in range(0, n, 256):
        kk = max(2, k[i]); j = np.arange(i, min(n, i+256))
        lo = np.maximum(0, j-kk); sm[j] = (c[j] - c[lo]) / np.maximum(1, j-lo)
    return np.vstack([sm, sm]) * np.sin(np.pi*p)**2

M = np.zeros((2, N))

# brightness curve for the pad: dark in bad sections, open in good ones (smoothed)
bright = np.array([0.15 if is_bad(t) else 0.85 for t in np.arange(0, DUR, 0.01)])
bright = np.interp(T, np.arange(0, DUR, 0.01), movavg(bright, 15))

# progression, 4 beats (2s) per chord, loops: C - G - Am - F  (I V vi IV, bright and simple)
prog = [(36, [55, 60, 64, 67]), (43, [55, 59, 62, 67]), (45, [57, 60, 64, 69]), (41, [57, 60, 65, 69])]
t0 = 0.0; k = 0
while t0 < DUR:
    bass, notes = prog[k % 4]
    n = int(min(2.0 + 0.3, DUR - t0) * SR)
    e = env(n, 0.08, 0.3)
    for m in notes:
        add(M, t0, pad_voice(mtof(m), n, bright[int(t0*SR):]) * e * 0.06)
    # bouncing bass: root on 1, octave on the "and"s
    for b in range(4):
        tb = t0 + b * BEAT
        for off, oct_ in ((0, 0), (0.25, 12), (0.375, 0)):
            if tb + off >= DUR: continue
            p = pluck(mtof(bass + oct_), dur=0.22, amp=1.0, decay=14) + 0.6*pluck(mtof(bass + oct_)/2, dur=0.22, amp=1.0, decay=10)
            add(M, tb + off, np.vstack([p, p]) * (0.07 if is_bad(tb) else 0.1))
    # arps only in good sections
    tones = [x + 12 for x in notes]
    for s16 in range(16):
        ts = t0 + s16 * BEAT / 4
        if ts >= DUR - 2.0 or is_bad(ts): continue
        p = pluck(mtof(tones[[0, 2, 1, 3, 2, 1, 3, 2][s16 % 8]]), amp=0.8 if s16 % 2 else 1.0)
        add(M, ts, np.vstack([p * 0.75, p * 0.55]) * 0.05)
    t0 += 2.0; k += 1

# drums
b = 0
while b * BEAT < DUR - 2.2:
    tb = b * BEAT; bad = is_bad(tb)
    add(M, tb, np.vstack([kick(0.8 if bad else 1.0)] * 2) * 0.16)
    h = hat() * (0.025 if bad else 0.045)
    add(M, tb + BEAT / 2, np.vstack([h * 0.8, h]))
    if not bad:
        add(M, tb + BEAT / 4, np.vstack([h * 0.4, h * 0.5]))
        add(M, tb + 3 * BEAT / 4, np.vstack([h * 0.5, h * 0.4]))
        if b % 2 == 1:
            c = clap(); add(M, tb, np.vstack([c, c]) * 0.09)
    b += 1

# silence on "they're gone", then a hit on the GONE stamp; quiet beat before the fix
for a, b in ((11.95, 12.85), (19.35, 20.0)):
    i0, i1 = int(a * SR), int(b * SR); k = int(0.06 * SR)
    g = np.full(i1 - i0, 0.06); g[:k] = np.linspace(1, 0.06, k); g[-k:] = np.linspace(0.06, 1, k)
    M[:, i0:i1] *= g
add(M, 12.2, np.vstack([kick(1.0)] * 2) * 0.2)
for m_ in (40, 47):
    p = pluck(mtof(m_), dur=1.2, amp=1.0, decay=3); add(M, 12.2, np.vstack([p, p]) * 0.05)
for th in HITS:
    add(M, th, np.vstack([kick(0.7)] * 2) * 0.11)
    p = pluck(mtof(79), dur=0.35, amp=0.8, decay=9)
    add(M, th, np.vstack([p, p * 0.85]) * 0.035)

# one tick on each sign (plus a soft hit under it)
for ts in TICKS:
    tk = tick(); add(M, ts, np.vstack([tk, tk]) * 0.12)
    add(M, ts + 0.12, np.vstack([tick() * 0.6] * 2) * 0.08)
# bad -> good: whoosh into it, crash-ish noise burst and a chord stab
for tg in GOOD:
    add(M, tg - 0.7, whoosh(0.7) * 0.07)
    n = int(1.2*SR); t = np.arange(n)/SR; x = rng.standard_normal(n); x = x - movavg(x, 3)
    add(M, tg, np.vstack([x, x]) * np.exp(-t*4) * 0.025)
    for m in (72, 76, 79, 84):
        p = pluck(mtof(m), dur=0.8, amp=0.7, decay=5); add(M, tg, np.vstack([p, p]) * 0.04)
# hook hit and end card shimmer
n = int(1.6*SR); t = np.arange(n)/SR
boom = np.sin(2*np.pi*(40+50*np.exp(-t*12))*t) * np.exp(-t*3)
add(M, 0.02, np.vstack([boom, boom]) * 0.25)
for j, m in enumerate([76, 83, 88, 91]):
    p = pluck(mtof(m), dur=1.8, amp=0.6, decay=4); add(M, 32.45 + j * 0.07, np.vstack([p, p]) * 0.045)
# final chord ring-out under the end card
n = int((DUR - 32.45) * SR)
for m in (48, 55, 60, 64, 67, 72):
    add(M, 32.45, pad_voice(mtof(m), n, np.full(n, 0.6)) * env(n, 0.05, 1.6) * 0.05)

def reverb(x, secs=2.0, seed=1):
    r = np.random.default_rng(seed); n = int(secs * SR); t = np.arange(n) / SR
    ir = movavg(r.standard_normal(n) * np.exp(-t * 3.2), 8); ir /= np.sqrt(np.sum(ir ** 2))
    m = len(x) + n; nfft = 1 << (m - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]

mix = M * 0.85 + np.vstack([reverb(M[0], seed=1), reverb(M[1], seed=2)]) * 0.32

vo_wav = os.path.join(HERE, '..', 'public', 'vo6.wav')
with wave.open(vo_wav) as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    if w.getnchannels() == 2: vo = vo.reshape(-1, 2).mean(1)
vo_full = np.zeros(N); off = int(0.2 * SR); L = min(len(vo), N - off); vo_full[off: off + L] = vo[:L]
active = (np.sqrt(movavg(vo_full ** 2, int(0.05 * SR))) > 0.02).astype(float)
mix *= 1 - 0.4 * np.clip(movavg(active, int(0.25 * SR)), 0, 1)

mix *= np.clip((DUR - T) / 1.2, 0, 1) * np.minimum(1, T / 0.02 + 0.0)
mix = np.tanh(mix * 1.6) / np.tanh(1.6)
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
out = os.path.join(HERE, '..', 'public', 'music6.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
print('wrote', out, round(DUR, 2), 's')
