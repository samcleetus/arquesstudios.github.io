import { mkdir, readdir, rm, stat, copyFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { resolve, parse } from 'node:path';

const sourceDir = resolve('images');
const targetDir = resolve('public/images');
const fontDir = resolve('scripts/fonts');

/**
 * Per-image output budget.
 *
 * `width` is the largest size the image is ever painted at, doubled for 2x
 * displays — not the size it happens to have been exported at.
 *
 * Anything not listed here, and not consumed by a derived capsule, is copied
 * through untouched.
 */
const BUDGET = {
  'Background.png': { width: 2000, quality: 78 },
  'Contact.png': { width: 1760, quality: 78 },
  'texture2.jpeg': { width: 440, height: 440, quality: 72 },
  'ArquesStudios.png': { width: 128, quality: 90 },
  'OneSecond.png': { width: 1200, quality: 80 },
  // Handborne's source file and encode stay on the existing budget.
  'Handborne.png': { width: 1200, quality: 80 },
  // About portrait. The committed JPEG is already a 768×760 crop.
  'about-sam.jpg': { width: 1200, quality: 80 },
};

/** Sources no longer referenced. Kept in the repo, left out of the build. */
const UNUSED = new Set(['hero.jpeg', 'kingsCrest.jpg', 'texture.jpg', 'about.jpg']);

/**
 * Read while building capsules or icons. Not shipped as their own files.
 * TheSanctuary.png stays a lossless nearest-neighbor scale inside its capsule
 * so the pixel art is not smeared by a generic lossy resize.
 */
const CAPSULE_INPUTS = new Set([
  'flower-shop-icon.png',
  'game1.jpeg',
  'game2.jpeg',
  'TheSanctuary.png',
  'Cent-Isle-1.png',
  'crownlands_img.jpg',
]);

const CAPSULE_W = 1600;
const CAPSULE_H = 900;
const NAVY = '#0a3c5a';
const CREAM = '#f5f3e7';

let sharp;

async function directoryExists(dir) {
  try {
    return (await stat(dir)).isDirectory();
  } catch {
    return false;
  }
}

function formatBytes(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(2)} MB`
    : `${Math.round(bytes / 1024)} KB`;
}

async function setupFonts() {
  const cacheDir = resolve(tmpdir(), 'arques-fontconfig');
  const confPath = resolve(tmpdir(), 'arques-fonts.conf');
  await mkdir(cacheDir, { recursive: true });
  await writeFile(
    confPath,
    `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>${fontDir}</dir>
  <dir>/usr/share/fonts</dir>
  <cachedir>${cacheDir}</cachedir>
</fontconfig>
`
  );
  process.env.FONTCONFIG_FILE = confPath;
  spawnSync('fc-cache', ['-f'], { env: process.env, stdio: 'ignore' });
}

function svgBuffer(markup) {
  return Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>\n${markup}`);
}

async function emptyCanvas(width, height, background) {
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background,
    },
  });
}

async function fittedBuffer(file, width, height, kernel = 'lanczos3') {
  return sharp(file)
    .resize({ width, height, fit: 'inside', kernel, withoutEnlargement: false })
    .png()
    .toBuffer();
}

async function writeWebp(pipeline, filename, quality = 80) {
  const to = resolve(targetDir, filename);
  await pipeline.webp({ quality, effort: 6 }).toFile(to);
  const after = (await stat(to)).size;
  console.log(`  build  ${filename}  ${formatBytes(after)}`);
  return after;
}

async function buildFlowerShop() {
  const icon = await fittedBuffer(resolve(sourceDir, 'flower-shop-icon.png'), 720, 720);
  const meta = await sharp(icon).metadata();
  const pipeline = (await emptyCanvas(CAPSULE_W, CAPSULE_H, CREAM)).composite([
    {
      input: icon,
      left: Math.round((CAPSULE_W - meta.width) / 2),
      top: Math.round((CAPSULE_H - meta.height) / 2),
    },
  ]);
  return writeWebp(pipeline, 'flower-shop.webp', 84);
}

async function buildAscata() {
  const height = 700;
  const leftShot = await fittedBuffer(resolve(sourceDir, 'game1.jpeg'), 480, height);
  const rightShot = await fittedBuffer(resolve(sourceDir, 'game2.jpeg'), 480, height);
  const leftMeta = await sharp(leftShot).metadata();
  const rightMeta = await sharp(rightShot).metadata();
  const gap = 40;
  const total = leftMeta.width + gap + rightMeta.width;
  const left = Math.round((CAPSULE_W - total) / 2);
  const pipeline = (await emptyCanvas(CAPSULE_W, CAPSULE_H, NAVY)).composite([
    { input: leftShot, left, top: Math.round((CAPSULE_H - leftMeta.height) / 2) },
    {
      input: rightShot,
      left: left + leftMeta.width + gap,
      top: Math.round((CAPSULE_H - rightMeta.height) / 2),
    },
  ]);
  return writeWebp(pipeline, 'ascata.webp', 80);
}

async function buildContainCapsule(sourceName, outName, kernel = 'lanczos3') {
  const fitted = await fittedBuffer(
    resolve(sourceDir, sourceName),
    CAPSULE_W - 120,
    CAPSULE_H - 96,
    kernel
  );
  const meta = await sharp(fitted).metadata();
  const pipeline = (await emptyCanvas(CAPSULE_W, CAPSULE_H, NAVY)).composite([
    {
      input: fitted,
      left: Math.round((CAPSULE_W - meta.width) / 2),
      top: Math.round((CAPSULE_H - meta.height) / 2),
    },
  ]);
  return writeWebp(pipeline, outName, 82);
}

async function buildSaber() {
  const logo = await fittedBuffer(resolve(sourceDir, 'ArquesStudios.png'), 220, 220);
  const logoMeta = await sharp(logo).metadata();
  const plate = svgBuffer(`<svg width="${CAPSULE_W}" height="${CAPSULE_H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${CAPSULE_W}" height="${CAPSULE_H}" fill="${NAVY}"/>
  <text x="${CAPSULE_W / 2}" y="560" text-anchor="middle" font-family="Cinzel" font-size="112" font-weight="700" fill="${CREAM}">Saber</text>
  <text x="${CAPSULE_W / 2}" y="640" text-anchor="middle" font-family="Cinzel" font-size="34" fill="#ffab2b">macOS tool  ·  In development</text>
</svg>`);
  const pipeline = (await emptyCanvas(CAPSULE_W, CAPSULE_H, NAVY)).composite([
    { input: plate, left: 0, top: 0 },
    {
      input: logo,
      left: Math.round((CAPSULE_W - logoMeta.width) / 2),
      top: 160,
    },
  ]);
  return writeWebp(pipeline, 'saber.webp', 84);
}

async function buildFavicons() {
  const source = resolve(sourceDir, 'ArquesStudios.png');
  const cream = { r: 245, g: 243, b: 231 };
  const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ink = Buffer.from(data);
  for (let i = 0; i < ink.length; i += 4) {
    if (ink[i + 3] < 32) {
      ink[i + 3] = 0;
      continue;
    }
    const luminance = 0.2126 * ink[i] + 0.7152 * ink[i + 1] + 0.0722 * ink[i + 2];
    const value = luminance > 150 ? 255 : 0;
    ink[i] = value;
    ink[i + 1] = value;
    ink[i + 2] = value;
    ink[i + 3] = 255;
  }
  const mark = await sharp(ink, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  await sharp(mark)
    .resize(32, 32, { kernel: 'nearest' })
    .flatten({ background: cream })
    .png({ compressionLevel: 9 })
    .toFile(resolve('public/favicon.png'));

  await sharp(mark)
    .resize(180, 180, { kernel: 'nearest' })
    .flatten({ background: cream })
    .png({ compressionLevel: 9 })
    .toFile(resolve('public/apple-touch-icon.png'));

  await sharp(mark)
    .resize(512, 512, { kernel: 'nearest' })
    .png({ compressionLevel: 9 })
    .toFile(resolve('public/logo-512.png'));

  for (const name of ['favicon.png', 'apple-touch-icon.png', 'logo-512.png']) {
    const size = (await stat(resolve('public', name))).size;
    console.log(`  icon   ${name}  ${formatBytes(size)}`);
  }
}

async function buildOgImage() {
  const background = await sharp(resolve(sourceDir, 'Background.png'))
    .resize(1200, 630, { fit: 'cover', position: 'right' })
    .jpeg()
    .toBuffer();
  const logo = await fittedBuffer(resolve(sourceDir, 'ArquesStudios.png'), 168, 168);
  const logoMeta = await sharp(logo).metadata();
  const plate = svgBuffer(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0e1621" stop-opacity="0.9"/>
      <stop offset="0.46" stop-color="#0e1621" stop-opacity="0.62"/>
      <stop offset="0.74" stop-color="#0e1621" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#scrim)"/>
  <text x="220" y="300" font-family="Cinzel" font-size="52" font-weight="700" fill="${CREAM}">Arques Studios</text>
  <text x="220" y="368" font-family="Cinzel" font-size="30" fill="#ffab2b">Worlds built to last.</text>
  <text x="220" y="424" font-family="Cinzel" font-size="24" fill="${CREAM}">Games and playful apps</text>
</svg>`);

  await sharp(background)
    .composite([
      { input: plate, left: 0, top: 0 },
      { input: logo, left: 36, top: Math.round(315 - logoMeta.height / 2) },
    ])
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(resolve('public/og.jpg'));

  const size = (await stat(resolve('public/og.jpg'))).size;
  console.log(`  build  og.jpg  ${formatBytes(size)}`);
}

async function buildDerived() {
  let outputBytes = 0;
  outputBytes += await buildFlowerShop();
  outputBytes += await buildAscata();
  outputBytes += await buildContainCapsule('TheSanctuary.png', 'sanctuary.webp', 'nearest');
  outputBytes += await buildContainCapsule('Cent-Isle-1.png', 'cent-isle.webp');
  outputBytes += await buildContainCapsule('crownlands_img.jpg', 'crownlands.webp');
  outputBytes += await buildSaber();
  await buildFavicons();
  await buildOgImage();
  return outputBytes;
}

async function main() {
  await setupFonts();
  sharp = (await import('sharp')).default;

  if (!(await directoryExists(sourceDir))) {
    console.warn('No images directory found to optimize. Skipping.');
    return;
  }

  await rm(targetDir, { recursive: true, force: true });
  await mkdir(targetDir, { recursive: true });
  await mkdir(resolve('public'), { recursive: true });

  const entries = await readdir(sourceDir, { withFileTypes: true });
  let sourceBytes = 0;
  let outputBytes = 0;

  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith('.')) continue;
    if (UNUSED.has(entry.name)) {
      console.log(`  skip   ${entry.name} (unreferenced)`);
      continue;
    }
    if (CAPSULE_INPUTS.has(entry.name)) {
      console.log(`  skip   ${entry.name} (used in a capsule)`);
      continue;
    }

    const from = resolve(sourceDir, entry.name);
    const budget = BUDGET[entry.name];
    const before = (await stat(from)).size;
    sourceBytes += before;

    if (!budget) {
      await copyFile(from, resolve(targetDir, entry.name));
      outputBytes += before;
      console.log(`  copy   ${entry.name} (${formatBytes(before)})`);
      continue;
    }

    const outName = `${parse(entry.name).name}.webp`;
    const to = resolve(targetDir, outName);

    await sharp(from)
      .resize({
        width: budget.width,
        height: budget.height,
        fit: budget.height ? 'cover' : 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: budget.quality, effort: 6 })
      .toFile(to);

    const after = (await stat(to)).size;
    outputBytes += after;
    console.log(
      `  build  ${entry.name} -> ${outName}  ${formatBytes(before)} -> ${formatBytes(after)}` +
        `  (-${Math.round((1 - after / before) * 100)}%)`
    );
  }

  outputBytes += await buildDerived();

  console.log(
    `\nImages: ${formatBytes(sourceBytes)} of shipped sources, plus derived capsules.` +
      ` Raster output in public/images is ${formatBytes(outputBytes)}.`
  );
}

main().catch((error) => {
  console.error('Failed to optimize static assets:', error);
  process.exitCode = 1;
});
