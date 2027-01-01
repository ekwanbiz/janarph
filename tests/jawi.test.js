// RPH Jawi untuk Pendidikan Islam, PQS dan PSI: ayat templat Jawi, susunan kanan ke kiri (wan, 28 Dis 2026).
const test = require('node:test'), assert = require('node:assert'), zlib = require('node:zlib');
const { fs, mula, tamat, buka, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

const pilih = (p, tahap, subj) => p.evaluate(([t, s]) => {
  const u = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  u(document.getElementById('tahap'), t); u(document.getElementById('subj'), s); u(document.getElementById('kelas'), '4 Bestari');
}, [tahap, subj]);

test('setiap SP dalam 15 subjek Jawi: tiada perkataan templat atau BBM Rumi tertinggal', async () => {
  const p = await buka(SAIZ.komputer);
  const { n, rumi, kosong } = await p.evaluate(() => {
    const $ = i => document.getElementById(i), u = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    const ks = Object.keys(DSKP).filter(k => /^PENDIDIKAN (ISLAM|AL-QURAN|SYARIAH)/.test(DSKP[k].subjek)), rumi = [], kosong = [];
    for (const s of ks) {
      u($('tahap'), DSKP[s].label + '-' + DSKP[s].tahun); u($('subj'), s);
      for (const b of DSKP[s].bidang) { u($('bab'), b.kod);
        for (const x of b.sk.flatMap(k => k.sp)) { u($('spList').querySelector('select'), x.kod);
          // kotak 3 (aktiviti) dan 4 (elemen, BBM) tidak memetik SP penuh; angka roman SP dibenarkan
          const t = [3, 4].map(i => [...$('kertas').querySelectorAll('.kotak')[i].querySelectorAll('h3,td')].map(e => e.textContent).join(' ')).join(' ').replace(/i-Think/g, '');
          const m = t.match(/[A-Za-z{}]{4,}/); if (m) rumi.push(s + ' ' + x.kod + ' ' + m[0]);
          if (/^1\. *$|undefined/.test($('kertas').querySelector('[data-k="2-0-1"] p:nth-child(2)').textContent)) kosong.push(s + x.kod); } }
    }
    return { n: ks.length, rumi, kosong };
  });
  assert.equal(n, 15); assert.deepEqual(rumi, []); assert.deepEqual(kosong, []);
  assert.deepEqual(p.ralat, []); await p.context().close();
});

test('susunan kanan ke kiri untuk Jawi sahaja; objektif, nilai Rumi dan suntingan betul', async () => {
  const p = await buka(SAIZ.telefon); await pilih(p, 'TINGKATAN-4', 't4-pendidikan-islam');
  const k = p.locator('#kertas'), t = await k.innerText();
  assert.equal(await k.getAttribute('dir'), 'rtl');
  assert.ok(t.includes('رنچاڠن ڤڠاجرن هارين') && t.includes('سيت ايندوكسي:'));
  // SP yang sudah ada "dengan betul" tidak ditambah sekali lagi
  assert.equal((await p.locator('[data-k="2-0-1"] p').nth(1).innerText()).trim(), '1. ممباچ اية 162-163 سورة الأنعام دڠن بتول، لنچر سرتا برتجويد.');
  assert.equal(await k.locator('p[dir=ltr]', { hasText: '4 Bestari' }).count(), 1);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tiada skrol sisi di telefon');
  await k.locator('[data-k="3-0-1"]').evaluate(e => { e.innerText = 'سيت ايندوكسي: ممباچ.\nلڠكه 1: منوليس.'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.evaluate(() => draw());
  assert.equal(await k.locator('[data-k="3-0-1"] b').count(), 2);
  // SP "tajuk: (i) ... (ii) ...": tajuk digugurkan daripada objektif
  await pilih(p, 'TINGKATAN-1', 't1-pendidikan-islam');
  assert.match(await p.locator('[data-k="2-0-1"] p').nth(1).innerText(), /^1\. \(i\) ممباچ/);
  // Tasawwur Islam kekal Rumi, kiri ke kanan
  await pilih(p, 'TINGKATAN-4', 't4-tasawwur-islam');
  assert.equal(await k.getAttribute('dir'), 'ltr'); assert.ok((await k.innerText()).includes('RANCANGAN PENGAJARAN HARIAN'));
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
test('Word dan PDF Jawi: jadual kanan ke kiri; subjek Rumi tidak terjejas', async () => {
  const p = await buka(SAIZ.komputer);
  const turun = async id => { await p.click('#dlBtn'); const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]); await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled')); return fs.readFileSync(await d.path()); };
  await pilih(p, 'TAHUN-3', 'y3-pendidikan-islam');
  const x = wordXml(await turun('#dlDocx'));
  assert.ok(x.includes('<w:bidiVisual/>') && x.includes('<w:rtl/>') && x.includes('<w:bidi/>') && !x.includes('دايسي ݢورو'), 'Word');
  assert.ok((await turun('#dlPdf')).toString('latin1').startsWith('%PDF'), 'PDF');
  await pilih(p, 'TAHUN-3', 'y3-matematik');
  assert.doesNotMatch(wordXml(await turun('#dlDocx')), /<w:(rtl|bidi|bidiVisual)\/>/);
  assert.deepEqual(p.ralat, []); await p.context().close();
});
