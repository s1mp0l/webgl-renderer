# WebGL Renderer

A from-scratch WebGL2 renderer in TypeScript that implements **light pre-pass (deferred) lighting** with normal mapping, point and directional lights, and OBJ model loading. The included demo renders a lit donut model with orbiting lights.

## Features

- WebGL2 renderer with a three-stage light pre-pass pipeline
- Point and directional lights, rendered into a light accumulation buffer
- Normal mapping (albedo + normal textures)
- Float render targets (uses the float-texture WebGL extension)
- Wavefront OBJ loader
- Perspective and orthographic cameras
- Small scene API: meshes, mesh instances, shaders, textures, lights

## Architecture

`Renderer` (`src/Objects/Renderer/Renderer.ts`) owns the GL context and framebuffers and draws each frame in these passes:

1. **Z-prepass + normals**: geometry is rendered into an FBO with depth and view-space normals.
2. **Light buffer**: each light is drawn with a screen-space footprint and accumulates lighting from the normal/depth buffers.
3. **Colour pass**: geometry is drawn again, combining albedo with the light buffer, then presented to the screen.

Layout:

- `src/Objects/Renderer/` - renderer, FBOs, passes
- `src/Objects/Geometry/` - `Mesh`, `MeshInstance`, `Box`, `Quad`
- `src/Objects/Lights/` - `Light`, `PointLight`, `DirectionalLight`
- `src/Objects/Camera/` - perspective / orthographic cameras
- `src/Objects/Shader/`, `src/Shaders/` - shader wrappers and GLSL sources (`*.vert` / `*.frag`)
- `src/Objects/Model/`, `src/Loaders/OBJLoader.ts` - model loading
- `src/Objects/Demo/DonutDemo.ts` - the demo started from `src/main.ts` (`LightPrepassDemo.ts` is an older box-scene demo)
- `assets/` - OBJ model and rock / cobble textures

## Tech stack

TypeScript, WebGL2, GLSL, [gl-matrix](https://glmatrix.net/), Vite, yarn.

## Run locally

Requires Node.js and yarn.

```bash
yarn            # install dependencies
yarn dev        # dev server at http://localhost:3000
yarn build      # type-check (tsc) and build to dist/
yarn preview    # preview the production build
```

## Status

Working prototype / learning project. No live demo is deployed.

## License

MIT
