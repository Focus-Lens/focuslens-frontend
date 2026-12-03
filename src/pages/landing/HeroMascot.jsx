import { useEffect, useRef } from "react";
import mascotNeutral from "../../assets/mascot/mascot-neutral.png";
import gazeAtlas from "../../assets/mascot/mascot-gaze-atlas.webp";

const frameSize = 420;
const columns = 6;
// The atlas runs from left to neutral to right, with the source blinks removed.
const neutralFrame = 13;
const lastFrame = 23;

function attention(value) {
  const distance = Math.max(0, Math.abs(value) - 0.09) / 0.91;
  return Math.sign(value) * Math.min(1, distance);
}

export default function HeroMascot() {
  const { t } = useLandingLanguage();
  const stageRef = useRef(null);
  const motionRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const motion = motionRef.current;
    const context = canvasRef.current.getContext("2d");
    if (!context) return;

    const tracking = window.matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    const listeners = new AbortController();
    const signal = listeners.signal;
    let pointer = null;
    let visible = false;
    let request = 0;
    let previousTime = 0;
    let gaze = 0;
    let leanX = 0;
    let leanY = 0;
    let drawnFrame = -1;
    let atlas;
    let atlasReady = false;

    function drawTile(index, opacity) {
      context.globalAlpha = opacity;
      context.drawImage(atlas, index % columns * frameSize, Math.floor(index / columns) * frameSize,
        frameSize, frameSize, 0, 0, frameSize, frameSize);
    }

    function draw(position) {
      const frame = Math.round(position * 32) / 32;
      if (!atlasReady || frame === drawnFrame) return;
      drawnFrame = frame;
      const base = Math.floor(frame);
      const blend = frame - base;
      context.clearRect(0, 0, frameSize, frameSize);
      context.globalCompositeOperation = "source-over";
      drawTile(base, 1 - blend);
      if (blend) {
        context.globalCompositeOperation = "lighter";
        drawTile(base + 1, blend);
      }
    }

    function schedule() {
      if (!request && visible && tracking.matches && !document.hidden) {
        request = window.requestAnimationFrame(update);
      }
    }

    function update(time) {
      request = 0;
      const bounds = stage.getBoundingClientRect();
      const x = pointer ? attention((pointer.x - bounds.left - bounds.width * 0.53) / Math.max(bounds.width * 0.52, window.innerWidth * 0.22)) : 0;
      const y = pointer ? attention((pointer.y - bounds.top - bounds.height * 0.46) / Math.max(bounds.height * 0.54, window.innerHeight * 0.24)) : 0;
      const elapsed = previousTime ? Math.min(48, time - previousTime) : 16;
      previousTime = time;

      const settle = (current, target, delay) => Math.abs(target - current) < 0.004
        ? target : current + (target - current) * (1 - Math.exp(-elapsed / delay));
      gaze = settle(gaze, x, 65);
      leanX = settle(leanX, x, 150);
      leanY = settle(leanY, y, 135);

      draw(neutralFrame + gaze * (gaze < 0 ? neutralFrame : lastFrame - neutralFrame));
      motion.style.setProperty("--mascot-x", `${(leanX * 5).toFixed(2)}px`);
      motion.style.setProperty("--mascot-y", `${(leanY * 6).toFixed(2)}px`);
      motion.style.setProperty("--mascot-tilt", `${(leanX * 2).toFixed(2)}deg`);

      if (gaze !== x || leanX !== x || leanY !== y) schedule();
      else previousTime = 0;
    }

    function sync() {
      if (!visible || !tracking.matches || document.hidden) {
        window.cancelAnimationFrame(request);
        request = previousTime = 0;
        drawnFrame = -1;
        gaze = leanX = leanY = 0;
        motion.removeAttribute("style");
        delete stage.dataset.mascotActive;
        delete stage.dataset.mascotReady;
        return;
      }

      stage.dataset.mascotActive = "";
      if (!atlas) {
        atlas = new Image();
        atlas.src = gazeAtlas;
        atlas.decode().then(() => {
          if (signal.aborted) return;
          atlasReady = true;
          sync();
        }).catch(() => {});
      }
      if (atlasReady) {
        draw(neutralFrame + gaze * (gaze < 0 ? neutralFrame : lastFrame - neutralFrame));
        stage.dataset.mascotReady = "";
      }
      schedule();
    }

    function follow(event) {
      if (event.pointerType !== "mouse" || !tracking.matches) return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    }

    function release() {
      pointer = null;
      schedule();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(stage);
    window.addEventListener("pointermove", follow, { capture: true, passive: true, signal });
    window.addEventListener("pointerout", (event) => {
      if (event.pointerType === "mouse" && !event.relatedTarget) release();
    }, { signal });
    window.addEventListener("pointercancel", release, { signal });
    window.addEventListener("blur", release, { signal });
    window.addEventListener("scroll", schedule, { passive: true, signal });
    window.addEventListener("resize", schedule, { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    tracking.addEventListener("change", () => { release(); sync(); }, { signal });
    return () => {
      listeners.abort();
      observer.disconnect();
      window.cancelAnimationFrame(request);
      motion.removeAttribute("style");
      delete stage.dataset.mascotActive;
      delete stage.dataset.mascotReady;
    };
  }, []);

  return (
    <div className="landing-art" role="img" aria-label={t("FocusLens star mascot reading a book")}>
      <div className="landing-art-float" data-sc-parallax="-1.25" ref={stageRef}>
        <div className="landing-art-bob" aria-hidden="true">
          <div className="landing-art-poses" ref={motionRef}>
            <img className="landing-art-pose is-active" src={mascotNeutral} alt="" draggable="false" />
            <canvas className="landing-art-frames" width={frameSize} height={frameSize} ref={canvasRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
import { useLandingLanguage } from "./landingLanguage";
