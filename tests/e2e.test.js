// Aliran utama guru, pada komputer dan telefon. Tiada rangkaian: perpustakaan Word/PDF diambil dari node_modules.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const akar = path.join(__dirname, '..'), app = 'file://' + path.join(akar, 'index.html');
let pelayar;
test.before(async () => { pelayar = await chromium.launch(); });
test.after(() => pelayar.close());

async function buka(saiz, simpanan) {
  const c = await pelayar.newContext({ viewport: saiz, acceptDownloads: true, serviceWorkers: 'block' });
  if (simpanan) await c.addInitScript(s => { if (!localStorage.length) for (const k in s) localStorage.setItem(k, s[k]); }, simpanan);
  const p = await c.newPage();
  p.ralat = []; p.on('pageerror', e => p.ralat.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-23T10:00:00'));
  await p.route(/^https:/, r => {
    const m = r.request().url().match(/cdn\.jsdelivr\.net\/npm\/(.+?)@[\d.]+\/(.+)/);
    return m ? r.fulfill({ path: path.join(akar, 'node_modules', m[1], m[2]), contentType: 'text/javascript' }) : r.abort();
  });
  await p.goto(app);
  await p.waitForSelector('#kertas .kotak, #kertasPukal', { state: 'attached' });
  return p;
}
async function pilihMatematikT1(p) {
  await p.selectOption('#tahap', 'TINGKATAN-1');
  await p.click('#subjCari'); await p.fill('#subjCari', 'mate'); await p.keyboard.press('Enter');
}

for (const [nama, saiz] of [['komputer', { width: 1366, height: 768 }], ['telefon', { width: 375, height: 812 }]]) {
  test(nama + ': isi borang, simpan, muat semula, buka, muat turun', async () => {
    const p = await buka(saiz);
    await pilihMatematikT1(p);
    await p.fill('#kelas', '1 Amanah'); await p.fill('#guru', 'Cikgu Contoh'); await p.click('#spTambah');
    const teks = await p.locator('#kertas').innerText();
    for (const x of ['MATEMATIK', '1 Amanah', 'Cikgu Contoh', '1.1.1', '1.1.2']) assert.ok(teks.includes(x), x);
    for (const [btg, ext, mula] of [['#dlDocx', '.docx', 'PK'], ['#dlPdf', '.pdf', '%PDF']]) {
      await p.click('#dlBtn');
      const [d] = await Promise.all([p.waitForEvent('download'), p.click(btg)]);
      assert.ok(d.suggestedFilename().endsWith(ext));
      assert.equal(fs.readFileSync(await d.path()).subarray(0, mula.length).toString(), mula);
    }
    await p.click('#btnSimpan'); await p.reload(); await p.waitForSelector('#kertas .kotak');
    await p.click('#tabSaya'); assert.equal(await p.locator('.rph').count(), 1);
    await p.click('.rphbuka'); assert.ok((await p.locator('#kertas').innerText()).includes('Cikgu Contoh'));
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'halaman melimpah ke tepi');
    assert.deepEqual(p.ralat, []); await p.context().close();
  });
}

test('jana seminggu: 5 RPH dijana dan disimpan', async () => {
  const p = await buka({ width: 1366, height: 768 });
  await pilihMatematikT1(p); await p.click('[data-mod=pukal]'); await p.click('#btnJana');
  assert.equal(await p.locator('#kertasPukal .kertas').count(), 5);
  await p.click('#btnSimpan'); await p.click('#tabSaya'); assert.equal(await p.locator('.rph').count(), 5);
  assert.deepEqual(p.ralat, []); await p.context().close();
});

test('RPH yang disimpan dalam app versi lama masih ada, termasuk suntingan guru', async () => {
  const p = await buka({ width: 1366, height: 768 }, JSON.parse(fs.readFileSync(path.join(__dirname, 'data-contoh.json'), 'utf8')));
  await p.click('#tabSaya'); assert.equal(await p.locator('.rph').count(), 6);
  await p.locator('.rphbuka').last().click();
  const teks = await p.locator('#kertas').innerText();
  for (const x of ['Aktiviti suntingan guru.', 'Cikgu Contoh', '1 Amanah', '1.1.2']) assert.ok(teks.includes(x), x);
  assert.deepEqual(p.ralat, []); await p.context().close();
});
