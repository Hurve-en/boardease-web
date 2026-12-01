"use client";

import { useLinkStatus } from "next/link";
import { useLayoutEffect, useRef } from "react";

// A loading shell can be replaced mid-slide. Resume its timeline in the next shell.
const duration = 420;
let slide = { from: "", to: "", started: 0 };

export default function NavHighlight({ href, active }: { href: string; active: boolean }) {
  const { pending } = useLinkStatus();
  const visible = active || pending;
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!visible) return;
    const now = performance.now();
    if (slide.to !== href) slide = { from: slide.to, to: href, started: now };
    const { from, started } = slide;
    const elapsed = now - started;
    const element = marker.current;
    if (!element || !from || elapsed >= duration ||
        !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const link = element.closest("a");
    const previous = link?.closest("nav")?.querySelector<HTMLAnchorElement>(`a[href="${from}"]`);
    if (!link || !previous || !link.offsetWidth) return;
    const start = previous.getBoundingClientRect();
    const end = link.getBoundingClientRect();
    const zoom = end.width / link.offsetWidth;
    if (!zoom) return;
    const animation = element.animate(
      [{ transform: `translate(${(start.left - end.left) / zoom}px, ${(start.top - end.top) / zoom}px)` },
       { transform: "none" }],
      { duration, easing: "ease-in-out" },
    );
    animation.currentTime = elapsed;
    return () => animation.cancel();
  }, [href, visible]);

  return visible ? <span data-pending={pending || undefined} ref={marker} className="app-nav-highlight" aria-hidden="true" /> : null;
}
