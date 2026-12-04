/**
 * Builds the 1200x630 WhatsApp / social share preview for the storybook invite
 * from its portrait cover (public/storybook/assets/og-cover.jpg, 1080x1920):
 * names, dates and hashtag on the left, the couple in the garden on the right.
 *
 *   node scripts/og-storybook.mjs
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../public/storybook/assets/', import.meta.url));
const src = dir + 'og-cover.jpg';
const out = dir + 'og-share.jpg';

const W = 1200;
const H = 630;

// Left: the title block (names, flourish, dates, hashtag), centred in 600x630
const textCrop = { left: 225, top: 50, width: 630, height: 630 };
const textH = 600;
const textW = Math.round((textCrop.width * textH) / textCrop.height);
const feather = (w, h, f) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs><filter id="b"><feGaussianBlur stdDeviation="${f / 2}"/></filter></defs>
  <rect x="${f}" y="${f}" width="${w - 2 * f}" height="${h - 2 * f}" fill="#fff" filter="url(#b)"/>
</svg>`);
const text = await sharp(src)
  .extract(textCrop)
  .resize(textW, textH)
  .composite([{ input: feather(textW, textH, 16), blend: 'dest-in' }])
  .png()
  .toBuffer();

// Background: a clean strip of the cover's own sky (left of the names, above the
// flowers), stretched and blurred so the colour matches the title block
const bg = await sharp(src)
  .extract({ left: 170, top: 0, width: 70, height: 640 })
  .resize(W, H, { fit: 'fill' })
  .blur(40)
  .toBuffer();

// Right: the couple walking into the hills, full height
const artCrop = { left: 60, top: 720, width: 980, height: 1200 };
const artW = Math.round((artCrop.width * H) / artCrop.height);
const art = await sharp(src).extract(artCrop).resize(artW, H).toBuffer();

// Soft fade on the art's left edge so it melts into the sky
const fade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${artW}" height="${H}">
  <defs><linearGradient id="f" x1="0" x2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".22" stop-color="#fff" stop-opacity="1"/>
  </linearGradient></defs>
  <rect width="${artW}" height="${H}" fill="url(#f)"/>
</svg>`);
const artFaded = await sharp(art).composite([{ input: fade, blend: 'dest-in' }]).png().toBuffer();

const leftW = W - artW + 40;
await sharp(bg)
  .composite([
    { input: text, left: Math.round((leftW - textW) / 2), top: Math.round((H - textH) / 2) },
    { input: artFaded, left: W - artW, top: 0 },
  ])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(out);

console.log('wrote', out);
