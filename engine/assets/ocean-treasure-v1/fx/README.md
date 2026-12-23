# Ocean Treasure V1 · Visual and sound effects

Twenty V1 drafts. AT801–AT810 are ten original synthesized effects, each with a playable PCM WAV and its own waveform/spectrogram. AT811–AT820 are ten independent procedural Three.js animation groups, each with a three-pose preview. All assets are illustrative CGI / sound design, not recordings or reconstructions of verified objects. Reference links are context only; no third-party images, models, or recordings are embedded.

## Use
- Visual: serve `visual.mjs` through a Cine3D stage with the normal Three.js r170 import map. The engine does not load the pack automatically. Import `buildTreasureVFX`, call `const fx = buildTreasureVFX("AT812", {withStand:false}); scene.add(fx.group)`, and call `fx.update(elapsedInSeconds)` with nonnegative local shot time at render. `withStand:false` removes the flat preview floor, not the scene props that explain the effect. The caller owns clip timing, transforms, framing, light and final compositing.
- Audio: point the editing/mix step at the selected `audio/AT8xx.wav`; use FFmpeg to resample to the project mix's 48 kHz as needed. Mono PCM 32 kHz, 16-bit, peaked about −1.78 dBFS before scene mix. Duck appropriately under narration; short cue measurement is not final-film loudness. AT808 is an illustrative pattern, not a device calibration or hydrophone recording.
- Clip endpoint/audio waveform checks and FFmpeg decode are recorded under `audio-qa.json`. Three.js r170/Chromium software-rendered, WebGL-readback, deterministic seek test and render time measures are in `visual-qa.json`. Each definition points to its specific media, preview, known limits and suggested upgrade.

## Rebuild / test (CPU only)
From this directory, with Python 3 + NumPy + Pillow and FFmpeg, run `python synth.py`. For the visual suite, install Three.js 0.170.0 and playwright-core in an external npm directory and provide an existing headless Chromium path via `CINE3D_CHROMIUM`, or install `@sparticuz/chromium@153.0.0` into that same isolated npm directory. Then:
```sh
CINE3D_MODULES=/path/to/node_modules node preview.mjs
python matrix.py
```
The preview runner serves local repo-authored files on loopback only. It renders each asset in SwiftShader and checks finite geometry/transforms, nonempty image, motion signal, lack of WebGL errors and repeat-frame stability, with a JPEG contact strip per asset. I reviewed visible VFX frames; these are deliberately stylized, not film-quality approvals. Audio was not monitored/listened to; QA here confirms deterministic signal, PCM structure and decoding, not subjective appropriateness. The suite does not upload anything or generate MP4.

All 20: **3/10 DRAFT PASS**, no claim of production or editorial approval. No paid API usage.
