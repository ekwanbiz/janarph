# JanaRPH

App web untuk guru menjana Rancangan Pengajaran Harian (RPH) berdasarkan DSKP.

## Kandungan
- `index.html` — app (paparan dan logik)
- `dskp.js` — data DSKP dan font yang digunakan app; mesti berada di sebelah `index.html`
- `data/` — data DSKP (satu fail JSON setiap subjek + tahun/tingkatan)
- `data/alat/` — spesifikasi format JSON dan skrip semakan
- `tests/` — ujian automatik (`npm install`, kemudian `npm test`)
- Kiraan view: skrip Analytic X (`data-app="janarph"`) dalam `<head>`; hanya laluan halaman, sumber, peranti dan nombor rawak pelawat dihantar
- `logo/` — logo, ikon dan favicon JanaRPH

## Cara guna
Format sekolah (layout, nama, logo, susunan bahagian) ditetapkan sekali dan digunakan untuk semua RPH.
Buka `index.html` dalam pelayar. RPH disimpan dalam pelayar (localStorage) dan boleh dimuat turun sebagai Word atau PDF.
