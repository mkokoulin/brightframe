"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

export type FloatingPosition = "top" | "bottom" | "left" | "right";

type Coords = { top: number; left: number };

const GAP = 8;

/** CSS `transform` that turns a fixed-position (top, left) anchored at the
 * trigger's edge into a bubble sitting fully outside it, centered on the
 * cross axis. */
export const FLOATING_TRANSFORM: Record<FloatingPosition, string> = {
  top: "translate(-50%, -100%)",
  bottom: "translate(-50%, 0)",
  left: "translate(-100%, -50%)",
  right: "translate(0, -50%)",
};

function computeCoords(rect: DOMRect, position: FloatingPosition): Coords {
  switch (position) {
    case "top":
      return { top: rect.top - GAP, left: rect.left + rect.width / 2 };
    case "bottom":
      return { top: rect.bottom + GAP, left: rect.left + rect.width / 2 };
    case "left":
      return { top: rect.top + rect.height / 2, left: rect.left - GAP };
    case "right":
      return { top: rect.top + rect.height / 2, left: rect.right + GAP };
  }
}

/**
 * Viewport coordinates for a `position: fixed` bubble anchored to `anchorRef`,
 * meant to be portaled to `document.body` so it can escape any `overflow:
 * hidden` / clipped stacking context on its way there. Recomputed on scroll
 * and resize while open.
 */
export function useFloatingCoords(
  anchorRef: RefObject<HTMLElement | null>,
  position: FloatingPosition,
  open: boolean,
): Coords | null {
  const [coords, setCoords] = useState<Coords | null>(null);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) {
      setCoords(null);
      return;
    }

    const anchor = anchorRef.current;
    function update() {
      setCoords(computeCoords(anchor.getBoundingClientRect(), position));
    }

    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, position, anchorRef]);

  return coords;
}
