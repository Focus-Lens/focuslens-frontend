import { useLandingLanguage } from "./landingLanguage";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const questions = [
  { question: "What can a parent see?", answer: "The connection screen lists study and focus time, sessions and subjects, progress and streaks, and weekly goals. It says this information is shared automatically while connected." },
  { question: "Does my child approve the connection?", answer: "Yes. Your child reviews the listed sharing information and approves the connection in the student app." },
  { question: "Can my child study with paper?", answer: "Paper mode is part of the FocusLens design. Its available insights differ from digital mode." },
  { question: "What is included in Free?", answer: "Free includes Session Lock, comprehension checks, AI study support and study analytics for one student." },
  { question: "What does Premium add?", answer: "Premium gives one student more study sessions and more access to the AI study chatbot, plus progress reports, advanced personalization, notifications and enhanced parent insights." },
  { question: "Can I connect more than one child?", answer: "Family provides Premium for up to three students, with individual profiles and reports in one parent dashboard." },
  { question: "Which devices are supported?", answer: "Device compatibility and download links will be confirmed for launch. See the compatibility preview." },
  { question: "How do billing and account deletion work?", answer: "Approved billing and account-deletion guidance is being finalized. The Help and legal previews identify the remaining information." },
];

export default function LandingFaqSection() {
  const { t } = useLandingLanguage();
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section className="landing-faq" id="faqs" aria-labelledby="landing-faq-title">
      <div className="landing-faq-inner">
        <h2 id="landing-faq-title">{t("FocusLens answers,")} <span>{t("in one place.")}</span></h2>
        <div className="landing-faq-list">
          {questions.map(({ question, answer }, index) => {
            const isOpen = openIndex === index;
            const answerId = `landing-faq-answer-${index}`;
            return (
              <article className={`landing-faq-item${isOpen ? " is-open" : ""}`} key={question}>
                <button className="landing-faq-question" type="button" aria-expanded={isOpen} aria-controls={answerId} onPointerDown={(event) => event.stopPropagation()} onClick={() => setOpenIndex(isOpen ? -1 : index)}>
                  <span>{t(question)}</span><span className="landing-faq-icon" aria-hidden="true">{isOpen ? "−" : "+"}</span>
                </button>
                <div className="landing-faq-answer" id={answerId} aria-hidden={!isOpen}><p>{t(answer)}</p></div>
              </article>
            );
          })}
        </div>
        <Link className="landing-faq-all" to="/faqs">{t("See all FAQs")} <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}


