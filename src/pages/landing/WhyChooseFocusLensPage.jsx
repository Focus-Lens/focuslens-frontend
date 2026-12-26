import LandingNavbar from "./LandingNavbar";
import WhyChooseHero from "./WhyChooseHero";
import WhyFocusComparison from "./WhyFocusComparison";
import { useRef } from "react";
import useLandingMotion from "./useLandingMotion";
import LandingPricingSection from "./LandingPricingSection";
import WhyFeatureGallery from "./WhyFeatureGallery";
import WhyParentDashboard from "./WhyParentDashboard";
import WhyHowItWorks from "./WhyHowItWorks";
import LandingFinalCtaSection from "./LandingFinalCtaSection";
import LandingFooter from "./LandingFooter";
import { useSitePreferences } from "../../context/sitePreferences";
import "../../css/landing/LandingPage.css";
import "../../css/landing/LandingScrollMotion.css";
import "../../css/landing/LandingTheme.css";
import "../../css/landing/LandingLanguage.css";

export default function WhyChooseFocusLensPage() {
  const { locale, theme } = useSitePreferences();
  const landingRef = useRef(null);
  useLandingMotion(landingRef);
  return (
    <main className="landing-page landing-home why-choose-page" lang={locale.lang} dir={locale.dir} data-theme={theme} ref={landingRef}>
      <LandingNavbar />
      <div className="landing-fold" data-sc-act="flow">
        <div className="why-focus-stage"><WhyChooseHero /></div>
      </div>
      <div className="landing-fold" data-sc-act="flow"><WhyFocusComparison /></div>
      <div className="landing-fold" data-sc-act="flow"><LandingPricingSection /></div>
      <div className="landing-fold" data-sc-act="flow"><WhyFeatureGallery /></div>
      <div className="landing-fold landing-fold--parents" data-sc-act="flow"><WhyParentDashboard /></div>
      <div className="landing-fold" data-sc-act="flow"><WhyHowItWorks /></div>
      <div className="landing-fold"><LandingFinalCtaSection /></div>
      <LandingFooter />
    </main>
  );
}
