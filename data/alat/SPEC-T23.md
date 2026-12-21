# Tambahan untuk Tingkatan 2 & 3 (KSSM lama, BUKAN KP2027)

Ikut /tmp/kerja/SPEC.md sepenuhnya, dengan perubahan ini:
- Teks: /tmp/dskp2/<nama fail>.txt ; PDF: "/mnt/user-data/uploads/DSKP JANARPH/Tingkatan N/<nama fail>.pdf"
- Output: /mnt/project-files/app-janarph/data/tingkatan-N-<slug>.json, "tahun": N (2 atau 3).
- `sumber` = nama fail PDF sebenar.
- KSSM ini biasanya ada TP1–TP6 (Tahap Penguasaan 1–6), selalunya satu jadual SETIAP Standard Kandungan. Ambil 6 TP, susun TP1→TP6.
  Jika jadual TP diberi untuk tema/tajuk, salin ke semua SK dalam tajuk itu. Buang awalan "Murid boleh"/"Pupils can"/"学生能够"/"Murid berupaya".
- Jika satu PDF meliputi beberapa tingkatan (cth Tingkatan 1–3), ambil HANYA bahagian Tingkatan N. Laporkan.
- Fail DLP (Dual Language Programme) = versi Bahasa Inggeris Matematik/Sains. Kekalkan teks Inggeris. `subjek` = "MATEMATIK (DLP)" / "SAINS (DLP)",
  slug `matematik-dlp` / `sains-dlp`. `rujukan` = "Textbook Mathematics Form N" / "Textbook Science Form N".
- Contoh yang telah diluluskan: /mnt/project-files/app-janarph/data/tingkatan-1-*.json (gaya sama).
- Validator: `python3 -I /tmp/kerja/semak.py <fail>` mesti LULUS (ia semak tahun daripada nama fail).
- Kerja satu subjek sehingga siap (tulis fail ke data/) sebelum mula subjek seterusnya, supaya kerja tidak hilang jika anda kehabisan konteks.
  Guna skrip Python untuk ekstrak (jangan baca keseluruhan .txt ke dalam konteks jika tidak perlu); baca bahagian senarai kandungan dan semak rawak.
