# Tugas: tukar DSKP Tingkatan 1 (KP2027) kepada JSON untuk app JanaRPH

Sumber teks: /tmp/dskp/<nama fail>.txt (hasil `pdftotext -layout`). PDF asal (BACA SAHAJA, jangan ubah):
"/mnt/user-data/uploads/DSKP JANARPH/Tingkatan 1/<nama fail>.pdf". Jika teks .txt kabur (jadual pecah, susunan lajur
bercampur), jalankan semula `pdftotext -f N -l M` tanpa -layout, atau guna `pdftotext -raw`, atau baca halaman PDF itu dengan alat Read (pages).

Output: /mnt/project-files/app-janarph/data/tingkatan-1-<slug>.json   (slug huruf kecil, sempang, cth `tingkatan-1-matematik.json`)
Tulis ke /tmp/kerja/out/ dahulu, sahkan dengan validator, kemudian `cp` ke folder data. (/mnt/project-files ialah network mount: guna laluan penuh, jangan cari seluruh folder.)

## Skema (WAJIB tepat)
```json
{
  "subjek": "MATEMATIK",                      // nama subjek huruf besar, Bahasa Melayu (cth "BAHASA CINA")
  "label": "TINGKATAN", "tahun": 1,
  "sumber": "Tingkatan 1 - Matematik - SMK KP2027.pdf",
  "rujukan": "Buku teks Matematik Tingkatan 1",
  "nilai": "Bekerjasama",                      // satu nilai murni lalai yang sesuai untuk subjek
  "bidang": [                                   // SATU entri setiap BAB = unit bernombor peringkat atas (TAJUK x.0 / Kemahiran / Tema / Unit)
    { "kod": "1.0", "tajuk": "NOMBOR NYATA",    // tajuk huruf besar seperti DSKP
      "sk": [                                   // Standard Kandungan / Subtajuk (x.y)
        { "kod": "1.1", "teks": "Nombor nisbah", // huruf ayat (huruf besar di depan sahaja; kekalkan akronim & nama khas)
          "sp": [ { "kod": "1.1.1", "teks": "Mengenal nombor positif dan nombor negatif berdasarkan situasi sebenar.", "bbm": "garis nombor" } ],
          "tp": ["...TP1", "...TP2", "...TP3", "...TP4"] } ] } ]
}
```
Peraturan:
1. `sp.teks` = Standard Pembelajaran VERBATIM dari DSKP (jangan ringkaskan, jangan tambah). Jika SP ada pecahan (i), (ii)...
   gabungkan dalam satu ayat: "Menentukan sama ada suatu nombor ialah (i) kuasa dua sempurna; dan (ii) kuasa tiga sempurna."
   Pastikan berakhir dengan noktah. Buang nombor halaman, pengepala "DOKUMEN KURIKULUM...", dan teks lajur Nota/Catatan yang tercampur.
2. `kod` ikut DSKP. Jika DSKP tiada kod nombor untuk peringkat tertentu, cipta kod berturutan (1.0 / 1.1 / 1.1.1) dan nyatakan dalam laporan.
3. `tp` = tafsiran Standard Prestasi, susunan TP1 dahulu (terendah) hingga tertinggi (KP2027 biasanya TP1–TP4; jika ada 6, ambil 6).
   Buang awalan "Murid boleh " dan besarkan huruf pertama. Verbatim selebihnya. Jika Standard Prestasi diberi untuk satu TAJUK/tema
   (bukan setiap subtajuk), salin tafsiran yang sama ke SETIAP `sk` dalam tajuk itu. Jika satu jadual SP meliputi beberapa tajuk, salin ke semua sk dalam tajuk itu.
   Jika DSKP ada Standard Prestasi berasingan untuk setiap SK, guna yang betul untuk setiap SK.
4. `bbm` = cadangan bahan bantu mengajar ringkas (2–5 perkataan) yang sesuai untuk SP itu (boleh berpandukan lajur Nota). Ini satu-satunya medan bukan petikan DSKP.
5. Subjek bahasa (Bahasa Cina, Tamil, Arab, Inggeris): kekalkan teks SK/SP/TP dalam bahasa asal DSKP (jangan terjemah). `tajuk` juga bahasa asal.
   `bbm` boleh dalam bahasa asal juga. `subjek`, `rujukan`, `nilai` dalam Bahasa Melayu.
6. Jangan tinggal mana-mana SP. Semak kiraan SP setiap SK dengan DSKP (cth senarai kandungan / jadual).
7. Bahasa Inggeris: DSKP English guna "Content Standard / Learning Standard / Performance Standard" — sama pemetaan. Jika Learning Standard
   dipecah ikut kemahiran (Listening, Speaking, Reading, Writing, Literature in Action), setiap kemahiran = satu `bidang`.
8. Jika satu fail ada lebih dari satu set kurikulum (cth Bahasa Arab tahap berbeza), ambil yang untuk Tingkatan 1 sahaja.

Selepas tulis, jalankan: `python3 -I /tmp/kerja/semak.py <fail.json>` dan baiki sehingga LULUS.
Kemudian buat semakan rawak: pilih 5 SP dan 2 set TP, bandingkan semula dengan PDF (Read pages) untuk ketepatan perkataan.

## Laporan akhir (ringkas, dalam BM)
Untuk setiap subjek: nama fail JSON, bilangan bab / SK / SP, bilangan TP setiap SK, apa-apa yang tidak pasti atau gagal.
