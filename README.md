# WebGL Renderer with TypeScript

A WebGL2 renderer implemented in TypeScript with deferred lighting.

## Features

- WebGL2 rendering pipeline
- Deferred lighting system
- Normal mapping
- Point and directional lights
- TypeScript implementation

## Project Structure

- `src/Objects/` - TypeScript classes for the renderer
- `src/Shaders/` - GLSL shaders as TypeScript string constants
- `assets/` - Textures and other assets

## Development

### Prerequisites

- Node.js (v14 or later recommended)
- yarn

### Setup

Install dependencies:

```bash
yarn
```

### Development Server

Run the development server:

```bash
yarn dev
```

This will start a local development server with hot reloading at http://localhost:3000.

### Production Build

Create a production build:

```bash
yarn build
```

The compiled files will be in the `dist/` directory.

### Preview Production Build

Preview the production build locally:

```bash
yarn preview
```

## License

MIT
