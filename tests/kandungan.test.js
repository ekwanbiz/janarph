// Penutup dan Refleksi, bagi setiap subjek.
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

test('semua subjek: nilai Penutup sama dengan Elemen', async () => {
  const p = await buka(SAIZ.komputer);
  const hasil = await p.evaluate(() => {
    for (const k in DSKP) if (/BAHASA CINA|\(SJKC\)/.test(DSKP[k].subjek)) delete DSKP[k]; // diuji dalam bahasa-cina.test.js
    const $ = i => document.getElementById(i), tukar = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, o = [];
    for (const t of [...$('tahap').options].filter(t => t.value !== 'BEBAS-0')) { tukar($('tahap'), t.value);
      for (const s of [...$('subj').options]) { tukar($('subj'), s.value);
        const nilai = [...document.querySelectorAll('#kertas tr')].find(r => ['NILAI', 'MORAL VALUE', 'نيلاي'].includes(r.cells[0].textContent)).cells[1].textContent.toLowerCase();
        o.push({ s: s.value, nilai, teks: $('kertas').innerText }); } }
    return o;
  });
  assert.ok(hasil.length > 200);
  for (const h of hasil) { assert.ok(h.teks.includes(`Guru menerapkan nilai ${h.nilai}.`) || h.teks.includes(`The teacher instils the value of ${h.nilai}.`) || h.teks.includes(`ݢورو منرڤكن نيلاي ${h.nilai}.`), h.s); assert.doesNotMatch(h.teks, /undefined|\{[A-Za-z]+\}/, h.s); }
  assert.deepEqual(p.ralat, []);
});

test('ayat rumusan berbeza lima hari berturut-turut; Refleksi menyenaraikan semua SP', async () => {
  const p = await buka(SAIZ.komputer); await pilihMatematikT1(p); const r = new Set();
  for (let d = 15; d < 20; d++) { await p.fill('#tarikh', '2027-02-' + d); r.add((await p.locator('#kertas').innerText()).match(/Penutup: (.*?) Guru menerapkan/)[1]); }
  assert.equal(r.size, 5);
  await p.click('#spTambah'); await p.click('#spTambah');
  const sp = await p.$$eval('#spList select', e => e.map(x => x.value)); assert.equal(sp.length, 3);
  assert.ok((await p.locator('#kertas').innerText()).includes(`murid berjaya mencapai objektif pembelajaran SP ${sp.join(', ')}.`));
  assert.deepEqual(p.ralat, []);
});
