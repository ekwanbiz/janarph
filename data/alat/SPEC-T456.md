# Tambahan untuk Tahun 4, 5 & 6 (sekolah rendah, KSSR semakan)

Ikut /tmp/kerja/SPEC.md DAN /tmp/kerja/SPEC-TAHUN.md sepenuhnya, dengan perubahan ini:
- Teks: /tmp/dskp4/<nama fail>.txt ; PDF: "/mnt/user-data/uploads/DSKP JANARPH/Tahun N/<nama fail>.pdf" (N = 4, 5, 6). JANGAN ubah atau padam PDF asal.
- `"label": "TAHUN"`, `"tahun": N`. TP biasanya TP1–TP6: ambil semua yang DSKP beri.
- Pemetaan jenis sekolah (khas):
  - "Tahun 4 - Bahasa Cina - SJK" → subjek "BAHASA CINA (SJKC)", fail tahun-4-bahasa-cina-sjkc.json. "Bahasa Cina - SJKC" (T5, T6) → sama, -sjkc.
  - "Tahun 4 - Bahasa Tamil - SJK" → "BAHASA TAMIL (SJKT)", tahun-4-bahasa-tamil-sjkt.json. "Bahasa Tamil - SJKT" (T5) → sama.
  - "Bahasa Inggeris - SJK", "Bahasa Melayu - SJK" kekal (SJK), slug -sjk.
  - SK tanpa akhiran. DLP → (DLP), -dlp. SJKC/SJKT lain → (SJKC)/(SJKT).
- Bahasa Iban (Tahun 6) kekal dalam bahasa Iban. P. Islam (Tahun 6) kekal tulisan asal (Jawi/Arab) — baca imej halaman jika pdftotext rosak.
- Skrip lama Tahun 1–3 untuk subjek sama mungkin boleh diguna semula (cari dalam /tmp/kerja/ ; fail data/tahun-3-<slug>.json sebagai contoh bentuk).
- Kerja anda meliputi beberapa tahun untuk subjek yang sama: tulis satu skrip, jalankan pada setiap tahun, semak hasil setiap fail.
