// Butang Jana Aktiviti PAK21, padanan kata kerja SP, Penutup dan Refleksi.
const test = require('node:test'), assert = require('node:assert');
const { fs, path, akar, mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

const NAMA = ['Think-Pair-Share', 'Rally Coach', 'Round Table', 'Gallery Walk', 'Kuiz berkumpulan',
  'Latihan berstesen', 'Rakan pembimbing', 'Permainan kecil', 'Cabaran kumpulan', 'Persembahan kumpulan', 'Cuba dan Bincang', 'Simulasi'];
const kod = fs.readFileSync(path.join(akar, 'index.html'), 'utf8').match(/const JENIS=\[[\s\S]*?function pakSP[\s\S]*?\n(?=let AKT)/)[0];
const { pakUntuk, pakSP } = new Function('DSKP', kod + 'return {pakUntuk,pakSP}')({ pjk: { subjek: 'PENDIDIKAN JASMANI DAN KESIHATAN' }, lain: { subjek: 'SAINS' } });
const AKT = '.kotak:has(.kepala) td[colspan]';
const aktiviti = p => p.locator('#kertas ' + AKT).first().innerText();
const toast = p => p.locator('#toast').innerText();

test('kata kerja SP menentukan aktiviti, dalam semua bahasa DSKP', () => {
  const kira = [1, 2, 4], nyata = [0, 2, 4], terang = [0, 3, 1], banding = [3, 0, 2], cipta = [3, 2, 1], semua = [0, 1, 2, 3, 4];
  for (const [teks, jangka] of [
    ['Menyelesaikan masalah yang melibatkan integer.', kira], ['Solve problems involving integers.', kira], ['进行两个至两位小数的加法。', kira], ['எண்களை எண்ணுவர்.', kira],
    ['Mengenal pasti dan menerangkan idea.', nyata], ['State the meaning of force.', nyata], ['ممباچ حديث دڠن بتول.', nyata], ['阅读和理解文字材料。', nyata],
    ['Menerangkan maksud daya.', terang], ['منرڠكن سبب برلاكو رسواه.', terang], ['以绘图、信息与通讯技术、书写或口述，创意地解释观察结果。', terang], ['உற்றறிந்து, உருவரை, தகவல் தொடர்பு, எழுத்து வழி விளக்குவர்.', terang],
    ['Membandingkan jisim dan berat.', banding], ['Compare and contrast mass and weight.', banding], ['القدرة على تصنيف التراكيب المقروءة.', banding],
    ['Menulis karangan.', cipta], ['كتابة الجمل المثبتة.', cipta], ['கதை எழுதுவர்.', cipta],
    ['Melakukan guling hadapan.', semua], ['', semua]
  ]) assert.deepEqual(pakUntuk(teks), jangka, teks);
});

test('semua subjek: aktiviti ikut kata kerja, nilai Penutup sama dengan Elemen', async () => {
  const p = await buka(SAIZ.komputer);
  const hasil = await p.evaluate(() => {
    const $ = i => document.getElementById(i), tukar = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, o = [];
    for (const t of [...$('tahap').options].filter(t => t.value !== 'BEBAS-0')) { tukar($('tahap'), t.value);
      for (const s of [...$('subj').options]) { tukar($('subj'), s.value); const dapat = new Set();
        for (let i = 0; i < 5; i++) { document.querySelector('#kertas [data-pak]').click(); dapat.add($('toast').textContent.replace('Aktiviti PAK21: ', '')); }
        const nilai = [...document.querySelectorAll('#kertas tr')].find(r => r.cells[0].textContent === 'NILAI').cells[1].textContent.toLowerCase();
        o.push({ s: s.value, subjek: DSKP[s.value].subjek, sk: DSKP[s.value].bidang[0].sk[0].teks, kod: DSKP[s.value].bidang[0].sk[0].sp[0].kod, sp: DSKP[s.value].bidang[0].sk[0].sp[0].teks, dapat: [...dapat], nilai, teks: $('kertas').innerText }); } }
    return o;
  });
  assert.ok(hasil.length > 200);
  for (const h of hasil) {
    assert.deepEqual(h.dapat.map(n => NAMA.indexOf(n)).sort(), [...pakSP({ kod: h.kod, teks: h.sp, k: { teks: h.sk } }, /JASMANI/.test(h.subjek) ? 'pjk' : 'lain')].sort(), h.s);
    assert.ok(h.teks.includes(`Guru menerapkan nilai ${h.nilai}.`), h.s + ' nilai');
    assert.doesNotMatch(h.teks, /undefined|\{[A-Za-z]+\}/, h.s);
  }
  assert.deepEqual(p.ralat, []);
});

test('PJK: padang ikut kemahiran, kesihatan ikut kata kerja atau Simulasi; subjek lain tidak berubah', () => {
  for (const [kod, teks, sk, jangka] of [
    ['P1.1.6', 'Melakukan guling depan berterusan.', 'Gimnastik asas', [9, 5, 6]], ['P1.3.1', 'Menghantar bola.', 'Permainan kategori serangan – hoki', [7, 5, 6]],
    ['P1.9.3', 'Melakukan kuak rangkak.', 'Akuatik asas', [6, 5]], ['P1.6.1', 'Berlari pecut.', 'Olahraga asas: asas berlari', [5, 8, 6]],
    ['K1.1.3', 'Menyatakan lakuan hambur tangan.', 'Gimnastik asas', [10, 6, 5]], ['A1.1.10', 'Menerima kemenangan dan kekalahan.', 'Gimnastik asas', [10, 6, 5]],
    ['4.1.3', 'Mengaplikasikan cara mengelakkan diri daripada alkohol.', 'x', [11, 0, 3]], ['4.1.1', 'Menyatakan maksud alkohol.', 'x', [0, 2, 4]]
  ]) assert.deepEqual(pakSP({ kod, teks, k: { teks: sk } }, 'pjk'), jangka, kod);
  assert.deepEqual(pakSP({ kod: 'P1', teks: 'Melakukan eksperimen.', k: { teks: 'x' } }, 'lain'), [0, 1, 2, 3, 4]);
});

test('PJK: semua SP padang dapat aktiviti padang, tiada bahan bilik darjah', async () => {
  const p = await buka(SAIZ.komputer);
  const hasil = await p.evaluate(() => {
    const $ = i => document.getElementById(i), tukar = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, o = [];
    for (const t of [...$('tahap').options].filter(t => t.value !== 'BEBAS-0')) { tukar($('tahap'), t.value);
      const s = [...$('subj').options].find(s => /JASMANI/.test(DSKP[s.value].subjek)); if (!s) continue; tukar($('subj'), s.value);
      for (const b of DSKP[s.value].bidang) { tukar($('bab'), b.kod);
        for (const k of b.sk) for (const kod of new Set(['P', 'K', 'A', ''].map(h => (k.sp.find(x => x.kod.replace(/[\d.]+$/, '') === h) || {}).kod).filter(Boolean))) {
          tukar(document.querySelector('#spList select'), kod);
          for (let i = 0; i < 3; i++) { document.querySelector('#kertas [data-pak]').click();
            const td = document.querySelector('#kertas .kotak:has(.kepala) td[colspan]').innerText, bbm = [...document.querySelectorAll('#kertas tr')].find(r => r.cells[0].textContent === 'BBM').cells[1].textContent.split(', ');
            o.push({ id: s.value + ' ' + kod, padang: /^[PKA]/.test(kod), langkah: td.slice(td.indexOf('Langkah 1')), bbm }); } } } }
    return o;
  });
  assert.ok(hasil.length > 700, String(hasil.length));
  for (const h of hasil) {
    if (h.padang) { assert.match(h.langkah, /memanaskan badan[\s\S]*menyejukkan badan/, h.id); assert.doesNotMatch(h.langkah, /nota lekat|mahjung|peta minda|buku teks|lampu isyarat|di dinding/i, h.id); }
    else assert.doesNotMatch(h.langkah, /menyejukkan badan bersama/, h.id);
    assert.doesNotMatch(h.langkah, /undefined|\{[A-Za-z]+\}/, h.id); assert.equal(new Set(h.bbm).size, h.bbm.length, h.id + h.bbm);
  }
  assert.deepEqual(p.ralat, []);
});

test('satu RPH: kekal selepas muat semula dan dari Simpanan; teks guru tidak hilang', async () => {
  const p = await buka(SAIZ.komputer); await pilihMatematikT1(p);
  const biasa = await aktiviti(p);
  await p.click('#kertas [data-pak]'); const a = await aktiviti(p); assert.notEqual(a, biasa);
  await p.click('#btnSimpan'); await p.reload(); assert.equal(await aktiviti(p), a);
  await p.locator('#kertas ' + AKT).first().fill('Langkah 1: ayat cikgu');
  await p.click('#kertas [data-pak]'); assert.ok((await aktiviti(p)).includes('ayat cikgu'));
  await p.click('#kertas [data-pak]'); assert.ok(!(await aktiviti(p)).includes('ayat cikgu'));
  await p.click('#kertas [data-biasa]'); assert.equal(await aktiviti(p), biasa);
  await p.click('#tabSaya'); await p.click('.rphbuka'); assert.equal(await aktiviti(p), a);
  await p.click('#spTambah'); await p.click('#spTambah');
  assert.equal(await aktiviti(p).then(t => t.includes('Langkah 4')), true);
  const sp = await p.$$eval('#spList select', e => e.map(x => x.value)); assert.equal(sp.length, 3);
  const kertas = await p.locator('#kertas').innerText(); assert.ok(kertas.includes(`____ / ____ murid berjaya mencapai objektif pembelajaran SP ${sp.join(', ')}.`), kertas.slice(-300) + sp);
  assert.deepEqual(p.ralat, []);
});

test('RPH lama dalam Simpanan (tanpa aktiviti PAK21) masih boleh dibuka', async () => {
  const p = await buka(SAIZ.komputer); await pilihMatematikT1(p); await p.click('#btnSimpan');
  await p.evaluate(() => { const s = JSON.parse(localStorage['janarph-simpanan']); s.forEach(r => delete r.borang.akt); localStorage['janarph-simpanan'] = JSON.stringify(s); const u = JSON.parse(localStorage['janarph-pukal'] || '{}'); delete u.akt; localStorage['janarph-pukal'] = JSON.stringify(u); });
  await p.reload(); await p.click('#tabSaya'); await p.click('.rphbuka');
  assert.ok((await aktiviti(p)).includes('Langkah 3') && !(await aktiviti(p)).includes('Langkah 4')); assert.deepEqual(p.ralat, []);
});

test('seminggu: rumusan berbeza setiap hari, aktiviti setiap hari disimpan', async () => {
  const p = await buka(SAIZ.komputer); await pilihMatematikT1(p); await p.click('[data-mod=pukal]'); await p.click('#btnJana');
  const helai = p.locator('#kertasPukal .kertas'), n = await helai.count(), dapat = [];
  const rumusan = await p.$$eval('#kertasPukal .lk', e => e.filter(x => x.textContent.startsWith('Penutup')).map(x => x.textContent.split(' Guru menerapkan')[0]));
  assert.equal(new Set(rumusan).size, n);
  for (let i = 0; i < n; i++) { await helai.nth(i).locator('[data-pak]').click(); dapat.push(await toast(p)); }
  assert.ok(new Set(dapat).size >= 3, dapat.join());
  const kedua = await helai.nth(1).locator(AKT).first().innerText();
  await p.click('#btnSimpan'); await p.click('#tabSaya'); await p.locator('.rphbuka').nth(1).click();
  assert.equal(await aktiviti(p), kedua); assert.deepEqual(p.ralat, []);
});
