import { Link } from "react-router-dom";
import { useLandingLanguage } from "./landingLanguage";
import mascot from "../../assets/landing/hero-mascot.png";
import "../../css/landing/WhyChooseHero.css";

export default function WhyChooseHero() {
  const { t } = useLandingLanguage();
  return (
    <section className="why-focus-hero" aria-labelledby="why-focus-title">
      <div className="why-focus-copy">
        <p className="why-focus-badge">{t("AI-powered study companion")}</p>
        <h1 id="why-focus-title">{t("Don't just")}<br />{t("study longer.")}<br /><span>{t("Study better.")}</span></h1>
        <p className="why-focus-description">{t("FocusLens tracks your attention, checks your understanding, and helps you the moment you get stuck.")}</p>
        <div className="why-focus-actions">
          <Link className="landing-button landing-button--primary" to="/register">{t("Start Free")}</Link>
          <Link to="/get-started-connected">{t("See how it works")} →</Link>
        </div>
      </div>
      <div className="why-focus-art">
        <span className="why-focus-note why-focus-note--top">{t("Focus quality")} <span className="why-focus-improving">↗ {t("Improving")}</span></span>
        <img src={mascot} alt="" />
        <span className="why-focus-note why-focus-note--bottom">✨ {t("Quick check: can you explain it?")}</span>
      </div>
    </section>
  );
}
