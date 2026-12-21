---
name: accessibility-performance
description: Audits and improves accessibility, responsive behavior, autoplay handling, reduced-motion support, WebGL fallback, image/audio loading, browser compatibility and runtime performance for the cinematic anniversary short film and optional gallery.
---

# Accessibility and Performance

## Accessibility checks
- Semantic landmarks and logical heading order.
- Keyboard access to every player control (Play/Pause, Music, Progress seek/scrubber, Skip to ending, Replay, Explore gallery) and modal; visible focus rings.
- Useful `alt` text for meaningful images; decorative WebGL canvas hidden from screen readers (`aria-hidden="true"`).
- Readable subtitles with sufficient contrast (`>= 4.5:1`) over dark scrims on every phone and desktop size.
- Photo viewer (in manual exploration mode) supports `Escape`, focus trap, `inert` background, and return focus.
- Never require hover, drag, 3D or sound to follow the full story.
- Respect `prefers-reduced-motion`: provide a calm, non-dizzying sequence (fade/dissolve pacing, minimal motion) with easy pause and reading time.
- Pause animations automatically when the tab is hidden (`visibilitychange`).
- No infinite auto-restart loop; stop on `completed` with explicit replay button.

## Responsive checks
Verify at `360`, `390`, `768`, `1280` and `1440` CSS pixels, plus mobile landscape (e.g. `844x390`).

Check for horizontal overflow, clipped faces/frames, overlapping subtitles or player controls, touch targets `>= 44px`, extreme aspect ratios (`foto-10`, `foto-11`, `foto-12`), and low-res `foto-14` framing.

## Performance checks
- Optimize images and strip metadata from public derivatives (`npm run photos:verify`).
- Preload `foto-03` hero first; load remaining textures progressively with a bounded GPU texture cache.
- Limit DPR, particle count and avoid unnecessary post-processing.
- Clean up listeners, timers, GSAP timelines, audio elements and GPU objects on teardown/replay.
- Avoid layout shifts and external CDN font/script requests.

## Failure-mode checks
- WebGL unavailable or context lost: play a smooth 2D cinematic sequence using HTML/CSS/GSAP with the same storyboard and copy.
- Reduced motion: calm dissolve sequence with full legibility.
- Audio missing or autoplay blocked: never pause or break the film; keep a quiet control to enable sound (if audio exists) with zero technical error messages.
- Image load error: deliberate fallback without silently swapping another photo.

## Browser QA
Capture and inspect real screenshots for opening `35` scene, early emerging photos, chapter transitions, `foto-08` (`32`→`35`) beat, finale, completed letter, replay state, mobile viewports, console errors, and network requests. Report only tests actually performed.
