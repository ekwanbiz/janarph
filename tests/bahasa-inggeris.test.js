// RPH Bahasa Inggeris, Kesusasteraan Inggeris dan subjek DLP: semua ayat templat dalam Bahasa Inggeris (wan, 28 Dis 2026).
const test = require('node:test'), assert = require('node:assert'), zlib = require('node:zlib');
const { fs, mula, tamat, buka, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

const pilih = (p, tahap, subj) => p.evaluate(([t, s]) => {
  const u = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  u(document.getElementById('tahap'), t); u(document.getElementById('subj'), s);
}, [tahap, subj]);
// perkataan templat Bahasa Melayu yang tidak boleh muncul dalam RPH Inggeris
const MELAYU = /\b(Guru|guru|Murid|murid|dengan betul|Langkah|Penutup|Set induksi|daripada|Pada akhir|diisi|RANCANGAN|OBJEKTIF|KRITERIA|Bab|PdP|Isnin|Februari|TAHUN|TINGKATAN|MATEMATIK|SAINS|undefined)\b|\{[A-Za-z]+\}/;

test('semua SP subjek Inggeris: tiada ayat templat Bahasa Melayu', async () => {
  const p = await buka(SAIZ.komputer);
  const hasil = await p.evaluate(() => {
    const $ = i => document.getElementById(i), o = [];
    $('tarikh').value = '2027-02-15';
    for (const s of Object.keys(DSKP).filter(k => /\(DLP\)|INGGERIS|^ADDITIONAL/.test(DSKP[k].subjek))) {
      const D = DSKP[s]; $('tahap').value = D.label + '-' + D.tahun; drawSubj(); $('subj').value = s; drawBab();
      for (const b of D.bidang) { $('bab').value = b.kod; SPS = b.sk.flatMap(k => k.sp.map(x => x.kod)).slice(0, 2); const m = model();
        // teks DSKP sendiri (bab, SK, SP, TP) dibuang dahulu: hanya ayat templat yang disemak
        const dskp = new Set([...m.boxes[1][1].flatMap(r => r[1].map(x => x.t)), ...m.boxes[5][1].slice(1).flatMap(r => r[1].map(x => x.t))]);
        o.push({ s, tajuk: m.tajuk, teks: JSON.stringify(m.boxes.map(([h, rs]) => [h, rs.map(r => r.map(c => Array.isArray(c) ? c.filter(x => !dskp.has(x.t)) : c))])) }); }
    }
    return o;
  });
  assert.ok(new Set(hasil.map(h => h.s)).size >= 46, 'bilangan subjek Inggeris');
  for (const h of hasil) { assert.equal(h.tajuk, 'DAILY LESSON PLAN', h.s); const m = h.teks.match(MELAYU); assert.equal(m && m[0], null, h.s); }
  assert.deepEqual(p.ralat, []); await p.context().close();
});

test('contoh RPH Bahasa Inggeris Tahun 3: objektif, kriteria, aktiviti dan sunting terus', async () => {
  const p = await buka(SAIZ.komputer); await pilih(p, 'TAHUN-3', 'y3-bahasa-inggeris');
  const t = await p.locator('#kertas').innerText();
  for (const x of ['DAILY LESSON PLAN', 'ENGLISH LANGUAGE · YEAR 3', 'LEARNING OBJECTIVES', 'By the end of the lesson, pupils will be able to:',
    'Pupils are successful if:', 'Set induction:', 'Step 3:', 'Closure:', 'The teacher instils the value of', '(teacher to fill in)', 'Chapter 1 : LISTENING']) assert.ok(t.includes(x), x);
  // OP: "Recognise" (tak boleh diperhati) ditukar kepada "Identify"
  assert.match(t, /1\. Identify .+ phonemes\.\n/);
  // suntingan langkah kekal sebagai "Step n:" selepas diedit
  const sel = p.locator('#kertas td[data-k]').filter({ hasText: 'Set induction:' });
  await sel.evaluate(e => { e.innerText = 'Set induction: Sing a song.\nStep 1: Read.\nClosure: Done.'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.evaluate(() => draw());
  assert.ok((await p.locator('#kertas').innerText()).includes('Step 1: Read.'));
  // subjek Melayu kekal Bahasa Melayu
  await pilih(p, 'TAHUN-3', 'y3-matematik');
  assert.ok((await p.locator('#kertas').innerText()).includes('RANCANGAN PENGAJARAN HARIAN'));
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
test('Word dan PDF Sains (DLP): tajuk Inggeris, petunjuk "(teacher to fill in)" tidak dicetak', async () => {
  const p = await buka(SAIZ.komputer); await pilih(p, 'TINGKATAN-2', 't2-sains-dlp');
  const turun = async id => { await p.click('#dlBtn'); const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]); await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled')); return fs.readFileSync(await d.path()); };
  const x = wordXml(await turun('#dlDocx'));
  assert.ok(x.includes('DAILY LESSON PLAN') && x.includes('SCIENCE (DLP) · FORM 2') && x.includes('INTERVENTION') && !x.includes('teacher to fill in') && !x.includes('RANCANGAN'), 'Word');
  const pdf = (await turun('#dlPdf')).toString('latin1');
  assert.ok(pdf.startsWith('%PDF') && !pdf.includes('teacher to fill in'), 'PDF');
  assert.deepEqual(p.ralat, []); await p.context().close();
});
