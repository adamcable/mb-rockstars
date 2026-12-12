// Builds the source images @capacitor/assets turns into Android icons and splash screens.
const sharp = require('sharp');
const path = require('path');
const A = p => path.join(__dirname, 'assets', p);
const DARK = '#1b1b1b', GREEN = '#38be70', BLUE = '#0099e6';

async function logoDisc(size) {
  // Green disc with the black MB logo multiplied on top (as in the app header).
  const logo = await sharp(A('mb-logo-240.png')).resize(Math.round(size * 0.94), Math.round(size * 0.94), { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: 'lanczos3' })
    .flatten({ background: '#ffffff' }).toBuffer();
  const disc = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="#fff"/></svg>`);
  const off = Math.round((size - size * 0.94) / 2);
  return sharp({ create: { width: size, height: size, channels: 4, background: GREEN } })
    .composite([{ input: logo, left: off, top: off, blend: 'multiply' }, { input: disc, blend: 'dest-in' }]).png().toBuffer();
}

async function splash(file) {
  const W = 2732, d = 900;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}">
    <defs><radialGradient id="g" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#2a2f2c"/><stop offset="1" stop-color="${DARK}"/></radialGradient></defs>
    <rect width="${W}" height="${W}" fill="url(#g)"/>
    <circle cx="${W/2}" cy="${W/2 - 150}" r="${d/2 + 40}" fill="none" stroke="${BLUE}" stroke-width="22"/>
    <text x="${W/2}" y="${W/2 + 640}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="900" font-size="210" fill="#fff">MB <tspan fill="${GREEN}">Rockstars</tspan></text>
  </svg>`);
  const disc = await logoDisc(d);
  await sharp(bg).composite([{ input: disc, left: (W - d) / 2, top: (W - d) / 2 - 150 }]).png().toFile(A(file));
}

(async () => {
  const S = 1024;
  // Full icon (legacy / iOS): dark rounded square, logo disc.
  const disc = await logoDisc(820);
  await sharp({ create: { width: S, height: S, channels: 4, background: DARK } })
    .composite([{ input: disc, left: 102, top: 102 }]).png().toFile(A('icon-only.png'));
  // Adaptive icon: foreground disc kept inside the 66% safe zone, dark background.
  const fg = await logoDisc(640);
  await sharp({ create: { width: S, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: fg, left: 192, top: 192 }]).png().toFile(A('icon-foreground.png'));
  await sharp({ create: { width: S, height: S, channels: 4, background: DARK } }).png().toFile(A('icon-background.png'));
  await splash('splash.png');
  await splash('splash-dark.png');
  console.log('assets done');
})().catch(e => { console.error(e); process.exit(1); });
