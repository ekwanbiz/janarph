// Butang Kongsi.
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);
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
