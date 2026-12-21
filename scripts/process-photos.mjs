import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const FOTOS_DIR = path.join(ROOT, 'fotos');
const SOURCE_MAP_PATH = path.join(ROOT, 'docs', 'local-only', 'source-map.json');
const FULL_OUT_DIR = path.join(ROOT, 'public', 'images', 'full');
const THUMB_OUT_DIR = path.join(ROOT, 'public', 'images', 'thumbs');

/**
 * Toggleable privacy adjustments applied ONLY to public WebP derivatives.
 * Originals inside fotos/ are never modified.
 */
const PRIVACY_OPTIONS = {
  // Blurs the legible license plate on the parked red car behind the table in foto-10.
  maskFoto10LicensePlate: true,
};

function loadSourceMap() {
  if (!fs.existsSync(SOURCE_MAP_PATH)) {
    throw new Error(
      `Missing local-only source map at ${SOURCE_MAP_PATH}. Copy scripts/source-map.example.json to docs/local-only/source-map.json and map each foto-XX ID to its local filename.`,
    );
  }
  const parsed = JSON.parse(fs.readFileSync(SOURCE_MAP_PATH, 'utf8'));
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('docs/local-only/source-map.json must be a non-empty JSON array.');
  }
  return parsed;
}

async function applyLicensePlateBlur(inputBuffer, width, height) {
  // Assert expected aspect/orientation before applying normalized plate coordinates
  if (width < 1200 || height < 500 || width / height < 2.0) {
    throw new Error(
      `Unexpected dimensions for foto-10 (${width}x${height}). Refusing to blur blind coordinates; verify manually.`,
    );
  }

  const left = Math.round(width * 0.758);
  const top = Math.round(height * 0.436);
  const rectW = Math.round(width * 0.088);
  const rectH = Math.round(height * 0.066);

  const blurredPatch = await sharp(inputBuffer)
    .extract({ left, top, width: rectW, height: rectH })
    .blur(18)
    .modulate({ saturation: 0.2 })
    .toBuffer();

  return sharp(inputBuffer)
    .composite([{ input: blurredPatch, left, top }])
    .toBuffer();
}

async function main() {
  const sourceMap = loadSourceMap();
  fs.mkdirSync(FULL_OUT_DIR, { recursive: true });
  fs.mkdirSync(THUMB_OUT_DIR, { recursive: true });

  const actualFiles = fs
    .readdirSync(FOTOS_DIR, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .sort();

  const mappedFiles = sourceMap.map((item) => item.filename).sort();
  if (actualFiles.length !== mappedFiles.length) {
    throw new Error(
      `Expected ${mappedFiles.length} originals in fotos/, found ${actualFiles.length}. Update docs/local-only/source-map.json before running.`,
    );
  }
  for (let i = 0; i < actualFiles.length; i += 1) {
    if (actualFiles[i] !== mappedFiles[i]) {
      throw new Error('Mismatch between fotos/ and docs/local-only/source-map.json.');
    }
  }

  let totalOriginalBytes = 0;
  let totalFullBytes = 0;
  let totalThumbBytes = 0;

  console.log(`Processing ${sourceMap.length} originals -> metadata-free WebP derivatives (originals untouched)...\n`);

  for (const entry of sourceMap) {
    const srcPath = path.join(FOTOS_DIR, entry.filename);
    const fullPath = path.join(FULL_OUT_DIR, `${entry.id}.webp`);
    const thumbPath = path.join(THUMB_OUT_DIR, `${entry.id}.webp`);

    const srcStat = fs.statSync(srcPath);
    totalOriginalBytes += srcStat.size;

    // Normalize orientation in memory without keeping any EXIF/XMP/IPTC/ICC metadata
    let workingBuffer = await sharp(srcPath).rotate().toBuffer();
    const meta = await sharp(workingBuffer).metadata();

    let privacyNote = '';
    if (entry.id === 'foto-10' && PRIVACY_OPTIONS.maskFoto10LicensePlate) {
      workingBuffer = await applyLicensePlateBlur(workingBuffer, meta.width ?? 0, meta.height ?? 0);
      privacyNote = ' [license-plate blurred]';
    }

    // Full display derivative: max 1920px on long edge, high perceptual sharpness, no upscaling, no metadata
    // Note: run ONLY from true high-res originals inside fotos/, never re-encode existing public WebP files.
    const fullInfo = await sharp(workingBuffer)
      .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88, smartSubsample: true, effort: 5 })
      .toFile(fullPath);

    // Thumbnail derivative: max 720px on long edge for crisp retina gallery cards, no upscaling, no metadata
    const thumbInfo = await sharp(workingBuffer)
      .resize({ width: 720, height: 720, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(thumbPath);

    totalFullBytes += fullInfo.size;
    totalThumbBytes += thumbInfo.size;

    console.log(
      `${entry.id}: src ${(srcStat.size / 1024).toFixed(1)} KB (${meta.width}x${meta.height}) -> ` +
        `full ${(fullInfo.size / 1024).toFixed(1)} KB (${fullInfo.width}x${fullInfo.height}), ` +
        `thumb ${(thumbInfo.size / 1024).toFixed(1)} KB (${thumbInfo.width}x${thumbInfo.height})${privacyNote}`,
    );
  }

  console.log('\nTotals:');
  console.log(`  Originals (local only): ${(totalOriginalBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Public full WebPs:      ${(totalFullBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Public thumb WebPs:     ${(totalThumbBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Total public/images:    ${((totalFullBytes + totalThumbBytes) / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
