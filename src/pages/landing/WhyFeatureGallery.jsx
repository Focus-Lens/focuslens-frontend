import { useLandingLanguage } from "./landingLanguage";
import { Lock, MessageSquare, Timer, FileText, Globe, Play, BarChart3, Star } from "lucide-react";
import openEyesMascot from "../../assets/mascot/mascot-neutral.png";
import attention from "../../assets/landing/blue-section/icon-learning-checks.png";
import micro from "../../assets/landing/blue-section/icon-session-summaries.png";
import adaptive from "../../assets/landing/blue-section/mascot-digital-study.png";
import lock from "../../assets/landing/blue-section/icon-session-planning.png";
import breaks from "../../assets/landing/blue-section/icon-study-modes.png";
import study from "../../assets/landing/blue-section/mascot-paper-study.png";
import reports from "../../assets/landing/blue-section/icon-parent-connection.png";
import motivated from "../../assets/landing/blue-section/mascot-celebrate.png";
import "../../css/landing/WhyFeatureGallery.css";

const items = [
  ["Attention Tracking", "See when you’re focused and where you drift, with a focus score for every session.", attention, "purple"],
  ["AI Micro-Challenges", "Quick questions and summaries that test real understanding.", micro, "lavender"],
  ["Adaptive Support", "Simpler explanations when you struggle, and nudges to refocus.", adaptive, "lavender"],
  ["Focus Lock", "Lock your session and choose which apps stay available.", lock, "lime"],
  ["Smart Breaks", "Rest when your attention says you need it.", breaks, "lavender"],
  ["Study Your Way", "PDFs, educational websites, and video lectures.", study, "lime"],
  ["Session Reports", "Your focus score, strengths, and what to improve.", reports, "lavender"],
  ["Stay Motivated", "Simple rewards that build consistent study habits.", motivated, "lime"],
];

export default function WhyFeatureGallery() {
  const { t } = useLandingLanguage();
  return (
    <section className="why-feature-gallery" aria-labelledby="why-features-title">
      <header className="why-feature-heading">
        <p>{t("FEATURES")}</p>
        <h2 id="why-features-title">{t("Everything you need to learn with focus.")}</h2>
      </header>
      <div className="why-feature-grid">
        {items.map(([title, description, image, tone], index) => (
          <article className={`why-feature-card tone-${tone} feature-${index}`} key={title} style={{ "--feature-order": index }}>
            <div className="why-feature-art">
              {index === 0 ? <><span className="feature-focused">↗ Focused</span><div className="feature-score"><svg className="feature-gauge" viewBox="0 0 180 100" aria-hidden="true"><path d="M20 88 A70 70 0 0 1 160 88" pathLength="100" className="gauge-track"/><path d="M20 88 A70 70 0 0 1 160 88" pathLength="100" className="gauge-purple"/><path d="M20 88 A70 70 0 0 1 160 88" pathLength="100" className="gauge-lime"/></svg><span>82%</span><small>Focus score</small></div><span className="feature-drift">Drifting? Gentle nudge</span></>
                : index === 1 ? <><span className="feature-got-it">✓ Got it</span><div className="feature-quiz"><b>What did this paragraph explain?</b><span>A · The main idea</span><span>B · An example</span><span>C · Not sure yet</span></div></>
                : index === 3 ? <div className="feature-lock"><span>PDF reader ✓</span><b><Lock size={34}/></b><span>Browser ✓</span><small>Social apps · Locked</small></div>
                : index === 4 ? <div className="feature-timer"><div>05:00<small>Short break</small></div></div>
                : index === 5 ? <div className="feature-modes"><span><FileText/><small>PDF</small></span><span><Globe/><small>Website</small></span><span><Play/><small>Video</small></span></div>
                : index === 6 ? <div className="feature-report"><b>Session report</b><div><i/><i/><i/><i/><i/></div><small>Progress over time · Premium &amp;<br/> Family</small></div>
                : index === 2 || index === 7 ? null : <img src={image} alt="" loading="lazy" />}
              {index === 2 && <div className="feature-chat"><b>I don't get this part.</b><span>Let's make it simpler, one step at a time.</span><img src={image} alt="" loading="lazy" /></div>}
              {index === 7 && <div className="feature-reward"><span><Star size={13}/> Reward unlocked</span><img src={openEyesMascot} alt="" loading="lazy" /></div>}
            </div>
            <div className="why-feature-copy">
              <span className="why-feature-icon" aria-hidden="true">{index === 2 ? <MessageSquare size={18}/> : index === 3 ? <Lock size={18}/> : index === 4 ? <Timer size={18}/> : index === 5 ? <FileText size={18}/> : index === 6 ? <BarChart3 size={18}/> : index === 7 ? <Star size={18}/> : ["◉","✓","▱"][index]}</span>
              <div><h3>{t(title)}</h3><p>{t(description)}</p></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
