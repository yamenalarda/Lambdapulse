# LambdaPulse — Video Pulse Lab

**Estimate heart rate from ordinary video — privately in your browser.**

LambdaPulse is a browser-based remote photoplethysmography (rPPG) experiment. It analyses subtle colour variations in facial skin to estimate pulse rate for one or more people in a video. Processing runs locally in your browser; the video is not uploaded to a server.

<p align="center">
  <a href="https://github.com/yamenalarda/Lambdapulse"><strong>Source code</strong></a>
  ·
  <a href="https://yamenalarda.github.io/Lambdapulse/"><strong>Open the web app</strong></a>
</p>

## Features

- Import a local video and detect faces automatically or draw regions manually.
- Track faces as they move and change scale.
- Estimate BPM per person, with signal-quality indicators and pulse visualisations.
- Explore frequency spectra, BPM timelines, and approximate HRV / respiration metrics.
- Inspect lighting, motion, and compression issues that can affect measurements.
- Compare estimates against a reference heart-rate file and calculate validation metrics.
- Export reports as PDF and timelines as CSV.
- Run locally in a modern browser without uploading the video.

## Quick start

1. Open [LambdaPulse](https://yamenalarda.github.io/Lambdapulse/) or download/clone this repository.
2. If running locally, open `index.html` in a modern browser.
3. Load a video, select **Auto-detect faces** (or draw a region manually), then start playback.
4. Allow around 15–20 seconds for an initial estimate.

For better results, use steady lighting, limited head movement, a sufficiently large face in frame, and a clip of 20 seconds or longer.

## Privacy

Video processing is performed in the browser. LambdaPulse does not send the selected video to a project server. Browser extensions, browser settings, and the hosting platform are outside the project's control.

## Important limitations

- Results are estimates, not clinical measurements. **LambdaPulse is not a medical device and must not be used for diagnosis or treatment decisions.**
- Performance depends on lighting, motion, video compression, frame rate, and face size.
- HRV and respiration outputs are approximate.
- Validation is limited; do not assume clinical accuracy or generalise synthetic test results to real-world recordings.
- The included frontal-face cascade may not detect every pose or face size. Manual region selection is available as a fallback.

## License and your rights

Copyright © 2026 **Yamen Kareem Arda (Yamen Arada)**.

The original LambdaPulse source code, project documentation, and original project materials are released under the **MIT License** (see [LICENSE](LICENSE)), except for third-party components identified in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

You may use, copy, modify, publish, distribute, sublicense, and sell copies of the MIT-licensed portions, including in commercial projects, provided that the copyright notice and MIT permission notice are retained in copies or substantial portions.

**Important third-party exception:** the embedded `facefinder` cascade is not covered by MIT. Its separate upstream terms restrict commercial use and prohibit military use unless the required permission is obtained. Those restrictions continue to apply even though the original LambdaPulse code is MIT-licensed. Review [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and the upstream terms before reusing or redistributing that model. The separate license for a third-party component is not replaced by this project's MIT license.

The MIT license does not transfer ownership of the project name, branding, or your authorship, and it requires preservation of the copyright and license notice. It does not grant trademark rights.

## Third-party components

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the notices and separate terms of embedded libraries and models.

## Repository

- GitHub: https://github.com/yamenalarda/Lambdapulse
- Web app: https://yamenalarda.github.io/Lambdapulse/

## Author

Created by **Yamen Kareem Arda (Yamen Arada)**.

Copyright © 2026 Yamen Kareem Arda. All rights reserved except for the permissions expressly granted under the applicable licenses.
