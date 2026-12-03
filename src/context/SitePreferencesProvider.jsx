import { useEffect, useLayoutEffect, useState } from "react";
import { LandingLanguageContext, landingLanguages } from "../pages/landing/landingLanguage";
import { SitePreferencesContext } from "./sitePreferences";
import "@fontsource-variable/alexandria";
import "../css/common/SitePreferences.css";

const themeKey = "focuslens-landing-theme";
const languageKey = "focuslens-landing-language";
const darkQuery = "(prefers-color-scheme: dark)";

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The preference still applies for this visit.
  }
}

export default function SitePreferencesProvider({ children }) {
  const [language, setLanguage] = useState(() => readPreference(languageKey) === "en" ? "en" : "ar");
  const [themeOverride, setThemeOverride] = useState(() => readPreference(themeKey));
  const [systemDark, setSystemDark] = useState(() => matchMedia(darkQuery).matches);
  const locale = landingLanguages[language];
  const theme = themeOverride === "dark" || themeOverride === "light" ? themeOverride : systemDark ? "dark" : "light";

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = locale.lang;
    root.dir = locale.dir;
    root.dataset.siteTheme = theme;
  }, [locale, theme]);

  useEffect(() => {
    const preference = matchMedia(darkQuery);
    const update = (event) => setSystemDark(event.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  function changeLanguage(next) {
    setLanguage(next);
    savePreference(languageKey, next);
  }

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setThemeOverride(next);
    savePreference(themeKey, next);
  }

  return (
    <SitePreferencesContext.Provider value={{ language, locale, theme, changeLanguage, toggleTheme }}>
      <LandingLanguageContext.Provider value={locale}>{children}</LandingLanguageContext.Provider>
    </SitePreferencesContext.Provider>
  );
}
