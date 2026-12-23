// Data dalam dskp.js mesti sama dengan fail JSON dalam data/
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const akar = path.join(__dirname, '..');

test('setiap fail DSKP dalam data/ ada dalam app dan sama isinya', () => {
  const D = vm.runInNewContext(fs.readFileSync(path.join(akar, 'dskp.js'), 'utf8') + ';DSKP', { atob, Uint8Array });
  const fail = fs.readdirSync(path.join(akar, 'data')).filter(f => f.endsWith('.json'));
  assert.equal(Object.keys(D).length, fail.length);
  for (const f of fail) {
    const kunci = f.replace(/^tahun-/, 'y').replace(/^tingkatan-/, 't').replace('.json', '');
    assert.ok(D[kunci], 'tiada dalam app: ' + f);
    assert.equal(JSON.stringify(D[kunci]), JSON.stringify(JSON.parse(fs.readFileSync(path.join(akar, 'data', f), 'utf8'))), f);
  }
});

test('teks TP PJK tidak bercampur dengan bahagian lain DSKP', () => {
  for (const f of fs.readdirSync(path.join(akar, 'data')).filter(f => /jasmani/.test(f)))
    for (const b of JSON.parse(fs.readFileSync(path.join(akar, 'data', f), 'utf8')).bidang) for (const s of b.sk) s.tp.forEach((t, i) => {
      assert.ok(t.length < 1000, `${f} ${s.kod} TP${i + 1}: ${t.length} aksara`);
      assert.doesNotMatch(t, /KOMPONEN|Cadangan Aktiviti|Murid boleh:|Rajah \d|KSSR|[\uf000-\uf8ff]|\. \d+\.$/, `${f} ${s.kod} TP${i + 1}`);
    });
});
