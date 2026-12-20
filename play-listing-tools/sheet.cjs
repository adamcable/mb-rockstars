// contact sheet: node sheet.cjs <dir> <out.png> [width per image]
const sharp = require('C:/Users/Adam/Documents/mb-rockstars-app/node_modules/sharp');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = process.argv[2], out = process.argv[3], w = +(process.argv[4] || 300);
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort();
  const imgs = await Promise.all(files.map(f => sharp(path.join(dir, f)).resize(w).png().toBuffer({ resolveWithObject: true })));
  const h = Math.max(...imgs.map(i => i.info.height)), cols = Math.min(7, files.length), rows = Math.ceil(files.length / cols);
  await sharp({ create: { width: cols * (w + 10), height: rows * (h + 10), channels: 3, background: '#888' } })
    .composite(imgs.map((im, i) => ({ input: im.data, left: (i % cols) * (w + 10), top: Math.floor(i / cols) * (h + 10) }))).png().toFile(out);
  console.log(files.join(' '));
})();
