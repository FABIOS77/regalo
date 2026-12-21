---
name: memory-photo-curation
description: Audits family-photo folders, extracts EXIF/XMP/IPTC metadata, distinguishes capture dates from transfer timestamps, builds visual inventories and creates privacy-safe optimized image derivatives. Use before arranging, dating or publishing the anniversary photos.
---

# Memory Photo Curation

## Objective
Create a trustworthy, editable catalogue of the supplied photos without altering originals or exposing private metadata.

## Workflow
1. Locate the user-provided photo directory. Do not assume the path.
2. Inventory every file: filename, format, pixel dimensions, orientation, file size and duplicate candidates.
3. Extract available EXIF/XMP/IPTC metadata with ExifTool where available. Record the exact tag used for every date.
4. Distinguish capture-time metadata from filesystem/import information.
5. Produce a contact sheet and a human-readable `docs/photo-inventory.md`.
6. Assign visual categories only after examining each image. Use neutral descriptions; do not identify people or infer sensitive characteristics.
7. Generate optimized WebP copies for the website. Preserve originals unchanged and outside the public output directory.
8. Strip EXIF/XMP/IPTC and GPS metadata from every generated public image. Verify the derivatives after conversion.
9. Build an editable photo manifest with provenance and confidence state.

## Date reliability rules

### Potentially reliable capture metadata
- EXIF `DateTimeOriginal`.
- EXIF `OffsetTimeOriginal` / subsecond metadata when present, to preserve timezone context.
- Consistent XMP/IPTC creation-date fields, if they clearly represent capture/creation rather than later editing.

### Not proof of capture date by itself
- `FileModifyDate`, `FileCreateDate`, filesystem timestamps.
- WhatsApp-generated filenames or message/export timestamps.
- Date copied to a phone, downloaded, extracted from an archive or imported to a photo library.
- A visual guess based on clothing, apparent age, location or image quality.

When uncertain, set the date status to `unknown` or `needs-review`. Never replace uncertainty with a guessed year.

## Manifest guidance
Use explicit fields such as:
- `dateStatus: 'verified' | 'approximate' | 'unknown' | 'needs-review'`
- `dateSource`: the EXIF/XMP/IPTC tag or user confirmation, when available
- `dateLabel`: optional user-facing label, omitted when unknown
- `category`, `caption`, `alt`, `sortOrder`

Keep provenance separate from display copy. Unknown dates do not prevent thematic ordering.

## Privacy and safety
- Never edit, move, rename or delete original photos.
- Never upload originals or metadata to online image services.
- Do not publish GPS coordinates, device serials, camera owner names or other private metadata.
- Generate public WebP derivatives with metadata removed and verify the result.
- Do not include raw EXIF dumps in public assets or public documentation.
- Provide a clear report of which files become public before the first deployment.
