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
  <a href="https://github.com/yamenalarda/Lambdapulse">Source code</a>
  ·
  <a href="THIRD_PARTY_NOTICES.md">Third-party notices</a>
</p>

LambdaPulse is a browser-based remote photoplethysmography (rPPG) experiment. It analyses subtle colour changes in facial skin in a video to estimate pulse rate. Video processing is designed to run locally in your browser rather than uploading your selected video to a project server.

## Features

- Load a local video and detect faces automatically, or select regions manually.
- Track selected faces as they move and change scale.
- Estimate BPM for multiple people, with signal-quality indicators and pulse visualisations.
- Explore frequency spectra, BPM timelines, and approximate HRV / respiration metrics.
- Inspect lighting, motion, and compression issues that may affect results.
- Compare estimates with a reference heart-rate file and calculate validation metrics.
- Export reports as PDF and timelines as CSV.

## Project layout

```text
LambdaPulse/
├── index.html                  # Page structure, metadata and embedded vendor/model payloads
├── css/
│   └── app.css                 # Application styles
├── js/
│   └── app.js                  # Application logic
├── assets/
│   └── brand/                  # Icons and social preview image
├── docs/
│   └── USAGE.md                # User guide
├── LICENSE                     # MIT terms for original project-authored material only
└── THIRD_PARTY_NOTICES.md      # Third-party licenses and restrictions
```

The application logic and stylesheet are separated from the HTML entry point. Third-party libraries and the face-detection model remain embedded in the HTML to preserve the current self-contained, offline-friendly loading behaviour.

## Try it

**[Open the web app](https://yamenalarda.github.io/Lambdapulse/)**

To run it locally, download or clone this repository and open `index.html` in a modern browser. No build step is required.

For more useful estimates, use a well-lit scene, keep the face reasonably still and large in frame, and choose a clip of around 20 seconds or longer. Allow approximately 15–20 seconds for an initial estimate.

## Privacy

Video analysis runs in the browser. LambdaPulse does not upload the selected video to a project server. This statement describes the app's intended processing; it does not cover browser extensions, browser settings, or the hosting provider.

## Scientific and medical limitations

- LambdaPulse is an experimental rPPG tool, not a medical device.
- Results are estimates and must not be used for diagnosis, treatment, or other medical decisions.
- Accuracy can be affected by lighting, movement, compression, frame rate, skin visibility, and face size.
- HRV and respiration outputs are approximate and should not be treated as clinically validated measurements.
- The included face detector may fail for some poses or conditions; manual region selection is available as a fallback.
- The project has not yet been clinically validated or comprehensively benchmarked on public rPPG datasets.

## Licensing

**Do not interpret the root MIT `LICENSE` as a blanket license for every byte in this repository.** It covers only original material authored for LambdaPulse. Bundled third-party software and the face-detection cascade retain their own terms. In particular, the bundled pico `facefinder` cascade has additional restrictions and is not MIT-licensed. Review [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) before copying, modifying, redistributing, or using the project commercially.

## Author

Created by **Yamen Kareem Arda (Yamen Arada)**.

Copyright © 2026 Yamen Kareem Arda, for original project-authored material only, subject to the scope and exclusions in [LICENSE](LICENSE).

---

**Project:** [github.com/yamenalarda/Lambdapulse](https://github.com/yamenalarda/Lambdapulse)
