// RPH Bahasa Cina (termasuk Komunikasi) dan subjek SJKC: semua ayat templat dalam tulisan Cina ringkas (wan, 28 Dis 2026).
const test = require('node:test'), assert = require('node:assert'), zlib = require('node:zlib');
const { fs, mula, tamat, buka, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

const pilih = (p, tahap, subj) => p.evaluate(([t, s]) => {
  const u = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  u('tahap', t); u('subj', s); u('kelas', '3 Bestari'); u('tarikh', '2027-02-15');
}, [tahap, subj]);

test('setiap SP dalam 36 subjek Cina: tiada perkataan templat atau BBM Rumi tertinggal', async () => {
  const p = await buka(SAIZ.komputer);
  const h = await p.evaluate(() => {
    const $ = i => document.getElementById(i), u = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    const ks = Object.keys(DSKP).filter(k => /BAHASA CINA|\(SJKC\)/.test(DSKP[k].subjek)), rumi = [], rosak = []; let n = 0;
    for (const s of ks) {
      u($('tahap'), DSKP[s].label + '-' + DSKP[s].tahun); u($('subj'), s);
      for (const b of DSKP[s].bidang) { u($('bab'), b.kod);
        for (const x of b.sk.flatMap(k => k.sp)) { u($('spList').querySelector('select'), x.kod); n++;
          const semua = $('kertas').innerText;
          if (/undefined|\{[A-Za-z]+\}|。。|，。|“”|dengan betul/.test(semua) || !semua.includes('每日教学计划') || !semua.includes(`教师借此灌输“${document.querySelector('#kertas [data-k="4-3-1"]').textContent.trim()}”的价值观。`)) rosak.push(s + ' ' + x.kod);
          // kotak 3 (aktiviti) dan 4 (elemen, BBM): perkataan Rumi hanya jika memang ada dalam SP
          for (const c of document.querySelectorAll('#kertas [data-k^="3-"],#kertas [data-k^="4-"]'))
            for (const w of c.textContent.replace(/Parking Lot|i-Think|tapai/g, '').match(/[A-Za-z]{3,}/g) || []) if (!DSKP[s].bidang.some(q => q.sk.some(k => (k.teks + k.sp.map(z => z.teks)).includes(w)))) rumi.push(s + ' ' + x.kod + ' ' + w);
        } }
    }
    return { bil: ks.length, n, rumi, rosak };
  });
  assert.equal(h.bil, 36); assert.ok(h.n > 1500, 'bilangan SP ' + h.n);
  assert.deepEqual(h.rumi, []); assert.deepEqual(h.rosak, []);
  assert.deepEqual(p.ralat, []); await p.context().close();
});

test('contoh Sains (SJKC) Tahun 3: label, tarikh, BBM Cina; SP asal kekal; subjek lain tidak berubah', async () => {
  const p = await buka(SAIZ.komputer); await pilih(p, 'TAHUN-3', 'y3-sains-sjkc');
  const t = await p.locator('#kertas').innerText();
  for (const x of ['科学（华小） · 三年级', '2027年2月15日（星期一）', '学习目标', '成功标准', '放大镜、实物', '步骤三：', '（由教师填写）', '观察。']) assert.ok(t.includes(x), x);
  assert.equal(await p.getAttribute('#kertas', 'lang'), 'zh-Hans');
  // langkah kekal tebal selepas diedit
  const sel = p.locator('#kertas td[data-k="3-0-1"]');
  await sel.evaluate(e => { e.innerText = '导入：唱歌。\n步骤一：阅读。'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.evaluate(() => draw());
  assert.equal(await sel.locator('b').count(), 2);
  for (const [th, s, x] of [['TAHUN-3', 'y3-matematik', 'RANCANGAN PENGAJARAN HARIAN'], ['TAHUN-3', 'y3-bahasa-inggeris', 'DAILY LESSON PLAN'], ['TAHUN-3', 'y3-matematik-sjkt', 'RANCANGAN PENGAJARAN HARIAN']]) {
    await pilih(p, th, s); assert.ok((await p.locator('#kertas').innerText()).includes(x), s);
    assert.notEqual(await p.getAttribute('#kertas', 'lang'), 'zh-Hans', s);
  }
  assert.deepEqual(p.ralat, []); await p.context().close();
});

const wordXml = b => {
  let i = b.lastIndexOf(Buffer.from('PK\x05\x06')); i = b.readUInt32LE(i + 16);
  for (; b.readUInt32LE(i) === 0x02014b50; i += 46 + b.readUInt16LE(i + 28) + b.readUInt16LE(i + 30) + b.readUInt16LE(i + 32)) {
    if (b.subarray(i + 46, i + 46 + b.readUInt16LE(i + 28)).toString() !== 'word/document.xml') continue;
    const o = b.readUInt32LE(i + 42), d = o + 30 + b.readUInt16LE(o + 26) + b.readUInt16LE(o + 28), isi = b.subarray(d, d + b.readUInt32LE(i + 20));
    return (b.readUInt16LE(i + 10) ? zlib.inflateRawSync(isi) : isi).toString();
  }
};
test('Word dan PDF: isi Cina ada, petunjuk guru tidak dicetak, baris PDF tidak bermula dengan tanda baca', async () => {
  const p = await buka(SAIZ.komputer);
  // rekod setiap baris yang dilukis ke dalam PDF
  await p.evaluate(() => { window.BARIS = []; const a = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.BARIS.push(t); return a.call(this, t, ...r); }; });
  await pilih(p, 'TAHUN-4', 'y4-bahasa-cina-sjkc');
  const turun = async id => { await p.click('#dlBtn'); const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]); await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled')); return fs.readFileSync(await d.path()); };
  const x = wordXml(await turun('#dlDocx'));
  assert.ok(x.includes('每日教学计划') && x.includes('华文（华小） · 四年级') && !x.includes('由教师填写') && !x.includes('RANCANGAN'), 'Word');
  assert.ok((await turun('#dlPdf')).subarray(0, 4).toString() === '%PDF');
  const baris = await p.evaluate(() => window.BARIS);
  assert.ok(baris.length > 30 && !baris.some(b => b.includes('由教师填写')));
  assert.deepEqual(baris.filter(b => /^[，。、；：！？）”]/.test(b)), []);
  assert.deepEqual(p.ralat, []); await p.context().close();
});
