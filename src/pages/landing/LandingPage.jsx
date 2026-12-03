
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GettingStartedSection from "./GettingStartedSection";
import StudentJourneySection from "./StudentJourneySection";
import FocusDistractionsSection from "./FocusDistractionsSection";
import ParentConversationSection from "./ParentConversationSection";
import ReasonsToReturnSection from "./ReasonsToReturnSection";
import LandingPricingSection from "./LandingPricingSection";
import LandingFaqSection from "./LandingFaqSection";
import LandingFinalCtaSection from "./LandingFinalCtaSection";
import LandingFooter from "./LandingFooter";
import LandingBenefitsSection from "./LandingBenefitsSection";
import HeroMascot from "./HeroMascot";
import SitePreferenceControls from "../../components/ui/SitePreferenceControls";
import { useSitePreferences } from "../../context/sitePreferences";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import brandMascot from "../../assets/logo.png";
import topWave from "../../assets/landing/landing-wave-top.svg";
import middleWave from "../../assets/landing/landing-wave-middle.svg";
import bottomWave from "../../assets/landing/landing-wave-bottom.svg";
import "../../css/landing/LandingPage.css";
import "../../css/landing/LandingScrollMotion.css";
import "../../css/landing/LandingTheme.css";
import "../../css/landing/LandingLanguage.css";

const navigation = [
  ["How it works", "#how-it-works"],
  ["Features", "#features"],
  ["Pricing", "#pricing"],
  ["FAQs", "#faqs"],
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { locale, theme } = useSitePreferences();
  const { arabic, t } = locale;
  const mobileNavRef = useRef(null);
  const landingRef = useRef(null);
  const mobileToggleRef = useRef(null);
  const scrollAnimationRef = useRef(0);
  const accountName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email?.split("@")[0] || "Account";
  const accountInitial = (user?.firstName?.[0] || user?.email?.[0] || "A").toUpperCase();

  useEffect(() => {
    window.dispatchEvent(new Event("resize"));
  }, [locale.lang]);

  useEffect(() => {
    const landing = landingRef.current;
    const folds = [...landing.querySelectorAll(".landing-fold[data-sc-act]")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let engine;
    let disposed = false;

    function measureFolds() {
      const viewport = window.innerHeight;
      const sizes = folds.map((fold) => ({
        height: fold.offsetHeight,
        top: fold.getBoundingClientRect().top + window.scrollY,
        nextHeight: fold.nextElementSibling.offsetHeight,
      }));
      folds.forEach((fold, index) => {
        const { height, top, nextHeight } = sizes[index];
        const span = viewport + height;
        fold.style.setProperty("--fold-span", `${span}px`);
        fold.style.setProperty("--fold-start", (Math.max(height, viewport - top) + 24) / span);
        fold.style.setProperty("--fold-next-height", `${nextHeight}px`);
      });
    }

    function layoutFolds() {
      // ScrollCraft measures nested scenes in their resting positions.
      landing.dataset.measuringFolds = "";
      measureFolds();
      engine?.layout();
      delete landing.dataset.measuringFolds;
    }

    const foldSizes = new ResizeObserver(layoutFolds);

    function stop() {
      engine?.destroy();
      engine = undefined;
      foldSizes.disconnect();
      window.removeEventListener("resize", layoutFolds);
      delete landing.dataset.scrollCraft;
    }

    async function syncMotion() {
      if (motion.matches) {
        stop();
        return;
      }

      try {
        await import("../../vendor/scrollcraft/scrollcraft.js");
      } catch {
        return;
      }
      if (disposed || motion.matches || engine) return;

      for (const reveal of landing.querySelectorAll("[data-sc-in]")) {
        if (reveal.getBoundingClientRect().top < window.innerHeight) reveal.classList.add("sc-in");
      }
      engine = window.ScrollCraft.mount(landing);
      measureFolds();
      folds.forEach((fold) => foldSizes.observe(fold));
      foldSizes.observe(folds.at(-1).nextElementSibling);
      window.addEventListener("resize", layoutFolds, { passive: true });
      landing.dataset.scrollCraft = "ready";
    }

    void syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      disposed = true;
      motion.removeEventListener("change", syncMotion);
      stop();
    };
  }, []);

  function scrollToSection(event, href) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    window.history.pushState(null, "", href);
    if (scrollAnimationRef.current) window.cancelAnimationFrame(scrollAnimationRef.current);

    const headerHeight = document.querySelector(".landing-header")?.getBoundingClientRect().height || 0;
    const startY = window.scrollY;
    const anchor = target.parentElement?.matches(".landing-fold") ? target.parentElement : target;
    const targetY = Math.max(0, startY + anchor.getBoundingClientRect().top - headerHeight);
    const distance = targetY - startY;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1050;
    const startedAt = performance.now();

    if (!duration || Math.abs(distance) < 1) {
      window.scrollTo(0, targetY);
      scrollAnimationRef.current = 0;
      return;
    }

    const animate = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      window.scrollTo(0, startY + distance * eased);
      if (progress < 1) scrollAnimationRef.current = window.requestAnimationFrame(animate);
      else scrollAnimationRef.current = 0;
    };
    scrollAnimationRef.current = window.requestAnimationFrame(animate);
  }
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
    <main className="landing-page landing-home" lang={locale.lang} dir={locale.dir} data-theme={theme} ref={landingRef}>
      <header className="landing-header">
        <Link className="landing-brand" to="/" aria-label={t("FocusLens home")}>
          <img src={brandMascot} alt="" />
          <span>FocusLens</span>
        </Link>

        <nav ref={mobileNavRef} className={`landing-nav${mobileMenuOpen ? " is-open" : ""}`} aria-label={t("Main navigation")}>
          {navigation.map(([label, href]) => (
            <a href={href} key={label} onClick={(event) => { setMobileMenuOpen(false); scrollToSection(event, href); }}>{t(label)}</a>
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

      <div className="landing-fold" data-sc-act="flow">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero-light" data-sc-parallax="-.35" aria-hidden="true" />
          <div className="landing-hero-inner">
            <div className="landing-copy">
              <p className="landing-eyebrow">{t("STUDENT APP + PARENT DASHBOARD")}</p>
              <h1 id="landing-title">
                <span>{t("Help them build focus.")}</span>
                <span className="landing-title-accent">{arabic ? t("Stay part of their progress.") : <>Stay part of<br className="desktop-break" /> their progress.</>}</span>
              </h1>
              <p className="landing-description">
                {t("FocusLens guides your child through study sessions and gives you shared summaries to support their progress.")}
              </p>
              <div className="landing-hero-actions">
                <Link className="landing-button landing-button--primary landing-create-account" to="/register">{t("Create parent account")}</Link>
                <a className="landing-button landing-button--light landing-how-button" href="#student-app" onClick={(event) => scrollToSection(event, "#student-app")}>{t("See how it works")}</a>
              </div>
              <a className="landing-student-link" href="https://tally.so/r/yXXaV0">
                {t("Student? Explore the app")} <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>
            <HeroMascot />
          </div>
          <div className="landing-waves" aria-hidden="true">
            <img className="landing-wave landing-wave--top" data-sc-parallax=".4" src={topWave} alt="" />
            <img className="landing-wave landing-wave--middle" data-sc-parallax=".8" src={middleWave} alt="" />
            <img className="landing-wave landing-wave--bottom" data-sc-parallax="1.2" src={bottomWave} alt="" />
          </div>
        </section>
      </div>
      <div className="landing-fold" data-sc-act="flow"><GettingStartedSection /></div>
      <div className="landing-fold" data-sc-act="flow"><LandingBenefitsSection /></div>
      <div className="landing-fold" data-sc-act="flow"><StudentJourneySection /></div>
      <div className="landing-fold" data-sc-act="flow"><FocusDistractionsSection /></div>
      <div className="landing-fold" data-sc-act="flow"><ParentConversationSection /></div>
      <div className="landing-fold" data-sc-act="flow"><ReasonsToReturnSection /></div>
      <div className="landing-fold" data-sc-act="flow"><LandingPricingSection /></div>
      <div className="landing-fold" data-sc-act="flow"><LandingFaqSection /></div>
      <div className="landing-fold"><LandingFinalCtaSection /></div>
      <LandingFooter />

    </main>
  );
}





























