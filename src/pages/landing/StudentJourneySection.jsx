import { useLandingLanguage } from "./landingLanguage";
import LandingScreenStory from "./LandingScreenStory";
import { studyAssistantSteps, studyWithAssistant } from "./studyAssistantSteps";
import readyScreen from "../../assets/landing/figma-screens/student-app-ready.png";
import reflectScreen from "../../assets/landing/figma-screens/student-app-reflect.png";
import questionScreen from "../../assets/landing/figma-screens/student-check-question.webp";
import selectedScreen from "../../assets/landing/figma-screens/student-check-selected.webp";
import incorrectScreen from "../../assets/landing/figma-screens/student-check-incorrect.webp";
import retryScreen from "../../assets/landing/figma-screens/student-check-retry.webp";
import correctScreen from "../../assets/landing/figma-screens/student-check-correct.webp";
import celebrationScreen from "../../assets/landing/figma-screens/student-check-celebration.webp";
import incorrectMotion from "../../assets/landing/figma-screens/student-feedback-incorrect-motion.webp";
import celebrationMotion from "../../assets/landing/figma-screens/student-feedback-celebration-motion.webp";
import adaptiveScreen from "../../assets/landing/figma-screens/study-adaptive-explanation.webp";

// The crops use coordinates from the original, full-size exports.
const challengeSize = { width: 1560, height: 3376 };

const steps = [
  {
    eyebrow: "GET READY",
    title: "Choose your session.",
    description: "Subject, study mode and time come together before you start.",
    screen: readyScreen,
    alt: "Ready to focus screen",
    detail: { width: 696, height: 1506, left: 29, top: 265, right: 667, bottom: 718 },
  },
  {
    eyebrow: "STUDY",
    title: "Study your way.",
    description: "Read the material in a clear view, with session controls close at hand.",
    ...studyWithAssistant,
  },
  ...studyAssistantSteps,
  {
    eyebrow: "CHECK",
    title: "Check your understanding.",
    description: "Short learning checks bring attention back to the material you are studying.",
    screen: questionScreen,
    alt: "Cell Division micro-challenge asking what happens before a cell divides, with three answer choices.",
    detail: { ...challengeSize, left: 110, top: 1410, right: 1450, bottom: 2756 },
  },
  {
    title: "Choose an answer.",
    description: "Pick an option and check your answer when you’re ready.",
    screen: selectedScreen,
    alt: "Chromosomes separate is selected and the Check answer button is active.",
    detail: { ...challengeSize, left: 110, top: 1940, right: 1450, bottom: 3190 },
  },
  {
    title: "Get instant feedback.",
    description: "The FocusLens mascot lets you know how you did.",
    screen: incorrectScreen,
    alt: "The FocusLens mascot gives feedback on an incorrect answer.",
    detail: { ...challengeSize, left: 110, top: 1590, right: 1450, bottom: 2970 },
    mascot: { src: incorrectMotion, left: 277, top: 2030, width: 1006, height: 908, background: "#ffe8e7" },
  },
  {
    title: "Give it another try.",
    description: "See the correct answer before trying the question again.",
    screen: retryScreen,
    alt: "The retry screen highlights the incorrect choice and shows the correct answer.",
    detail: { ...challengeSize, left: 110, top: 2566, right: 1450, bottom: 3190 },
  },
  {
    title: "See why it’s right.",
    description: "A short explanation reinforces the answer.",
    screen: correctScreen,
    alt: "The correct-answer panel explains that chromosomes separate before the cell divides.",
    detail: { ...challengeSize, left: 110, top: 2350, right: 1450, bottom: 3190 },
  },
  {
    title: "Celebrate getting it right.",
    description: "The mascot celebrates with you before you get back to studying.",
    screen: celebrationScreen,
    alt: "The FocusLens mascot celebrates a correct answer with a Great work message.",
    detail: { ...challengeSize, left: 110, top: 1550, right: 1450, bottom: 2970 },
    mascot: { src: celebrationMotion, left: 278, top: 1914, width: 1004, height: 1012, background: "#e6fdee" },
  },
  {
    title: "See it another way.",
    description: "An adaptive explanation uses a familiar example to help the idea click after a learning check.",
    screen: adaptiveScreen,
    alt: "Adaptive explanation comparing how a cell copies its instructions to copying a book.",
    detail: { width: 390, height: 844, left: 26, top: 448, right: 364, bottom: 803, scale: 1.2 },
  },
  {
    eyebrow: "REFLECT",
    title: "See what you achieved.",
    description: "Review the session summary, its highlights and the details of your study.",
    screen: reflectScreen,
    alt: "Session details screen",
    detail: { width: 696, height: 1506, left: 25, top: 540, right: 671, bottom: 1075 },
  },
];

export default function StudentJourneySection() {
  const { t } = useLandingLanguage();
  return (
    <section className="landing-story student-journey" id="student-app" aria-labelledby="student-journey-title">
      <div className="landing-story-intro student-journey-intro landing-scroll-heading" data-sc-in="">
        <p className="landing-story-eyebrow">{t("INSIDE THE STUDENT APP")}</p>
        <h2 id="student-journey-title">{t("Follow a study journey.")}</h2>
        <p className="student-journey-subtitle">{t("From choosing what to study to understanding what happened.")}</p>
      </div>
      <LandingScreenStory steps={steps} />
    </section>
  );
}
