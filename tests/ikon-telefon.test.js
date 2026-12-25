// Logo JanaRPH bila laman diletak di homescreen telefon (iPhone: apple-touch-icon, Android: manifest).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const akar = path.join(__dirname, '..'), html = fs.readFileSync(path.join(akar, 'index.html'), 'utf8');
const pautan = rel => (html.match(new RegExp(`<link rel="${rel}"[^>]*href="([^"]+)"`)) || [])[1];
const png = f => {
  const b = fs.readFileSync(path.join(akar, f));
  assert.equal(b.toString('latin1', 1, 4), 'PNG', f);
  return { saiz: `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, telus: b[25] === 6 };
};

test('iPhone: ikon 180x180 tanpa bahagian telus', () => {
  assert.ok(pautan('apple-touch-icon'), 'tiada apple-touch-icon');
  assert.deepEqual(png(pautan('apple-touch-icon')), { saiz: '180x180', telus: false });
});

test('Android: manifest ada nama dan ikon yang wujud ikut saiz', () => {
  assert.ok(pautan('manifest'), 'tiada manifest');
  const m = JSON.parse(fs.readFileSync(path.join(akar, pautan('manifest')), 'utf8'));
  assert.equal(m.short_name, 'JanaRPH');
  for (const i of m.icons) assert.equal(png(i.src).saiz, i.sizes, i.src);
  assert.deepEqual(m.icons.map(i => i.purpose || 'any').sort(), ['any', 'any', 'maskable']);
});
