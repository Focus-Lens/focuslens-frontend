import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import brandMascot from "../../assets/logo.png";
import SitePreferenceControls from "../../components/ui/SitePreferenceControls";
import { useLandingLanguage } from "./landingLanguage";
import "../../css/landing/LandingPage.css";

const links = [
  ["Privacy policy", "/privacy-policy"],
  ["Terms of use", "/terms-of-use"],
];

export default function LegalPolicyNavbar() {
  const { t } = useLandingLanguage();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (navRef.current?.contains(event.target) || toggleRef.current?.contains(event.target)) return;
      setMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <header className="landing-header legal-policy-header">
      <Link className="landing-brand" to="/" aria-label={t("FocusLens home")}>
        <img src={brandMascot} alt="" />
        <span>FocusLens</span>
      </Link>
      <nav ref={navRef} className={`legal-policy-nav${menuOpen ? " is-open" : ""}`} aria-label={t("Legal pages")}>
        {links.map(([label, href]) => (
          <Link
            key={href}
            to={href}
            aria-current={pathname === href ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {t(label)}
          </Link>
        ))}
        <Link className="landing-button landing-button--light legal-policy-back" to="/" onClick={() => setMenuOpen(false)}>
          {t("Back to FocusLens")}
        </Link>
      </nav>
      <div className="legal-policy-controls">
        <SitePreferenceControls />
        <button
          ref={toggleRef}
          className="legal-policy-menu-toggle"
          type="button"
          aria-label={t(menuOpen ? "Close navigation menu" : "Open navigation menu")}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
