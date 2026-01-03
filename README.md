# WebGL Renderer with TypeScript

A WebGL2 renderer implemented in TypeScript with deferred lighting.

## Features

- WebGL2 rendering pipeline
- Deferred lighting system
- Normal mapping
- Point and directional lights
- TypeScript implementation

## Project Structure

- `src/classes/` - TypeScript classes for the renderer
- `src/shaders/` - GLSL shaders as TypeScript string constants
- `resources/` - Textures and other assets

## Development

### Prerequisites

- Node.js (v14 or later recommended)
- npm or yarn

### Setup

Install dependencies:

```bash
npm install
# or
yarn
```

### Development Server

Run the development server:

```bash
npm run dev
# or
yarn dev
```

This will start a local development server with hot reloading at http://localhost:3000.

### Production Build

Create a production build:

```bash
npm run build
# or
yarn build
```

The compiled files will be in the `dist/` directory.

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
# or
yarn preview
```

## License

MIT
