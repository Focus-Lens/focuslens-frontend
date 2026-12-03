import { useLandingLanguage } from "./landingLanguage";
import { useState } from "react";
import paperMascot from "../../assets/landing/blue-section/mascot-paper-study.png";
import digitalMascot from "../../assets/landing/blue-section/mascot-digital-study.png";
import celebrateMascot from "../../assets/landing/blue-section/mascot-celebrate.png";
import planningIcon from "../../assets/landing/blue-section/icon-session-planning.png";
import modesIcon from "../../assets/landing/blue-section/icon-study-modes.png";
import checksIcon from "../../assets/landing/blue-section/icon-learning-checks.png";
import summariesIcon from "../../assets/landing/blue-section/icon-session-summaries.png";
import connectionIcon from "../../assets/landing/blue-section/icon-parent-connection.png";
import achievementsIcon from "../../assets/landing/blue-section/icon-missions-achievements.png";
import "../../css/landing/LandingPage.css";

const illustratedFeatures = [
  { image: paperMascot, title: "Paper study", description: "Keep a real book open while FocusLens guides the session." },
  { image: digitalMascot, title: "Digital study", description: "Read your study content in a clear view with session controls." },
  { image: celebrateMascot, title: "Celebrate the effort", description: "Missions, achievements and levels make consistent study visible." },
];

const featureCards = [
  { image: planningIcon, title: "Session planning", description: "Choose a subject, study mode and session length before you begin." },
  { image: modesIcon, title: "Paper & digital modes", description: "Build a study routine around a printed book or digital content." },
  { image: checksIcon, title: "Learning checks", description: "Answer short questions based on the material in the study session." },
  { image: summariesIcon, title: "Session summaries", description: "Review the session, its highlights and the details of your study." },
  { image: connectionIcon, title: "A student-approved connection", description: "Students review what is shared before connecting with a parent." },
  { image: achievementsIcon, title: "Missions & achievements", description: "See steady effort through missions, points and the level path." },
];

export default function LandingBenefitsSection() {
  const { t } = useLandingLanguage();
  const [selectedCard, setSelectedCard] = useState(null);

  return (
    <section className="landing-benefits" id="features" aria-labelledby="benefits-title">
      <div className="landing-benefits-inner">
        <header className="landing-benefits-header landing-scroll-heading" data-sc-in="">
          <p className="landing-benefits-eyebrow">{t("MADE FOR THEIR STUDY ROUTINE")}</p>
          <h2 id="benefits-title">{t("Different ways to study.")}<br />{t("One companion along the way.")}</h2>
          <p className="landing-benefits-lead">{t("From a first study session to a clearer picture of progress, FocusLens brings the steps together.")}</p>
        </header>

        <div className="landing-benefits-illustrations">
          {illustratedFeatures.map((feature) => (
            <article className="landing-benefit-illustration" data-sc-act="flow" key={feature.title}>
              <img src={feature.image} alt="" />
              <h3>{t(feature.title)}</h3>
              <p>{t(feature.description)}</p>
            </article>
          ))}
        </div>

        <h3 className="landing-benefits-subheading">{t("Thoughtful features, from start to summary.")}</h3>
        <div className="landing-benefits-grid">
          {featureCards.map((feature, index) => (
            <button
              className={`landing-benefit-card${selectedCard === index ? " is-selected" : ""}`}
              type="button"
              aria-pressed={selectedCard === index}
              data-sc-in=""
              onClick={() => setSelectedCard(index)}
              key={index}
            >
              <svg className="landing-benefit-outline" aria-hidden="true" focusable="false">
                <rect x="1" y="1" pathLength="1" />
              </svg>
              <img className="landing-benefit-icon" src={feature.image} alt="" />
              <span className="landing-benefit-title">{t(feature.title)}</span>
              <span className="landing-benefit-description">{t(feature.description)}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
