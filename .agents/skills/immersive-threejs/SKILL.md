---
name: immersive-threejs
description: Plans, implements and optimizes elegant Three.js scenes for the automatic 3D anniversary short film, including sculptural particle typography, choreographed camera dollies, layered photo planes, progressive textures, lighting shifts and graceful fallbacks.
---

# Immersive Three.js

## Goal
Build a restrained, real 3D cinematic stage in which the 18 photographs and sculptural `35` centerpiece remain crisp, legible, color-faithful and emotionally central.

## Scene design
- Use a single choreographed world hosting a procedural particle/line `35` sculpture (opening & finale) and 18 proportionally framed photo cards arranged across thematic depth zones.
- Drive camera dollies, focal transitions, lighting temperature shifts and particle formations from the single master timeline time `t` (0..duration) — no competing animation loops or permanent uncontrolled spinning.
- Use `MeshBasicMaterial` on photo faces so skin tones and daylight hues stay faithful regardless of scene lights; apply warm/cool lighting shifts to frames, background ambience and particles.
- Allow a brief curved swirl or arc ONLY as an intentional transition between chapters, never as continuous background rotation.
- Treat the 3D canvas as a visual layer (`aria-hidden="true"`). Keep subtitles, player controls, letter, and image alternatives in semantic HTML.

## Engineering workflow
1. Isolate the scene in `src/scene/`; keep React state and content outside the rendering engine.
2. Expose a deterministic render/seek interface (e.g., `setTime(seconds)`, `setMode()`, `updateViewport()`, `dispose()`) driven by the centralized sequence controller.
3. Load the opening hero texture (`foto-03`) immediately; load remaining textures progressively (thumbnails first, capped LRU cache for full-res textures).
4. Cap pixel ratio (e.g., `<= 1.5` mobile, `<= 2` desktop) and particle count for smooth playback.
5. Pause rendering when the tab is hidden (`visibilitychange`) or when the film is paused/settled in `reduced-motion`.
6. Dispose event listeners, animation loops, textures, materials, geometries and renderer resources cleanly on unmount (`forceContextLoss()`).
7. Handle WebGL initialization errors and `webglcontextlost` with a graceful automatic 2D cinematic fallback.
8. Keep `prefers-reduced-motion` calm: low/no camera swing, clean fades, full readability.

## Performance review
- Avoid holding all 18 full-resolution textures in GPU memory simultaneously.
- Use `thumbs` for distant/emerging planes and `full` textures strictly for the active focal beats (capped LRU cache with safe eviction and in-flight deduplication).
- Never use expensive post-processing unless demonstrably necessary; prefer procedural radial sprites, fog, and CSS vignettes.
- Verify no texture leaks or stale callbacks on replay, pause, skip-to-end, or unmount.
