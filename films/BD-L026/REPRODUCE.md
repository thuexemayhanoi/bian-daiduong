# BD-L026 film 29 recovery
Production branch only. Source 26fefd5ad5b0edbdd400bbfb6f560f0f833284f4: voice run 51075319222 (4 parts), render run 51075319002 (10 groups). Check live job status and exact artifact list first; never repeat successful/active groups. Only intermediate WAV/MKV/JPG/JSON/log ZIPs on GitHub; no MP4 in GitHub/Drive. Retrieve exact named artifacts via connector, verify bytes/SHA256/CRC, 6 distinct 8s MKVs and 18 JPGs per render partition, 12 WAVs per voice partition. Put zip files into films/BD-L026 and verified MKV/JPG in plates. Use repository's engine. File names exact, no scratch hardcoding.
From repo root:
```sh
python films/BD-L026/merge_voice.py
{ time python films/BD-L026/mix_audio.py; } >films/BD-L026/mix.log 2>&1
{ time python films/BD-L026/preencode_cards.py; } >films/BD-L026/preencode-cards.log 2>&1
python films/BD-L026/check_plates.py
python films/BD-L026/review_local.py plates
# after actual visual QA, write accepted.json (all valid unique names) and thumb-source.txt.
RENDER_RUN=51075319002 VOICE_RUN=51075319222 bash -c '{ time python films/BD-L026/edit_master.py; } >films/BD-L026/edit.log 2>&1'
{ time python films/BD-L026/qa_finalize.py; } >films/BD-L026/final-qa.log 2>&1
python films/BD-L026/review_local.py final
# after actual visual review and verified manifest, write review.json/artifacts.json
python films/BD-L026/enrich_qa.py
python films/BD-L026/finish_metadata.py
python films/BD-L026/make_qa_doc.py
```
CPU FFmpeg, ffprobe, Python numpy/scipy/Pillow, DejaVu fonts. Source 540p15 duplicate/upscale to 1080p30; 720s, 21600 frames. Reuse exact files/hash and names before upload; require Library 2/2 and Drive 5/5 private verified, no MP4 on Drive/GitHub. No publishing. HOLD editorial, Q06 and listening.


FINAL DELIVERY VERIFIED (22/12/2026): Library master and mobile receipts and exact size checked; Drive exactly five sidecars verified by bytes and remote SHA256; see final QA and WORK_STATE. Do not reproduce or upload again unless user requests recovery. If recovering, first find existing exact names/receipts, use source artifact manifest, compare local hashes before reuse, no MP4 on Drive/GitHub. If expired and recovery approved, re-run only missing groups; do not replace a delivered film silently. Reconstructed output may differ; measure and record new hashes and QA.
