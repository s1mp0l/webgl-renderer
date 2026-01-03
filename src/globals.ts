// Global variables
export let GL: WebGL2RenderingContext | null = null;

// Function to set the GL context
export function setGLContext(gl: WebGL2RenderingContext): void {
  GL = gl;
}
