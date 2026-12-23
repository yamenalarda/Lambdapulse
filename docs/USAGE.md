# LambdaPulse — User Guide

This guide explains the recommended workflow for estimating heart rate from a video with LambdaPulse.

## 1. Prepare your video

For the best chance of obtaining a usable rPPG signal:

- Record a face that is clearly visible and preferably at least about 60 pixels wide.
- Use steady, diffuse lighting. Avoid flicker, strong shadows, backlighting, and changing exposure.
- Ask the subject to remain reasonably still and keep the forehead and cheeks unobstructed.
- Prefer a clip of 20 seconds or longer with minimal compression.
- Use a supported video file that your browser can play.

LambdaPulse analyses an existing video file. It does not provide live webcam measurement.

## 2. Load a video

Open the web app and use the video file picker to select a local clip. The video is loaded into the browser's built-in player.

## 3. Select one or more faces

- Click **Auto-detect faces** to find visible faces automatically.
- If a face is missed, draw a region manually over facial skin, such as the forehead or cheek.
- Create a separate region for every person you want to analyse.
- Use **Delete selected region** or **Clear all regions** to correct your selections.

## 4. Analyse the clip

Press **Play** to inspect the video and see rolling updates. The **Keep updating faces while playing** option controls whether face detection is refreshed during playback.

For a full-clip pass, click **Analyze whole video (accurate)**. This can take longer on slower computers, but it is the recommended option when you want an estimate based on the complete clip.

The analysis window and BPM limits can be adjusted. Change these only when you have a reason to do so; unsuitable limits can exclude the subject's actual pulse frequency.

## 5. Read the results carefully

Review the BPM estimate together with the signal-quality information, pulse timeline, and spectrum. A stable-looking number alone does not prove that the estimate is correct. Lighting flicker, movement, video compression, frame rate, face size, and skin visibility can all affect the signal.

## 6. Export or validate

- **Download CSV** exports timeline data for further analysis.
- **Download PDF report** creates a report of the analysis.
- The optional **Validate against a reference** panel accepts supported reference data, including a CSV with `time,bpm` columns or a compatible UBFC-rPPG `ground_truth.txt`. Choose the person to compare and inspect the resulting error and correlation metrics.

Use reference data that matches the same recording and time interval. Validation results do not establish clinical accuracy.

## Privacy and limitations

Video processing is designed to run locally in your browser; the selected video is not uploaded to a LambdaPulse project server. Browser extensions, browser configuration, and the hosting provider are outside that statement.

LambdaPulse is an experimental research and educational tool, not a medical device. It has not been clinically validated and must not be used for diagnosis, treatment, emergency assessment, or medical decisions.
