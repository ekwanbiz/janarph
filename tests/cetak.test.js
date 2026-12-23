// "(diisi guru)" hanya petunjuk di skrin; tidak keluar dalam Word, PDF atau cetakan pelayar.
const test = require('node:test'), assert = require('node:assert'), zlib = require('node:zlib');
const { fs, mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

// Baca word/document.xml terus dari zip (tanpa pakej tambahan).
const wordXml = b => {
  let i = b.lastIndexOf(Buffer.from('PK\x05\x06')); i = b.readUInt32LE(i + 16);
  for (; b.readUInt32LE(i) === 0x02014b50; i += 46 + b.readUInt16LE(i + 28) + b.readUInt16LE(i + 30) + b.readUInt16LE(i + 32)) {
    if (b.subarray(i + 46, i + 46 + b.readUInt16LE(i + 28)).toString() !== 'word/document.xml') continue;
    const o = b.readUInt32LE(i + 42), d = o + 30 + b.readUInt16LE(o + 26) + b.readUInt16LE(o + 28), isi = b.subarray(d, d + b.readUInt32LE(i + 20));
    return (b.readUInt16LE(i + 10) ? zlib.inflateRawSync(isi) : isi).toString();
  }
};

const semak = async (p, dd, docx, pdf, bil) => {
  const turun = async i => { await dd.click(); const [d] = await Promise.all([p.waitForEvent('download'), i.click()]); await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled')); return fs.readFileSync(await d.path()); };
  const x = wordXml(await turun(docx));
  assert.ok(x.includes('INTERVENSI') && x.includes('____ / ____') && !x.includes('diisi guru'), 'Word');
  await p.evaluate(() => { window.teksPdf = []; }); await turun(pdf);
  const t = await p.evaluate(() => window.teksPdf); assert.equal(t.length, bil);
  for (const s of t) assert.ok(s.includes('INTERVENSI') && s.includes('____ / ____') && !s.includes('diisi guru'), 'PDF');
};

test('petunjuk "(diisi guru)" tidak dicetak: satu RPH, Simpanan dan seminggu', async () => {
  const p = await buka(SAIZ.komputer); await pilihMatematikT1(p);
  // Muat turun sekali supaya jsPDF dimuat, kemudian rakam teks yang dihantar ke jadual PDF.
  await p.click('#dlBtn'); await Promise.all([p.waitForEvent('download'), p.click('#dlPdf')]); await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled'));
  await p.evaluate(() => { const A = window.jspdf.jsPDF.API, asal = A.autoTable; A.autoTable = function (o) { window.teksPdf.push(JSON.stringify(o.body)); return asal.call(this, o); }; });
  assert.ok((await p.locator('#kertas').innerText()).includes('(diisi guru)'), 'petunjuk kekal di skrin');
  await semak(p, p.locator('#dlBtn'), p.locator('#dlDocx'), p.locator('#dlPdf'), 1);
  await p.emulateMedia({ media: 'print' });
  assert.equal(await p.locator('#kertas .petunjuk').first().evaluate(e => getComputedStyle(e).visibility), 'hidden'); await p.emulateMedia({ media: 'screen' });
  await p.click('#btnSimpan'); await p.click('#tabSaya');
  await semak(p, p.locator('.rph .ddbtn'), p.locator('.rph [data-dl=docx]'), p.locator('.rph [data-dl=pdf]'), 1);
  await p.click('#tabJana'); await p.click('[data-mod=pukal]'); await p.click('#btnJana');
  await semak(p, p.locator('#dlBtn'), p.locator('#dlDocx'), p.locator('#dlPdf'), 5);
  assert.deepEqual(p.ralat, []);
});
