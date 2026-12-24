// Gambar pratonton bila link JanaRPH dikongsi (WhatsApp, Telegram, Facebook, Threads).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const akar = path.join(__dirname, '..'), html = fs.readFileSync(path.join(akar, 'index.html'), 'utf8');
const meta = n => (html.match(new RegExp(`<meta (?:property|name)="${n}" content="([^"]+)"`)) || [])[1];

test('link yang dikongsi ada tajuk, penerangan dan kad gambar besar', () => {
  for (const n of ['og:title', 'og:description', 'og:url']) assert.ok(meta(n), n);
  assert.equal(meta('twitter:card'), 'summary_large_image');
});

test('gambar pratonton wujud, JPEG 1200x630, bawah 300 KB', () => {
  const alamat = 'https://' + fs.readFileSync(path.join(akar, 'CNAME'), 'utf8').trim() + '/';
  assert.ok(meta('og:image').startsWith(alamat));
  const b = fs.readFileSync(path.join(akar, meta('og:image').slice(alamat.length)));
  assert.ok(b.length < 300 * 1024, `${b.length} bait`);
  let i = 2; while (![0xc0, 0xc2].includes(b[i + 1])) i += 2 + b.readUInt16BE(i + 2);
  assert.deepEqual([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)], [1200, 630]);
  assert.equal(meta('og:image:width') + 'x' + meta('og:image:height'), '1200x630');
});
