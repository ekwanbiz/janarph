// Penjejak view Analytic X: dipasang sekali, dan app tetap jalan bila penjejak disekat.
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

test('penjejak Analytic X dipasang sekali dengan id janarph dan tidak menghalang app', async () => {
  const p = await buka(SAIZ.komputer);
  const tag = await p.locator('script[src$="/analyticx/t.js"]').evaluateAll(s => s.map(e => [e.src, e.dataset.app, e.defer]));
  assert.deepEqual(tag, [['https://ekwanbiz.github.io/analyticx/t.js', 'janarph', true]]);
  await pilihMatematikT1(p);
  assert.ok((await p.locator('#kertas').innerText()).includes('MATEMATIK'));
  assert.deepEqual(p.ralat, []); await p.context().close();
});
