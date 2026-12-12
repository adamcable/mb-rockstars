// Builds the App Store graphics: 1024 icon (no transparency) and captioned iPhone screenshots
// at 6.9in (1320x2868) and 6.5in (1284x2778). Claude, 12 Dec 2026.
// Usage: node make_appstore.cjs <packdir>   (expects <packdir>/screenshots-raw/<size>/*.png from appstore_shots.cjs)
const sharp = require('C:/Users/Adam/Documents/mb-rockstars-app/node_modules/sharp');
const path = require('path');
const fs = require('fs');

const PACK = process.argv[2];
const ASSETS = 'C:/Users/Adam/Documents/mb-rockstars-app/assets';
const DARK = '#1b1b1b', GREEN = '#38be70', BLUE = '#0099e6';
const FONT = "Segoe UI, Arial, sans-serif";
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SIZES = { 'iphone-6.9': [1320, 2868], 'iphone-6.5': [1284, 2778], 'iphone-6.7': [1290, 2796], 'iphone-6.5-old': [1242, 2688], 'iphone-6.3': [1206, 2622], 'iphone-6.1': [1179, 2556] };

// App Store order: strongest first (only the first 3 show in search results).
const CAPTIONS = [
  ['01-home', ['Eight music games', 'for brass band players']],
  ['03-name-that-note', ['Name the note', 'against the clock']],
  ['04-valve-rush', ['Valve Rush: press', 'the right fingering']],
  ['05-trombone-slide', ['Trombone? Pick the', 'slide position']],
  ['08-results', ['See exactly what', 'to work on next']],
  ['06-key-signatures', ['Key signatures', 'with handy tips']],
  ['07-time-signatures', ['Time signatures,', 'rests and rhythm']],
  ['02-valve-rush-levels', ['4 levels per game,', 'Gig or Practice']],
];

async function roundedShot(file, w, r) {
  const img = await sharp(file).resize(w).flatten({ background: DARK }).png().toBuffer();
  const { height: h } = await sharp(img).metadata();
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}"/></svg>`);
  return { buf: await sharp(img).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer(), h };
}

async function captioned(file, lines, out, W, H) {
  const k = W / 1080;
  const sw = Math.round(W * 0.76);
  const shot = await roundedShot(file, sw, Math.round(56 * k));
  const top = Math.round(H - shot.h - 70 * k);   // phone sits near the bottom, caption above
  const left = Math.round((W - sw) / 2);
  const fs1 = Math.round(84 * k);
  const capMid = top / 2;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26302b"/><stop offset="1" stop-color="${DARK}"/></linearGradient>
    <filter id="s" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${Math.round(18 * k)}"/></filter></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect x="0" y="0" width="${W}" height="${Math.round(14 * k)}" fill="${GREEN}"/>
    <text x="${W / 2}" y="${Math.round(capMid - 0.15 * fs1)}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${fs1}" fill="#fff">${esc(lines[0])}</text>
    <text x="${W / 2}" y="${Math.round(capMid + 1.05 * fs1)}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${fs1}" fill="${GREEN}">${esc(lines[1])}</text>
    <rect x="${left - 14 * k}" y="${top - 14 * k}" width="${sw + 28 * k}" height="${shot.h + 28 * k}" rx="${68 * k}" fill="#000" opacity="0.55" filter="url(#s)"/>
    <rect x="${left - 12 * k}" y="${top - 12 * k}" width="${sw + 24 * k}" height="${shot.h + 24 * k}" rx="${66 * k}" fill="${BLUE}"/>
  </svg>`);
  await sharp(bg).composite([{ input: shot.buf, left, top }]).flatten({ background: DARK }).removeAlpha().png().toFile(out);
}

(async () => {
  const G = path.join(PACK, 'graphics');
  fs.mkdirSync(G, { recursive: true });
  await sharp(path.join(ASSETS, 'icon-only.png')).resize(1024, 1024).flatten({ background: DARK }).removeAlpha().png().toFile(path.join(G, 'app-store-icon-1024.png'));
  for (const [size, [W, H]] of Object.entries(SIZES)) {
    const raw = path.join(PACK, 'screenshots-raw', size);
    const C = path.join(PACK, 'screenshots', size + '-captioned');
    const P = path.join(PACK, 'screenshots', size + '-plain');
    fs.mkdirSync(C, { recursive: true }); fs.mkdirSync(P, { recursive: true });
    let n = 1;
    for (const [name, lines] of CAPTIONS) {
      const file = path.join(raw, name + '.png');
      const out = String(n++).padStart(2, '0') + name.slice(2) + '.png';
      await captioned(file, lines, path.join(C, out), W, H);
      await sharp(file).flatten({ background: DARK }).removeAlpha().png().toFile(path.join(P, out));
    }
  }
  console.log('done');
})();
