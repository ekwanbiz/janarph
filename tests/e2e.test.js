// Aliran utama guru, pada komputer dan telefon.
const test = require('node:test'), assert = require('node:assert');
const { fs, path, mula, tamat, buka, pilihMatematikT1, kabur, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

for (const [nama, saiz] of Object.entries(SAIZ)) {
  test(nama + ': isi borang, simpan, muat semula, buka, muat turun', async () => {
    const p = await buka(saiz);
    await pilihMatematikT1(p);
    await p.fill('#kelas', '1 Amanah'); await p.fill('#guru', 'Cikgu Contoh'); await p.click('#spTambah');
    const teks = await p.locator('#kertas').innerText();
    for (const x of ['MATEMATIK', '1 Amanah', 'Cikgu Contoh', '1.1.1', '1.1.2']) assert.ok(teks.includes(x), x);
    for (const [btg, ext, awal] of [['#dlDocx', '.docx', 'PK'], ['#dlPdf', '.pdf', '%PDF']]) {
      await p.click('#dlBtn');
      const [d] = await Promise.all([p.waitForEvent('download'), p.click(btg)]);
      assert.ok(d.suggestedFilename().endsWith(ext));
      assert.equal(fs.readFileSync(await d.path()).subarray(0, awal.length).toString(), awal);
    }
    await p.click('#btnSimpan'); await p.reload(); await p.waitForSelector('#kertas .kotak');
    await p.click('#tabSaya'); assert.equal(await p.locator('.rph').count(), 1);
    await p.click('.rphbuka'); assert.ok((await p.locator('#kertas').innerText()).includes('Cikgu Contoh'));
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'halaman melimpah ke tepi');
    assert.deepEqual(p.ralat, []); await p.context().close();
  });
}

test('jana seminggu: 5 RPH dijana dan disimpan', async () => {
  const p = await buka({ width: 1366, height: 768 });
  await pilihMatematikT1(p); await p.click('[data-mod=pukal]'); await p.click('#btnJana');
  assert.equal(await p.locator('#kertasPukal .kertas').count(), 5);
  await p.click('#btnSimpan'); await p.click('#tabSaya'); assert.equal(await p.locator('.rph').count(), 5);
  assert.deepEqual(p.ralat, []); await p.context().close();
});

test('RPH yang disimpan dalam app versi lama masih ada, termasuk suntingan guru', async () => {
  const p = await buka({ width: 1366, height: 768 }, JSON.parse(fs.readFileSync(path.join(__dirname, 'data-contoh.json'), 'utf8')));
  await p.click('#tabSaya'); assert.equal(await p.locator('.rph').count(), 6);
  await p.locator('.rphbuka').last().click();
  const teks = await p.locator('#kertas').innerText();
  for (const x of ['Aktiviti suntingan guru.', 'Cikgu Contoh', '1 Amanah', '1.1.2']) assert.ok(teks.includes(x), x);
  assert.deepEqual(p.ralat, []); await p.context().close();
});

// Pepijat 23 Dis 2026: senarai Subjek mewarisi tulisan putih blok biru, jadi tulisan putih atas latar putih.
test('semua tulisan dalam borang dan senarai boleh dibaca (kontras WCAG AA)', async () => {
  const p = await buka({ width: 1366, height: 768 });
  const semak = async di => assert.deepEqual(await kabur(p), [], di);
  await p.selectOption('#tahap', 'TINGKATAN-1'); await semak('satu RPH');
  await p.click('#subjCari'); await p.waitForSelector('#subjList li'); await semak('senarai subjek');
  await p.fill('#subjCari', 'mate'); await semak('carian subjek');
  await p.fill('#subjCari', 'zzzz'); await semak('tiada subjek sepadan');
  await p.keyboard.press('Escape');
  await p.click('#dlBtn'); await semak('menu muat turun'); await p.keyboard.press('Escape');
  await p.click('[data-mod=pukal]'); await semak('seminggu');
  await p.click('#subjCari'); await semak('senarai subjek dalam seminggu'); await p.keyboard.press('Escape');
  await p.selectOption('#tahap', 'BEBAS-0'); await semak('bebas');
  await p.context().close();
});
