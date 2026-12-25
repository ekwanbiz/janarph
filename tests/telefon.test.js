// Paparan telefon, daripada tangkapan skrin iPhone wan (24 Dis 2026).
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

test('gambar RPH di atas cukup besar dan bertepi pada telefon, tanpa melimpah', async () => {
  for (const width of [320, 375, 393, 430]) {
    const p = await buka({ width, height: 852 });
    const g = await p.evaluate(() => {
      const k = document.querySelector('.hero .helai'), r = k.getBoundingClientRect(), t = document.querySelector('.hero h1').getBoundingClientRect(), s = getComputedStyle(k);
      return { w: r.width, kanan: Math.max(...[...document.querySelectorAll('.hero>svg rect')].map(x => x.getBoundingClientRect().right)), kiri: r.left, h1: t.right, tepi: s.stroke, lebar: innerWidth, limpah: document.documentElement.scrollWidth };
    });
    assert.ok(g.w >= 75, width + ': kertas ' + g.w); assert.notEqual(g.tepi, 'none');
    assert.ok(g.kiri >= g.h1 && g.kanan <= g.lebar - 14 && g.limpah <= g.lebar, JSON.stringify(g));
    await p.context().close();
  }
});

// Chromium tidak meniru kotak tarikh iOS. Ujian ini menghidupkan peraturan khas iOS itu dan memastikan ia terpakai pada setiap kotak tarikh.
test('kotak tarikh: peraturan iPhone terpakai dan tidak bertindih dengan kotak sebelah', async () => {
  const p = await buka(SAIZ.telefon);
  assert.equal(await p.evaluate(() => {
    const r = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } }).find(r => r.conditionText?.includes('-webkit-touch-callout'));
    if (!r) return false;
    document.head.append(Object.assign(document.createElement('style'), { textContent: [...r.cssRules].map(x => x.cssText).join('') })); return true;
  }), true);
  const ukur = id => p.$eval(id, e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { kiri: r.left, kanan: r.right, tinggi: r.height, rupa: s.appearance, min: s.minWidth }; });
  const t = await ukur('#tarikh'), m = await ukur('#minggu');
  assert.ok(t.kanan < m.kiri, 'bertindih'); assert.equal(t.tinggi, m.tinggi); assert.deepEqual([t.rupa, t.min], ['none', '0px']);
  await p.context().close();
});
