import { useLandingLanguage } from "./landingLanguage";
import mascot from "../../assets/landing/blue-section/mascot-digital-study.png";
import "../../css/landing/WhyHowItWorks.css";

export default function WhyHowItWorks() {
  const { t } = useLandingLanguage();
  const steps = [
    ["Start a session", "Pick your material and lock in.", "session"],
    ["Study with support", "FocusLens checks in and helps when you need it.", "support"],
    ["Review your report", "See your focus and what to work on next.", "report"],
  ];
  return <section className="why-how" aria-labelledby="why-how-title">
    <header><p>{t("HOW IT WORKS")}</p><h2 id="why-how-title">{t("Three steps.")} <span>{t("That is it.")}</span></h2></header>
    <div className="why-how-track"><div className="why-how-line"/>{steps.map((step,index)=><span key={step[0]}>{index+1}</span>)}</div>
    <div className="why-how-grid">{steps.map(([title,description,kind])=><article className={`why-how-card step-${kind}`} key={title}>
      <div className="why-how-art">
        {kind==="session"&&<div className="why-session-ui"><b>What are you studying?</b><div><span>Math</span><span>Science</span><span>English</span></div><strong>Start a New Session ▶</strong></div>}
        {kind==="support"&&<><div className="why-support-ui"><b>Quick check-in</b><p>Want a simpler explanation?</p><span>Yes, please</span><span>I got it</span></div><img className="why-how-mascot" src={mascot} alt=""/></>}
        {kind==="report"&&<div className="why-report-ui"><b>Session report <em>↗ Improving</em></b><div><i/><i/><i/><i/><i/></div><span>Next: review this topic</span></div>}
      </div>
      <h3>{t(title)}</h3><p>{t(description)}</p>
    </article>)}</div>
  </section>;
}
