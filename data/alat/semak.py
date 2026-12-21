import json,sys,re
p=sys.argv[1];d=json.load(open(p,encoding='utf-8'));err=[]
for k in ["subjek","label","tahun","sumber","rujukan","nilai","bidang"]:
  if k not in d: err.append("tiada medan "+k)
import os
m=re.match(r"(tingkatan|tahun)-(\d)-",os.path.basename(p))
if not m or d.get("label")!=m.group(1).upper() or d.get("tahun")!=int(m.group(2)): err.append("label/tahun salah (ikut nama fail)")
nb=nsk=nsp=0;kods=set();tpn=set()
for b in d.get("bidang",[]):
  nb+=1
  for k in ["kod","tajuk","sk"]:
    if not b.get(k): err.append(f"bab {b.get('kod')} tiada {k}")
  for s in b.get("sk",[]):
    nsk+=1
    if not s.get("kod") or not s.get("teks"): err.append(f"sk tanpa kod/teks dalam {b.get('kod')}")
    if not s.get("sp"): err.append(f"sk {s.get('kod')} tiada sp")
    tp=s.get("tp") or []
    if len(tp)<3 or any(not isinstance(x,str) or not x.strip() for x in tp): err.append(f"sk {s.get('kod')} tp tidak lengkap ({len(tp)})")
    tpn.add(len(tp))
    for t in tp:
      if t.lower().startswith("murid boleh"): err.append(f"sk {s.get('kod')} tp masih ada 'Murid boleh'")
    for x in s.get("sp",[]):
      nsp+=1
      for k in ["kod","teks","bbm"]:
        if not x.get(k): err.append(f"sp {x.get('kod')} tiada {k}")
      if x.get("kod") in kods: err.append("kod sp berganda "+str(x.get("kod")))
      kods.add(x.get("kod"))
      t=x.get("teks","")
      if re.search(r"DOKUMEN KURIKULUM|\s{3,}",t): err.append(f"sp {x.get('kod')} teks ada sampah: {t[:80]}")
      if not t.rstrip().endswith((".","。","।","?","!",":")) and not re.search(r"[\u0600-\u06FF\u0B80-\u0BFF\u4e00-\u9fff]",t): err.append(f"sp {x.get('kod')} tiada noktah")
print(f"{p}: {nb} bab, {nsk} SK, {nsp} SP, saiz TP {sorted(tpn)}")
print("LULUS" if not err else "GAGAL:\n"+"\n".join(err[:40]))
