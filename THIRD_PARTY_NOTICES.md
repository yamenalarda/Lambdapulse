# Third-party notices

## License scope

The repository's root `LICENSE` file contains the standard MIT License for the original LambdaPulse source code and project documentation authored for this project. It does not relicense or replace the separate terms of third-party libraries, models, datasets, or assets bundled with the project. Those components remain subject to their respective licenses and restrictions described below. In particular, the pico `facefinder` cascade is restricted and is not MIT-licensed.

This project embeds the following third-party components inside `index.html`
so that it works fully offline, with no CDN or server.

## 1. jsPDF 2.5.1 (MIT)

Used to create the PDF report. https://github.com/parallax/jsPDF

```
Copyright
(c) 2010-2021 James Hall, https://github.com/MrRio/jsPDF
(c) 2015-2021 yWorks GmbH, https://www.yworks.com/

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
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## 2. pico.js (MIT)

Used for automatic face detection. https://github.com/nenadmarkus/picojs
Copyright (c) Nenad Markus. Released under the MIT license.

## 3. pico face-detection cascade ("facefinder") - RESTRICTED LICENSE

The binary face-detection model embedded as `CASCADE_B64` in `index.html` comes from
https://github.com/nenadmarkus/pico (`rnt/cascades/facefinder`) and is NOT MIT.
Its terms (summarised from the upstream license header; read the original before reuse):

1. It may not be sold, nor used in a commercial product or activity, without prior
   permission from the copyright holder (nenad.markus@fer.hr).
2. It may not be used for military purposes.
3. Any published work that uses it must reference the paper:
   N. Markus, M. Frljak, I. S. Pandzic, J. Ahlberg and R. Forchheimer,
   "Object Detection with Pixel Intensity Comparisons Organized in Decision Trees",
   http://arxiv.org/abs/1305.4537
4. The copyright notice and these conditions must be retained.

Copyright (c) 2013, Nenad Markus. All rights reserved. Provided "AS IS", without warranty.

**If you want to use this project commercially**, either obtain permission from the
copyright holder, or remove the `CASCADE_B64` constant and the pico code from `index.html`
(manual face boxes and the browser's native `FaceDetector`, when present, keep working).
