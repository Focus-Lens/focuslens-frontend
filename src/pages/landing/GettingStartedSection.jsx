import { useLandingLanguage } from "./landingLanguage";
import LandingScreenStory from "./LandingScreenStory";
import { studyAssistantSteps, studyWithAssistant } from "./studyAssistantSteps";
import connectionScreen from "../../assets/landing/figma-screens/how-it-works-connection.png";
import planScreen from "../../assets/landing/figma-screens/how-it-works-plan.png";

const steps = [
  {
    eyebrow: "CONNECT AS A FAMILY",
    title: "Start with a connection.",
    description: "Create your parent account, then invite your child. They review what will be shared and approve the connection.",
    screen: connectionScreen,
    alt: "Review connection screen",
    detail: { width: 390, height: 842, left: 16, top: 362, right: 374, bottom: 590 },
  },
  {
    eyebrow: "MAKE A PLAN",
    title: "Make room for study.",
    description: "Choose a subject, study mode and session length. Bring the material they want to work through.",
    screen: planScreen,
    alt: "Ready to focus screen",
    detail: { width: 696, height: 1506, left: 29, top: 265, right: 667, bottom: 718 },
  },
  {
    eyebrow: "START A ROUTINE",
    title: "Take the next focused step.",
    description: "A clear reading view and session controls help make the first study session approachable.",
    ...studyWithAssistant,
  },
  ...studyAssistantSteps,
];

export default function GettingStartedSection() {
  const { t } = useLandingLanguage();
  return (
    <section className="landing-story" id="how-it-works" aria-labelledby="story-title">
      <div className="landing-story-intro landing-scroll-heading" data-sc-in="">
        <p className="landing-story-eyebrow">{t("FROM YOUR ACCOUNT TO THEIR FIRST SESSION")}</p>
        <h2 id="story-title">{t("Start together,")}<br /><span>{t("one step at a time.")}</span></h2>
      </div>
      <LandingScreenStory steps={steps} />
    </section>
  );
}
