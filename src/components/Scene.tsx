"use client";

import { useEffect } from "react";
import { places } from "@/data/content";
import { startPage } from "@/scene/page";

/** One fixed canvas behind the page. Opaque sections cover it; hero, story and contact let it through. */
export function Scene() {
  useEffect(() => startPage(), []);
  return (
    <div className="scene" aria-hidden>
      <canvas id="dunes" />
      <div id="places">
        {places.map((p) => (
          <span key={p.name} data-lon={p.lon} data-lat={p.lat} data-when={p.when} className={p.kind}>
            {p.name}
          </span>
        ))}
      </div>
    </div>
  );
}
