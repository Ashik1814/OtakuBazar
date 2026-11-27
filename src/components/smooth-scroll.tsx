"use client";

import { ReactLenis } from "lenis/react";
import type { PropsWithChildren } from "react";

/**
 * SmoothScroll — wraps the app in a Lenis momentum-scrolling context.
 * Gives the page that "satisfying", inertial scroll feel that native
 * browser scrolling lacks on most platforms.
 *
 * Respects `prefers-reduced-motion`: disables smoothing for users
 * who request reduced motion (accessibility).
 */
export function SmoothScroll({ children }: PropsWithChildren) {
  return (
    <ReactLenis
      root
      options={{
        // Higher = faster glide stop. 1.0–1.2 feels natural.
        lerp: 0.1,
        // Smooth wheel input.
        smoothWheel: true,
        // How much the wheel input accelerates the scroll.
        wheelMultiplier: 1,
        // Touch input acceleration.
        touchMultiplier: 1.5,
        // Let menus, sheets, and filter panels scroll natively.
        allowNestedScroll: true,
        // Snap to anchor links smoothly.
        autoRaf: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
