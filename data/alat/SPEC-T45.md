# Tambahan untuk Tingkatan 4 & 5 (KSSM menengah atas)

Ikut /tmp/kerja/SPEC.md sepenuhnya, dengan perubahan ini:
- Teks: /tmp/dskp5/<nama fail>.txt ; PDF: "/mnt/user-data/uploads/DSKP JANARPH/<folder>/<nama fail>.pdf", folder = "Tingkatan 4", "Tingkatan 5" atau "Tingkatan 4-5". JANGAN ubah atau padam PDF asal.
- `"label": "TINGKATAN"`, `"tahun": 4` atau `5`. TP biasanya TP1–TP6: ambil semua yang DSKP beri. `sumber` = nama fail PDF sebenar. `rujukan` = "Buku teks <Subjek> Tingkatan N" (DLP: "Textbook <Subject> Form N").
- Nama: jenis SMK → `subjek` tanpa akhiran (cth "FIZIK"), fail tingkatan-N-fizik.json. DLP → "FIZIK (DLP)", tingkatan-N-fizik-dlp.json. Slug = nama subjek dalam nama fail, huruf kecil, ruang → "-" (cth "Matematik Tambahan" → matematik-tambahan, "Pendidikan Al-Quran dan Al-Sunnah" → pendidikan-al-quran-dan-al-sunnah, "Additional Science" → additional-science, subjek "ADDITIONAL SCIENCE"). Teks kekal bahasa asal DSKP.
- Fail "Tingkatan 4" / "Tingkatan 5": satu fail PDF → satu JSON untuk tingkatan itu.

## DSKP GABUNGAN (folder "Tingkatan 4-5") — PENTING
Satu PDF mengandungi Tingkatan 4 DAN 5. Anda MESTI pecahkan kepada DUA fail: tingkatan-4-<slug>.json dan tingkatan-5-<slug>.json, setiap satu hanya mengandungi bab/SK/SP milik tingkatan itu.
- PASTIKAN DAHULU (arahan guru): cari bukti dalam DSKP tentang tingkatan setiap bab/SK/SP. Bukti biasa: tajuk halaman/jadual "TINGKATAN 4" / "TINGKATAN 5" / "FORM 4" / "中四/中五" / "படிவம் 4", lajur SP berasingan untuk T4 dan T5, jadual agihan masa / organisasi kandungan, atau ayat seperti "Prose and Drama in Form 4, Poetry in Form 5".
- Jika lajur SP T4 dan T5 bersebelahan untuk SK yang sama (biasa dalam subjek bahasa), SK itu muncul dalam kedua-dua fail dengan SP masing-masing.
- TP: guna jadual TP yang DSKP tetapkan untuk tingkatan/bab itu (jika TP sama untuk kedua-dua tingkatan, salin).
- Nyatakan dalam laporan, bagi setiap subjek gabungan, BUKTI pembahagian (contoh "tajuk halaman TINGKATAN 4 hal. 20–45, TINGKATAN 5 hal. 46–70").
- Jika DSKP TIDAK menandakan tingkatan dengan jelas untuk sesuatu subjek (atau sebahagiannya), JANGAN teka dan JANGAN tulis ke data/. Tulis hasil anda ke /tmp/kerja/tak-pasti/<slug>.json (satu fail, semua kandungan) dan laporkan sebagai "TIDAK PASTI" dengan penerangan ringkas apa yang DSKP katakan, supaya guru boleh putuskan.

- Output: /mnt/project-files/app-janarph/data/tingkatan-N-<slug>.json. `python3 -I /tmp/kerja/semak.py <fail>` mesti LULUS.
- Contoh diluluskan: /mnt/project-files/app-janarph/data/tingkatan-3-*.json (bentuk). Skrip lama berguna dalam /tmp/kerja/ (g23, hum, scr_ag, s3, arab, pi, pi2t, tamil, tamil_p.py, bc, mat, sr, t456t/tc2.py untuk fon Tamil, pi6 untuk Jawi lama).
- Siapkan satu fail (tulis ke data/) sebelum mula seterusnya. Guna skrip Python; jangan baca keseluruhan .txt ke konteks. Jangan reka teks yang tidak dapat dibaca; laporkan gagal.
