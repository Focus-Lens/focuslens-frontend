import { useSitePreferences } from "../../context/sitePreferences";
import LandingThemeSwitch from "../../pages/landing/LandingThemeSwitch";

export default function SitePreferenceControls() {
  const { language, locale, theme, changeLanguage, toggleTheme } = useSitePreferences();
  return (
    <div className="site-preference-controls">
      <div className="landing-language-toggle" dir="ltr" role="group" aria-label={locale.t("Language")}>
        <button type="button" lang="ar" dir="rtl" aria-pressed={language === "ar"} onClick={() => changeLanguage("ar")}>عربي</button>
        <button type="button" lang="en" aria-pressed={language === "en"} onClick={() => changeLanguage("en")}>EN</button>
      </div>
      <LandingThemeSwitch dark={theme === "dark"} onToggle={toggleTheme} />
    </div>
  );
}
