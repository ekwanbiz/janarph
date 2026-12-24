// Format sekolah (satu tetapan untuk semua RPH) dan butang Kongsi.
const test = require('node:test'), assert = require('node:assert');
const { fs, path, mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);
const lama = JSON.parse(fs.readFileSync(path.join(__dirname, 'simpanan-lama.json')));
const teks = p => p.innerText('#kertas');

test('format diingat, suntingan kekal di semua layout, Word dan PDF dihasilkan', async () => {
  const p = await buka(SAIZ.komputer); await pilihMatematikT1(p);
  await p.locator('#kertas [data-k="2-0-1"]').fill('Objektif saya sendiri.');
  await p.click('#fsBlok summary'); await p.fill('#fsNama', 'SK <b>Contoh');
  for (const l of ['A', 'C', 'B']) {
    await p.click(`#fsPilih [data-l=${l}]`); const t = await teks(p);
    assert.ok(t.includes('SK <b>Contoh') && t.includes('Objektif saya sendiri.'), l); assert.equal(await p.locator('#kertas [data-pak]').count(), 1);
    for (const [id, awal] of [['#dlPdf', '%PDF'], ['#dlDocx', 'PK']]) {
      await p.click('#dlBtn'); const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]);
      assert.ok(fs.readFileSync(await d.path()).toString('latin1').startsWith(awal), l + id); await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled'));
    }
  }
  await p.click('#fsSusun'); await p.fill('[data-b=op] input[type=text]', 'Hasil pembelajaran'); await p.click('[data-b=rf] [data-g="-1"]'); await p.uncheck('[data-b=pt] input[type=checkbox]');
  await p.reload(); await p.waitForSelector('#kertas h3'); const t = await teks(p);
  assert.ok(t.includes('Hasil pembelajaran') && t.includes('SK <b>Contoh') && !t.includes('Pembelajaran terbeza')); assert.ok(t.indexOf('Refleksi') < t.indexOf('PBD '));
  await p.click('[data-mod=pukal]'); await p.click('#btnJana'); assert.equal(await p.locator('#kertasPukal .lajur').count(), 5);
  await p.click('#fsBlok summary'); await p.click('#fsPilih [data-l=C]'); assert.equal(await p.locator('#kertasPukal .kertas').count(), 3, 'dua RPH semuka');
  assert.deepEqual(p.ralat, []);
});

test('simpanan guru sebelum ada format sekolah kekal betul', async () => {
  const p = await buka(SAIZ.komputer, lama);
  const semak = async di => {
    const baris = n => p.locator(`#kertas tr:has(td:text-is("${n}")) [data-k]`).first().innerText();
    assert.match(await baris('INTERVENSI'), /Intervensi lama saya/, di); assert.match(await baris('OBJEKTIF PEMBELAJARAN'), /Objektif lama saya/, di);
    const t = await teks(p); assert.ok(t.includes('PENGESAHAN') && !t.includes('STRATEGI') && !t.includes('PEMBELAJARAN TERBEZA'), di);
    assert.equal(await p.locator('#kertas .ubah').count(), 2, di);
  };
  await semak('dibuka'); await p.reload(); await p.waitForSelector('#kertas h3'); await semak('dimuat semula');
  await p.click('#btnBaru'); await p.click('#tabSaya'); await p.click('[data-buka]'); await semak('dari Simpanan');
  assert.deepEqual(p.ralat, []);
});

test('Kongsi di telefon: fail dihantar ke menu kongsi; ditolak = muat turun', async () => {
  const p = await buka(SAIZ.telefon); await pilihMatematikT1(p);
  await p.evaluate(() => { window.k = []; navigator.canShare = () => true; navigator.share = async d => { const f = d.files[0]; k.push([f.name, f.type, f.size > 1000]); if (window.tolak) throw new DOMException('x', window.tolak); }; });
  const bukaK = async () => { await p.click('#btnKongsi'); await p.waitForSelector('#kApps button:enabled'); };
  assert.equal(await p.locator('#kApps button').count(), 2);
  await bukaK(); await p.click('[data-app=wa]'); await p.waitForFunction(() => !document.getElementById('kongsi').open);
  const [f] = await p.evaluate(() => k); assert.match(f[0], /^RPH-.*\.pdf$/); assert.deepEqual(f.slice(1), ['application/pdf', true]);
  await p.evaluate(() => { tolak = 'AbortError'; }); await bukaK(); await p.click('[data-app=tele]'); assert.ok(!await p.locator('#kLangkah').isVisible(), 'guru batalkan');
  await p.evaluate(() => { tolak = 'NotAllowedError'; }); await p.click('[data-kj=docx]'); await p.waitForSelector('#kApps button:enabled');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-app=tele]')]); assert.match(d.suggestedFilename(), /\.docx$/);
  assert.deepEqual(p.ralat, []);
});
