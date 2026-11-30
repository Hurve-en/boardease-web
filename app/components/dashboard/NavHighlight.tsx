"use client";

import { useLayoutEffect, useRef } from "react";

let previousHref = "";

export default function NavHighlight({ href }: { href: string }) {
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const from = previousHref;
    previousHref = href;
    const element = marker.current;
    if (!element || !from || from === href ||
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
      { duration: 300, easing: "ease-in-out" },
    );
    return () => animation.cancel();
  }, [href]);

  return <span ref={marker} className="app-nav-highlight" aria-hidden="true" />;
}
