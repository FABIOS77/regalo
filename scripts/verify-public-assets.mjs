import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const checkDist = process.argv.includes('--dist');
const TARGET_DIR = path.join(ROOT, checkDist ? 'dist' : 'public');
const TARGET_LABEL = checkDist ? 'dist' : 'public';
const IMAGES_DIR = path.join(TARGET_DIR, 'images');

const FORBIDDEN_NAME_PATTERNS = [
  /whatsapp/i,
  /\.exif\.json$/i,
  /\.metadata\.json$/i,
  /contact-sheet/i,
  /source-map\.json$/i,
  /\.env/i,
];

const FORBIDDEN_IMAGE_EXT_RE = /\.(jpe?g|png|heic|heif|tiff?|bmp|raw|dng)$/i;
const TEXT_SCAN_EXT_RE = /\.(html|js|mjs|css|json|md|svg|txt)$/i;
const ALLOWED_AUDIO_EXT_RE = /\.(mp3|m4a|ogg|wav|webm)$/i;
// Soft warning caps tuned to allow crisp 1920px q88 full WebPs (~450-750 KB) without failing CI
const MAX_FULL_WARN_BYTES = 950 * 1024;
const MAX_THUMB_WARN_BYTES = 280 * 1024;

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

/**
 * Parses WebP RIFF container chunks strictly and checks for EXIF, XMP, or ICCP chunks.
 */
function inspectWebpChunks(buffer) {
  if (
    buffer.length < 12 ||
    buffer.toString('ascii', 0, 4) !== 'RIFF' ||
    buffer.toString('ascii', 8, 12) !== 'WEBP'
  ) {
    return { validWebp: false, truncated: false, chunks: [], privateChunks: [] };
  }
  const riffSize = buffer.readUInt32LE(4);
  if (riffSize + 8 > buffer.length) {
    return { validWebp: false, truncated: true, chunks: [], privateChunks: [] };
  }
  const chunks = [];
  const privateChunks = [];
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const fourCC = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (offset + 8 + size > buffer.length) {
      return { validWebp: false, truncated: true, chunks, privateChunks };
    }
    chunks.push(fourCC);
    if (fourCC === 'EXIF' || fourCC === 'XMP ' || fourCC === 'ICCP') {
      privateChunks.push(fourCC.trim());
    }
    offset += 8 + size + (size % 2);
  }
  return { validWebp: true, truncated: false, chunks, privateChunks };
}

const errors = [];
const warnings = [];

if (!fs.existsSync(TARGET_DIR)) {
  errors.push(`Missing ${TARGET_LABEL}/ directory.`);
} else {
  const allFiles = walkFiles(TARGET_DIR);
  let totalTargetBytes = 0;

  for (const file of allFiles) {
    const rel = path.relative(TARGET_DIR, file).replace(/\\/g, '/');
    const stat = fs.statSync(file);
    totalTargetBytes += stat.size;

    for (const pattern of FORBIDDEN_NAME_PATTERNS) {
      if (pattern.test(rel)) {
        errors.push(`Forbidden file name inside ${TARGET_LABEL}/: ${rel}`);
      }
    }

    if (FORBIDDEN_IMAGE_EXT_RE.test(rel)) {
      errors.push(`Forbidden raw image format inside ${TARGET_LABEL}/: ${rel}`);
    }

    if (rel.toLowerCase().startsWith('audio/') && !rel.toLowerCase().endsWith('/readme.md') && !ALLOWED_AUDIO_EXT_RE.test(rel)) {
      warnings.push(`Unexpected file inside ${TARGET_LABEL}/audio/: ${rel}`);
    }

    if (rel.toLowerCase().endsWith('.webp')) {
      const buf = fs.readFileSync(file);
      const { validWebp, truncated, privateChunks } = inspectWebpChunks(buf);
      if (!validWebp) {
        errors.push(`Invalid${truncated ? ' (truncated)' : ''} WebP container: ${TARGET_LABEL}/${rel}`);
      }
      if (privateChunks.length > 0) {
        errors.push(`Metadata chunks found in ${TARGET_LABEL}/${rel}: ${privateChunks.join(', ')}`);
      }
    }

    // Ensure no WhatsApp transfer filenames or private editorial dateSource strings leak into public output
    if (TEXT_SCAN_EXT_RE.test(rel)) {
      const text = fs.readFileSync(file, 'utf8');
      if (/WhatsApp Image 2026-/i.test(text)) {
        errors.push(`WhatsApp filename leaked inside ${TARGET_LABEL}/${rel}`);
      }
      if (/Feliz Aniversario 32/i.test(text)) {
        errors.push(`Unreviewed internal provenance text leaked inside ${TARGET_LABEL}/${rel}`);
      }
    }
  }

  if (!fs.existsSync(IMAGES_DIR)) {
    errors.push(`Missing ${TARGET_LABEL}/images directory.`);
  } else {
    const imageFiles = walkFiles(IMAGES_DIR);
    const fullFiles = imageFiles.filter((f) => path.relative(IMAGES_DIR, f).replace(/\\/g, '/').startsWith('full/'));
    const thumbFiles = imageFiles.filter((f) => path.relative(IMAGES_DIR, f).replace(/\\/g, '/').startsWith('thumbs/'));
    const imageBytes = imageFiles.reduce((acc, f) => acc + fs.statSync(f).size, 0);

    console.log(
      `${TARGET_LABEL}/images checked: ${imageFiles.length} (${fullFiles.length} full, ${thumbFiles.length} thumbs) — ${(imageBytes / 1024).toFixed(1)} KB (${(imageBytes / (1024 * 1024)).toFixed(2)} MB)`,
    );
    console.log(`Total ${TARGET_LABEL}/ size: ${(totalTargetBytes / 1024).toFixed(1)} KB (${(totalTargetBytes / (1024 * 1024)).toFixed(2)} MB)`);

    if (fullFiles.length !== 18 || thumbFiles.length !== 18) {
      warnings.push(`Expected 18 full + 18 thumb derivatives in ${TARGET_LABEL}/images, found ${fullFiles.length} full + ${thumbFiles.length} thumbs.`);
    }

    for (const fullFile of fullFiles) {
      const size = fs.statSync(fullFile).size;
      if (size > MAX_FULL_WARN_BYTES) {
        warnings.push(
          `Large full derivative (${(size / 1024).toFixed(0)} KB > ${(MAX_FULL_WARN_BYTES / 1024).toFixed(0)} KB): ${path.relative(TARGET_DIR, fullFile).replace(/\\/g, '/')}`,
        );
      }
    }
    for (const thumbFile of thumbFiles) {
      const size = fs.statSync(thumbFile).size;
      if (size > MAX_THUMB_WARN_BYTES) {
        warnings.push(
          `Large thumbnail derivative (${(size / 1024).toFixed(0)} KB > ${(MAX_THUMB_WARN_BYTES / 1024).toFixed(0)} KB): ${path.relative(TARGET_DIR, thumbFile).replace(/\\/g, '/')}`,
        );
      }
    }
  }
}

for (const w of warnings) {
  console.warn(`WARNING: ${w}`);
}

if (errors.length > 0) {
  for (const e of errors) {
    console.error(`ERROR: ${e}`);
  }
  process.exit(1);
}

console.log(`${TARGET_LABEL}/ privacy verification passed: 0 metadata chunks, 0 forbidden files, 0 leaked strings.`);
