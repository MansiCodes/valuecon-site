import { useEffect, useRef, useState, type PointerEvent as REPointerEvent } from "react";

function wrapIndex(i: number, count: number) {
  return ((i % count) + count) % count;
}

function wrapFloat(v: number, count: number) {
  return ((v % count) + count) % count;
}

/** Continuous coverflow: smooth auto-drift, drag/touch scrub, snaps to middle. */
export function useCylinderDrag(count: number, msPerSlide = 4500, enabled = true) {
  const [progress, setProgress] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  const progressRef = useRef(0);
  const draggingRef = useRef(false);
  const hoverPaused = useRef(false);
  const pausedUntil = useRef(0);
  const pointerId = useRef<number | null>(null);
  const startX = useRef(0);
  const moved = useRef(false);

  useEffect(() => {
    if (!enabled || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let last = performance.now();
    const speed = 1 / msPerSlide; // indices per ms

    const tick = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      if (!draggingRef.current && !hoverPaused.current && now >= pausedUntil.current) {
        progressRef.current = wrapFloat(progressRef.current + dt * speed, count);
        setProgress(progressRef.current);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [count, msPerSlide, enabled]);

  const snapTo = (i: number) => {
    const next = wrapIndex(i, count);
    progressRef.current = next;
    setProgress(next);
    setDragOffset(0);
  };

  const go = (dir: -1 | 1) => {
    snapTo(Math.round(progressRef.current) + dir);
    pausedUntil.current = performance.now() + 2200;
  };

  const selectIndex = (i: number) => {
    snapTo(i);
    hoverPaused.current = true;
  };

  const onPointerEnter = () => {
    hoverPaused.current = true;
  };

  const onPointerLeave = () => {
    hoverPaused.current = false;
    draggingRef.current = false;
    setDragging(false);
    setDragOffset(0);
    pointerId.current = null;
    // Soft-snap to nearest card when leaving
    snapTo(Math.round(progressRef.current));
  };

  const onPointerDown = (e: REPointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    pointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    hoverPaused.current = true;
    setDragging(true);
    startX.current = e.clientX;
    moved.current = false;
    setDragOffset(0);
  };

  const onPointerMove = (e: REPointerEvent<HTMLElement>) => {
    if (pointerId.current !== e.pointerId || !draggingRef.current) return;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 6) moved.current = true;
    setDragOffset(dx);
  };

  const endDrag = (e: REPointerEvent<HTMLElement>) => {
    if (pointerId.current !== e.pointerId) return;
    pointerId.current = null;
    draggingRef.current = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }

    const dx = e.clientX - startX.current;
    const steps = Math.round(-dx / 140);
    setDragOffset(0);
    if (steps !== 0) {
      snapTo(Math.round(progressRef.current) + steps);
      pausedUntil.current = performance.now() + 1800;
    } else {
      snapTo(Math.round(progressRef.current));
    }
    hoverPaused.current = true;
  };

  const activeIndex = wrapIndex(Math.round(progress), count);

  return {
    activeIndex,
    progress,
    dragOffset,
    dragging,
    moved,
    go,
    selectIndex,
    handlers: {
      onPointerEnter,
      onPointerLeave,
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
  };
}
