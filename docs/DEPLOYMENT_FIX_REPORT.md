# H07 — Informe de corrección y validación de despliegue en GitHub Pages

> Repositorio: `https://github.com/FABIOS77/regalo`  
> Rama: `main`  
> URL esperada: `https://fabios77.github.io/regalo/`  
> Estado: **Corrección aplicada y validada localmente; despliegue en GitHub Pages PENDIENTE de push, configuración manual y ejecución exitosa del workflow.**

---

## 1. Causa raíz

Se identificaron dos causas concurrentes que explican tanto el fallo de `Deploy to GitHub Pages #1` como el error 404 sobre `/src/main.tsx`:

1. **Permiso faltante en el job `build` de `.github/workflows/deploy.yml`:** el archivo definía `permissions: contents: read` únicamente a nivel global y no declaraba `pages: read` en el job `build`. Al ejecutarse `actions/configure-pages@v5`, el `GITHUB_TOKEN` de ese job no tenía acceso a los metadatos de GitHub Pages y devolvió `Resource not accessible by integration`.
2. **Fuente de publicación aún configurada desde rama (`pages-build-deployment`):** al no estar seleccionada la opción **GitHub Actions** en **Settings → Pages → Build and deployment → Source**, GitHub ejecutó el despliegue automático legado (`pages-build-deployment`), publicando la raíz de `main` sin compilar. Por esa razón se sirvió el `index.html` fuente con `<script type="module" src="/src/main.tsx"></script>`, que no existe como archivo compilado en el navegador y devuelve **404**.

---

## 2. Cambios efectuados

- **Único archivo de infraestructura modificado:** [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml)
  - Se agregó el bloque `permissions` explícito al job `build`:
    ```yaml
    permissions:
      contents: read
      pages: read
    ```
  - Se conservaron sin cambios:
    - Permisos globales (`contents: read`).
    - Permisos del job `deploy` (`contents: read`, `pages: write`, `id-token: write`).
    - `actions/upload-pages-artifact@v3` con `path: './dist'`.
    - `actions/deploy-pages@v4` desplegando el artefacto subido por `build`.
- **Verificación de restricciones (sin cambios):**
  - `vite.config.ts`: conserva `base: '/regalo/'`.
  - `index.html` fuente: conserva `<script type="module" src="/src/main.tsx"></script>` intacto (Vite lo transforma al compilar).
  - No se introdujo rama `gh-pages` ni segunda estrategia de despliegue.
  - No se modificaron fotografías, textos, estilos, escenas Three.js, audio ni animaciones.
  - No se modificó la configuración de GitHub Pages mediante APIs ni permisos de cuenta.

### Diff exacto de `.github/workflows/deploy.yml`
```diff
 jobs:
   build:
     runs-on: ubuntu-latest
+    permissions:
+      contents: read
+      pages: read
     steps:
```

---

## 3. Resultado de cada validación

Todas las validaciones se ejecutaron localmente en la raíz del proyecto (`main`):

| Validación | Resultado | Detalle comprobado |
| --- | --- | --- |
| `npm ci` | **OK** (`exit 0`) | `43` paquetes instalados, `0` vulnerabilidades reportadas (`16s`). |
| `npm run typecheck` | **OK** (`exit 0`) | `tsc -b --noEmit` sin errores. |
| `npm run photos:verify` | **OK** (`exit 0`) | `36` imágenes en `public/images/` (`18` full + `18` thumbs, `3.35 MB`), `public/` total `3.36 MB`, `0` chunks de metadatos, `0` archivos prohibidos, `0` cadenas filtradas. |
| `npm run build` | **OK** (`exit 0`) | Vite `8.4.5` compiló `2268` módulos en `724 ms`. |
| `node scripts/verify-public-assets.mjs --dist` | **OK** (`exit 0`) | `36` imágenes en `dist/images/` (`18` full + `18` thumbs, `3.35 MB`), `dist/` total `4.50 MB`, `0` chunks de metadatos, `0` archivos prohibidos, `0` cadenas filtradas. |

### Verificación de `dist/index.html` y recursos compilados
- `dist/index.html` contiene referencias compiladas a `/regalo/assets/` (`True`).
- `dist/index.html` **no** solicita `/src/main.tsx` (`False`).
- `index.html` fuente **sí** conserva `/src/main.tsx` (`True`).
- `vite.config.ts` **sí** conserva `base: '/regalo/'` (`True`).
- Todas las referencias en `dist/index.html` existen en `dist/` (`0` faltantes):
  - `/regalo/favicon.svg` → OK
  - `/regalo/assets/index-SBvVuFl3.js` → OK
  - `/regalo/assets/react-C3c38EsY.js` → OK
  - `/regalo/assets/gsap-BC-tJYOx.js` → OK
  - `/regalo/assets/three-0dfw8X9m.js` → OK
  - `/regalo/assets/index-CcW5q51w.css` → OK
- Otros recursos en `dist/`: `18` WebP en `dist/images/full/`, `18` WebP en `dist/images/thumbs/`, `6` fuentes `.woff2` locales en `dist/assets/`, `dist/favicon.svg` y `dist/audio/README.md`.

---

## 4. Permisos finales de `.github/workflows/deploy.yml`

| Alcance | Permisos declarados |
| --- | --- |
| Nivel workflow (raíz) | `contents: read` |
| Job `build` | `contents: read`, `pages: read` |
| Job `deploy` | `contents: read`, `pages: write`, `id-token: write` |

- `actions/upload-pages-artifact@v3`: `path: './dist'` (verificado).
- `actions/deploy-pages@v4`: despliega el artefacto de `build` en el environment `github-pages` (verificado).

---

## 5. Estado de publicación

- **Estado real actual:** **PENDIENTE (aún NO reparado en producción).**
- Los cambios locales (`.github/workflows/deploy.yml` y este informe) **no han sido subidos todavía a `origin/main`**, y no se ha confirmado una ejecución exitosa de `Deploy to GitHub Pages` ni la respuesta real en `https://fabios77.github.io/regalo/`.
- No se afirma que GitHub Pages esté reparado hasta completar los pasos manuales de la sección 6 y verificar el sitio publicado.

---

## 6. Pasos manuales pendientes para el propietario del repositorio

1. **Subir la corrección a `main`:**
   ```powershell
   git add .github/workflows/deploy.yml docs/DEPLOYMENT_FIX_REPORT.md
   git commit -m "fix(ci): agregar pages:read al job build para GitHub Pages"
   git push origin main
   ```
2. **Cambiar la fuente de GitHub Pages (manual, obligatorio para detener `pages-build-deployment`):**
   - Ir a `https://github.com/FABIOS77/regalo/settings/pages` (**Settings → Pages**).
   - En **Build and deployment → Source**, cambiar de **Deploy from a branch** a **GitHub Actions**.
3. **Ejecutar y verificar el workflow:**
   - Abrir `https://github.com/FABIOS77/regalo/actions`.
   - Esperar a que termine en verde la ejecución **`Deploy to GitHub Pages`** (o lanzarla manualmente con **Re-run all jobs** / **Run workflow** después del paso 2).
   - Confirmar que el job `build` completa `actions/configure-pages@v5` y `actions/upload-pages-artifact@v3`, y que `deploy` completa `actions/deploy-pages@v4`.
   - *(Solo si `actions/configure-pages@v5` volviera a devolver `Resource not accessible by integration` tras el paso 2: revisar **Settings → Actions → General → Workflow permissions** y comprobar el alcance permitido al `GITHUB_TOKEN` para el repositorio.)*
4. **Validar la URL publicada `https://fabios77.github.io/regalo/`:**
   - Abrir la página con recarga limpia (`Ctrl+Shift+R`) y DevTools → Network.
   - Confirmar que **no** haya solicitud a `/src/main.tsx`, que todos los recursos (`/regalo/assets/*`, `/regalo/images/*`, `/regalo/favicon.svg`) respondan `200`, y que no existan errores en consola.
