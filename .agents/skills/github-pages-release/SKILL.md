---
name: github-pages-release
description: Prepares, validates and documents a Vite static site deployment to GitHub Pages, including repository subpath configuration, GitHub Actions and publication safety checks.
---

# GitHub Pages Release

## Before changing Git configuration
1. Inspect `git status`, remotes, current branch, default remote branch and existing workflows.
2. Preserve all user work and existing repository configuration.
3. Confirm the destination is `FABIOS77/regalo` before changing remotes.

## Vite project-site configuration
- Set Vite `base` to `/regalo/` for `https://FABIOS77.github.io/regalo/`.
- Ensure app asset URLs, images, audio, fonts and favicon work under that path.
- Avoid root-absolute asset paths that bypass the Vite base configuration.

## Build and deployment
- Use the currently recommended GitHub Actions workflow for building and deploying Vite to Pages.
- Use least-privilege workflow permissions and the official Pages artifact/deployment actions.
- Validate the production build and preview before publication.
- Inspect the built output for missing or unexpectedly included files.
- Document the Pages setting (Settings → Pages → GitHub Actions).

## Privacy gate
GitHub Pages content is publicly accessible even when the repository itself is private. A client-side password overlay is not access control for files included in the static output.

Before any push or first deployment:
- list all public photo derivatives and total asset size;
- verify that public derivatives have no EXIF/XMP/IPTC/GPS metadata;
- ensure originals, contact sheets with private data, source dumps and local-only reports are not accidentally published;
- show the user the publication/privacy report and wait for explicit approval.

Never place tokens, access keys or secrets in the repository. Never claim deployment succeeded until GitHub Actions and the published URL have been verified.
