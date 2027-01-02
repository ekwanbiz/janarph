// Pepijat 2 Jan 2027 (wan): dalam pelayar aplikasi di iPhone, butang Muat turun tidak menyimpan apa-apa tetapi toast kata berjaya.
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ';
const UA = {
  safari: IOS + 'Version/18.5 Mobile/15E148 Safari/604.1',
  iosApp: IOS + 'Mobile/15E148',
  androidApp: 'Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36',
  androidChrome: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
};
// tolak: nama ralat bagi setiap cubaan kongsi; null = berjaya. kongsi=false: pelayar tiada menu kongsi.
async function mulaUA(ua, { kongsi = true, tolak = [] } = {}) {
  const p = await buka(SAIZ.telefon);
  await p.addInitScript(([ua, kongsi, tolak]) => {
    Object.defineProperty(navigator, 'userAgent', { get: () => ua }); window.k = []; window.nTurun = 0;
    navigator.canShare = kongsi ? () => true : undefined;
    navigator.share = async d => { k.push([d.files[0].name, d.files[0].type]); const t = tolak.shift(); if (t) throw new DOMException('x', t); };
    const asal = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) nTurun++; else asal.call(this); };
  }, [ua, kongsi, tolak]);
  await p.reload(); await p.waitForSelector('#kertas h3'); await pilihMatematikT1(p);
  p.tekan = async id => { await p.click('#dlBtn'); await p.click(id); await p.waitForFunction(() => !document.getElementById('dlBtn').disabled); };
  p.hasil = () => p.evaluate(() => ({ k, turun: nTurun, dialog: document.getElementById('failDlg').open, toast: document.getElementById('toast').classList.contains('on') }));
  return p;
}
for (const n of ['safari', 'iosApp']) test(n + ': satu tekan terus buka menu simpan iPhone', async () => {
  const p = await mulaUA(UA[n]); await p.tekan('#dlPdf'); await p.tekan('#dlDocx');
  const h = await p.hasil(); assert.equal(h.k.length, 2); assert.match(h.k[0][0], /\.pdf$/); assert.match(h.k[1][0], /\.docx$/); assert.match(h.k[1][1], /wordprocessingml/);
  assert.deepEqual([h.turun, h.dialog, h.toast], [0, false, false]); assert.deepEqual(p.ralat, []); await p.context().close();
});
test('iPhone: guru batal = senyap', async () => {
  const p = await mulaUA(UA.safari, { tolak: ['AbortError'] }); await p.tekan('#dlPdf');
  const h = await p.hasil(); assert.deepEqual([h.k.length, h.turun, h.dialog, h.toast], [1, 0, false, false]); await p.context().close();
});
test('iPhone: talian lambat, menu ditolak = butang Simpan fail; tekan dan siap', async () => {
  const p = await mulaUA(UA.safari, { tolak: ['NotAllowedError'] }); await p.tekan('#dlPdf');
  assert.equal((await p.hasil()).dialog, true); await p.click('#failSimpan'); await p.waitForFunction(() => !document.getElementById('failDlg').open);
  assert.equal((await p.hasil()).k.length, 2); await p.context().close();
});
test('pelayar aplikasi yang menghalang: beri arahan, tidak kata berjaya', async () => {
  for (const [ua, o] of [['iosApp', { kongsi: false }], ['iosApp', { tolak: ['NotAllowedError', 'NotAllowedError'] }], ['androidApp', { kongsi: false }]]) {
    const p = await mulaUA(UA[ua], o); await p.tekan('#dlPdf');
    if (o.tolak) await p.click('#failSimpan');
    await p.waitForSelector('#failLuar:visible'); const h = await p.hasil(); assert.deepEqual([h.turun, h.toast], [0, false]);
    assert.equal(await p.locator('#failChrome').isVisible(), ua === 'androidApp');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.context().close();
  }
});
test('Chrome Android dan komputer: terus muat turun seperti biasa', async () => {
  const p = await mulaUA(UA.androidChrome); await p.tekan('#dlPdf');
  const h = await p.hasil(); assert.deepEqual([h.k.length, h.turun, h.dialog, h.toast], [0, 1, false, true]); await p.context().close();
});
