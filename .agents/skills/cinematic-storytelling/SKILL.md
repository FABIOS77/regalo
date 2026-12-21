---
name: cinematic-storytelling
description: Directs automatic web short-film sequences using a single master timeline, scene state machine, synchronized 3D camera choreography, photo pacing, optional audio cues and calm replay/completion states.
---

# Cinematic Storytelling

## Objective
Turn curated family photographs into a cohesive, emotionally paced, automatic web short film — never a generic slideshow, carousel, or chaotic spinning gallery.

## Core Principles
1. **Immediate playback:** Begin the sequence automatically when the page loads (respecting `prefers-reduced-motion` with a calm, readable adaptation).
2. **Single master clock:** Drive every scene, camera move, card reveal, particle shift, progress bar, and subtitle cue from one centralized timeline controller (`loading` → `playing` → `paused` → `ending` → `completed`). Never run competing GSAP timelines.
3. **Readable rhythm:** Give every photograph a clear focal beat and comfortable viewing time. Lower-resolution photos stay at mid distance; extreme aspect ratios preserve their native proportions.
4. **Minimal film chrome:** During playback, keep controls quiet and unobtrusive — play/pause, music mute/play, slim progress bar, and skip to ending. Avoid heavy chapter menus overlapping the film.
5. **Intentional transitions:** Use subtle spatial dollies, layered planes, and occasional brief curved arcs between chapters. Never spin all frames continuously.
6. **Meaningful finale:** Conclude on a serene composition uniting all photographs with the closing dedication and editable letter. Hold the `completed` state with no auto-loop; offer replay and optional calm manual exploration.
7. **Audio grace:** Attempt gentle playback on load; if blocked by autoplay policy or missing, continue silently without stalling the film and show a subtle control to enable sound.
