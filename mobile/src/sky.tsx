import type { Mood } from "@kite/domain/place";
import { compile } from "@kite/light/shader";
import { SKY } from "@kite/light/skies";
import { type ExpoWebGLRenderingContext, GLView } from "expo-gl";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { AppState, StyleSheet, View } from "react-native";
import { useCalm } from "./calm";

type Scene = "home" | "tonight" | "place" | "go" | "page";
type Light = { x: number; y: number; r: number; haze: number; field: number[]; core: number[] };

/** Where the sun sits. It drops as you get closer to leaving. */
const POSITION: Record<Scene, [x: number, y: number, r: number]> = {
  home: [0.8, 0.6, 0.4],
  tonight: [0.62, 0.5, 0.4],
  place: [0.7, 0.56, 0.34],
  go: [0.5, 0.5, 0.56],
  page: [0.9, 0.16, 0.16],
};
const HAZE: Record<Mood | "dusk", number> = { dusk: 0.3, heat: 1, quiet: 0, move: 0.15, work: 0.05, company: 0.5 };

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);

function lightFor(scene: Scene, mood: Mood | "dusk"): Light {
  const [x, y, r] = POSITION[scene];
  return { x, y, r, haze: HAZE[mood], field: rgb(SKY[mood].field), core: rgb(SKY[mood].core) };
}

// One sun for the whole app. Screens point it somewhere; it takes its time getting there.
let target = lightFor("home", "dusk");
let showing: Scene = "home";

export function useSky(scene: Scene, mood: Mood | "dusk" = "dusk") {
  useFocusEffect(
    useCallback(() => {
      showing = scene;
      target = lightFor(scene, mood);
    }, [scene, mood]),
  );
}

/** For lighting a mood while a finger rests on it. A quick tap can report the finger lifting after the next screen opens. */
export function previewSky(mood: Mood | "dusk") {
  if (showing !== "home") return;
  target = lightFor("home", mood);
}

const ease = (from: number, to: number, amount: number) => from + (to - from) * amount;

export function Sky() {
  const calm = useCalm();
  const still = useRef(calm);
  const stop = useRef<() => void>(undefined);
  useEffect(() => {
    still.current = calm;
  }, [calm]);
  useEffect(() => () => stop.current?.(), []);

  const start = (gl: ExpoWebGLRenderingContext) => {
    const program = compile(gl);
    if (!program) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniform = { size: at("size"), time: at("time"), radius: at("radius"), haze: at("haze"), sun: at("sun"), field: at("field"), core: at("core") };

    let now = { ...target };
    let frame = 0;
    let last = 0;
    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      if (time - last < 32 || AppState.currentState !== "active") return;
      const amount = still.current ? 1 : 1 - Math.exp(-Math.min(time - last, 100) / 380);
      last = time;
      const mix = (from: number[], to: number[]) => from.map((value, i) => ease(value, to[i] ?? value, amount));
      now = {
        x: ease(now.x, target.x, amount),
        y: ease(now.y, target.y, amount),
        r: ease(now.r, target.r, amount),
        haze: ease(now.haze, target.haze, amount),
        field: mix(now.field, target.field),
        core: mix(now.core, target.core),
      };
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(uniform.size, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform1f(uniform.time, still.current ? 0 : (time / 1000) % 1000);
      gl.uniform1f(uniform.radius, now.r);
      gl.uniform1f(uniform.haze, now.haze);
      gl.uniform2f(uniform.sun, now.x, now.y);
      gl.uniform3fv(uniform.field, now.field);
      gl.uniform3fv(uniform.core, now.core);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.endFrameEXP();
    };
    frame = requestAnimationFrame(draw);
    stop.current = () => cancelAnimationFrame(frame);
  };

  return (
    <View style={styles.sky} pointerEvents="none" accessibilityElementsHidden aria-hidden>
      <GLView style={StyleSheet.absoluteFill} onContextCreate={start} />
    </View>
  );
}

const styles = StyleSheet.create({ sky: { ...StyleSheet.absoluteFill, backgroundColor: SKY.dusk.field } });
