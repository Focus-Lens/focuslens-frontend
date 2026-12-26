import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useLandingLanguage } from "./landingLanguage";
import mascot from "../../assets/landing/hero-mascot.png";
import "../../css/landing/WhyFocusComparison.css";

const features = ["Attention & focus score", "Automatic help when stuck", "Attention-based breaks", "Session lock", "Comprehension checks", "AI explanations", "Parent progress reports", "Gamification"];
const cards = [
  { title: "Content Platforms", subtitle: "Makhsous, StudyZone", supported: [4, 5, 6, 7] },
  { title: "FocusLens", subtitle: "Adaptive study companion", supported: [0, 1, 2, 3, 4, 5, 6, 7], featured: true },
  { title: "Focus Apps", subtitle: "Forest", supported: [3, 7] },
];

export default function WhyFocusComparison() {
  const { t } = useLandingLanguage();
  const featuredRef = useRef(null);
  const [highlighted, setHighlighted] = useState(false);
  useEffect(() => {
    const card = featuredRef.current;
    if (!card || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHighlighted(true);
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="why-comparison" aria-labelledby="why-comparison-title">
      <header>
        <p>{t("WHY FOCUSLENS?")}</p>
        <h2 id="why-comparison-title">{t("Other apps count minutes.")}<br /><span>{t("FocusLens sees how you learn.")}</span></h2>
      </header>
      <div className="why-comparison-grid">
        {cards.map(({ title, subtitle, supported, featured }) => (
          <article key={title} ref={featured ? featuredRef : null} className={`why-comparison-card${featured ? " is-featured" : ""}${featured && highlighted ? " is-highlighted" : ""}`}>
            {featured && <div className="why-comparison-brand"><img src={mascot} alt="" /><span>{t("BUILT FOR REAL LEARNING")}</span></div>}
            <h3>{t(title)}</h3>
            <p className="why-comparison-subtitle">{t(subtitle)}</p>
            <ul>
              {features.map((feature, index) => (
                <li key={feature} className={supported.includes(index) ? "is-supported" : ""}>
                  <span aria-label={t(supported.includes(index) ? "Included" : "Not included")}>{supported.includes(index) ? "✓" : "–"}</span>
                  {t(feature)}
                </li>
              ))}
            </ul>
            <p className="why-comparison-count">{supported.length} / 8 {t("features")}</p>
            {featured && <Link className="why-comparison-start" to="/register">{t("Start Free")}</Link>}
          </article>
        ))}
      </div>
    </section>
  );
}
