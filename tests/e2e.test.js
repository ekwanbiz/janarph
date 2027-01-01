// Aliran utama guru, pada komputer dan telefon.
const test = require('node:test'), assert = require('node:assert');
const { fs, path, mula, tamat, buka, pilihMatematikT1, kabur, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

for (const [nama, saiz] of Object.entries(SAIZ)) {
  test(nama + ': isi borang, muat turun, borang kekal selepas muat semula', async () => {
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
    await p.reload(); await p.waitForSelector('#kertas .kotak');
    assert.ok((await p.locator('#kertas').innerText()).includes('Cikgu Contoh'));
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'halaman melimpah ke tepi');
    assert.deepEqual(p.ralat, []); await p.context().close();
  });
}

// Jana pukal dan Simpanan dikeluarkan (wan, 25 Dis 2026). PAK21 dan template dimasukkan semula (wan, 1 Jan 2027).
test('Seminggu dan Simpanan tiada; pelayar guru lama masih elok dan data tersimpan tidak diubah', async () => {
  const lama = JSON.parse(fs.readFileSync(path.join(__dirname, 'data-contoh.json'), 'utf8')), borang = JSON.parse(lama['janarph-borang'] || '{}');
  lama['janarph-mod'] = '"pukal"'; lama['janarph-format-sekolah'] = '{"l":"C","nama":"SK Contoh"}';
  lama['janarph-borang'] = JSON.stringify({ ...borang, akt: { t: 0, v: 0, s: '1.1.1' } });
  const p = await buka({ width: 1366, height: 768 }, lama);
  await pilihMatematikT1(p); await p.fill('#kelas', '1 Bakti'); await p.waitForTimeout(500); /* Chromium menulis localStorage ke cakera selepas seketika */ await p.reload(); await p.waitForSelector('#kertas .kotak');
  const semua = await p.locator('body').innerText();
  for (const x of ['Seminggu', 'Simpanan', 'Langkah 4']) assert.ok(!semua.includes(x), x);
    assert.ok(semua.includes('1 Bakti') && semua.includes('SK Contoh') && semua.includes('Langkah 3'), semua.slice(-1500));
  for (const k of ['simpanan', 'pukal', 'format-sekolah']) assert.equal(await p.evaluate(k => localStorage['janarph-' + k], k), lama['janarph-' + k], k);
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
  await p.selectOption('#tahap', 'BEBAS-0'); await semak('bebas');
  await p.context().close();
});
