"""Procedural music bed for the Zyntriax ad. Pure numpy, deterministic.

Timeline (seconds) matches the edit at 30fps:
  0.0 - 6.5   intro: dark filtered pad (the "slow, dated, forgotten" site)
  ~5.0 - 6.5  riser into "Meet Zyntriax"
  6.5         impact + groove starts (arps, soft kick, hats)
  28.17       final Cmaj9 resolve under the end card, rings out to 33s
"""
import os, subprocess, wave
import numpy as np

SR = 44100
DUR = 33.0
N = int(SR * DUR)
BEAT = 6.5 / 12  # 12 beats land exactly on the drop -> ~110.8 BPM
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)

def env_adsr(n, a, r, sus=1.0):
    e = np.ones(n) * sus
    na, nr = int(a * SR), int(r * SR)
    na = min(na, n); nr = min(nr, n - na)
    e[:na] = np.linspace(0, 1, na) ** 2 * sus
    if nr > 0:
        e[n - nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e

def add(buf, start_s, sig):
    s = int(start_s * SR)
    if s >= buf.shape[-1]:
        return
    e = min(buf.shape[-1], s + sig.shape[-1])
    buf[..., s:e] += sig[..., : e - s]

L = np.zeros((2, N))

# ---------------- chords ----------------
# (start beat, length beats, bass midi, pad notes)
chords = [
    (0, 12, 45, [57, 60, 64, 67]),   # Am7  (intro)
    (12, 8, 41, [53, 57, 60, 64]),   # Fmaj7  <- drop
    (20, 8, 43, [55, 59, 62, 64]),   # G6
    (28, 8, 40, [52, 55, 59, 62]),   # Em7
    (36, 8, 45, [55, 60, 64, 67]),   # Am7
    (44, 8, 41, [53, 57, 60, 64]),   # Fmaj7
    (52, 10, 36, [55, 59, 62, 64, 71]),  # Cmaj9 resolve (to end)
]

def pad_voice(freq, n, bright, pan):
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for det, ch_gain in ((-0.004, (1 - pan, pan)), (0.004, (pan, 1 - pan)), (0.0, (0.5, 0.5))):
        f = freq * (1 + det)
        ph = rng.uniform(0, 2 * np.pi)
        w = np.sin(2 * np.pi * f * t + ph)
        w += bright * 0.45 * np.sin(2 * np.pi * 2 * f * t + ph)
        w += bright * 0.18 * np.sin(2 * np.pi * 3 * f * t + ph)
        w += bright * 0.07 * np.sin(2 * np.pi * 4 * f * t + ph)
        out[0] += w * ch_gain[0]
        out[1] += w * ch_gain[1]
    # slow shimmer
    out *= 1 + 0.08 * np.sin(2 * np.pi * 0.23 * t)
    return out / 3

for i, (sb, lb, bass, notes) in enumerate(chords):
    start = sb * BEAT
    length = lb * BEAT + 0.9  # overlap into next chord
    if i == len(chords) - 1:
        length = DUR - start
    n = int(length * SR)
    intro = i == 0
    bright = 0.25 if intro else 0.75
    e = env_adsr(n, 0.9 if intro else 0.35, 0.9 if i < len(chords) - 1 else 3.5)
    for k, m in enumerate(notes):
        v = pad_voice(mtof(m), n, bright, 0.3 + 0.4 * (k % 2))
        add(L, start, v * e * 0.075)
    # sub bass
    tb = np.arange(n) / SR
    b = np.sin(2 * np.pi * mtof(bass) * tb) + 0.25 * np.sin(2 * np.pi * mtof(bass + 12) * tb)
    add(L, start, np.vstack([b, b]) * e * (0.05 if intro else 0.13))

# ---------------- arps (after drop) ----------------
def pluck(freq, dur=0.32, amp=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t * 18)
    w *= np.exp(-t * 9) * np.minimum(1, t * 400)
    return w * amp

ARP = []
for sb, lb, bass, notes in chords[1:]:
    tones = [n + 12 for n in notes[:4]]
    pattern = [0, 2, 1, 3, 2, 1, 3, 2]
    end_beat = sb + lb if sb < 52 else sb + 6
    k = 0
    b = sb
    while b < end_beat:
        ARP.append((b, tones[pattern[k % len(pattern)]]))
        b += 0.5
        k += 1

arp_l = np.zeros(N); arp_r = np.zeros(N)
for b, m in ARP:
    s = b * BEAT
    # gentle fade in across the first bar after the drop
    amp = min(1.0, 0.35 + (b - 12) / 8)
    p = pluck(mtof(m), amp=amp)
    i0 = int(s * SR); i1 = min(N, i0 + len(p))
    arp_l[i0:i1] += p[: i1 - i0] * 0.75
    arp_r[i0:i1] += p[: i1 - i0] * 0.55
# ping-pong dotted-eighth delay
d = int(0.75 * BEAT * SR)
for rep, g in enumerate((0.38, 0.22, 0.12)):
    off = d * (rep + 1)
    src = arp_l if rep % 2 == 0 else arp_r
    dst = arp_r if rep % 2 == 0 else arp_l
    dst[off:] += src[:-off] * g
L[0] += arp_l * 0.055
L[1] += arp_r * 0.055

# ---------------- drums ----------------
def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 85 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7.5) * np.minimum(1, t * 800)

def hat():
    n = int(0.06 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    x = np.diff(np.diff(x, prepend=0), prepend=0)  # crude highpass
    return x * np.exp(-t * 70)

K, H = kick(), hat()
last_beat = 56  # stop groove a bit into the resolve
b = 12
while b < last_beat:
    if (b - 12) % 2 == 0 or b >= 52:
        add(L, b * BEAT, np.vstack([K, K]) * 0.16)
    hb = (b + 0.5) * BEAT
    hv = H * (0.03 if b < 20 else 0.045)
    add(L, hb, np.vstack([hv * 0.8, hv]))
    b += 1

# ---------------- riser + impact ----------------
rs, re_ = 4.6, 6.5
n = int((re_ - rs) * SR); t = np.arange(n) / SR
noise = rng.standard_normal(n)
# progressively brighter noise: blend smoothed and raw
k = 40
smooth = np.convolve(noise, np.ones(k) / k, mode='same')
blend = (t / t[-1]) ** 2
riser = (smooth * (1 - blend) + noise * blend * 0.4) * (t / t[-1]) ** 2.2
sweep = np.sin(2 * np.pi * np.cumsum(200 + 1400 * (t / t[-1]) ** 2) / SR) * (t / t[-1]) ** 3 * 0.25
add(L, rs, np.vstack([riser + sweep, riser * 0.9 + sweep]) * 0.09)

n = int(2.2 * SR); t = np.arange(n) / SR
boom = np.sin(2 * np.pi * (38 + 40 * np.exp(-t * 10)) * t) * np.exp(-t * 2.2)
air = np.convolve(rng.standard_normal(n), np.ones(60) / 60, mode='same') * np.exp(-t * 4)
add(L, 6.5, np.vstack([boom + air, boom + air * 0.9]) * 0.2)

# soft chime on the end card CTA (zyntriax.com pill pops in ~26.7s)
for j, m in enumerate([76, 83, 88]):
    p = pluck(mtof(m), dur=1.6, amp=0.6)
    add(L, 26.7 + j * 0.09, np.vstack([p, p]) * 0.05)

# ---------------- reverb (FFT convolution) ----------------
def movavg(x, k):
    c = np.cumsum(np.concatenate([[0.0], x]))
    y = (c[k:] - c[:-k]) / k
    pad = len(x) - len(y)
    return np.concatenate([np.full(pad // 2, y[0]), y, np.full(pad - pad // 2, y[-1])])

def reverb(x, secs=2.6, seed=1):
    r = np.random.default_rng(seed)
    n = int(secs * SR); t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t * 2.6)
    ir = np.convolve(ir, np.ones(8) / 8, mode='same')  # darken
    ir /= np.sqrt(np.sum(ir ** 2))
    m = len(x) + n
    nfft = 1 << (m - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return y

wet = np.vstack([reverb(L[0], seed=1), reverb(L[1], seed=2)])
mix = L * 0.8 + wet * 0.45

# ---------------- duck under the voiceover ----------------
vo_wav = os.path.join(os.path.dirname(__file__), 'vo.wav')
ff = os.path.join(os.path.dirname(__file__), '..', 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffmpeg.exe')
subprocess.run([ff, '-y', '-loglevel', 'error', '-i', os.path.join(os.path.dirname(__file__), '..', 'public', 'vo.mp3'), '-ac', '1', '-ar', str(SR), vo_wav], check=True)
with wave.open(vo_wav) as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
vo_full = np.zeros(N)
off = int(0.5 * SR)  # VO starts at frame 15
vo_full[off: off + len(vo)] = vo[: N - off]
win = int(0.05 * SR)
envv = np.sqrt(movavg(vo_full ** 2, win))
active = (envv > 0.02).astype(float)
# smooth attack/release of the duck (~120ms / ~350ms)
sm = movavg(active, int(0.25 * SR))
duck = 1 - 0.42 * np.clip(sm, 0, 1)
mix *= duck

# master: fade in/out, soft clip, normalise
fade_in = np.minimum(1, t_all / 0.8)
fade_out = np.clip((DUR - t_all) / 2.5, 0, 1)
mix *= fade_in * fade_out
mix = np.tanh(mix * 1.6) / np.tanh(1.6)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89

out = os.path.join(os.path.dirname(__file__), '..', 'public', 'music.wav')
pcm = (mix.T * 32767).astype(np.int16)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('wrote', out, f'{DUR}s')
