---
name: anniversary-storytelling
description: Designs the emotional narrative, scene sequence, automatic short-film arc, anniversary copy and visual storytelling for the family's 35th-anniversary web experience. Use when planning or revising the story, scene captions, dedications, opening and finale.
---

# Anniversary Storytelling

## Objective
Create a coherent, automatic **cinematic short-film** emotional arc using only facts and memories supported by the supplied photographs or user-provided context.

## Workflow
1. Read `docs/PROJECT_BRIEF.md` and `docs/cinematic-storyboard.md` (source of truth for H08).
2. Review `docs/photo-inventory.md` before assigning scenes or a sequence.
3. Structure the experience as an automatic ~95-second commemorative story (opening `35` sculpture → emerging album → thematic scenes → `35` reunion finale + letter). Do **not** require a waiting portada or manual CTA button to start.
4. Keep the story understandable even when image capture dates are unknown.
5. Write short, sincere Spanish copy from Fabio's perspective to his parents, grounded in what is actually visible (e.g. `foto-08` cake `"32"` as a visual bridge to `"35"`, never as a capture date).
6. Centralize copy in editable content files (`src/content/story.ts`, `src/content/anniversary.ts`, `src/content/photos.ts`); never bury copy in components or the 3D engine.
7. Mark unconfirmed details as editable or omit them.

## Narrative principles
- The 35th anniversary is the occasion, not proof that the photo set documents all 35 years.
- Never invent the couple's meeting story, wedding date, number of children, names, places, hardships or milestones.
- Avoid a false chronological timeline.
- Do not imply a photo belongs to a specific year unless its capture date is verified or confirmed by the user.
- Avoid clichés, exaggerated romance slogans, and long paragraphs. Let the photographs and pacing carry the emotion.
- End in a calm `completed` state (no auto-restart loop) offering replay and optional calm manual exploration of the photos.

## Canonical H08 Arc
1. **Escena 1 — El número que lo celebra todo** (0–7 s): sculptural `35` emerging from warm particles.
2. **Escena 2 — El álbum cobra vida** (7–18 s): `foto-03` protagonist approaches while layered planes emerge.
3. **Escena 3 — Celebraciones y momentos compartidos** (18–33 s): `foto-03`, `foto-01`, `foto-08` (`32` → `35` visual bridge), `foto-14`.
4. **Escena 4 — Lugares y horizontes** (33–49 s): `foto-09`, `foto-04`, `foto-02`, `foto-06`, `foto-15`.
5. **Escena 5 — Los pequeños momentos también cuentan** (49–64 s): `foto-07`, `foto-17`, `foto-05`, `foto-10`.
6. **Escena 6 — Un rato más junto al agua** (64–78 s): `foto-18`, `foto-16`, `foto-12`, `foto-11`, `foto-13`.
7. **Escena 7 — La historia continúa** (78–95 s): all 18 photos arranged around the sculptural `35`, finale dedication, editable letter, replay & optional gallery exploration.

## Output checklist
- Storyboard with scene durations, photos, camera direction, transitions and exact copy.
- Every sentence is editable in `src/content/`.
- No invented facts, dates, labels or identities.
- No waiting portada or mandatory click required to start the story.
