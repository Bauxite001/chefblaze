"use client";

import { useEffect, useRef, type RefObject } from "react";
import { fragment, vertex } from "./flame-shader";

type Props = {
  className?: string;
  /** 0 is out, about 0.5 is a good stove, above 1.6 fills the frame. */
  heat?: number;
  /** 0 burns evenly from side to side, 1 gathers in the middle. */
  focus?: number;
  /** Lets an animation turn the burner up and down. Wins over `heat`. */
  dial?: RefObject<number>;
};

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/**
 * Live fire. Drawn small and scaled up, which suits flames and is kind to phones;
 * it stops completely when it is off screen. Without WebGL a warm glow is left.
 */
export function Flames({ className = "", heat = 0.5, focus = 0, dial }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext("webgl", { premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!el || !gl) return;
    const program = compile(gl);
    if (!program) return;
    el.dataset.lit = "true";
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["u_size", "u_time", "u_heat", "u_focus"].map((n) => [n, gl.getUniformLocation(program, n)]));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frame = 0;
    let visible = false;
    const draw = (now: number) => {
      gl.uniform2f(u.u_size!, el.width, el.height);
      gl.uniform1f(u.u_time!, 20 + now / 1000);
      gl.uniform1f(u.u_heat!, dial?.current ?? heat);
      gl.uniform1f(u.u_focus!, focus);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      frame = visible && !still ? requestAnimationFrame(loop) : 0;
    };
    const size = () => {
      const scale = Math.min(1, 620 / Math.max(el.clientWidth, 1));
      el.width = Math.max(2, Math.round(el.clientWidth * scale));
      el.height = Math.max(2, Math.round(el.clientHeight * scale));
      gl.viewport(0, 0, el.width, el.height);
      if (!frame) draw(0);
    };
    const resize = new ResizeObserver(size);
    resize.observe(el);
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    watch.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      visible = false;
      resize.disconnect();
      watch.disconnect();
    };
  }, [heat, focus, dial]);

  return <canvas ref={canvas} className={`flames ${className}`} aria-hidden="true" />;
}
