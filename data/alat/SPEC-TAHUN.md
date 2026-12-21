# Tambahan untuk Tahun 1, 2 & 3 (sekolah rendah)

Ikut /tmp/kerja/SPEC.md sepenuhnya, dengan perubahan ini:
- Teks: /tmp/dskp3/<nama fail>.txt ; PDF: "/mnt/user-data/uploads/DSKP JANARPH/Tahun N/<nama fail>.pdf"
- `"label": "TAHUN"`, `"tahun": N`. `sumber` = nama fail PDF sebenar. `rujukan` = "Buku teks <Subjek> Tahun N" (DLP: "Textbook Mathematics/Science Year N").
- Tahun 1 = KP2027 (biasanya TP1–TP4). Tahun 2 & 3 = KSSR semakan (biasanya TP1–TP6). Ambil apa yang DSKP beri.
- JENIS SEKOLAH: nama fail ada jenis (SK, SJK, SJKC, SJKT, DLP). Setiap fail = satu subjek berasingan dalam app:
  - SK → `subjek` tanpa akhiran, cth "BAHASA MELAYU"; nama fail output `tahun-N-bahasa-melayu.json`
  - lain → akhiran dalam kurungan: "BAHASA MELAYU (SJK)" → `tahun-N-bahasa-melayu-sjk.json`; "MATEMATIK (SJKC)" → `-sjkc`; "SAINS (SJKT)" → `-sjkt`; "SAINS (DLP)" → `-dlp`.
  - Untuk fail Tahun 1 "Bahasa Cina - SJK KP2027" guna akhiran (SJKC) dan slug -sjkc (kerana ia BC untuk SJKC). "Bahasa Inggeris - SJK" / "Bahasa Melayu - SJK" kekal (SJK).
- Teks kekal dalam bahasa asal DSKP (SJKC = Cina, SJKT = Tamil, DLP = Inggeris). Jangan terjemah.
- Fail SK dan SJK selalunya hampir sama — tulis satu skrip, jalankan pada kedua-duanya, dan semak perbezaan sebenar (jangan salin buta).
- Output: /mnt/project-files/app-janarph/data/tahun-N-<slug>.json. Validator `python3 -I /tmp/kerja/semak.py <fail>` mesti LULUS (ia semak label/tahun ikut nama fail).
- Contoh yang telah diluluskan: /mnt/project-files/app-janarph/data/tingkatan-*.json. Skrip lama yang mungkin berguna: /tmp/kerja/scripts/, /tmp/kerja/g23/, /tmp/kerja/hum/, /tmp/kerja/scr_ag/, /tmp/kerja/s3/ (Tamil, Jawi, Cina, pdfplumber jadual).
- Siapkan satu fail (tulis ke data/) sebelum mula fail seterusnya supaya kerja tidak hilang. Guna skrip Python untuk ekstrak; jangan baca keseluruhan .txt ke konteks.
- Jangan reka teks yang tidak dapat dibaca dengan pasti; laporkan sebagai gagal.
