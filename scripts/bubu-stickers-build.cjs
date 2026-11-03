// Export the BUBU sport stickers for the case study's sticker section.
// Sources stay untouched; run `node scripts/bubu-stickers-build.cjs` after replacing one.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

// Fourteen 300 x 300 PNGs, the same files the app ships, each a drawing
// with its white sticker edge on an alpha channel. The page asks for them
// by file name, so the order on the page lives in page.jsx.
const SOURCE = 'pic/bubu-stickers';
const TARGET = 'public/bubu/stickers';

sharp.cache(false);

(async () => {
  fs.rmSync(path.resolve(TARGET), { recursive: true, force: true });
  fs.mkdirSync(path.resolve(TARGET), { recursive: true });
  let total = 0;
  const stickers = fs.readdirSync(path.resolve(SOURCE)).filter(name => name.endsWith('.png'));
  for (const name of stickers) {
    const info = await sharp(path.resolve(SOURCE, name))
      .webp({ quality: 88, alphaQuality: 100, effort: 6 })
      .toFile(path.resolve(TARGET, name.replace(/\.png$/, '.webp')));
    total += info.size;
  }
  console.log(`stickers ${stickers.length}, ${Math.round(total / 1024)} KB`);
})();
