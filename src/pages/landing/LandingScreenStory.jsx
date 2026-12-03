import { useEffect, useRef, useState } from "react";
import { useLandingLanguage } from "./landingLanguage";
import phoneFrame from "../../assets/landing/landing-phone-frame-cropped.png";
import "../../css/landing/LandingScreenStory.css";

const staticLayout = "(prefers-reduced-motion: reduce), (max-height: 480px)";

function ScreenDetailMascot({ mascot, detail }) {
  const [loaded, setLoaded] = useState(false);
  const cropWidth = detail.right - detail.left;
  const cropHeight = detail.bottom - detail.top;

  return (
    <div
      className="landing-showcase-detail-mascot"
      data-loaded={loaded}
      style={{
        left: `${((mascot.left - detail.left) / cropWidth) * 100}%`,
        top: `${((mascot.top - detail.top) / cropHeight) * 100}%`,
        width: `${(mascot.width / cropWidth) * 100}%`,
        height: `${(mascot.height / cropHeight) * 100}%`,
        backgroundColor: mascot.background,
      }}
    >
      <img src={mascot.src} alt="" onLoad={() => setLoaded(true)} />
    </div>
  );
}

function ScreenDetail({ step, active }) {
  const { width, height, left, top, right, bottom, scale } = step.detail;
  const cropWidth = right - left;
  const cropHeight = bottom - top;
  return (
    <div
      className="landing-showcase-detail"
      data-active={active}
      style={{
        left: `${(left / width) * 100}%`,
        top: `${(top / height) * 100}%`,
        width: `${(cropWidth / width) * 100}%`,
        height: `${(cropHeight / height) * 100}%`,
        "--showcase-detail-scale": scale,
      }}
    >
      <img
        src={step.screen}
        alt=""
        loading="lazy"
        decoding="async"
        style={{
          width: `${(width / cropWidth) * 100}%`,
          height: `${(height / cropHeight) * 100}%`,
          transform: `translate(${(-left / width) * 100}%, ${(-top / height) * 100}%)`,
        }}
      />
      {active && step.mascot && <ScreenDetailMascot mascot={step.mascot} detail={step.detail} />}
    </div>
  );
}

export default function LandingScreenStory({ steps }) {
  const { t } = useLandingLanguage();
  const storyRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const story = storyRef.current;
    const stage = story.querySelector(".landing-showcase-stage");
    const chapters = story.querySelectorAll(".landing-showcase-copy");
    const staticView = window.matchMedia(staticLayout);
    const stacked = window.matchMedia("(max-width: 760px)");
    let currentIndex = 0;
    let frame = 0;

    function update() {
      frame = 0;
      if (staticView.matches) return;
      const bounds = story.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;

      const stageHeight = stage.offsetHeight;
      const pinTop = parseFloat(getComputedStyle(stage).top);
      const marker = stacked.matches
        ? (pinTop + stageHeight + window.innerHeight) / 2
        : pinTop + stageHeight / 2;
      let index = 0;
      let closest = Infinity;
      for (const [stepIndex, chapter] of chapters.entries()) {
        const copy = chapter.getBoundingClientRect();
        const distance = Math.abs(copy.top + copy.height / 2 - marker);
        if (distance < closest) {
          index = stepIndex;
          closest = distance;
        }
      }
      const travel = Math.max(1, bounds.height - stageHeight);
      const progress = Math.min(1, Math.max(0, (pinTop - bounds.top) / travel));
      const chapterHeight = chapters[index].parentElement.offsetHeight;
      const focus = 1 - Math.min(1, Math.max(0, (closest - 24) / (chapterHeight * .46)));

      if (index !== currentIndex) {
        currentIndex = index;
        setActiveIndex(index);
      }
      stage.style.setProperty("--showcase-drift", `${(0.5 - progress) * (stacked.matches ? 24 : 48)}px`);
      stage.style.setProperty("--showcase-focus", focus.toFixed(3));
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    staticView.addEventListener("change", scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      staticView.removeEventListener("change", scheduleUpdate);
    };
  }, []);

  return (
    <div ref={storyRef} className="landing-showcase">
      <div className="landing-showcase-stage" aria-hidden="true">
        <div className="landing-showcase-phone" data-has-detail={Boolean(steps[activeIndex].detail)}>
          <div className="landing-showcase-display">
            <div className="landing-showcase-window">
              {steps.map((step, index) => (
                <img
                  key={step.title}
                  className="landing-showcase-screen"
                  data-active={index === activeIndex}
                  src={step.screen}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
            {steps.map((step, index) => step.detail && (
              <ScreenDetail key={step.title} step={step} active={index === activeIndex} />
            ))}
          </div>
          <img className="landing-showcase-frame" src={phoneFrame} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
      <div className="landing-showcase-steps">
        {steps.map((step, index) => (
          <article className="landing-showcase-step" data-has-detail={Boolean(step.detail)} key={step.title}>
            <div className="landing-showcase-copy" data-active={index === activeIndex}>
              {step.eyebrow && <p className="landing-story-eyebrow">{t(step.eyebrow)}</p>}
              <h3>{t(step.title)}</h3>
              <p>{t(step.description)}</p>
            </div>
            <img className="landing-showcase-inline-screen" src={step.screen} alt={t(step.alt)} loading="lazy" decoding="async" />
          </article>
        ))}
      </div>
    </div>
  );
}
