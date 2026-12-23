# LambdaPulse — Video Pulse Lab

<p align="center">
  <img src="assets/brand/og-image.png" alt="LambdaPulse — Video Pulse Lab" width="100%">
</p>

<p align="center">
  <strong>Estimate heart rate from ordinary video — privately in your browser.</strong>
</p>

<p align="center">
  <a href="https://yamenalarda.github.io/Lambdapulse/">Launch LambdaPulse</a>
  ·
  <a href="docs/USAGE.md">User guide</a>
  ·
  <a href="https://github.com/yamenalarda/Lambdapulse">Source code</a>
  ·
  <a href="THIRD_PARTY_NOTICES.md">Third-party notices</a>
</p>

LambdaPulse is a browser-based remote photoplethysmography (rPPG) experiment. It analyses subtle colour changes in facial skin across video frames to estimate pulse rate. Video processing is designed to run locally in your browser rather than uploading your selected video to a project server.

## Features

- Load a local video and detect faces automatically, or select regions manually.
- Track selected faces as they move and change scale.
- Estimate BPM for multiple people, with signal-quality indicators and pulse visualisations.
- Explore frequency spectra, BPM timelines, and approximate HRV / respiration metrics.
- Inspect lighting, motion, and compression issues that may affect results.
- Compare estimates with a reference heart-rate file and calculate validation metrics.
- Export reports as PDF and timelines as CSV.

## Try it

**[Launch LambdaPulse](https://yamenalarda.github.io/Lambdapulse/)** — no installation or account is required.

To run it locally, download or clone this repository and open `index.html` in a modern browser. No build step is required. If your browser restricts local-file behaviour, serve the folder using a simple local HTTP server.

## How to use

1. Open LambdaPulse and load a video from your device.
2. Let the face detector find the face, or manually select the facial region if needed.
3. Check that the selected region stays on visible facial skin throughout the clip.
4. Start the analysis and allow the signal-processing steps to complete.
5. Review the BPM estimate together with the signal-quality indicators and plots.
6. Export a PDF report or CSV timeline if you need to keep the results.

For detailed controls and workflow notes, see the **[LambdaPulse user guide](docs/USAGE.md)**.

## Recording tips

For more stable estimates:

- Use a well-lit scene with even, steady lighting; avoid strong shadows and rapidly changing illumination.
- Keep the face clearly visible, reasonably still, and large enough in the frame.
- Avoid heavy makeup, face coverings, strong motion, and videos with aggressive compression where possible.
- Prefer a continuous clip around 20 seconds or longer. Short clips may not contain enough information for a stable estimate.
- Treat signal-quality indicators as guidance, not proof that an estimate is accurate.

## Privacy

Video analysis runs in the browser. LambdaPulse does not upload the selected video to a project server. This statement describes the app's intended processing; it does not cover browser extensions, browser settings, the hosting provider, or any separate services your browser may use.

## Scientific and medical limitations

- LambdaPulse is an experimental rPPG tool, not a medical device.
- Results are estimates and must not be used for diagnosis, treatment, emergency assessment, or other medical decisions.
- Accuracy can be affected by lighting, movement, compression, frame rate, skin visibility, camera characteristics, and face size.
- HRV and respiration outputs are approximate and should not be treated as clinically validated measurements.
- The included face detector may fail for some poses or conditions; manual region selection is available as a fallback.
- The project has not yet been clinically validated or comprehensively benchmarked on public rPPG datasets.
- A plausible-looking BPM value or clean graph does not, by itself, establish measurement accuracy. Use an independent reference device and a documented validation protocol when evaluating performance.

## Licensing and third-party components

**The root MIT `LICENSE` is not a blanket license for every component in this repository.** It covers only original material authored for LambdaPulse. Bundled third-party software and the face-detection cascade retain their own terms. In particular, the bundled pico `facefinder` cascade has additional restrictions and is not MIT-licensed.

Before copying, modifying, redistributing, or using this project commercially, read [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [LICENSE](LICENSE). Do not assume that permission to use the original project code grants permission to use every bundled component.

## Author

Created by **Yamen Kareem Arda (Yamen Arada)**.

Copyright © 2026 Yamen Kareem Arda, for original project-authored material only, subject to the scope and exclusions in [LICENSE](LICENSE).

---

**Project:** [github.com/yamenalarda/Lambdapulse](https://github.com/yamenalarda/Lambdapulse)
