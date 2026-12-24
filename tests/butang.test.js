// Tekan SETIAP butang, seperti guru menggunakannya, pada komputer dan telefon.
// Klik sebenar Playwright gagal jika butang terlindung atau tidak aktif. Di akhir, ujian gagal jika ada butang yang tidak pernah ditekan.
const test = require('node:test'), assert = require('node:assert');
const { fs, path, akar, mula, tamat, buka, pilihMatematikT1, kabur, SAIZ } = require('./bantu.js');
test.before(mula); test.after(tamat);

for (const [nama, saiz] of Object.entries(SAIZ)) test(nama + ': setiap butang berfungsi', async () => {
  const p = await buka(saiz), ditekan = new Set();
  const kunci = b => b.id || Object.keys(b.dataset)[0] + (b.dataset.dl || b.dataset.mod || '') || b.className + b.textContent;
  await p.exposeFunction('catat', k => { ditekan.add(k); });
  await p.evaluate(k => { window.kunci = eval(k); addEventListener('click', e => { const b = e.target.closest('button'); if (b) catat(kunci(b)); }, true); }, kunci.toString());
  const dilihat = new Set();
  const tinjau = async di => {
    (await p.$$eval('button', bs => bs.map(b => kunci(b)))).forEach(k => dilihat.add(k));
    assert.deepEqual(await kabur(p), [], 'tulisan tidak jelas: ' + di);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'melimpah ke tepi: ' + di);
  };
  const toast = async t => { await p.waitForFunction(t => document.getElementById('toast').textContent.includes(t), t); };
  const kertas = () => p.locator('#kertas').innerText();
  const turun = async (buka, item, awal) => {
    await buka.click(); await tinjau('menu muat turun');
    const [d] = await Promise.all([p.waitForEvent('download'), item.click()]);
    assert.equal(fs.readFileSync(await d.path()).subarray(0, awal.length).toString(), awal);
    await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled'));
    return d.suggestedFilename();
  };

  // Bar atas
  for (const [btn, dlg] of [['#caraBtn', '#cara'], ['#sumBtn', '#sum']]) {
    await p.click(btn); assert.ok(await p.locator(dlg).isVisible()); await tinjau(dlg);
    if (dlg === '#sum') {
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('#sumSimpan')]);
      assert.equal(d.suggestedFilename(), 'QR-Sumbangan-JanaRPH.png'); await toast('dimuat turun'); await tinjau('QR disimpan');
      assert.ok(await p.evaluate(() => { const r = document.getElementById('toast').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id === 'toast'; }), 'mesej terlindung oleh kotak Sumbangan');
    }
    await p.click(dlg + ' form button'); assert.ok(!await p.locator(dlg).isVisible());
  }
  await p.click('#tabSaya'); assert.ok((await p.locator('#senarai').innerText()).includes('Belum ada RPH')); await tinjau('Simpanan kosong');
  await p.click('#tabJana');

  // Subjek: klik dengan tetikus, bab, SP
  await p.selectOption('#tahap', 'TINGKATAN-1');
  await p.click('#subjCari'); await tinjau('senarai subjek'); await p.click('#subjList li:has-text("Sejarah")');
  assert.ok((await kertas()).includes('SEJARAH · TINGKATAN 1'));
  await pilihMatematikT1(p);
  const bab2 = await p.locator('#bab option').nth(1).getAttribute('value');
  await p.selectOption('#bab', bab2); assert.ok((await kertas()).includes('2.1.1'));
  await p.click('#spTambah'); assert.equal(await p.locator('#spList select').count(), 2); assert.ok((await kertas()).includes('2.1.2'));
  await tinjau('dua SP');
  await p.click('[data-x="1"]'); assert.equal(await p.locator('#spList select').count(), 1); assert.ok(!(await kertas()).includes('2.1.2'));

  // Kelas dan masa
  for (const [id, v, papar] of [['kelas', '1 Amanah', '1 Amanah'], ['masa', '8.00 - 9.00', '8.00 - 9.00'], ['minggu', 'M07', 'M07'], ['guru', 'Cikgu Contoh', 'Cikgu Contoh'], ['tarikh', '2027-03-02', 'Selasa, 2 Mac 2027']]) {
    await p.fill('#' + id, v); assert.ok((await kertas()).includes(papar), id);
  }

  // Format sekolah: layout, nama, logo, bahagian
  await p.click('#fsBlok summary');
  for (const l of ['A', 'B', 'C', 'asal']) { await p.click(`#fsPilih [data-l=${l}]`); assert.equal(await p.getAttribute('#kertas', 'data-l'), l); await tinjau('layout ' + l); }
  await p.fill('#fsNama', 'SK Taman Contoh'); assert.ok((await kertas()).includes('SK Taman Contoh'));
  await p.setInputFiles('#fsLogo', path.join(akar, 'logo/icon-192.png')); await p.waitForSelector('#kertas .kop img'); await tinjau('logo');
  await p.click('#fsBuang'); assert.equal(await p.locator('#kertas .kop img').count(), 0);
  await p.click('#fsSusun');
  for (const [b, tajuk] of [['pt', 'PEMBELAJARAN TERBEZA'], ['st', 'STRATEGI'], ['kd', 'KAEDAH'], ['sa', 'PENGESAHAN']]) {
    const ada = async () => (await p.locator('#kertas h3, #kertas td').allInnerTexts()).includes(tajuk), kotak = `[data-b=${b}] input[type=checkbox]`;
    const asal = await ada(); await p.click(kotak); assert.equal(await ada(), !asal, tajuk); await p.click(kotak); assert.equal(await ada(), asal, tajuk);
  }
  await p.click('[data-b=kk] [data-g="-1"]'); await p.fill('[data-b=op] input[type=text]', 'Hasil pembelajaran'); assert.ok((await kertas()).includes('HASIL PEMBELAJARAN')); await tinjau('susun bahagian');
  await p.click('#susunAsal'); assert.ok(!(await kertas()).includes('HASIL PEMBELAJARAN')); await p.click('#susun form button');

  // Kongsi RPH
  await p.click('#btnKongsi'); await p.click('[data-kj=docx]'); await p.click('[data-kj=pdf]'); await p.waitForSelector('#kApps button:enabled'); await tinjau('kongsi');
  for (const a of ['wa', 'tele']) { const [d] = await Promise.all([p.waitForEvent('download'), p.click(`[data-app=${a}]`)]); assert.match(d.suggestedFilename(), /^RPH-.*\.pdf$/); await p.waitForSelector('#kLangkah a'); }
  await tinjau('langkah kongsi'); await p.click('#kongsi form button');

  // Sunting terus dan buang suntingan
  await p.locator('#kertas td[data-k]').last().fill('Refleksi cikgu'); assert.ok((await kertas()).includes('Refleksi cikgu'));
  await p.click('#edBuang'); assert.ok(!(await kertas()).includes('Refleksi cikgu')); await toast('dibuang');

  // Aktiviti PAK21 dan kembali ke format biasa
  await p.click('#kertas [data-pak]'); await toast('Aktiviti PAK21: '); assert.ok((await kertas()).includes('Langkah 4')); await tinjau('Aktiviti PAK21');
  await p.click('#kertas [data-biasa]'); await toast('format biasa'); assert.ok(!(await kertas()).includes('Langkah 4'));

  // Muat turun, simpan, RPH baharu
  assert.match(await turun(p.locator('#dlBtn'), p.locator('#dlDocx'), 'PK'), /\.docx$/);
  assert.match(await turun(p.locator('#dlBtn'), p.locator('#dlPdf'), '%PDF'), /\.pdf$/);
  await p.click('#btnSimpan'); await toast('disimpan'); assert.equal(await p.locator('#bilSaya').innerText(), '1');
  await p.fill('#kelas', '1 Bakti'); await p.click('#btnSimpan'); await toast('dikemas kini'); assert.equal(await p.locator('#bilSaya').innerText(), '1');
  await p.click('#btnBaru'); await toast('RPH baharu'); await p.clock.setFixedTime(new Date('2026-12-23T10:05:00')); await p.click('#btnSimpan'); assert.equal(await p.locator('#bilSaya').innerText(), '2');
  if (nama === 'telefon') { await p.evaluate(() => scrollTo(0, 0)); await p.click('#btnLihat'); await p.waitForFunction(() => document.getElementById('pratonton').getBoundingClientRect().top < innerHeight / 2); }

  // Seminggu
  await p.clock.setFixedTime(new Date('2026-12-23T10:10:00'));
  await p.click('[data-mod=pukal]'); await tinjau('Seminggu');
  await p.click('#btnJana'); await toast('5 RPH dijana'); const helai = p.locator('#kertasPukal .kertas'); assert.equal(await helai.count(), 5);
  await p.click('[data-padd="0"]'); assert.equal(await p.locator('[data-pex]').count(), 1);
  await p.click('[data-pxx="0-0"]'); assert.equal(await p.locator('[data-pex]').count(), 0);
  await p.click('[data-h="4"]'); assert.equal(await helai.count(), 4); await tinjau('satu hari ditutup');
  await p.fill('[data-pm="1"]', '10.00 - 11.00'); assert.ok((await helai.nth(1).innerText()).includes('10.00 - 11.00'));
  const sp3 = await p.locator('[data-psp="2"] option').nth(6).getAttribute('value');
  await p.selectOption('[data-psp="2"]', sp3); assert.ok((await helai.nth(2).innerText()).includes(sp3));
  await p.selectOption('#pJenis', '1'); assert.ok((await helai.first().innerText()).includes('Ahad,'));
  await p.fill('#pTarikh', '2027-03-10'); assert.ok((await helai.first().innerText()).includes('Mac 2027'));
  await turun(p.locator('#dlBtn'), p.locator('#dlDocx'), 'PK'); await turun(p.locator('#dlBtn'), p.locator('#dlPdf'), '%PDF');
  await p.click('#btnSimpan'); await toast('4 RPH disimpan'); assert.equal(await p.locator('#bilSaya').innerText(), '6');

  // RPH bebas
  await p.click('[data-mod=satu]'); await p.selectOption('#tahap', 'BEBAS-0'); await p.selectOption('#bJenis', 'Peperiksaan');
  await p.fill('#bSubj', 'Sains'); await p.fill('#bCat', 'Ujian bulanan'); await tinjau('RPH bebas');
  for (const x of ['ujian bulanan', 'sains']) assert.ok((await kertas()).toLowerCase().includes(x), x);

  // Simpanan: buka, muat turun, padam (dua kali tekan), kekal selepas muat semula
  await p.click('#tabSaya'); const kad = p.locator('.rph'); assert.equal(await kad.count(), 6); await tinjau('Simpanan');
  await turun(kad.last().locator('.ddbtn'), kad.last().locator('[data-dl=docx]'), 'PK'); await turun(kad.last().locator('.ddbtn'), kad.last().locator('[data-dl=pdf]'), '%PDF');
  await kad.last().locator('[data-kongsi]').click(); await p.waitForSelector('#kApps button:enabled'); await p.click('#kongsi form button');
  await kad.first().locator('[data-padam]').click(); assert.equal(await kad.count(), 6); await tinjau('sahkan padam');
  await kad.first().locator('[data-padam]').click(); assert.equal(await kad.count(), 5);
  await kad.last().locator('[data-buka]').click(); await toast('RPH dibuka'); assert.ok((await kertas()).includes('1 Bakti')); await tinjau('RPH dibuka');

  const semua = [...dilihat].filter(k => !(k === 'btnLihat' && nama === 'komputer'));
  assert.deepEqual(semua.filter(k => !ditekan.has(k)), [], 'butang yang tidak diuji');
  assert.deepEqual(p.ralat, []);
  await p.reload(); await p.click('#tabSaya'); assert.equal(await p.locator('.rph').count(), 5);
  console.log(nama + ': ' + ditekan.size + ' jenis butang ditekan'); await p.context().close();
});

test('setiap subjek dan bab memaparkan RPH tanpa ralat', async () => {
  const p = await buka(SAIZ.komputer);
  const r = await p.evaluate(() => {
    const rosak = [], $ = i => document.getElementById(i), tukar = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; let n = 0;
    for (const t of [...$('tahap').options].map(o => o.value).filter(v => v !== 'BEBAS-0')) {
      tukar($('tahap'), t);
      for (const s of [...$('subj').options].map(o => o.value)) {
        tukar($('subj'), s);
        for (const b of [...$('bab').options].map(o => o.value)) {
          tukar($('bab'), b); n++;
          const x = $('kertas').textContent;
          if (/undefined|NaN|\[object|null/.test(x) || !$('kertas').querySelector('.kotak') || !$('spList').querySelector('select').value) rosak.push([t, s, b].join(' '));
        }
      }
    }
    return { rosak, n };
  });
  assert.deepEqual(r.rosak, []); assert.deepEqual(p.ralat, []); console.log(r.n + ' bab disemak'); await p.context().close();
});

// Pepijat 23 Dis 2026: font PDF (Inter) tiada huruf Cina, Tamil, Arab dan Jawi, jadi tulisan itu hilang dalam PDF.
test('PDF: tulisan Cina, Tamil, Arab, Jawi dan simbol tidak hilang', async () => {
  const p = await buka(SAIZ.komputer);
  const pdf = async (tahap, subjek) => {
    await p.selectOption('#tahap', tahap); await p.click('#subjCari'); await p.locator('#subjList li').filter({ hasText: new RegExp('^' + subjek + '$') }).click();
    await p.click('#dlBtn'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#dlPdf')]);
    await p.waitForFunction(() => !document.querySelector('.ddbtn:disabled'));
    return (fs.readFileSync(await d.path(), 'latin1').match(/\/Subtype \/Image/g) || []).length;
  };
  for (const s of ['Bahasa Cina', 'Bahasa Tamil', 'Bahasa Arab', 'Pendidikan Islam']) assert.ok(await pdf('TINGKATAN-1', s) > 0, s);
  assert.equal(await pdf('TINGKATAN-1', 'Matematik'), 0, 'subjek biasa kekal sebagai teks');
  assert.deepEqual(p.ralat, []); await p.context().close();
});
