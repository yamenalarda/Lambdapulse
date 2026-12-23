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

## What it can do

- Load a local video and detect faces automatically, or select regions manually.
- Track selected faces as they move and change scale.
- Estimate BPM for multiple people, with signal-quality indicators and pulse visualisations.
- Explore frequency spectra, BPM timelines, and approximate HRV / respiration metrics.
- Inspect lighting, motion, and compression issues that may affect results.
- Compare estimates with a reference heart-rate file and calculate validation metrics.
- Export reports as PDF and timelines as CSV.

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

## License and reuse

Copyright © 2026 **Yamen Kareem Arda (Yamen Arada)**.

The original LambdaPulse code and project documentation are licensed under the **MIT License**. You may use, copy, modify, distribute, sublicense, and sell copies of those MIT-licensed parts, including in commercial projects, provided that the copyright and permission notices are retained. See [LICENSE](LICENSE).

**Third-party components are not automatically covered by the project license.** In particular, the embedded pico `facefinder` cascade has separate restrictive terms and must not be used commercially or for military purposes without the required permission. Those terms continue to apply when using or redistributing that model. Review [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and the upstream license before reusing it.

The MIT License does not transfer ownership of the LambdaPulse name, logo, or branding, and does not grant trademark rights. Please retain clear attribution to the original author.

## Third-party components

This project includes third-party software and a face-detection model. Their notices and separate licensing conditions are documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Author

Created by **Yamen Kareem Arda (Yamen Arada)**.

Copyright © 2026 Yamen Kareem Arda. All rights reserved except for the permissions expressly granted by the applicable licenses.

---

**Project:** [github.com/yamenalarda/Lambdapulse](https://github.com/yamenalarda/Lambdapulse)
