// Objektif: SP Cina, Tamil, Arab dan Jawi dipaparkan tanpa ekor Bahasa Melayu "dengan betul" (24 Dis 2026).
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

test('objektif SP Cina, Tamil, Arab dan Jawi ikut SP asal; bahasa lain kekal berakhir "dengan betul"', async () => {
  const p = await buka(SAIZ.komputer);
  const objektif = async (tahap, subj) => {
    await p.selectOption('#tahap', tahap);
    await p.$eval('#subj', (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, subj);
    const sp = await p.evaluate(k => DSKP[k].bidang[0].sk[0].sp[0].teks, subj);
    const teks = (await p.locator('#kertas tr').filter({ hasText: /^OBJEKTIF PEMBELAJARAN/ }).locator('p').last().innerText()).trim();
    return { sp, teks };
  };
  for (const [t, s] of [['TINGKATAN-1', 't1-bahasa-cina'], ['TINGKATAN-1', 't1-bahasa-tamil'], ['TINGKATAN-1', 't1-bahasa-arab'], ['TINGKATAN-1', 't1-pendidikan-islam'], ['TAHUN-2', 'y2-matematik-sjkc'], ['TAHUN-2', 'y2-matematik-sjkt']]) {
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
    assert.ok((await p.locator('#sum').innerText()).includes('Khairul Ikhwan Bin Idris'), 'nama penerima'); await p.context().close();
  }
});
