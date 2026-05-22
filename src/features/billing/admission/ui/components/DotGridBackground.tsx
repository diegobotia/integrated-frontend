"use client";

import { useEffect, useRef } from "react";

export function DotGridBackground() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -999, y: -999 });
  const animMouse = useRef({ x: -999, y: -999 });

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return;

    const frameEl = frame;
    const canvasEl = canvas;
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;
    const context = ctx;

    const GAP = 22;
    const DOT_R = 1.8;
    const RADIUS = 104;
    let raf = 0;
    let dpr = Math.max(window.devicePixelRatio || 1, 1);

    function resizeCanvas() {
      const rect = frameEl.getBoundingClientRect();
      dpr = Math.max(window.devicePixelRatio || 1, 1);
      canvasEl.width = Math.max(Math.floor(rect.width * dpr), 1);
      canvasEl.height = Math.max(Math.floor(rect.height * dpr), 1);
      canvasEl.style.width = `${Math.floor(rect.width)}px`;
      canvasEl.style.height = `${Math.floor(rect.height)}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const width = canvasEl.width / dpr;
      const height = canvasEl.height / dpr;
      animMouse.current.x += (mouse.current.x - animMouse.current.x) * 0.1;
      animMouse.current.y += (mouse.current.y - animMouse.current.y) * 0.1;
      context.clearRect(0, 0, width, height);

      for (let x = GAP / 2; x < width; x += GAP) {
        for (let y = GAP / 2; y < height; y += GAP) {
          const dist = Math.hypot(x - animMouse.current.x, y - animMouse.current.y);
          if (dist < RADIUS) {
            context.beginPath();
            context.arc(x, y, DOT_R, 0, Math.PI * 3);
            context.fillStyle = "rgba(3, 14, 36, 0.92)";
            context.fill();

            context.beginPath();
            context.arc(x, y, DOT_R, 0, Math.PI * 2);
            context.fillStyle = `rgb(3, 14, 36)`;
          } else {
            context.beginPath();
            context.arc(x, y, DOT_R, 0, Math.PI * 2);
            context.fillStyle = "rgba(111, 119, 134, 0.92)";
          }
          context.fill();
        }
      }

      raf = window.requestAnimationFrame(draw);
    }

    function handlePointerMove(event: PointerEvent) {
      const rect = frameEl.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (inside) {
        mouse.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      } else {
        mouse.current = { x: -999, y: -999 };
      }
    }

    function handleWindowBlur() {
      mouse.current = { x: -999, y: -999 };
    }

    const resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(frameEl);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("blur", handleWindowBlur);

    resizeCanvas();
    draw();

    return () => {
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, []);

  return (
    <div ref={frameRef} className="absolute inset-0 -z-10 overflow-hidden rounded-[2rem]" aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full opacity-100" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.58),rgba(248,250,252,0.72)_46%,rgba(241,245,249,0.88))]" />
      <div className="absolute left-1/2 top-0 h-px w-[70%] -translate-x-1/2 bg-gradient-to-r from-transparent via-sky-200 to-transparent" />
      <div className="absolute -right-20 top-8 h-40 w-40 rounded-full bg-sky-300/16 blur-3xl" />
      <div className="absolute bottom-8 left-0 h-44 w-44 rounded-full bg-sky-400/10 blur-3xl" />
    </div>
  );
}
