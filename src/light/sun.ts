const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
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

function compile(gl: WebGLRenderingContext): WebGLProgram | null {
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

const rgb = (value: string): [number, number, number] => {
  const [r = 0, g = 0, b = 0] = (value.match(/[\d.]+/g) ?? []).map(Number);
  return [r / 255, g / 255, b / 255];
};

/** Draws the sun described by the CSS variables on <body>. Returns a stop function. */
export function startSun(canvas: HTMLCanvasElement): (() => void) | undefined {
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  const program = gl && compile(gl);
  if (!gl || !program) return undefined;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [size, time, radius, haze, sun, field, core] = ["size", "time", "radius", "haze", "sun", "field", "core"].map(at);

  const style = getComputedStyle(document.body);
  const number = (name: string) => Number.parseFloat(style.getPropertyValue(name)) || 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let last = -Infinity;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    // 30 frames a second is plenty for a sunset, and kinder to the battery.
    if (now - last < 32) return;
    last = now;
    const scale = Math.min(devicePixelRatio, 1.5);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(size!, width, height);
    gl.uniform1f(time!, still.matches ? 0 : (now / 1000) % 1000);
    gl.uniform1f(radius!, number("--sun-r"));
    gl.uniform1f(haze!, number("--haze"));
    gl.uniform2f(sun!, number("--sun-x"), number("--sun-y"));
    gl.uniform3f(field!, ...rgb(style.getPropertyValue("--field")));
    gl.uniform3f(core!, ...rgb(style.getPropertyValue("--core")));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const toggle = () => {
    cancelAnimationFrame(frame);
    if (!document.hidden) frame = requestAnimationFrame(draw);
  };
  const lost = () => (canvas.style.display = "none");
  document.addEventListener("visibilitychange", toggle);
  canvas.addEventListener("webglcontextlost", lost);
  toggle();
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", toggle);
    canvas.removeEventListener("webglcontextlost", lost);
  };
}
