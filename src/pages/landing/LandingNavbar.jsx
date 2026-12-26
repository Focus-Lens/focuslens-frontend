import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { useSitePreferences } from "../../context/sitePreferences";
import SitePreferenceControls from "../../components/ui/SitePreferenceControls";
import brandMascot from "../../assets/logo.png";

const navigation = [
  ["How it works", "#how-it-works"],
  ["Features", "#features"],
  ["Pricing", "#pricing"],
  ["FAQs", "#faqs"],
];

export default function LandingNavbar({ onSectionClick }) {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { locale } = useSitePreferences();
  const { t } = locale;
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileNavRef = useRef(null);
  const mobileToggleRef = useRef(null);
  const accountName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email?.split("@")[0] || "Account";
  const accountInitial = (user?.firstName?.[0] || user?.email?.[0] || "A").toUpperCase();

  async function handleSignOut() {
    setAccountMenuOpen(false);
    await logout().catch(() => {});
    navigate("/", { replace: true });
  }

  useEffect(() => {
    const closeAccountMenu = (event) => {
      const accountMenuIsTarget = event.composedPath().some((node) => node instanceof Element && node.closest(".landing-account-menu"));
      if (!accountMenuIsTarget) setAccountMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeAccountMenu);
    return () => document.removeEventListener("pointerdown", closeAccountMenu);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (mobileNavRef.current?.contains(event.target) || mobileToggleRef.current?.contains(event.target)) return;
      setMobileMenuOpen(false);
    };
    const closeOnEscape = (event) => { if (event.key === "Escape") setMobileMenuOpen(false); };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);



  return (
      <header className="landing-header">
        <Link className="landing-brand" to="/" aria-label={t("FocusLens home")}>
          <img src={brandMascot} alt="" />
          <span>FocusLens</span>
        </Link>

        <nav ref={mobileNavRef} className={`landing-nav${mobileMenuOpen ? " is-open" : ""}`} aria-label={t("Main navigation")}>
          {navigation.map(([label, href]) => (
            <a href={onSectionClick ? href : `/${href}`} key={label} onClick={(event) => { setMobileMenuOpen(false); onSectionClick?.(event, href); }}>{t(label)}</a>
          ))}
          <div className="landing-mobile-actions">
            {isAuthenticated ? (
              <>
                <Link className="landing-button landing-button--primary" to="/overview" onClick={() => setMobileMenuOpen(false)}>{t("Go to dashboard")}</Link>
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>{t("Account settings")}</Link>
                <button type="button" onClick={() => { setMobileMenuOpen(false); handleSignOut(); }}>{t("Sign out")}</button>
              </>
            ) : (
              <>
                <Link className="landing-button landing-button--light" to="/sign-in" onClick={() => setMobileMenuOpen(false)}>{t("Sign in")}</Link>
                <Link className="landing-button landing-button--primary" to="/register" onClick={() => setMobileMenuOpen(false)}>{t("Register")}</Link>
              </>
            )}
          </div>
        </nav>

        <div className="landing-home-controls">
          <SitePreferenceControls />
          <button
            ref={mobileToggleRef}
            className="landing-mobile-menu-toggle"
            type="button"
            aria-label={t(mobileMenuOpen ? "Close navigation menu" : "Open navigation menu")}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span /><span /><span />
          </button>

          <div className="landing-header-actions">
            {isAuthenticated ? (
              <>
                <Link className="landing-button landing-button--primary landing-dashboard-link" to="/overview">{t("Go to dashboard")}</Link>
                <div className="landing-account-menu">
                  <button
                    className="landing-account-trigger"
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={accountMenuOpen}
                    onClick={() => setAccountMenuOpen((open) => !open)}
                    onKeyDown={(event) => { if (event.key === "Escape") setAccountMenuOpen(false); }}
                  >
                    <span className="landing-account-avatar" aria-hidden="true">{accountInitial}</span>
                    <span className="landing-account-name">{accountName}</span>
                    <ChevronDown size={15} aria-hidden="true" />
                  </button>
                  {accountMenuOpen && (
                    <div className="landing-account-dropdown" role="menu">
                      <Link to="/profile" role="menuitem" onClick={() => setAccountMenuOpen(false)}>{t("Account settings")}</Link>
                      <button type="button" role="menuitem" onClick={handleSignOut}>{t("Sign out")}</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link className="landing-button landing-button--light landing-sign-in" to="/sign-in">{t("Sign in")}</Link>
                <Link className="landing-button landing-button--primary landing-register" to="/register">{t("Register")}</Link>
              </>
            )}
          </div>
        </div>
      </header>

  );
}
