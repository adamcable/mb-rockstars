// Builds the source images @capacitor/assets turns into Android icons and splash screens.
const sharp = require('sharp');
const path = require('path');
const A = p => path.join(__dirname, 'assets', p);
const DARK = '#1b1b1b', GREEN = '#38be70', BLUE = '#0099e6';

async function logoDisc(size) {
  // Green disc with the black MB logo on top (as in the app header).
  // Line art from assets/mb-logo-ink-2048.png, made from Adam's 7009px logo-highres.png (12 Dec 2026),
  // replacing the 240px mb-logo-240.png that looked soft on splash screens.
  const inner = Math.round(size * 0.94), off = Math.round((size - inner) / 2);
  const ink = await sharp(A('mb-logo-ink-2048.png')).resize(inner, inner, { kernel: 'lanczos3' }).png().toBuffer();
  const disc = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="${GREEN}"/></svg>`);
  return sharp(disc).composite([{ input: ink, left: off, top: off }]).png().toBuffer();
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
  // Android 12+ launch screen ignores splash.png and shows windowSplashScreenAnimatedIcon at 288dp
  // (1152px on xxxhdpi). ic_launcher_foreground is only 192px there, so it looked blurry; this is a
  // full-size icon instead (12 Dec 2026). Content must sit inside the central 192dp circle (2/3 width).
  const C = 1152, dd = 700, ring = 372;
  const ringSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${C}" height="${C}"><circle cx="${C/2}" cy="${C/2}" r="${ring}" fill="none" stroke="${BLUE}" stroke-width="18"/></svg>`);
  const nodpi = path.join(__dirname, 'android', 'app', 'src', 'main', 'res', 'drawable-nodpi');
  require('fs').mkdirSync(nodpi, { recursive: true });
  await sharp(ringSvg).composite([{ input: await logoDisc(dd), left: (C - dd) / 2, top: (C - dd) / 2 }])
    .png().toFile(path.join(nodpi, 'splash_icon.png'));
  console.log('assets done');
})().catch(e => { console.error(e); process.exit(1); });
