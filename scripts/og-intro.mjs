/** Builds public/storybook/assets/og-share.jpg (1200x630) from a 1200x2134 screenshot of the
 * intro's 'Tap to open' screen: node scripts/og-intro.mjs <screenshot.png> public/storybook/assets/og-share.jpg */
import sharp from 'sharp';
const src = process.argv[2], out = process.argv[3];
const W = 1200, H = 630;
// clean paper (below the button, inside the curtains) for the background
const bg = await sharp(src).extract({ left: 80, top: 600, width: 70, height: 920 })
  .resize(W, H, { fit: 'fill' }).blur(30).toBuffer();
// the quote + names block
const crop = { left: 90, top: 600, width: 1020, height: 920 };
const th = 610, tw = Math.round(crop.width * th / crop.height);
const f = 28;
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tw}" height="${th}">
  <defs><filter id="b"><feGaussianBlur stdDeviation="${f/2}"/></filter></defs>
  <rect x="${f}" y="${f}" width="${tw-2*f}" height="${th-2*f}" fill="#fff" filter="url(#b)"/></svg>`);
const text = await sharp(src).extract(crop).resize(tw, th)
  .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
await sharp(bg).composite([{ input: text, left: Math.round((W - tw) / 2), top: Math.round((H - th) / 2) }])
  .jpeg({ quality: 88, mozjpeg: true }).toFile(out);
