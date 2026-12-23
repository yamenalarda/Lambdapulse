# LambdaPulse — Video Pulse Lab

Estimate **heart rate per person from an ordinary video**, using the tiny colour changes in facial skin
that follow each heartbeat (remote photoplethysmography, rPPG). Single static page, no server, no build
step, no CDN. Your video never leaves the browser. UI inspired by Paul Falstad's simulations.


## Features
- Load a video file, then **auto-detect faces** (works in every modern browser) or draw boxes by hand.
- **Live face tracking**: faces are re-detected about every 0.7 s while playing; boxes are corrected only when they
  really drift, new faces are added, a box is only marked "no skin" when the tracker itself loses skin evidence for 2.5 s (never because the detector missed
  the face) and it recovers automatically. Tracking handles **zoom in/out** (translation + scale).
- **Smart tracking**: Lucas-Kanade optical flow (a differential method based on the brightness-constancy
  equation `Ix·u + Iy·v + It = 0`) keeps each box on its face when the person moves.
- **Face vs background separation**: adaptive per-person skin model in YCrCb; the background ring is used
  as an illumination reference (adjustable compensation).
- **Skin-tone aware**: ITA estimate, automatic choice among POS / CHROM / LGI / OMIT / PBV / Green with multi-method consensus (a lone high-SNR peak, e.g. from light flicker, loses to a peak several methods agree on), 3×3 spatial pooling.
- Per person: BPM, whole-video median ± SD, signal quality, HRV (SDNN, RMSSD), approximate respiration rate,
  perfusion index, pulse waveform, spectrum, and BPM-over-time chart.
- **Whole-face tracking**: auto-detected faces get a face-shaped region (forehead to chin). Beard, hair, eyes and
  background inside it are rejected pixel by pixel by the adaptive skin model (brightness-invariant chroma, hysteresis, despeckling, edge and
  highlight/shadow rejection), so only smooth, evenly lit skin feeds the signal.
- **Bad-lighting defence**: specular highlight and shadow rejection, Hampel spike filter, background-ring
  normalisation, and adaptive noise cancellation (least-squares regression of the pulse-band energy seen in the
  background, which has no pulse, out of the face signal). Flicker is detected and reported per person. The correction strength is chosen automatically
  (stronger when background flicker is detected) and can be overridden with the slider.
- **Stable readings**: a Viterbi tracker follows the heart rate through time. Each window adds spectral evidence (with
  2nd-harmonic support), the rate may only drift smoothly, and windows hit by motion or flicker add no evidence.
  Per-window estimates stay visible as faint dots; the line is the tracked value, with a consistency percentage.
- **Illumination handling**: global + local background references, two-regressor noise cancellation, flicker detection per person.
- **Quality tools**: quality index (0-100), best-region estimate, 3x3 region quality map, input checks (frame rate, face size, lighting); HRV is shown only when peak counting agrees with the tracked rate.
- **Validation**: load a reference heart-rate file (UBFC-rPPG `ground_truth.txt`, `time,bpm` CSV, or BPM per second) and get MAE, RMSE, r and Bland-Altman limits.
- **Accurate mode**: "Analyze whole video" steps through the clip at 30 samples/s by seeking, so results do not depend on device speed.
- **Tilted faces**: the one-click detection also searches at +/-20 degrees.
- **Exports**: PDF report and CSV timeline (with the reference column when loaded).
- **YouTube-style player**: controls appear when you hover the video and hide while it plays; play/pause, seek bar with time preview, volume with mute (sound is on by default), playback speed, full screen; shortcuts K/Space, M, F, J/L, arrow keys, 0-9, comma/period (frame step), < >; click the video to play/pause, double-click for full screen, drag to draw a face box.
- **Download PDF report** button at the bottom of the page.

## Use
Open `index.html` locally, or host it (below). Load a video, press **Auto-detect faces** (or drag a box over
each person's forehead and cheeks), press play, and wait 15-20 s.

Tips: steady light, little head motion, lightly compressed video, clips of 20 s or longer.

## Live demo and deployment

- **Repository:** https://github.com/yamenalarda/Lambdapulse
- **Website:** https://yamenalarda.github.io/Lambdapulse/

## Publish on GitHub Pages
1. Use this repository. Keep the deployable website files in the repository root (`index.html`, icons, manifest, `robots.txt`, and `sitemap.xml`).
2. Repository **Settings → Pages → Build and deployment → Deploy from a branch**, choose the reviewed deployment branch (normally `main`) and `/ (root)`.
3. After a minute the site is at `https://yamenalarda.github.io/Lambdapulse/`.

## Performance
- Per-frame work is allocation-free (reused pyramid and mask buffers, streaming spike filter, O(1) sliding-window POS) and the video layer is drawn from the already-decoded frame.
- Charts redraw only when they change (4 Hz), the DOM is touched only when text changes, analysis is spread over time (one person per 150 ms tick), face re-detection throttles itself to about 15 % of the time.
- The 360 KB PDF library is parsed only when a PDF is requested (page load 333 ms -> 41 ms in headless Chromium).
- On the slowest part, decoding video frames, nothing in the page can help; use "Analyze whole video (accurate)" on slow devices.

## Technical notes from our own ablation tests (synthetic 5-face video, H.264, 105 BPM colour flicker)
- Removing the lighting reference: error 0.15 -> 16 BPM; removing the noise canceller: 0.15 -> 33 BPM; removing multi-method consensus: 0.15 -> 6.7 BPM.
- Block pooling, extra methods and 15 fps sampling made no difference on this synthetic data (real faces may differ).
- Heavy compression is the main enemy: at about 0.006 bits/pixel/frame results degrade, at 0.003 they fail. The page warns when the bit-rate is that low.
- When the pulse is weaker than the lighting flicker (about 0.15 % relative amplitude here) the page can lock onto the flicker; such readings are usually labelled Low reliability, not always.

## Lighting-artefact guards
- A narrow-band flicker found in the background luminance is notch-filtered, and a reading that sits on that flicker frequency is rejected.
- Two people whose weak readings agree to within about 1 BPM are treated as a lighting artefact (different people rarely share a rate). This can wrongly reject two genuinely identical, weak readings.

## Known limits
- Face detection uses a small frontal-face cascade: turned/tilted heads and very small faces may not be auto-detected (draw a box instead; tracking continues).
- Nearly black-and-white footage cannot be separated into skin/background, and rPPG needs colour anyway.
- Validated only on synthetic signals, a synthetic 5-face compressed video and one photograph so far, not on public rPPG datasets (UBFC-rPPG, PURE, MMPD). Use the Validation panel to measure it on your own data.
- Faces narrower than about 40 px are marked low reliability; 60 px or more is recommended.

## Limits
Estimates are approximate and depend on lighting, motion and compression. This is **not a medical device**
and must not be used for diagnosis. HRV and respiration are rough at about 30 fps.

## Licenses
Project code: MIT (see `LICENSE`). Embedded third-party parts: see `THIRD_PARTY_NOTICES.md`.
**Important:** the face-detection model comes with a non-commercial / no-military license and requires citing
the pico paper; read `THIRD_PARTY_NOTICES.md` before any commercial use.

---

## بالعربي (ملخص)
موقع ثابت (ملف HTML واحد) بيقدّر نبض القلب لكل شخص من فيديو عادي بالاعتماد على تغيّر لون البشرة الطفيف مع
كل نبضة. المعالجة كلها داخل المتصفح. للنشر على GitHub Pages: ارفع الملفات، ثم Settings ← Pages ←
Deploy from a branch ← main. القراءات تقديرية وليست للتشخيص الطبي. نموذج كشف الوجوه المدمج رخصته
غير تجارية، راجع `THIRD_PARTY_NOTICES.md`.

---
Created by Yamen Kareem Arda (Yamen Arada)
