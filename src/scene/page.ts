import { mountDunes } from "./dunes";

/** Starts the scene and the small page behaviours. The page reads fully without it. */
export function startPage(assets = "/scene/"): () => void {
  const root = document.documentElement;
  const canvas = document.querySelector<HTMLCanvasElement>("#dunes");
  const hero = document.getElementById("top");
  const story = document.getElementById("story");
  const finale = document.getElementById("contact");
  const cleanups: (() => void)[] = [];
  let stopped = false;

  // Weak machine or no WebGL: pictures of the same landscape, at no cost while scrolling.
  const showStill = () => {
    root.classList.remove("gl");
    root.classList.add("still");
    delete root.dataset.scene;
    dispatchEvent(new Event("scroll"));
  };

  if (canvas && hero && story && finale) {
    mountDunes(canvas, {
      sdfUrl: assets + "ahmed.png",
      countryUrl: assets + "algeria.png",
      hero,
      story,
      finale,
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      onTone: (t) => (root.dataset.scene = t),
      onTooSlow: () => showStill(),
    })
      .then((stop) => {
        if (stopped) return stop();
        root.classList.add("gl");
        cleanups.push(stop);
      })
      .catch((err) => {
        if (process.env.NODE_ENV !== "production") console.warn(err);
        if (!stopped) showStill();
      });
  }

  // Header colour follows whatever is underneath it.
  const header = document.querySelector<HTMLElement>(".site-header");
  const tone = () => {
    const night = [story, finale].some((el) => {
      const r = el?.getBoundingClientRect();
      return r && r.top < 32 && r.bottom > 32;
    });
    header?.toggleAttribute("data-over-scene", night || scrollY < innerHeight - 40);
    header?.toggleAttribute("data-over-finale", (finale?.getBoundingClientRect().top ?? 1e9) < 32);
  };
  addEventListener("scroll", tone, { passive: true });
  tone();
  cleanups.push(() => removeEventListener("scroll", tone));

  // Work images go from ink to colour as they arrive, like the landscape does.
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => e.target.classList.toggle("is-ink", !e.isIntersecting)),
    { rootMargin: "0px 0px -35% 0px" },
  );
  document.querySelectorAll(".work-shot").forEach((el) => io.observe(el));
  cleanups.push(() => io.disconnect());

  const menu = document.querySelector<HTMLDetailsElement>(".menu");
  const close = (e: Event) => {
    if (menu?.open && (!menu.contains(e.target as Node) || (e.target as Element).closest("a"))) menu.open = false;
  };
  document.addEventListener("click", close);
  cleanups.push(() => document.removeEventListener("click", close));

  return () => {
    stopped = true;
    cleanups.forEach((c) => c());
  };
}
