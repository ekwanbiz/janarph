// Template RPH, buang bahagian, Kelas saya; semuanya kekal dan data lama guru tidak disentuh.
const test = require('node:test'), assert = require('node:assert');
const { fs, mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);
const teks = p => p.innerText('#kertas');
const muatSemula = async p => { await p.reload(); await p.waitForSelector('#kertas h3'); };
const pilih = (p, tahap, subj) => p.evaluate(([t, s]) => {
  const u = (i, v) => { const e = document.getElementById(i); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  u('tahap', t); if (s) u('subj', s);
}, [tahap, subj]);
const turun = async (p, id) => { await p.click('#dlBtn'); const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]); await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled')); return fs.readFileSync(await d.path()).toString('latin1'); };

test('empat template, lima jenis RPH: skrin, Word dan PDF; suntingan kekal', async () => {
  const p = await buka(SAIZ.komputer); await pilihMatematikT1(p);
  await p.locator('#kertas [data-k="2-0-1"]').fill('Objektif saya sendiri.');
  await p.click('#fsBlok summary'); await p.fill('#fsNama', 'SK <b>Contoh');
  for (const [t, s] of [[], ['TAHUN-3', 'y3-matematik-dlp'], ['TAHUN-3', 'y3-pendidikan-islam'], ['TAHUN-3', 'y3-matematik-sjkc'], ['BEBAS-0']]) {
    if (t) await pilih(p, t, s);
    for (const l of ['A', 'C', 'B', 'asal']) {
      await p.click(`#fsPilih [data-l=${l}]`); const x = await teks(p);
      assert.ok(x.includes('SK <b>Contoh'), s + l); assert.doesNotMatch(x, /undefined|\{[A-Za-z]+\}/);
      if (!t) assert.ok(x.includes('Objektif saya sendiri.'), l);
      assert.equal(await p.locator('#kertas [data-pak]').count(), t === 'BEBAS-0' ? 0 : 1);
      assert.ok((await turun(p, '#dlPdf')).startsWith('%PDF'), 'pdf ' + s + l); assert.ok((await turun(p, '#dlDocx')).startsWith('PK'), 'docx ' + s + l);
    }
  }
  assert.deepEqual(p.ralat, []);
});

test('bahagian dibuang: kekal selepas muat semula, tukar subjek dan tukar template', async () => {
  const p = await buka(SAIZ.komputer); await pilihMatematikT1(p);
  await p.click('#bahagianBtn'); await p.uncheck('[data-b=pt] input[type=checkbox]'); await p.uncheck('[data-b=kd] input[type=checkbox]'); await p.fill('[data-b=op] input[type=text]', 'Hasil pembelajaran');
  await p.click('#susun form button'); await muatSemula(p);
  const semak = async () => { const t = (await teks(p)).toUpperCase(); assert.ok(t.includes('HASIL PEMBELAJARAN')); assert.ok(!t.includes('PEMBELAJARAN TERBEZA') && !t.includes('PENTAKSIRAN')); };
  await semak(); await pilih(p, 'TAHUN-4', 'y4-sains'); await semak();
  await p.click('#fsBlok summary'); for (const l of ['A', 'B', 'C']) { await p.click(`#fsPilih [data-l=${l}]`); await semak(); }
  await muatSemula(p); assert.equal(await p.getAttribute('#kertas', 'data-l'), 'C'); await semak();
  await p.click('#bahagianBtn'); await p.click('#susunAsal'); await p.click('#susun form button'); await p.click('#fsBlok summary'); await p.click('#fsPilih [data-l=asal]');
  await pilihMatematikT1(p); assert.match(await teks(p), /PEMBELAJARAN TERBEZA/); assert.deepEqual(p.ralat, []);
});

test('Kelas saya: terbaharu di atas, tekan untuk pilih, kekal selepas muat semula', async () => {
  const p = await buka(SAIZ.telefon); assert.ok(!await p.locator('#wKelasSaya').isVisible());
  await pilihMatematikT1(p); await p.fill('#kelas', '1 Amanah'); await p.locator('#kelas').blur();
  await pilih(p, 'TAHUN-4', 'y4-sains'); await p.fill('#kelas', '4 Cerdas'); await p.locator('#kelas').blur();
  await muatSemula(p);
  const senarai = () => p.$$eval('#kelasSaya b', e => e.map(x => x.textContent)); assert.deepEqual(await senarai(), ['4 Cerdas', '1 Amanah']);
  await p.click('[data-ks="1"]'); assert.equal(await p.inputValue('#kelas'), '1 Amanah'); assert.equal(await p.inputValue('#tahap'), 'TINGKATAN-1'); assert.match(await teks(p), /MATEMATIK/);
  assert.equal(await p.getAttribute('[data-ks="1"]', 'aria-pressed'), 'true');
  await turun(p, '#dlDocx'); assert.deepEqual(await senarai(), ['1 Amanah', '4 Cerdas']);
  await p.click('[data-ksx="1"]'); await muatSemula(p); assert.deepEqual(await senarai(), ['1 Amanah']);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepEqual(p.ralat, []);
});

test('data lama guru dalam pelayar tidak diubah; format lama dipakai semula', async () => {
  const lama = { 'janarph-simpanan': '[{"id":"1","borang":{"tahap":"TAHUN-1"},"ed":{}}]', 'janarph-pukal': '{"on":[1,0,1,1,1]}', 'janarph-semasa': '"1"', 'janarph-mod': '"pukal"',
    'janarph-format-sekolah': '{"l":"B","nama":"SK Lama","nb":{},"su":["bab","pb"],"so":{"B":["sa","pb","nilai"]}}' };
  const p = await buka(SAIZ.komputer, lama); assert.ok((await teks(p)).includes('SK Lama')); assert.equal(await p.getAttribute('#kertas', 'data-l'), 'B');
  await pilihMatematikT1(p); await p.click('#kertas [data-pak]'); await p.fill('#kelas', '1 X'); await p.locator('#kelas').blur(); await muatSemula(p);
  const kini = await p.evaluate(() => ({ ...localStorage })); for (const k in lama) assert.equal(kini[k], lama[k], k);
  assert.deepEqual(p.ralat, []);
});
