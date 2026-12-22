from pathlib import Path
import json
p=Path(__file__).resolve().parent;r=p.parents[1];q=json.loads((p/'master/28-BD-L025-QA.json').read_text())
t=json.loads((p/'master/timeline.json').read_text())
d=r/'docs/qa';d.mkdir(parents=True,exist_ok=True)
review=q['sampled_visual_review']
md=f"""# BD-L025 — Liopleurodon: Thực hư kích thước bò sát biển cổ

**Phim #28 — 10:00 Matrix — TECHNICAL PASS / EDITORIAL HOLD.** Không duyệt xuất bản.

| Kiểm tra | Kết quả đo |
|---|---|
| Master | {q['master_duration']:.3f}s, 1920×1080, 30fps, {q['frames']} khung; H.264/AAC-LC yuv420p, faststart |
| Master full FFmpeg decode | {q['master_decode']} |
| Master loudness / true peak | {q['lufs']} LUFS / {q['true_peak_dbtp']} dBTP |
| Master size / SHA256 | {q['bytes']} byte / `{q['sha256']}` |
| Mobile | {q['mobile_duration']:.3f}s 960×540 30fps H.264/AAC LC yuv420p faststart, burn-in |
| Mobile full FFmpeg decode | {q['mobile_decode']} |
| Mobile loudness / true peak | {q['mobile_lufs']} LUFS / {q['mobile_true_peak_dbtp']} dBTP |
| Mobile size / SHA256 | {q['mobile_bytes']} byte / `{q['mobile_sha256']}` |
| SRT | {q['srt_cues']} cue, không chồng, ngắn nhất {q['srt_min_cue_seconds']}s; text khớp narration và stream mov_text; {q['srt_bytes']} byte / `{q['srt_sha256']}` |
| JPEG | 1280×720, {q['thumbnail_bytes']} byte / `{q['thumbnail_sha256']}` |
| Still | {q['still_representative']['name']}, {q['still_representative']['dimensions']}, {q['still_representative']['bytes']} byte / `{q['still_representative']['sha256']}` |
| Nguồn | {q['source_resolution']}, **không native** |
| Giọng | {q['voice']}, raw {q['voice_raw_seconds']}s, tempo {q['voice_tempo']:.6f} |
| Cảnh | {q['render_measured']['plates_rendered']} render, {q['accepted_motion_plates']} chấp nhận, {q['distinct_motion_plates']} distinct dùng, {q['shots']} shot |
| Artifact | {q['artifacts_size_sha256_crc_verified']} ZIP size SHA256 CRC verified |
| API | USD {q['api_usd']}, actual Actions billing unavailable |

## Bằng chứng thời gian đo
- Render sum: {q['render_total_seconds']}s = tổng elapsed từng plate, không suy diễn CPU-core hay wall duration của workflow.
- Worker voice sum: {q['voice_worker_elapsed_sum_seconds']:.3f}s.
- Local mix real/user/sys: {q['local_mix_measured']}.
- Local graphics preencode real/user/sys: {q['local_preencode_cards_measured']}; label fix {q['local_preencode_cards_label_fix_measured']}.
- Local 40-source motion preencode real/user/sys: {q['local_preencode_motion_measured']}.
- Local edit real/user/sys: {q['local_edit_measured']}.
- Local QA real/user/sys: {q['local_final_qa_measured']}.
- Run IDs: {', '.join(str(x['id'])+' '+x['conclusion'] for x in q['workflow_runs'])}.

## Kiểm hình ảnh và nội dung
"""
for k,v in review.items():md+=f'- **{k}**: {v}\n'
md+="\n## Hạn chế\n"+q['limitations']+"\n\nKhông đánh dấu 15/15 cổng QA hoặc duyệt xuất bản. Nghiên cứu: research/BD-L025.md.\n"
(d/'BD-L025.md').write_text(md)
