// PENTAKSIRAN ialah baris dalam kotak ELEMEN; tahap penguasaan (PBD) tidak dipaparkan (wan, 28 Dis 2026).
const test = require('node:test'), assert = require('node:assert');
const { mula, tamat, buka, pilihMatematikT1, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

test('semua subjek: Pentaksiran di hujung Elemen, tiada PBD atau sasaran TP', async () => {
  const p = await buka(SAIZ.komputer);
  const h = await p.evaluate(() => {
    const $ = i => document.getElementById(i), tukar = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, o = [];
    for (const t of [...$('tahap').options].filter(t => t.value !== 'BEBAS-0')) { tukar($('tahap'), t.value);
      for (const s of [...$('subj').options]) { tukar($('subj'), s.value); const k = [...document.querySelectorAll('#kertas .kotak')];
        o.push({ s: s.value, bil: k.length, akhir: k[4].querySelector('tr:last-child').innerText, teks: $('kertas').innerText }); } }
    return o;
  });
  assert.ok(h.length > 200);
  for (const x of h) { assert.equal(x.bil, 6, x.s); assert.match(x.akhir, /^(PENTAKSIRAN|ASSESSMENT|评估|ڤنتقسيرن)\s+\S/, x.s); assert.doesNotMatch(x.teks, /PBD|sasaran TP|target PL|ساسرن تاهڤ/, x.s); }
  assert.deepEqual(p.ralat, []); await p.context().close();
});

test('suntingan guru sebelum susunan baharu berpindah ke kotak yang betul', async () => {
  const a = await buka(SAIZ.komputer); await pilihMatematikT1(a);
  await a.locator('[data-k="1-0-1"]').evaluate(e => { e.innerText = 'x'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  const simpan = await a.evaluate(() => { const o = {}; for (const k of Object.keys(localStorage)) o[k] = localStorage[k]; return o; }); await a.context().close();
  const e = JSON.parse(simpan['janarph-edit']);
  simpan['janarph-edit'] = JSON.stringify({ sig: e.sig, ed: { '4-3-1': 'Nilai saya', '5-0-1': 'Kaedah saya', '5-1-1': 'TP saya', '6-1-1': 'Intervensi saya' } });
  const p = await buka(SAIZ.komputer, simpan), sel = k => p.locator(`[data-k="${k}"]`).innerText();
  const semak = async () => { assert.equal((await sel('4-3-1')).trim(), 'Nilai saya'); assert.equal((await sel('4-4-1')).trim(), 'Kaedah saya'); assert.equal((await sel('5-1-1')).trim(), 'Intervensi saya'); };
  await semak(); assert.ok(!(await p.locator('#kertas').innerText()).includes('TP saya'));
  await p.reload(); await p.waitForSelector('#kertas .kotak'); await semak(); // tidak dipindah dua kali
  assert.deepEqual(p.ralat, []); await p.context().close();
});
