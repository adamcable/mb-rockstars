// Builds the 1.7.0 BB Rockstars store packs from shots_160.cjs output (Claude, 20 Dec 2026; from make_160.cjs: new name and logo).
// Usage: node make_160.cjs <rawdir> <playpack> <appstorepack>
const sharp = require('C:/Users/Adam/Documents/mb-rockstars-app/node_modules/sharp');
const path = require('path');
const fs = require('fs');
const [RAW, PLAY, APPS] = process.argv.slice(2);
const ASSETS = 'C:/Users/Adam/Documents/mb-rockstars-app/assets';
const DARK = '#1b1b1b', GREEN = '#38be70', BLUE = '#0099e6', BG = '#26302b';   // flat colours, no gradients (Adam, 18 Dec 2026)
const FONT = "Segoe UI, Arial, sans-serif";
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const CAP = {
  '01-home': ['15 music games', 'for brass band players'],
  '14-play-the-note': ['New: play the note,', 'the mic checks it'],
  '15-find-the-beat': ['New: tap where', 'the beats fall'],
  '02-home-expression': ['New: expression', 'and reading music'],
  '03-name-that-note': ['Name the note', 'against the clock'],
  '04-valve-rush': ['Valve Rush: press', 'the right fingering'],
  '05-trombone-slide': ['Trombone? Pick the', 'slide position'],
  '06-signs-symbols': ['Dynamics, tempo', 'and Italian terms'],
  '07-road-map': ['Repeats, D.C.', 'and D.S. al Coda'],
  '08-read-the-part': ['Read a real part', 'before you play it'],
  '12-results': ['See exactly what', 'to work on next'],
  '13-levels': ['Up to 5 levels,', 'Gig or Practice'],
};
const PLAY_ORDER = ['01-home', '14-play-the-note', '15-find-the-beat', '03-name-that-note', '04-valve-rush', '06-signs-symbols', '08-read-the-part', '12-results'];
const APPS_ORDER = ['01-home', '14-play-the-note', '15-find-the-beat', '03-name-that-note', '04-valve-rush', '06-signs-symbols', '07-road-map', '08-read-the-part', '12-results', '05-trombone-slide'];
const IPHONES = { 'iphone-6.9': [1320, 2868], 'iphone-6.7': [1290, 2796], 'iphone-6.5': [1284, 2778], 'iphone-6.5-old': [1242, 2688], 'iphone-6.3': [1206, 2622], 'iphone-6.1': [1179, 2556] };
const outName = (i, n) => String(i + 1).padStart(2, '0') + n.slice(2) + '.png';

async function roundedShot(file, w, r) {
  const img = await sharp(file).resize(w).flatten({ background: DARK }).png().toBuffer();
  const { height: h } = await sharp(img).metadata();
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}"/></svg>`);
  return { buf: await sharp(img).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer(), h };
}
async function captioned(file, lines, out, W, H, sideFrac) {
  const k = W / 1080, sw = Math.round(W * sideFrac);
  const shot = await roundedShot(file, sw, Math.round(56 * k));
  const top = Math.round(H - shot.h - 70 * k), left = Math.round((W - sw) / 2);
  const fs1 = Math.round(84 * k), capMid = top / 2;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><filter id="s" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${Math.round(18 * k)}"/></filter></defs>
    <rect width="${W}" height="${H}" fill="${BG}"/>
    <rect x="0" y="0" width="${W}" height="${Math.round(14 * k)}" fill="${GREEN}"/>
    <text x="${W / 2}" y="${Math.round(capMid - 0.15 * fs1)}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${fs1}" fill="#fff">${esc(lines[0])}</text>
    <text x="${W / 2}" y="${Math.round(capMid + 1.05 * fs1)}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${fs1}" fill="${GREEN}">${esc(lines[1])}</text>
    <rect x="${left - 14 * k}" y="${top - 14 * k}" width="${sw + 28 * k}" height="${shot.h + 28 * k}" rx="${68 * k}" fill="#000" opacity="0.55" filter="url(#s)"/>
    <rect x="${left - 12 * k}" y="${top - 12 * k}" width="${sw + 24 * k}" height="${shot.h + 24 * k}" rx="${66 * k}" fill="${BLUE}"/>
  </svg>`);
  await sharp(bg).composite([{ input: shot.buf, left, top }]).flatten({ background: DARK }).removeAlpha().png().toFile(out);
}
async function feature(out, shotFile) {
  const W = 1024, H = 500;
  const disc = await sharp(path.join(ASSETS, 'icon-foreground.png')).extract({ left: 192, top: 192, width: 640, height: 640 }).resize(200).png().toBuffer();
  const shot = await roundedShot(shotFile, 250, 30);
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="${BG}"/>
    <circle cx="140" cy="250" r="114" fill="none" stroke="${BLUE}" stroke-width="7"/>
    <text x="285" y="205" font-family="${FONT}" font-weight="900" font-size="62" fill="#fff">BB <tspan fill="${GREEN}">Rockstars</tspan></text>
    <text x="288" y="260" font-family="${FONT}" font-weight="700" font-size="29" fill="#e8e8e8">15 music theory games</text>
    <text x="288" y="298" font-family="${FONT}" font-weight="700" font-size="29" fill="#e8e8e8">for brass band players</text>
    <text x="288" y="345" font-family="${FONT}" font-weight="600" font-size="22" fill="${BLUE}">Notes · pitch · rhythm · reading</text>
    <rect x="${W - 290}" y="40" width="270" height="${H}" rx="40" fill="${BLUE}"/>
  </svg>`);
  await sharp(bg).composite([{ input: disc, left: 40, top: 150 }, { input: shot.buf, left: W - 280, top: 50 }])
    .flatten({ background: DARK }).jpeg({ quality: 92 }).toFile(out);
}
const mk = d => (fs.mkdirSync(d, { recursive: true }), d);
(async () => {
  // Google Play
  const G = mk(path.join(PLAY, 'graphics'));
  await sharp(path.join(ASSETS, 'icon-only.png')).resize(512, 512).png().toFile(path.join(G, 'app-icon-512.png'));
  await feature(path.join(G, 'feature-graphic-1024x500.jpg'), path.join(RAW, 'phone/01-home.png'));
  const pc = mk(path.join(PLAY, 'screenshots/phone-captioned')), pp = mk(path.join(PLAY, 'screenshots/phone')), t7 = mk(path.join(PLAY, 'screenshots/tablet7'));
  for (const [i, n] of PLAY_ORDER.entries()) {
    await captioned(path.join(RAW, 'phone', n + '.png'), CAP[n], path.join(pc, outName(i, n)), 1080, 1920, 0.74);
    await sharp(path.join(RAW, 'phone', n + '.png')).flatten({ background: DARK }).removeAlpha().png().toFile(path.join(pp, outName(i, n)));
    await sharp(path.join(RAW, 'tablet7', n + '.png')).flatten({ background: DARK }).removeAlpha().png().toFile(path.join(t7, outName(i, n)));
  }
  // App Store
  const AG = mk(path.join(APPS, 'graphics'));
  await sharp(path.join(ASSETS, 'icon-only.png')).resize(1024, 1024).flatten({ background: DARK }).removeAlpha().png().toFile(path.join(AG, 'app-store-icon-1024.png'));
  for (const [size, [W, H]] of Object.entries(IPHONES)) {
    const C = mk(path.join(APPS, 'screenshots', size + '-captioned')), P = mk(path.join(APPS, 'screenshots', size + '-plain'));
    for (const [i, n] of APPS_ORDER.entries()) {
      const f = path.join(RAW, size, n + '.png');
      await captioned(f, CAP[n], path.join(C, outName(i, n)), W, H, 0.76);
      await sharp(f).flatten({ background: DARK }).removeAlpha().png().toFile(path.join(P, outName(i, n)));
    }
  }
  console.log('done');
})();
