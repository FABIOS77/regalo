---
name: accessibility-performance
description: Audits and improves accessibility, responsive behavior, reduced-motion support, WebGL fallback, image/audio loading, browser compatibility and runtime performance for the anniversary experience.
---

# Accessibility and Performance

## Accessibility checks
- Semantic landmarks and heading order.
- Keyboard access to every action; visible focus rings.
- Useful alt text for meaningful images; decorative canvas/effects hidden from screen readers where equivalent HTML exists.
- Contrast and readable type at phone size.
- Photo viewer supports Escape, focus management and return focus.
- Controls have accessible names and states.
- Do not require hover, drag, color or sound to navigate.
- Respect `prefers-reduced-motion` and avoid motion that cannot be paused when it could distract.

## Responsive checks
Verify at 360, 390, 768, 1280 and 1440 CSS pixels. Test portrait and landscape on at least one phone-sized viewport.

Look for horizontal overflow, clipped photos, overlapping captions, touch targets that are too small, unusable 3D perspective and awkward text wrapping.

## Performance checks
- Optimize images and strip metadata from public derivatives.
- Lazy-load full-size photos and avoid unnecessary eager downloads.
- Limit texture count/resolution, pixel ratio, particles and post-processing.
- Pause animation when hidden or offscreen.
- Clean up listeners, timers, timelines and GPU objects.
- Avoid layout shifts and avoid loading unnecessary remote fonts/scripts.

## Failure-mode checks
- WebGL unavailable or context lost: show a functional 2D gallery.
- Reduced motion: show a low-motion experience.
- Audio file missing or blocked: hide/disable controls gracefully and keep the story usable.
- Image path missing: show a deliberate fallback and report it; never silently substitute a different photo.

## Browser QA
Use Antigravity's browser agent when available. Inspect desktop and mobile screenshots, console errors, failed requests, focus flow, and key interactions. Report only tests actually performed. Fix critical and high-severity defects before delivery.
