import { useLandingLanguage } from "./landingLanguage";
import focusIllustration from "../../assets/landing/block-distractions-illustration.png";
import "../../css/landing/LandingPage.css";

const benefits = [
  "Fewer distractions during study",
  "Learning checks that bring attention back",
  "Session controls in one place",
];

export default function FocusDistractionsSection() {
  const { arabic, t } = useLandingLanguage();
  return (
    <section className="focus-distractions" data-sc-act="flow" aria-labelledby="focus-distractions-title">
      <div className="focus-distractions-inner">
        <div className="focus-distractions-art">
          <img src={focusIllustration} alt={t("FocusLens study mode keeps distracting apps out of the way")} />
        </div>
        <div className="focus-distractions-copy">
          <p className="focus-distractions-eyebrow">{t("A SPACE FOR FOCUS")}</p>
          <h2 id="focus-distractions-title">{t("Block distractions.")}<br />{t("Keep the momentum.")}</h2>
          <p className="focus-distractions-description">
            {arabic ? t("Keep distracting apps out of the way during a FocusLens session. A clear study view, session controls and learning checks help bring attention back to the task.") : (
              <>Keep distracting apps out of the way during a FocusLens session. A<br className="focus-desktop-break" /> clear study view, session controls and learning checks help bring<br className="focus-desktop-break" /> attention back to the task.</>
            )}
          </p>
          <ul className="focus-distractions-list">
            {benefits.map((benefit) => <li key={benefit}>{t(benefit)}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
