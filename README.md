# JanaRPH

App web untuk guru menjana Rancangan Pengajaran Harian (RPH) berdasarkan DSKP.

## Kandungan
- `index.html` — app (paparan dan logik)
- `dskp.js` — data DSKP dan font yang digunakan app; mesti berada di sebelah `index.html`
- `data/` — data DSKP (satu fail JSON setiap subjek + tahun/tingkatan)
- `data/alat/` — spesifikasi format JSON dan skrip semakan
- `tests/` — ujian automatik (`npm install`, kemudian `npm test`)
- Kiraan view: skrip Analytic X (`data-app="janarph"`) dalam `<head>`; hanya laluan halaman, sumber, peranti dan nombor rawak pelawat dihantar
- `manifest.webmanifest` + `logo/app-*.png` — nama dan ikon bila laman diletak di homescreen telefon
- `logo/` — logo, ikon dan favicon JanaRPH; `kongsi-1.jpg` ialah gambar bila link dikongsi (guna nama fail baharu bila ditukar, sebab WhatsApp menyimpan gambar lama)

## Cara guna
Buka `index.html` dalam pelayar. RPH boleh dimuat turun sebagai Word atau PDF, atau dikongsi ke WhatsApp dan Telegram. Pelayar mengingati borang terakhir sahaja.
