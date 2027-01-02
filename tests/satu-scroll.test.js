// 2 Jan 2027 (wan): borang dan RPH guna satu scroll laman sahaja, tiada scroll dalam borang.
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

test('komputer: roda tetikus atas borang menggerakkan borang dan RPH bersama', async () => {
  const p = await buka(SAIZ.komputer);
  const kotak = s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }, s);
  const skrol = async d => { await p.mouse.wheel(0, d); await p.waitForTimeout(300); };
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.panel')).overflowY), 'visible');
  const a = await kotak('.panel'), r = await kotak('#pratonton');
  await p.mouse.move(200, 600); await skrol(300);
  assert.ok(Math.abs(a.top - 300 - (await kotak('.panel')).top) < 2); assert.ok(Math.abs(r.top - 300 - (await kotak('#pratonton')).top) < 2);
  await skrol(500); // borang habis dulu: hujungnya kekal nampak
  const h = await kotak('.panel'); assert.ok(h.bottom > 700 && h.bottom <= 768, String(h.bottom));
  await p.click('#spTambah'); await p.waitForTimeout(200); // borang memanjang tanpa melompat
  assert.ok(Math.abs((await kotak('.panel')).top - h.top) < 2);
  await skrol(300); assert.ok((await kotak('.panel')).bottom <= 768);
  await skrol(-5000); assert.ok(Math.abs((await kotak('.panel')).top - a.top) < 2);
  assert.deepEqual(p.ralat, []); await p.context().close();
});

test('telefon: borang kemudian RPH dalam satu scroll, tanpa melekat', async () => {
  const p = await buka(SAIZ.telefon);
  const g = await p.evaluate(() => ['.panel', '#pratonton'].map(s => getComputedStyle(document.querySelector(s)).position));
  assert.deepEqual(g, ['static', 'static']); await p.context().close();
});
