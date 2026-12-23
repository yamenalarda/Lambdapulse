# Third-party notices and license boundaries

This file identifies third-party components included in LambdaPulse and explains which license applies to each component. It is intended to remove any ambiguity about the repository's root `LICENSE`.

## Important: the repository is not entirely MIT-licensed

The root [`LICENSE`](LICENSE) grants MIT permissions only for original material authored for LambdaPulse. It does **not** relicense third-party code, models, datasets, or assets.

| Component | Where it is included | Applicable terms |
|---|---|---|
| Original LambdaPulse application code and project documentation | `index.html`, `css/app.css`, `js/app.js`, `README.md`, and `docs/`, excluding separately identified third-party portions | MIT, as scoped in the root `LICENSE` |
| jsPDF 2.5.1 | Embedded in `index.html` inside the `jspdf-src` text/plain script block | MIT |
| pico.js face-detection library | Embedded in `index.html` in its own script block | MIT |
| pico `facefinder` detection cascade | Embedded in `index.html` as `CASCADE_B64` | Separate restricted terms; **not MIT** |

A user must comply with the applicable license for each component they use. The MIT license for the original application does not override the restrictions on the `facefinder` cascade.

## 1. jsPDF 2.5.1 — MIT

- Project: https://github.com/parallax/jsPDF
- Version included: 2.5.1
- Purpose: generate downloadable PDF reports.
- Copyright:
  - Copyright (c) 2010–2021 James Hall
  - Copyright (c) 2015–2021 yWorks GmbH

The MIT license text supplied with jsPDF:

```text
Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 2. pico.js — MIT

- Project: https://github.com/nenadmarkus/picojs
- Purpose: face-detection implementation used by the application.
- Copyright: Copyright (c) Nenad Markus.
- License: MIT. The upstream pico.js license applies to the library source itself.

The pico.js MIT license does **not** automatically apply to the separate `facefinder` cascade described below.

## 3. pico `facefinder` cascade — restricted terms, not MIT

- Upstream project: https://github.com/nenadmarkus/pico
- Upstream model path: `rnt/cascades/facefinder`
- Included in this project as: `CASCADE_B64` in `index.html`
- Copyright: Copyright (c) 2013, Nenad Markus. All rights reserved.
- Status: **not MIT-licensed**.

The upstream license header states the following conditions (summary; consult the upstream source for the authoritative wording):

1. The cascade may not be sold or used in a commercial product or activity without prior permission from the copyright holder.
2. It may not be used for military purposes.
3. Published work using the cascade must cite the paper: N. Markus, M. Frljak, I. S. Pandzic, J. Ahlberg and R. Forchheimer, “Object Detection with Pixel Intensity Comparisons Organized in Decision Trees”, http://arxiv.org/abs/1305.4537.
4. The copyright notice and conditions must be retained.

The cascade is included in the publicly hosted experimental demo. Public availability of the demo does not grant users permission to reuse the cascade in a commercial or military context.

### If you need commercial use

Before commercial use or redistribution, choose one of these routes:

- Obtain written permission from the copyright holder covering the intended use; or
- Remove the `CASCADE_B64` model and the pico-based fallback detection path from the application. Manual face-region selection remains available. Native browser `FaceDetector` may work where supported, but browser support is not universal and must not be assumed.

Do not assume that removing the cascade alone is enough: remove the code path that loads and invokes the restricted model as well.

## 4. Datasets and user-provided videos

LambdaPulse does not bundle a research dataset. Users are responsible for ensuring they have the rights and permissions required to use any video or reference data they load into the application.

## 5. Questions about reuse

When in doubt, treat each component according to its own upstream license and obtain qualified legal advice before commercial distribution. This document is a project-level notice, not legal advice.
