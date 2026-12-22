from pathlib import Path
import json,zipfile
p=Path(__file__).resolve().parent;out=p/'voice';out.mkdir(exist_ok=True);dur={};reports=[]
for z in sorted(p.glob('BD-L027-voice-*.zip')):
 with zipfile.ZipFile(z) as f:
  assert f.testzip() is None
  d=json.loads(f.read('dur.json'));assert not set(dur)&set(d);dur.update(d);reports.append(json.loads(f.read('voice-report.json')))
  for name in f.namelist():
   if name.endswith('.wav'):
    assert '/' not in name and '\\' not in name; f.extract(name,out)
x=json.loads((p/'lines.json').read_text());assert set(dur)==set(l['id'] for l in x['lines'])
(out/'dur.json').write_text(json.dumps(dur))
rep={'id':'BD-L027','voice':reports[0]['voice'],'lines':len(dur),'total_read_seconds':sum(dur.values()),'elapsed_seconds':sum(a['elapsed_seconds'] for a in reports),'parts':reports}
(out/'voice-report.json').write_text(json.dumps(rep,indent=2));print(rep)




