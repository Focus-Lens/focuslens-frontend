import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import LegalPolicyNavbar from "../landing/LegalPolicyNavbar";
import LandingFinalCtaSection from "../landing/LandingFinalCtaSection";
import LandingFooter from "../landing/LandingFooter";
import { useLandingLanguage } from "../landing/landingLanguage";
import { ParentLayout } from "../../components/ui/CommonUI";
import { api } from "../../services/api";
import "../../css/legal/LegalDocument.css";

const fallbackTerms = [
  ["Acceptance of terms", "By using FocusLens, users acknowledge these terms. [Legal review: replace with approved acceptance language.]"],
  ["Account responsibilities", "Parents and students are responsible for account access and accurate account information. [Legal review: confirm obligations and limitations.]"],
  ["Parent and student connections", "Approved connections control relationship visibility. Connecting accounts does not provide unrestricted access to student information."],
  ["Acceptable use", "[Legal review required: add approved permitted and prohibited use language.]"],
  ["Privacy and personal information", "Use of personal information is described in the Privacy Policy. [Legal review: confirm the final cross-reference language.]"],
  ["Service availability", "[Legal review required: describe availability, maintenance, and service-change language.]"],
  ["Account suspension or termination", "[Legal review required: describe grounds, process, and effects of account suspension or termination.]"],
  ["Changes to the terms", "[Legal review required: explain how changes become effective and how users will be notified.]"],
  ["Contact and support", "[Legal review required: add approved support and legal contact details.]"],
];

const fallbackPrivacy = [
  ["Information we collect", "We collect your name, email address and sign-in details. When you invite a student, we use the details you enter for their setup, such as their name, date of birth, grade and subjects. If you buy a subscription, we also keep billing and payment-status information."],
  ["How we use information", "We use these details to manage your account, send account and invitation emails, and show shared study summaries in your dashboard. If you buy a plan, we use billing details to process the purchase and show its status."],
  ["Parent and student relationships", "A student reviews the invitation and what the connection shares before approving it. While the connection is active, your dashboard can show shared study time, session summaries, progress and weekly goals."],
  ["How information is shared", "We use service providers to host the website and send account emails. If you pay for a plan, you enter payment details on Paymob's checkout page. Where enabled, Vercel Web Analytics and Speed Insights help us understand website visits and performance."],
  ["Data security and retention", "The dashboard requires sign-in and checks which student accounts are connected to yours before showing their shared information. If you request account deletion, FocusLens disables your account before it removes account records after the recovery window."],
  ["Privacy choices", "In Profile & Account, you can edit your profile details or request account deletion. You can also change your password through the account recovery flow."],
  ["Policy updates", "The current privacy information is available on this page. Use the Parent and Student tabs to see how FocusLens uses information in each account."],
];

const fallbackStudentPrivacy = [
  ["Information we collect", "We collect your account and profile details, such as your name, email address, date of birth and grade. We also collect information about your study sessions, such as subjects, study time, activity during a session and answers to learning checks."],
  ["How we use information", "We use this information to help you sign in, set up sessions and show your progress. When you use AI study tools, FocusLens can process the study material or messages you submit to provide learning checks or study help."],
  ["Parent and student relationships", "You review what will be shared when you receive an invitation from a parent. If you approve the connection, the parent can see shared information such as study time, sessions, progress and weekly goals while the connection is active."],
  ["How information is shared", "We use service providers to run FocusLens and deliver features such as account emails and AI study tools. Where enabled, Vercel Web Analytics and Speed Insights help us understand website visits and performance."],
  ["Data security and retention", "FocusLens requires sign-in and checks account permissions before showing study information. If you request account deletion, FocusLens disables your account before it removes account records after the recovery window."],
  ["Privacy choices", "You can edit your student profile and decide whether to accept a parent connection. Review the sharing details in the invitation before making that choice."],
  ["Policy updates", "You can return to this page to read the current privacy information for student accounts."],
];

function parseTerms(content) {
  const lines = String(content || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return lines.length < 2 ? fallbackTerms : lines.reduce((all, line, index) => index % 2 ? all : [...all, [line, lines[index + 1] || ""]], []);
}

function readPrivacySections(document) {
  const lines = typeof document?.content === "string"
    ? document.content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    : [];
  const sections = Array.isArray(document?.sections)
    ? document.sections.map((item) => Array.isArray(item) ? item : [item?.title, item?.content])
    : lines.length % 2 === 0
      ? lines.flatMap((line, index) => index % 2 ? [] : [[line, lines[index + 1]]])
      : [];

  const reviewMarker = /\[\s*legal review\b/i;
  return sections.length && sections.every((section) =>
    [section[0], section[1]].every((field) => typeof field === "string" && field.trim() && !reviewMarker.test(field)),
  ) ? sections : null;
}

export default function LegalDocument({ type }) {
  const { arabic, t } = useLandingLanguage();
  const isPrivacy = type === "privacy";
  const location = useLocation();
  const [audience, setAudience] = useState("Parent");
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState("");
  const [response, setResponse] = useState(null);

  useEffect(() => {
    let active = true;
    api(`/api/${isPrivacy ? "privacy" : "terms"}?audience=${audience}`, { auth: false })
      .then((result) => active && setResponse({ audience, isPrivacy, result }))
      .catch(() => active && setResponse({ audience, isPrivacy, result: null }));
    return () => { active = false; };
  }, [audience, isPrivacy]);

  const title = isPrivacy ? "Privacy Policy" : "Terms of Use";
  const document = response?.audience === audience && response.isPrivacy === isPrivacy ? response.result : null;
  const publishedPrivacy = useMemo(() => isPrivacy ? readPrivacySections(document) : null, [document, isPrivacy]);
  const sections = useMemo(() => isPrivacy
    ? publishedPrivacy || (audience === "Student" ? fallbackStudentPrivacy : fallbackPrivacy)
    : parseTerms(document?.content), [audience, document, isPrivacy, publishedPrivacy]);
  const publishedOn = Date.parse(document?.publishedOnUtc);
  const updated = isPrivacy
    ? "Dec. 1st 2026"
    : Number.isFinite(publishedOn)
      ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(publishedOn)
      : "[Month DD, YYYY]";
  const childId = new URLSearchParams(location.search).get("childId");
  const sectionIds = useMemo(() => sections.map(([heading]) => heading.replaceAll(" ", "-")), [sections]);
  const currentSectionId = sectionIds.includes(activeSectionId) ? activeSectionId : sectionIds[0] || "";

  useEffect(() => {
    let frame = 0;
    const updateActiveSection = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const marker = window.scrollY + 150;
        let current = sectionIds[0] || "";
        for (const id of sectionIds) {
          const section = window.document.getElementById(id);
          if (section && section.getBoundingClientRect().top + window.scrollY <= marker) current = id;
        }
        setActiveSectionId(current);
      });
    };
    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [sectionIds]);

  function goToSection(event, heading) {
    event.preventDefault();
    const id = heading.replaceAll(" ", "-");
    const target = window.document.getElementById(id);
    if (!target) return;
    setActiveSectionId(id);
    setIsTocOpen(false);
    const top = target.getBoundingClientRect().top + window.scrollY - 112;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    window.history.replaceState(null, "", `#${id}`);
  }

  function backToTop(event) {
    event.preventDefault();
    const firstSectionId = sectionIds[0];
    const target = firstSectionId && window.document.getElementById(firstSectionId);
    if (!target) return;

    setActiveSectionId(firstSectionId);
    setIsTocOpen(false);
    const top = target.getBoundingClientRect().top + window.scrollY - 168;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${firstSectionId}`);
  }

  const note = isPrivacy
    ? (childId ? "This view reflects the information available through the selected child connection." : audience === "Student" ? "Your study information is shared with a parent only through a connection you review and approve." : "FocusLens only shows parents information associated with their account and approved student connections.")
    : "Connecting a parent and student account does not automatically provide unrestricted access to all student information. Visibility depends on the approved relationship and FocusLens privacy rules.";

  return (
    <div className={`legal-page-shell${isPrivacy ? "" : " legal-page-shell--terms"}`}>
      <LegalPolicyNavbar />
      <ParentLayout>
        <main className="legal-page">
          <header className="legal-policy-intro" id="legal-page-top">
            <div className="legal-policy-intro-inner">
              <h1>{t(title)}</h1>
              <p>{t(isPrivacy ? "Learn what information FocusLens uses and how it is protected." : "The rules and responsibilities that apply when using FocusLens.")}</p>
              <small>{t("Last updated:")} {t(updated)}</small>
            </div>
          </header>
          <div className="legal-policy-content">
            <div className="legal-audience" role="tablist" aria-label={t("Choose policy audience")}>
              {["Parent", "Student"].map((option) => (
                <button key={option} type="button" role="tab" aria-selected={audience === option} className={audience === option ? "active" : ""} onClick={() => setAudience(option)}>{t(option)}</button>
              ))}
            </div>
            <div className="legal-summary-grid">
              <section className={audience === "Parent" ? "active" : ""}>
                <b>{t("Parent summary")}</b>
                <p>{t(isPrivacy
                  ? "FocusLens uses your account and invitation details so you can sign in, connect with your child and view their shared study progress."
                  : "FocusLens uses account and relationship information to provide the parent application experience, secure user access, and support parent/student relationships.")}</p>
              </section>
              <section className={audience === "Student" ? "active" : ""}>
                <b>{t("Student summary")}</b>
                <p>{t(isPrivacy
                  ? "FocusLens uses your profile and study activity to guide your sessions and show your progress. You can review what a parent will see before approving a connection."
                  : "FocusLens uses account, profile, and learning preference information to provide the student application experience, secure user access, and support learning workflows.")}</p>
              </section>
            </div>
              <section key={audience} className="legal-document-card">
              <aside>
                <b>{t("On this page")}</b>
                <button type="button" className="legal-toc-toggle" aria-expanded={isTocOpen} onClick={() => setIsTocOpen((open) => !open)}>
                  <span className="legal-toc-current"><small>{t("On this page")}</small><strong>{t(sections.find(([heading]) => heading.replaceAll(" ", "-") === currentSectionId)?.[0] || "")}</strong></span>
                  <span className="legal-toc-chevron" aria-hidden="true">⌄</span>
                </button>
                <nav className={`legal-toc-links${isTocOpen ? " is-open" : ""}`} aria-label={t("On this page")}>
                  {sections.map(([heading]) => {
                    const id = heading.replaceAll(" ", "-");
                    return <a key={heading} className={id === currentSectionId ? "active" : ""} href={`#${id}`} onClick={(event) => goToSection(event, heading)}>{t(heading)}</a>;
                  })}
                </nav>
              </aside>
              <div className="legal-content">
                {sections.map(([heading, content]) => {
                  const copy = t(content);
                  const englishFallback = arabic && copy === content && !/[\u0600-\u06ff]/.test(content);
                  return (
                    <article id={heading.replaceAll(" ", "-")} key={heading}>
                      <h2>{t(heading)}</h2>
                      <p lang={englishFallback ? "en" : undefined} dir={englishFallback ? "ltr" : undefined}>{copy}</p>
                    </article>
                  );
                })}
              </div>
              <p className="legal-note"><span aria-hidden="true">◈</span>{t(note)}</p>
              <a className="legal-back-to-top" href="#legal-page-top" onClick={backToTop}>{t("Back to top ↑")}</a>
            </section>
          </div>
        </main>
      </ParentLayout>
      <LandingFinalCtaSection />
      <LandingFooter />
    </div>
  );
}
