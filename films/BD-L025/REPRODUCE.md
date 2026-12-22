# BD-L025 recovery
Branch production/pilot-long-01. Source commit 81fc8442801ccbb1fdf6576d7fc8cf6a23a7d177.
Render run 51056600544; voice run 51056600503. Check actual jobs and artifacts; never rerender active or valid plates. Retrieve 10 exact BD-L025 render and 4 voice ZIPs, verify exact bytes SHA256 CRC and extract approved intermediate MKV/JPG into films/BD-L025/plates. Keep ZIPs in film directory. No MP4 uploads to GitHub or Drive. SV040 existing procedural nominal 6m rig; diffused water and generalized Jurassic sediment; camera far plane 250.
From repository root:
```sh
python films/BD-L025/merge_voice.py
{ time python films/BD-L025/mix_audio.py; } >films/BD-L025/mix.log 2>&1
python films/BD-L025/check_plates.py
python films/BD-L025/review_local.py plates
# Review all source sample imagery and write accepted.json and thumb-source.txt.
RENDER_RUN=51056600544 VOICE_RUN=51056600503 bash -c '{ time python films/BD-L025/edit_master.py; } >films/BD-L025/edit.log 2>&1'
{ time python films/BD-L025/qa_finalize.py; } >films/BD-L025/final-qa.log 2>&1
python films/BD-L025/review_local.py final
# after actual sample review and artifact manifest:
python films/BD-L025/enrich_qa.py
python films/BD-L025/finish_metadata.py
python films/BD-L025/make_qa_doc.py
```
Requirements: CPU FFmpeg/ffprobe, Python numpy/scipy/Pillow, DejaVu fonts. 600s, 18000 frames. Reuse verified local/Library files by exact name/size/hash before rendering. Technical PASS is not editorial approval. Do not advance until two Library MP4s and exact five Drive sidecars verified.

## Dependency recovery
Original render 51056600544 failed nine partitions at stale APT libsndfile1 404 before first frame; side partition left live (never duplicate). Recovery source b2651521ca88d86d8f74a3c795a0198c3313ed48, run 51058788317, only the nine terminal groups: angle, approach, dorsal, shelf, reverse, fin, tail, jaw, anatomy. Check jobs. Retrieve only successful artifacts. Restore valid sources and voice without rerender. If side also fails, recover ONLY side after terminal, with exact new run documented. 
Preencode 14 diagram cards (including quantitative-chart label fixes) from current source, then reuse. Measured logs are stored in QA; original preencode-card-fix.log is only the actual label-fix elapsed time; do not invent these timings in a later fresh recovery.

Optional at partial recovery: `python films/BD-L025/preencode_motion.py angle anatomy reverse tail shelf approach dorsal jaw` once those exact groups are verified and visual samples reviewed. Local actual 40-source preencode logged in preencode-motion.log; never fabricate timing on later recovery.


- At 19:45 ICT original job 157641921674 (side) is terminal CANCELLED during dependency installation, before render step (skipped), run 51056600544 terminal FAILURE, exact artifact list empty. Recovery fin is now rendering in run 51058788317 (do not touch). Atomic side-only recovery permitted after verified terminal status and absent artifact. New push workflow `.github/workflows/pilot-render-28-side.yml`, only side0..4 MKVs/JPGs, refreshed dependencies, independent concurrency; no MP4. No rerender of any previously validated group; retain lock.

All sources verified: run 51058788317 (9 groups), run 51060899970 (side only), run 51056600503 (voice). Exact manifests in artifacts.json; original 51056600544 terminal failure and no artifact. Run final edit with `RENDER_RUN=51058788317 VOICE_RUN=51056600503`; all 10 render bundles plus 4 voice bundles (no MP4) must be restored, verified before editing. Original command above was for initial producer; superseded by recovered run numbers.


- At 19:53 ICT final MP4s exist locally and actual FFmpeg/ffprobe QA TECHNICAL PASS / EDITORIAL HOLD, **delivery pending**: master 28-BD-L025-Liopleurodon.mp4 151419277 bytes SHA256 d74bf3fbc1bd74010052204c68ce110997ba47fc7f9f94775f56995cbfc547b1 600.000s 1920x1080 30fps H.264/AAC LC yuv420p/faststart -14.4 LUFS/-2.6 dBTP; mobile 28-BD-L025-Liopleurodon-mobile.mp4 24978617 bytes SHA256 0f30c0f3d81d5c77bafff78896987991f7a5d6fe65ed38bd833041df5e27d4ec 600.000s 960x540 30fps H.264/AAC LC yuv420p/faststart burn-in -14.5 LUFS/-2.3 dBTP (remux audio once, full decode final). Both full video/audio decode PASS, 18000 frames each, source CGI 540p15 upscale/frame repeat, 84 shots/50 distinct plates/20 cards. 163 nonoverlap cues, matched text, min2.739s. Thumbnail 1280x720; 10 master stills, 10 mobile openers and 20 mobile cards sampled, label/subtitles readable, no sampled clipping; no audible listening/full real-time playback/physical iPhone/editorial expert signoff. 50 plates elapsed sum 525.7s, voice sum 364.772s; edit real239.706/user1036.242/sys45.621s; final QA real71.943/user124.485/sys14.349s; full measured history in master-qa.json. USD0 paid API, actual Actions billing unknown. Five local sidecars ready. Keep lock; no MP4 on GitHub/Drive; total unchanged 27/100 until Library and Drive verified.

Before any new render, verify exact final files by SHA256 and byte counts; if available recover only missing upload(s), do not re-encode. Sidecars are generated by finish_metadata.py, as documented. No private location or link stored in Git.

**RELEASED — 22/12/2026:** exact master and mobile names, local hashes/sizes, 2/2 Library receipts validated, 5/5 Drive sidecar verified. Do not rerender unless explicitly asked to repair/re-deliver; recover verified Library bytes by exact filename. Next film per latest checkpoint only.
