import { compile } from "./shader";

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
