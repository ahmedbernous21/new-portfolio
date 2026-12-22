"use client";

import { useEffect } from "react";
import { startPage } from "@/scene/page";

/** One fixed canvas behind the page. Opaque sections cover it; hero, story and contact let it through. */
export function Scene() {
  useEffect(() => startPage(), []);
  return <canvas id="dunes" aria-hidden />;
}
