---
name: frontend-visual-design
description: Creates polished, responsive, editorial frontend interfaces with strong art direction, typography, layout, interaction hierarchy and visual consistency. Use when implementing or reviewing the anniversary cinematic experience and optional gallery UI.
---

# Frontend Visual Design

## Design goal
Deliver an original, cinema-grade anniversary short-film experience. Avoid generic dashboard layouts, template-looking cards, excessive gradients, noisy glassmorphism or random decorative elements.

## Workflow
1. Read the brief, `docs/cinematic-storyboard.md`, and inspect the actual photographs before choosing framing and color balance.
2. Define design tokens for color, typography, spacing, radii, shadows, layering and motion.
3. Design the full-bleed cinematic stage, minimal player HUD, subtitle hierarchy, and completion letter before polishing the secondary manual gallery.
4. Ensure the same design language carries through the automatic short film, completion screen, audio controls, manual gallery, and modal viewer.
5. Review mobile and desktop separately; do not merely shrink the desktop layout.

## Visual direction
- Cinematic, intimate, editorial, warm and timeless.
- Warm champagne/gold accents (restrained, ≤ 8% of viewport) on a midnight-navy/warm-graphite backdrop, balanced by ivory text and warm neutrals.
- Elegant serif display type paired with a highly readable sans-serif (self-hosted local fonts).
- Generous negative space, subtle vignettes, legible subtitles over scrims, and clear visual focus.
- Photos are the visual heroes; decorative effects remain subtle and never obscure faces.
- Avoid rapid spinning, cluttered particles, excessive glow and hard-to-read thin text.

## Implementation standards
- Use semantic HTML and reusable components.
- Keep copy, storyboard cues and photo metadata outside presentational components.
- Use CSS variables/tokens rather than scattered one-off values.
- Use responsive units, safe-area insets and container-aware layouts.
- Provide visible hover, focus, active, disabled and loading states.
- Ensure button labels describe their action clearly.
- Keep important narrative text in HTML overlays rather than baked into images or WebGL bitmaps.

## Review questions
- Does the very first second feel like the start of a lovingly crafted short film?
- Is one photograph or one message clearly in focus at every beat?
- Do transitions feel intentional, smooth and emotionally paced?
- Does the film frame cleanly on both a 360px portrait phone and a 1440px widescreen monitor?
- Can the viewer pause, read, skip to the letter, replay, or explore manually without 3D, hover or sound?
