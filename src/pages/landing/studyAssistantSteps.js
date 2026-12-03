import assistantScreen from "../../assets/landing/figma-screens/study-assistant-default.webp";
import explanationScreen from "../../assets/landing/figma-screens/study-assistant-explanation.webp";
import studyScreen from "../../assets/landing/figma-screens/study-with-assistant.webp";

const frame = { width: 390, height: 844 };

export const studyWithAssistant = {
  screen: studyScreen,
  alt: "Digital study session with a cell division diagram and a Study Assistant button.",
  detail: { ...frame, left: 13, top: 332, right: 377, bottom: 578 },
};

export const studyAssistantSteps = [
  {
    eyebrow: "AI STUDY ASSISTANT",
    title: "Ask about what you’re studying.",
    description: "Open the assistant from the session to ask about your material or pick a suggested prompt.",
    screen: assistantScreen,
    alt: "Study Assistant with the Cell Division PDF and three suggested prompts.",
    detail: { ...frame, left: 13, top: 461, right: 377, bottom: 736 },
  },
  {
    title: "Get an explanation you can follow.",
    description: "See a simpler explanation, check the source, or try a practice question.",
    screen: explanationScreen,
    alt: "Study Assistant explaining cell division with a link to the source and two follow-up options.",
    detail: { ...frame, left: 12, top: 358, right: 378, bottom: 631 },
  },
];
