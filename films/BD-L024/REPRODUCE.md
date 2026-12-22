# BD-L024 recovery
Branch production/pilot-long-01. Source f19158e6e3cd06dfce9623e55ebfcf985670436b. Render 51050286232; voice 51050286155. Check job status and artifacts; never rerender active or valid plates. Recover exact 8 render and 4 voice ZIPs, verify size SHA256 CRC before extraction. Intermediate MKV/JPG into films/BD-L024/plates. Voice ZIPs in film directory. No MP4 uploads GitHub or Drive. Source SV039 existing asset; generalized sediment/water; no depth claims.
From repository root:
```sh
python films/BD-L024/merge_voice.py
{ time python films/BD-L024/mix_audio.py; } >films/BD-L024/mix.log 2>&1
# Review all plate sample images, set accepted.json and thumb-source.txt.
RENDER_RUN=51050286232 VOICE_RUN=51050286155 bash -c '{ time python films/BD-L024/edit_master.py; } >films/BD-L024/edit.log 2>&1'
{ time python films/BD-L024/qa_finalize.py; } >films/BD-L024/final-qa.log 2>&1
python films/BD-L024/review_local.py final
# after actual sample review and artifact manifest:
python films/BD-L024/enrich_qa.py
python films/BD-L024/finish_metadata.py
python films/BD-L024/make_qa_doc.py
```
Required FFmpeg/ffprobe, Python numpy/scipy/Pillow, DejaVu fonts, CPU. 480s 14400 frames. Reuse verified local or Library files by exact name/size/hash before rendering. Technical PASS is not editorial approval. Do not proceed to other ID until two Library files and exact five sidecars verified.


Correction: fix source 2c35668539909c24b3a6ffca76cbcf99256677c1, actual run 51051144104. Initial 40 plates had 28 actual black polygon clipping issues, 12 accepted after source sample + worst-frame assessment. Preserve old ZIP manifests; extract original first, then verified six fix ZIPs into plates, replacing only angle0–4/side0–4/anatomy0–4/shelf0–4/reverse0–4/tail1/3/4. Do not rerender unchanged 12. Optional validated preencode from preencode.py; run check_plates.py on final source selection, review corrected 84 JPGs and confirm no black horizon. Include preencode.log real/user/sys. Initial renderer with far=150 not to be reused for affected plates; fix stage far=250. If same workflow active wait, no duplicate. 18 ZIPs total and 68 measured render attempts, 40 unique plates intended. Reuse final files when valid.
