import { useLandingLanguage } from "./landingLanguage";
import laptopFrame from "../../assets/landing/parent-dashboard-laptop-frame.png";
import laptopScreen from "../../assets/landing/parent-dashboard-screen.png";
import phoneFrame from "../../assets/landing/landing-phone-frame-cropped.png";
import phoneScreen from "../../assets/landing/figma-screens/student-app-reflect.png";
import "../../css/landing/LandingPage.css";

export default function ParentConversationSection() {
  const { t } = useLandingLanguage();
  return (
    <section id="parent-conversation" className="parent-conversation" data-sc-act="flow" aria-labelledby="parent-conversation-title">
      <div className="parent-conversation-inner">
        <header className="parent-conversation-header">
          <p className="parent-conversation-eyebrow">{t("FOR PARENTS")}</p>
          <h2 id="parent-conversation-title">{t("Turn progress into")}<br /><span>{t("a better conversation.")}</span></h2>
          <p className="parent-conversation-subtitle">{t("See shared study summaries and understand where encouragement can help.")}</p>
        </header>

        <div className="parent-conversation-devices" aria-label={t("FocusLens student session summary and parent dashboard")}>
          <div className="parent-laptop">
            <div className="parent-laptop-screen">
              <img src={laptopScreen} alt={t("Parent dashboard showing study reports")} />
            </div>
            <img className="parent-laptop-frame" src={laptopFrame} alt="" />
          </div>
          <div className="parent-phone">
            <div className="parent-phone-screen">
              <img src={phoneScreen} alt={t("Student study session summary")} />
            </div>
            <img className="parent-phone-frame" src={phoneFrame} alt="" />
          </div>
          <div className="parent-study-signal" aria-hidden="true">
            <span />
          </div>
        </div>

        <div className="parent-conversation-prompt">
          <p className="parent-conversation-eyebrow">{t("A CONVERSATION TO TRY")}</p>
          <p>{t("“What felt clearer today?”")}</p>
        </div>
      </div>
    </section>
  );
}

