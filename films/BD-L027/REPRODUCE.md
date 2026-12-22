# BD-L027 film 30 recovery
Only production/pilot-long-01. Source cf6330b14e5ade4aea393e0731c64404fa441c32; render 51088061897 (10 groups) and narration 51088062077 (4 parts). Check live jobs and artifact exact names first; never repeat active/successful groups. Only intermediate MKV/JPG/WAV/JSON/log ZIPs, no MP4 in GitHub or Drive. Verify size SHA256 CRC, 6 distinct 8s MKVs + 18 JPGs each render group, 12 WAV each narration partition. Store zip files in films/BD-L027, extract verified MKV/JPG in plates. From repo root:
```sh
python films/BD-L027/merge_voice.py
{ time python films/BD-L027/mix_audio.py; } >films/BD-L027/mix.log 2>&1
{ time python films/BD-L027/preencode_cards.py; } >films/BD-L027/preencode-cards.log 2>&1
python films/BD-L027/check_plates.py
python films/BD-L027/review_local.py plates
# after visual review, write accepted.json and thumb-source.txt
RENDER_RUN=51088061897 VOICE_RUN=51088062077 bash -c '{ time python films/BD-L027/edit_master.py; } >films/BD-L027/edit.log 2>&1'
{ time python films/BD-L027/qa_finalize.py; } >films/BD-L027/final-qa.log 2>&1
python films/BD-L027/review_local.py final
# after actual visual review and manifest verified, prepare review.json and artifacts.json
python films/BD-L027/enrich_qa.py
python films/BD-L027/finish_metadata.py
python films/BD-L027/make_qa_doc.py
```
CPU FFmpeg / ffprobe / numpy / scipy / Pillow / DejaVu fonts. 960x540 15fps motion, upscale/repeated frames 1080p30, 780s/23400 frames. Reuse files by hash/name; Library 2 MP4 and Drive exactly five private sidecars verified before release. No publication; editorial HOLD. When all five lô06 delivered, update only rows BD-L023–027 and QA checkpoint, preserve other workbook sheets and styles/validation.

Completed; #30 delivered and lock released. Check exact Library names and Drive 5 sidecars before any authorized recovery; never rerender if delivery already exists. Artifacts manifest and accepted.json provide verified intermediate archive SHA256s, run IDs, and selected plates. Matrix verification in matrix-verification.json. Do not open #31 without new authorization.
