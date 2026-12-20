# glb-viewer

A fast, dependency-light viewer for glTF 2.0 3D models (`.glb` and `.gltf`), running entirely in the browser.

**Live demo:** https://hexjasur.github.io/3d-viewer/

![glb-viewer showing the Avocado sample model with its stats panel](docs/screenshot-avocado.png)

Try the **Avocado** sample from the *Samples* tab. It shows the stats panel, PBR materials and orbit controls.

- Drop a file, paste a URL, or pick a sample model
- Inspect stats: meshes, triangles, vertices, materials, textures, nodes, bounding box
- Orbit, zoom and pan with damping; fit-to-view; optional auto-rotate
- Wireframe, floor grid, three background tones, and several lighting presets
- Play, pause and scrub animation clips at variable speed
- Export the current view as a PNG
- Local files never leave the browser; they are read through object URLs

## Stack

- [React 19](https://react.dev) and [Vite](https://vite.dev)
- [three.js](https://threejs.org) through [React Three Fiber](https://r3f.docs.pmnd.rs) and [Drei](https://drei.docs.pmnd.rs)
- TypeScript in strict mode
- No UI framework; styling is plain CSS with theme tokens

## Getting started

Requires a current Node.js LTS release.

```bash
npm install
npm run dev        # start the dev server
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
```

## Usage

- **Local file:** drag a `.glb` or `.gltf` onto the drop zone (or anywhere on the viewer), or click to browse.
- **From URL:** paste an `https://` link to a model. The host must send CORS headers for the file to load.
- **Shareable links:** open `/?model=https://example.com/model.glb` to load a model on startup.

### Keyboard shortcuts

| Key     | Action             |
| ------- | ------------------ |
| `F`     | Fit model to view  |
| `W`     | Toggle wireframe   |
| `Space` | Play / pause clip  |

## Notes and limitations

- Draco and Meshopt compressed geometry is decoded. KTX2 (Basis) textures are not handled.
- A `.gltf` file that references external `.bin` or texture files cannot be opened from a single drop. Use a `.glb`, or a `.gltf` with embedded data URIs.
- Lighting presets are fetched from a CDN. If that is blocked, the viewer falls back to its built-in lights.

## Project layout

```
src/
  App.tsx                 app state, loading sources, shortcuts, export
  components/
    Landing.tsx           empty state: drop zone, URL form, samples
    Viewer.tsx            canvas, scene, camera controls, error boundary
    SceneModel.tsx        loads a glTF and drives its animation mixer
    Sidebar.tsx           model stats and display / animation controls
  lib/
    stats.ts              scene traversal: counts, bounds, wireframe
    samples.ts            sample model catalogue
    format.ts             number and size formatting
  styles.css              theme tokens (dark and light) and layout
```

## Sample models

Samples come from the [Khronos glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) repository.

## Deploying

The build output in `dist/` is static. Serve it from any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages). For client-side navigation, no rewrites are needed, since the app is a single page at `/`.
