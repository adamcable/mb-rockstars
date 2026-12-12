// Builds the Google Play graphics: 512 icon, 1024x500 feature graphic, captioned phone screenshots.
// Usage: node make_store.cjs <packdir>   (expects <packdir>/screenshots/phone/*.png from shots.cjs)
const sharp = require('C:/Users/Adam/Documents/mb-rockstars-app/node_modules/sharp');
const path = require('path');
const fs = require('fs');

const PACK = process.argv[2];
const ASSETS = 'C:/Users/Adam/Documents/mb-rockstars-app/assets';
const DARK = '#1b1b1b', GREEN = '#38be70', BLUE = '#0099e6';
const FONT = "Segoe UI, Arial, sans-serif";
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const CAPTIONS = {
  '01-home': ['Eight music games', 'for brass band players'],
  '03-name-that-note': ['Name the note', 'against the clock'],
  '04-valve-rush': ['Valve Rush: press', 'the right fingering'],
  '05-trombone-slide': ['Trombone? Pick the', 'slide position'],
  '06-key-signatures': ['Key signatures', 'with handy tips'],
  '07-time-signatures': ['Time signatures,', 'rests and rhythm'],
  '08-results': ['See exactly what', 'to work on next'],
  '02-valve-rush-levels': ['4 levels per game,', 'Gig or Practice'],
};

async function roundedShot(file, w) {
  const img = await sharp(file).resize(w).png().toBuffer();
  const { height: h } = await sharp(img).metadata();
  const r = 44;
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}"/></svg>`);
  return { buf: await sharp(img).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer(), h };
}

async function captioned(file, lines, out) {
  const W = 1080, H = 1920, sw = 800;
  const shot = await roundedShot(file, sw);
  const top = 390, left = (W - sw) / 2;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26302b"/><stop offset="1" stop-color="${DARK}"/></linearGradient>
    <filter id="s" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="18"/></filter></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect x="0" y="0" width="${W}" height="14" fill="${GREEN}"/>
    <text x="${W / 2}" y="170" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="80" fill="#fff">${esc(lines[0])}</text>
    <text x="${W / 2}" y="272" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="80" fill="${GREEN}">${esc(lines[1])}</text>
    <rect x="${left - 14}" y="${top - 14}" width="${sw + 28}" height="${shot.h + 28}" rx="56" fill="#000" opacity="0.55" filter="url(#s)"/>
    <rect x="${left - 10}" y="${top - 10}" width="${sw + 20}" height="${shot.h + 20}" rx="54" fill="${BLUE}"/>
  </svg>`);
  await sharp(bg).composite([{ input: shot.buf, left, top }]).flatten({ background: DARK }).png().toFile(out);
}

async function feature(out, shotFile) {
  const W = 1024, H = 500;
  const disc = await sharp(path.join(ASSETS, 'icon-foreground.png')).extract({ left: 192, top: 192, width: 640, height: 640 }).resize(200).png().toBuffer();
  const shot = await roundedShot(shotFile, 250);
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><radialGradient id="g" cx="30%" cy="45%" r="75%"><stop offset="0" stop-color="#2d3832"/><stop offset="1" stop-color="${DARK}"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <circle cx="140" cy="250" r="114" fill="none" stroke="${BLUE}" stroke-width="7"/>
    <text x="285" y="205" font-family="${FONT}" font-weight="900" font-size="62" fill="#fff">MB <tspan fill="${GREEN}">Rockstars</tspan></text>
    <text x="288" y="260" font-family="${FONT}" font-weight="700" font-size="29" fill="#e8e8e8">Music theory games</text>
    <text x="288" y="298" font-family="${FONT}" font-weight="700" font-size="29" fill="#e8e8e8">for brass band players</text>
    <text x="288" y="345" font-family="${FONT}" font-weight="600" font-size="22" fill="${BLUE}">Notes · valves &amp; slide · keys · rhythm</text>
    <rect x="${W - 290}" y="40" width="270" height="${H}" rx="40" fill="${BLUE}"/>
  </svg>`);
  await sharp(bg).composite([
    { input: disc, left: 40, top: 150 },
    { input: shot.buf, left: W - 280, top: 50 },
  ]).flatten({ background: DARK }).jpeg({ quality: 92 }).toFile(out);
}

(async () => {
  const G = path.join(PACK, 'graphics');
  fs.mkdirSync(G, { recursive: true });
  await sharp(path.join(ASSETS, 'icon-only.png')).resize(512, 512).png().toFile(path.join(G, 'app-icon-512.png'));
  await feature(path.join(G, 'feature-graphic-1024x500.jpg'), path.join(PACK, 'screenshots/phone/01-home.png'));
  const C = path.join(PACK, 'screenshots/phone-captioned');
  fs.mkdirSync(C, { recursive: true });
  for (const [name, lines] of Object.entries(CAPTIONS))
    await captioned(path.join(PACK, 'screenshots/phone', name + '.png'), lines, path.join(C, name + '.png'));
  console.log('done');
})();
