---
name: immersive-threejs
description: Plans, implements and optimizes elegant interactive Three.js scenes, 3D photo orbits, particles, camera motion, input handling and graceful rendering fallbacks. Use when creating or modifying the immersive anniversary scene.
---

# Immersive Three.js

## Goal
Build a restrained, real 3D memory environment in which the photographs remain legible and emotionally central.

## Scene design
- Use a controlled elliptical orbit, gentle spiral or layered memory constellation for the photo frames.
- Keep angular velocity low. Do not create an uncontrolled vortex or permanently spin every card at high speed.
- Focus a selected/hero photograph and provide obvious previous/next and open actions.
- Use a small, capped particle field, warm light sources and subtle depth; avoid expensive post-processing unless it has a clear benefit.
- Treat the 3D canvas as a visual layer. Keep accessible controls and image alternatives in regular HTML.

## Engineering workflow
1. Isolate the scene in `src/scene/`; keep application state and content outside the rendering engine.
2. Define clear scene inputs: photo manifest, selected photo, motion preference and interaction callbacks.
3. Load textures progressively and cache responsibly.
4. Use renderer sizing and pixel ratio limits appropriate to the device.
5. Pause work when the page is hidden or the scene is not visible when possible.
6. Clean up event handlers, animation loops, textures, materials, geometries and renderer resources on teardown.
7. Handle WebGL initialization errors and context loss with a graceful 2D fallback.
8. Respect `prefers-reduced-motion` and provide a low-motion path.
9. Test pointer, touch and keyboard alternatives. Drag must never be the only way to navigate.

## Motion guidance
- Use GSAP timelines for choreographed entrance, focus and chapter transitions.
- Keep a single source of truth for selected photo and synchronize HTML and 3D state.
- Prevent overlapping timelines and stale callbacks when users navigate quickly.
- Prefer ease-in-out motion and small parallax ranges.
- Never lock scrolling or trap the user in a long animation.

## Performance review
- Check texture sizes and total decoded image memory.
- Avoid loading every full-resolution image into GPU memory at startup.
- Use thumbnails or resized textures for distant orbit cards; load larger versions on demand.
- Cap DPR (for example 1–1.5 on mobile, adaptive on desktop) and particle count.
- Dispose replaced resources; verify no renderer or texture leak after repeated open/close transitions.
- Do not assume WebGL is available on every device.
