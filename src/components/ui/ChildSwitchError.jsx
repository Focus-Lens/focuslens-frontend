import "../../css/dashboard/ChildSwitchError.css";
import { useLandingLanguage } from "../../pages/landing/landingLanguage";

const sectionNames = {
  Overview: "overview",
  Reports: "reports",
  Progress: "progress",
  "Study Goals": "study goals",
  Children: "profile",
};

export default function ChildSwitchError({ title, onRetry }) {
  const { arabic, t } = useLandingLanguage();
  const section = sectionNames[title] || title.toLowerCase();

  return (
    <main className="child-switch-error" role="alert" aria-live="polite">
      <h1>{t(title)}</h1>
      <section className="child-switch-error-card">
        <h2>{arabic ? "مقدرناش نحمّل الصفحة للطالب ده" : `We couldn’t load this child’s ${section}`}</h2>
        <p>{t("Try again, or choose another child from the menu. The previous child’s data stays hidden.")}</p>
        <button type="button" onClick={onRetry}>
          {t("Try again")}
        </button>
      </section>
    </main>
  );
}

export function ChildNoData({ title, heading, description }) {
  const { t } = useLandingLanguage();
  function chooseAnotherChild() {
    window.dispatchEvent(new Event("focuslens:open-child-picker"));
  }

  return (
    <main className="child-no-data">
      <h1>{t(title)}</h1>
      <section className="child-no-data-card">
        <h2>{t(heading)}</h2>
        <p>{t(description)}</p>
        <button type="button" onClick={chooseAnotherChild}>
          {t("Choose another child")}
        </button>
      </section>
    </main>
  );
}
