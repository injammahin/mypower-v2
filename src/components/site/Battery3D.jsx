import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ProductArt } from "./ProductArt";

/**
 * The 3D battery. three.js loads after the page, and the product photo stands in until it is ready.
 * `spin` lets each model turn into place when it appears. Without WebGL the photo simply stays. `ref.current.set({...})` moves it, and `drag` lets a visitor turn it.
 */
export function Battery3D({ ref, pack, art, start, drag = false, onFrame, onReady, className, label, photoClass, spin = 0, calm = false }) {
  const canvas = useRef(null);
  const api = useRef(null);
  const wanted = useRef({ ...start });
  const frame = useRef(onFrame);
  frame.current = onFrame;
  const [ready, setReady] = useState(false);

  useImperativeHandle(ref, () => ({
    set: (next) => {
      Object.assign(wanted.current, next);
      api.current?.set(next, calm);
    },
    get: () => wanted.current,
  }));

  useEffect(() => {
    let dead = false;
    let watch;
    import("@/three/battery")
      .then(({ createBattery }) => {
        if (dead) return;
        // A new model draws over the last picture of the old one, so nothing blinks.
        const turned = !calm && spin ? { ...wanted.current, ...start, yaw: (start?.yaw ?? -0.45) - spin } : { ...wanted.current, ...start };
        api.current = createBattery(canvas.current, { pack, start: turned, smooth: calm ? 0 : 9, onFrame: (points, now) => frame.current?.(points, now) });
        watch = new ResizeObserver(() => api.current?.resize());
        watch.observe(canvas.current);
        setReady(true);
        if (spin) {
          Object.assign(wanted.current, start);
          api.current.set(start);
        }
        onReady?.();
      })
      .catch(() => {}); // no WebGL: keep the photo
    return () => {
      dead = true;
      watch?.disconnect();
      api.current?.dispose();
      api.current = null;
    };
  }, [pack, calm]); // eslint-disable-line react-hooks/exhaustive-deps

  const from = useRef(null);
  const turn = drag && {
    onPointerDown: (e) => {
      from.current = { x: e.clientX, y: e.clientY, yaw: wanted.current.yaw ?? -0.45, pitch: wanted.current.pitch ?? 0.36 };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e) => {
      const f = from.current;
      if (!f) return;
      const next = { yaw: f.yaw + (e.clientX - f.x) * 0.008 };
      if (e.pointerType === "mouse") next.pitch = Math.min(1.2, Math.max(0.06, f.pitch + (e.clientY - f.y) * 0.005));
      Object.assign(wanted.current, next);
      api.current?.set(next);
    },
    onPointerUp: () => (from.current = null),
    onPointerCancel: () => (from.current = null),
    onKeyDown: (e) => {
      const by = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key];
      if (!by) return;
      e.preventDefault();
      const yaw = (wanted.current.yaw ?? -0.45) + by;
      wanted.current.yaw = yaw;
      api.current?.set({ yaw });
    },
    tabIndex: 0,
  };

  return (
    <div className={cn("relative", className)}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        {...turn}
        className={cn("absolute inset-0 size-full transition-opacity duration-500", drag && "cursor-grab touch-pan-y active:cursor-grabbing", !ready && "opacity-0")}
      />
      {!ready && (
        <span className={cn("pointer-events-none absolute inset-0 grid place-items-center", photoClass)}>
          <ProductArt art={art} loading="eager" sizes="(min-width: 1024px) 60vw, 92vw" className="p-[9%]" />
        </span>
      )}
    </div>
  );
}
