// Alat bersama untuk ujian pelayar. Tiada rangkaian: perpustakaan Word/PDF diambil dari node_modules.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const akar = path.join(__dirname, '..'), app = 'file://' + path.join(akar, 'index.html');
let pelayar;
const mula = async () => { pelayar = await chromium.launch(); };
const tamat = () => pelayar.close();

async function buka(saiz, simpanan) {
  const c = await pelayar.newContext({ viewport: saiz, acceptDownloads: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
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

// Senarai tulisan yang kontrasnya di bawah WCAG AA (4.5, atau 3 untuk tulisan besar).
const kabur = p => p.evaluate(() => {
  const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return { c: m.slice(0, 3), a: m[3] ?? 1 }; };
  const cerah = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const latar = e => { for (; e; e = e.parentElement) { const b = rgb(getComputedStyle(e).backgroundColor); if (b.a === 1) return b.c; } return [255, 255, 255]; };
  const hasil = [];
  for (const e of document.querySelectorAll('body *')) {
    const pilihan = e.matches('option,optgroup'), induk = pilihan ? e.closest('select') : e;
    if (!induk.checkVisibility() || e.closest(':disabled,.off') || e.matches('script,style')) continue;
    if (!pilihan && !e.matches('input,select,textarea') && ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
    const a = cerah(rgb(getComputedStyle(e).color).c), b = cerah(latar(e)), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const g = getComputedStyle(e), px = parseFloat(g.fontSize), besar = px >= 24 || (px >= 18.66 && +g.fontWeight >= 700);
    if (k < (besar ? 3 : 4.5)) hasil.push(`${e.tagName}#${e.id}.${e.className} "${(e.textContent || e.value).trim().slice(0, 30)}" ${k.toFixed(2)}`);
  }
  return [...new Set(hasil)];
});

const SAIZ = { komputer: { width: 1366, height: 768 }, telefon: { width: 375, height: 812 } };
module.exports = { fs, path, akar, mula, tamat, buka, pilihMatematikT1, kabur, SAIZ };
