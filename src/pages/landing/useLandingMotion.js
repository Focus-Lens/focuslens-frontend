import { useEffect } from "react";

export default function useLandingMotion(landingRef) {
  useEffect(() => {
    const landing = landingRef.current;
    const folds = [...landing.querySelectorAll(".landing-fold[data-sc-act]")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let engine;
    let disposed = false;

    function measureFolds() {
      const viewport = window.innerHeight;
      const sizes = folds.map((fold) => ({
        height: fold.offsetHeight,
        top: fold.getBoundingClientRect().top + window.scrollY,
        nextHeight: fold.nextElementSibling.offsetHeight,
      }));
      folds.forEach((fold, index) => {
        const { height, top, nextHeight } = sizes[index];
        const span = viewport + height;
        fold.style.setProperty("--fold-span", `${span}px`);
        fold.style.setProperty("--fold-start", (Math.max(height, viewport - top) + 24) / span);
        fold.style.setProperty("--fold-next-height", `${nextHeight}px`);
      });
    }

    function layoutFolds() {
      // ScrollCraft measures nested scenes in their resting positions.
      landing.dataset.measuringFolds = "";
      measureFolds();
      engine?.layout();
      delete landing.dataset.measuringFolds;
    }

    const foldSizes = new ResizeObserver(layoutFolds);

    function stop() {
      engine?.destroy();
      engine = undefined;
      foldSizes.disconnect();
      window.removeEventListener("resize", layoutFolds);
      delete landing.dataset.scrollCraft;
    }

    async function syncMotion() {
      if (motion.matches) {
        stop();
        return;
      }

      try {
        await import("../../vendor/scrollcraft/scrollcraft.js");
      } catch {
        return;
      }
      if (disposed || motion.matches || engine) return;

      for (const reveal of landing.querySelectorAll("[data-sc-in]")) {
        if (reveal.getBoundingClientRect().top < window.innerHeight) reveal.classList.add("sc-in");
      }
      engine = window.ScrollCraft.mount(landing);
      measureFolds();
      folds.forEach((fold) => foldSizes.observe(fold));
      foldSizes.observe(folds.at(-1).nextElementSibling);
      window.addEventListener("resize", layoutFolds, { passive: true });
      landing.dataset.scrollCraft = "ready";
    }

    void syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      disposed = true;
      motion.removeEventListener("change", syncMotion);
      stop();
    };
  }, [landingRef]);
}
