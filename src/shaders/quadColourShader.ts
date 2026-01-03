export const QUAD_COLOUR_VS = `#version 300 es
precision highp float;


uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

in vec3 position;
in vec2 uv0;


void main(void) {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;


export const QUAD_COLOUR_FS = `#version 300 es
precision highp float;


uniform sampler2D gQuadTexture;
uniform vec4 resolution;

out vec4 out_FragColour;


void main(void) {
  vec2 uv = gl_FragCoord.xy / resolution.xy;

  out_FragColour = texture(gQuadTexture, uv);
}
`;
