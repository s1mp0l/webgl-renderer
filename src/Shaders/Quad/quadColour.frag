#version 300 es
precision highp float;


uniform sampler2D gQuadTexture;
uniform vec4 resolution;

layout(location = 0) out vec4 out_Colour;


void main(void) {
  vec2 uv = gl_FragCoord.xy / resolution.xy;

  out_Colour = texture(gQuadTexture, uv);
}
