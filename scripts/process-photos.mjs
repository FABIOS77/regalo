import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const FOTOS_ORIGINAL_DIR = path.join(ROOT, 'fotos', 'fotosOriginal');
const FOTOS_FALLBACK_DIR = path.join(ROOT, 'fotos');
const SOURCE_DIR = fs.existsSync(FOTOS_ORIGINAL_DIR) ? FOTOS_ORIGINAL_DIR : FOTOS_FALLBACK_DIR;
const SOURCE_MAP_PATH = path.join(ROOT, 'docs', 'local-only', 'source-map.json');
const FULL_OUT_DIR = path.join(ROOT, 'public', 'images', 'full');
const THUMB_OUT_DIR = path.join(ROOT, 'public', 'images', 'thumbs');

/**
 * Toggleable privacy adjustments applied ONLY to public WebP derivatives.
 * Originals inside fotos/ (and fotos/fotosOriginal/) are NEVER modified.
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
  // Assert expected panoramic aspect/orientation before applying normalized plate coordinates
  if (width < 1200 || height < 500 || width / height < 2.0) {
    throw new Error(
      `Unexpected dimensions for foto-10 (${width}x${height}). Refusing to blur blind coordinates; verify manually.`,
    );
  }

  const left = Math.round(width * 0.742);
  const top = Math.round(height * 0.436);
  const rectW = Math.round(width * 0.104);
  const rectH = Math.round(height * 0.068);
  // Scale blur sigma with source resolution so HD originals get thorough plate anonymization
  const sigma = Math.max(18, Math.round(width / 80));

  const blurredPatch = await sharp(inputBuffer)
    .extract({ left, top, width: rectW, height: rectH })
    .blur(sigma)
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
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.(jpe?g|png|webp|heic|heif)$/i.test(d.name))
    .map((d) => d.name)
    .sort();

  const mappedFiles = sourceMap.map((item) => item.filename).sort();
  if (actualFiles.length !== mappedFiles.length) {
    throw new Error(
      `Expected ${mappedFiles.length} originals in ${path.relative(ROOT, SOURCE_DIR)}, found ${actualFiles.length}. Update docs/local-only/source-map.json before running.`,
    );
  }
  for (let i = 0; i < actualFiles.length; i += 1) {
    if (actualFiles[i] !== mappedFiles[i]) {
      throw new Error(
        `Mismatch between ${path.relative(ROOT, SOURCE_DIR)} and docs/local-only/source-map.json (${actualFiles[i]} !== ${mappedFiles[i]}).`,
      );
    }
  }

  // Remove any stale WebP files whose IDs are no longer in the source map
  const validFilenames = new Set(sourceMap.map((entry) => `${entry.id}.webp`));
  for (const outDir of [FULL_OUT_DIR, THUMB_OUT_DIR]) {
    for (const existing of fs.readdirSync(outDir)) {
      if (existing.endsWith('.webp') && !validFilenames.has(existing)) {
        fs.unlinkSync(path.join(outDir, existing));
      }
    }
  }

  let totalOriginalBytes = 0;
  let totalFullBytes = 0;
  let totalThumbBytes = 0;
  const manifestSummary = [];

  console.log(
    `Processing ${sourceMap.length} originals from ${path.relative(ROOT, SOURCE_DIR)} -> metadata-free WebP derivatives (originals untouched)...\n`,
  );

  for (const entry of sourceMap) {
    const srcPath = path.join(SOURCE_DIR, entry.filename);
    const fullPath = path.join(FULL_OUT_DIR, `${entry.id}.webp`);
    const thumbPath = path.join(THUMB_OUT_DIR, `${entry.id}.webp`);

    const srcStat = fs.statSync(srcPath);
    totalOriginalBytes += srcStat.size;

    // Normalize EXIF orientation in memory with tolerant JPEG decoding (handles Android sequential SOS quirks)
    // Output omits .withMetadata(), stripping all EXIF/GPS/XMP/IPTC/ICC chunks by design.
    let workingBuffer = await sharp(srcPath, { failOn: 'none' }).rotate().toBuffer();
    const meta = await sharp(workingBuffer).metadata();

    let privacyNote = '';
    if (entry.id === 'foto-10' && PRIVACY_OPTIONS.maskFoto10LicensePlate) {
      workingBuffer = await applyLicensePlateBlur(workingBuffer, meta.width ?? 0, meta.height ?? 0);
      privacyNote = ' [license-plate blurred]';
    }

    // Full display derivative: max 1920px on long edge, high perceptual sharpness, no upscaling, no metadata
    const fullInfo = await sharp(workingBuffer)
      .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88, smartSubsample: true, effort: 5 })
      .toFile(fullPath);

    // Thumbnail derivative: max 760px on long edge for crisp retina gallery cards, no upscaling, no metadata
    const thumbInfo = await sharp(workingBuffer)
      .resize({ width: 760, height: 760, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(thumbPath);

    totalFullBytes += fullInfo.size;
    totalThumbBytes += thumbInfo.size;

    manifestSummary.push({
      id: entry.id,
      status: entry.status ?? 'maintained',
      srcW: meta.width,
      srcH: meta.height,
      srcKB: +(srcStat.size / 1024).toFixed(1),
      fullW: fullInfo.width,
      fullH: fullInfo.height,
      fullKB: +(fullInfo.size / 1024).toFixed(1),
      thumbW: thumbInfo.width,
      thumbH: thumbInfo.height,
      thumbKB: +(thumbInfo.size / 1024).toFixed(1),
    });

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
  console.log(
    `  Total public/images:    ${((totalFullBytes + totalThumbBytes) / 1024 / 1024).toFixed(2)} MB`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
