// Objektif: SP Cina, Tamil dan Arab dipaparkan tanpa ekor Bahasa Melayu "dengan betul" (wan, 24 Dis 2026).
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

test('objektif SP Cina, Tamil dan Arab ikut SP asal; bahasa lain kekal berakhir "dengan betul"', async () => {
  const p = await buka(SAIZ.komputer);
  const objektif = async (tahap, subj) => {
    await p.selectOption('#tahap', tahap);
    await p.$eval('#subj', (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, subj);
    const sp = await p.evaluate(k => DSKP[k].bidang[0].sk[0].sp[0].teks, subj);
    const teks = (await p.locator('#kertas tr').filter({ hasText: /^(OBJEKTIF PEMBELAJARAN|学习目标)/ }).locator('p').last().innerText()).trim();
    return { sp, teks };
  };
  for (const [t, s] of [['TINGKATAN-1', 't1-bahasa-cina'], ['TINGKATAN-1', 't1-bahasa-tamil'], ['TINGKATAN-1', 't1-bahasa-arab'], ['TAHUN-2', 'y2-matematik-sjkc'], ['TAHUN-2', 'y2-matematik-sjkt']]) {
    const { sp, teks } = await objektif(t, s); assert.equal(teks, '1. ' + sp, s);
  }
  for (const s of ['t1-matematik', 't1-sejarah']) assert.match((await objektif('TINGKATAN-1', s)).teks, / dengan betul\.$/, s);
  assert.deepEqual(p.ralat, []); await p.context().close();
});

test('Sumbangan: gambar QR dipaparkan penuh, pada komputer dan telefon', async () => {
  for (const saiz of Object.values(SAIZ)) {
    const p = await buka(saiz); await p.click('#sumBtn');
    const q = await p.$eval('#sumQR', e => ({ lebar: e.naturalWidth, papar: e.getBoundingClientRect().width, alt: e.alt }));
    assert.equal(q.lebar, 540); assert.ok(q.papar >= 200); assert.match(q.alt, /DuitNow/);
    const teks = await p.locator('#sum').innerText(); assert.ok(teks.includes('Khairul Ikhwan Bin Idris'), 'nama penerima');
    assert.doesNotMatch(teks, /Imbas dengan app bank|terus membangunkannya/, 'ayat yang wan buang 1 Jan 2027'); await p.context().close();
  }
});

test('Simpan QR pada iPhone: buka helaian kongsi dengan gambar QR yang sama', async () => {
  const p = await buka(SAIZ.telefon);
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' });
    navigator.canShare = () => true;
    navigator.share = async d => { window.failKongsi = { nama: d.files[0].name, jenis: d.files[0].type, isi: [...new Uint8Array(await d.files[0].arrayBuffer())], aktif: navigator.userActivation.isActive }; };
  });
  await p.click('#sumBtn'); await p.click('#sumSimpan'); await p.waitForFunction(() => window.failKongsi);
  const { k, asal } = await p.evaluate(() => ({ k: window.failKongsi, asal: document.getElementById('sumQR').src.split(',')[1] }));
  assert.deepEqual([k.nama, k.jenis, k.aktif], ['QR-Sumbangan-JanaRPH.png', 'image/png', true]);
  assert.equal(Buffer.from(k.isi).toString('base64'), asal);
  assert.deepEqual(p.ralat, []); await p.context().close();
});
