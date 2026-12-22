# BD-L023 recovery — in progress
Branch production/pilot-long-01, source 75801a45237f23a4a3fe44c98692d31040a5a16e. Render run 51039521228, narration run 51039521251, supplementary run 51040398726 (source 32f7de16f91cfc13d3a397db575e2d39479f41fa). Do not rerun active workflows or render duplicate. After successful runs, download exact artifact ZIPs to films/BD-L023; validate size/SHA256/CRC, extract CGI MKV/JPEG only into plates, keep ZIPs, merge voice with merge_voice.py. No MP4 on Drive/GitHub. Review source stills, generate accepted.json and thumb-source.txt only from verified plates. From repo root:
```sh
python films/BD-L023/merge_voice.py
time python films/BD-L023/mix_audio.py
# Optional existing checked intermediate clips are reused:
time python films/BD-L023/preencode.py
RENDER_RUN=51039521228 VOICE_RUN=51039521251 time python films/BD-L023/edit_master.py
time python films/BD-L023/qa_finalize.py
python films/BD-L023/review_local.py final
# after real review and manifest/timing logs:
python films/BD-L023/enrich_qa.py
python films/BD-L023/finish_metadata.py
```
Required CPU FFmpeg/ffprobe, Python numpy/scipy/Pillow, DejaVu fonts. Timeline 900s 27000 frames. All encoded MP4s local only; Library verified 2 unique names after QA, Drive 5 sidecars, no publication. Work state authoritative.

Latest: mastering/technical QA passed. See master-qa.json, docs/qa/BD-L023.md and accepted.json. Before repeating any step, look for both exact Library names and verified local MP4s via sizes/hashes; recover only missing components with the 18 ZIPs in artifacts.json. Six initial plates omitted, six reverse/approach plates accepted. If master/mobile missing but local intermediates remain, reuse audio/encoded clips and only produce missing output. Retain real logs with shell time redirection. Run make_qa_doc.py after enrich_qa and finish_metadata. Do not claim delivery before Library receipts and five Drive sidecars verified. Do not hardcode local directories.


Delivered: both MP4s already persisted with exact unique names and receipt/list sizes, Drive exactly 5 sidecars and matching remote SHA256. For restoration search Library by exact name FIRST; never recreate if present. Use artifact recovery only for genuinely missing output; no edits after delivery unless explicitly authorized. Lock released, next film per delivery JSON; do not render further in this turn.
