import { useId } from "react";
import { useLandingLanguage } from "./landingLanguage";

export default function LandingThemeSwitch({ dark, onToggle }) {
  const maskId = useId();
  const { t } = useLandingLanguage();

  return (
    <button className="landing-theme-switch" type="button" role="switch"
      aria-label={t("Dark mode")} aria-checked={dark} onClick={onToggle}>
      <span className="landing-theme-track" aria-hidden="true">
        <svg className="landing-theme-day" viewBox="0 0 32 24">
          <path opacity=".65" d="M19 10a3 3 0 0 1-.3-6 4.5 4.5 0 0 1 8.6.6 2.7 2.7 0 1 1 .2 5.4Z" />
          <path d="M7 21a4 4 0 0 1-.4-8 6 6 0 0 1 11.5.8 3.6 3.6 0 1 1 .3 7.2Z" />
        </svg>
        <svg className="landing-theme-stars" viewBox="0 0 24 24">
          <path d="M6 1l1.2 3.5L11 6l-3.8 1.5L6 11 4.7 7.5 1 6l3.7-1.5L6 1ZM17 10l1 2.8 2.8 1.1-2.8 1.2-1 2.9-1.1-2.9-2.9-1.2 2.9-1.1L17 10Z" />
          <circle cx="6" cy="18" r="1" />
          <circle cx="17.5" cy="4" r=".9" />
        </svg>
        <svg className="landing-theme-thumb" viewBox="0 0 32 32">
          <mask id={maskId}>
            <rect width="32" height="32" fill="white" />
            <circle className="landing-theme-moon-cutout" cx="10" cy="12" r="13" fill="black" />
          </mask>
          <path className="landing-theme-sun-rays" d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2" />
          <circle className="landing-theme-disc" cx="16" cy="16" r="14" mask={`url(#${maskId})`} />
        </svg>
      </span>
    </button>
  );
}
