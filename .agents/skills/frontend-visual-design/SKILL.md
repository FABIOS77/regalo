---
name: frontend-visual-design
description: Creates polished, responsive, editorial frontend interfaces with strong art direction, typography, layout, interaction hierarchy and visual consistency. Use when implementing or reviewing the anniversary website UI.
---

# Frontend Visual Design

## Design goal
Deliver an original, premium-feeling anniversary experience. Avoid generic dashboard layouts, template-looking cards, excessive gradients, noisy glassmorphism or random decorative elements.

## Workflow
1. Read the brief and inspect the actual photographs before choosing image crops and color balance.
2. Define design tokens for color, typography, spacing, radii, shadows, layering and motion.
3. Create the opening screen and the key photo experience before polishing secondary details.
4. Ensure the same design language carries through intro, gallery, modal, audio controls and finale.
5. Review mobile and desktop separately; do not merely shrink the desktop layout.

## Visual direction
- Editorial, cinematic, intimate and timeless.
- Warm champagne/gold accents on a restrained dark background, balanced by ivory text and warm neutrals.
- Elegant serif display type paired with a highly readable sans-serif.
- Strong typography scale, generous negative space and clear visual focus.
- Photos are the visual heroes; decorative effects remain subtle.
- Use depth, light and controlled parallax to add dimension, not to obscure content.
- Avoid rapid spinning, cluttered particles, excessive glow and hard-to-read thin text.

## Implementation standards
- Use semantic HTML and reusable components.
- Keep copy and photo metadata outside presentational components.
- Use CSS variables/tokens rather than scattered one-off values.
- Use responsive units and container-aware layouts.
- Provide visible hover, focus, active, disabled and loading states.
- Ensure button labels describe their action.
- Do not put important text inside generated images or the WebGL canvas.

## Review questions
- Is the first screen emotionally clear in five seconds?
- Is one photograph or one message always the focus?
- Do the transitions feel intentional and smooth?
- Is the experience still beautiful on a 360px-wide phone?
- Can the user understand and navigate everything without 3D, hover or sound?
