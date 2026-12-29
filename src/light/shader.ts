/** The sun itself. The website and the iPhone app draw the same one. */
export const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

export const FRAGMENT = `
precision highp float;
uniform vec2 size; uniform float time, radius, haze; uniform vec2 sun; uniform vec3 field, core;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float unit = min(size.x, size.y);
  vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 d = (at - sun * size) / unit;
  // Hot air: like a mirage, each row slides sideways, more the lower it is, in waves that rise.
  float low = smoothstep(-0.5 * radius, radius, d.y);
  float wave = sin(d.y * 120.0 + time * 2.6) + 0.6 * sin(d.y * 71.0 + time * 1.9);
  d.x += haze * low * low * 0.016 * wave;
  float r = length(d) / radius;
  float disc = 1.0 - smoothstep(0.99, 1.01, r);
  float glow = exp(-max(r - 1.0, 0.0) * 2.4) * 0.5;
  vec3 color = mix(field, core, max(disc, glow));
  gl_FragColor = vec4(color + (hash(gl_FragCoord.xy) - 0.5) / 90.0, 1.0);
}`;

/** Returns null when the device can't run it. */
export function compile(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}
