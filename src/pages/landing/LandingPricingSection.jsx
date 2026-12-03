import { useLandingLanguage } from "./landingLanguage";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { Check, MousePointer2 } from "lucide-react";
import { Link } from "react-router-dom";
import RollingPlanPrice from "../../components/ui/RollingPlanPrice";
import { getPlanPrice, planCatalog, planSelectionStorageKey, yearlyDiscountPercent } from "../../data/subscriptionPlans";

export default function LandingPricingSection() {
  const { arabic, t } = useLandingLanguage();
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [previewRunning, setPreviewRunning] = useState(false);
  const [previewCycle, setPreviewCycle] = useState("monthly");
  const [cursor, setCursor] = useState(null);
  const pricing = useRef(null);
  const previewButton = useRef(null);
  const monthlyButton = useRef(null);
  const yearlyButton = useRef(null);
  const premiumTitle = useRef(null);
  const { isAuthenticated } = useAuth();
  const displayedCycle = previewRunning ? previewCycle : billingCycle;
  const planLabel = (plan) => arabic && plan.id === "free" ? "مجاني" : plan.name;

  useEffect(() => {
    if (!previewRunning) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => setPreviewRunning(false);
    const escape = (event) => { if (event.key === "Escape") stop(); };
    const pointAt = (target, { clicking = false, lift = false } = {}) => {
      const rect = target.getBoundingClientRect();
      if (rect.top < 96 || rect.bottom > window.innerHeight - 24) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      const section = pricing.current.getBoundingClientRect();
      setCursor({
        x: rect.left + rect.width / 2 - section.left,
        y: rect.top + rect.height / 2 - section.top,
        clicking,
        lift,
      });
    };

    const timers = [
      [20, () => pointAt(yearlyButton.current)],
      [620, () => { pointAt(yearlyButton.current, { clicking: true }); setPreviewCycle("yearly"); }],
      [950, () => pointAt(yearlyButton.current)],
      [1380, () => pointAt(premiumTitle.current)],
      [1820, () => pointAt(premiumTitle.current, { lift: true })],
      [2750, () => pointAt(monthlyButton.current)],
      [3420, () => { pointAt(monthlyButton.current, { clicking: true }); setPreviewCycle("monthly"); }],
      [3800, () => pointAt(monthlyButton.current)],
      [4270, stop],
    ].map(([delay, step]) => window.setTimeout(step, delay));

    motion.addEventListener("change", stop);
    window.addEventListener("keydown", escape);
    window.addEventListener("resize", stop);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      motion.removeEventListener("change", stop);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("resize", stop);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [previewRunning]);

  function togglePreview() {
    if (previewRunning) {
      setPreviewRunning(false);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPreviewCycle("monthly");
    setCursor(null);
    setPreviewRunning(true);
  }

  function stopPreviewOnInteraction(event) {
    if (!previewButton.current?.contains(event.target)) setPreviewRunning(false);
  }

  function changeCycle(cycle) {
    setPreviewRunning(false);
    setBillingCycle(cycle);
  }

  function choosePlan(plan) {
    sessionStorage.setItem(planSelectionStorageKey, JSON.stringify({ planId: plan.id, billingCycle }));
  }

  return (
    <section className="landing-pricing" id="pricing" aria-labelledby="landing-pricing-title">
      <div className="landing-pricing-inner" ref={pricing} onPointerDownCapture={stopPreviewOnInteraction} onFocusCapture={stopPreviewOnInteraction}>
        <header className="landing-pricing-heading">
          <p className="landing-pricing-eyebrow">{t("PARENT PLANS")}</p>
          <h2 id="landing-pricing-title">{t("Choose the support")}<br /><span>{t("that fits your family.")}</span></h2>
          <p className="landing-pricing-subtitle">{t("Start with Free or pay monthly. Save with a 12-month commitment.")}</p>
        </header>
        <div className="landing-pricing-controls">
          <div className="landing-pricing-toggle" role="group" aria-label={t("Billing period")}>
            <span className={`landing-pricing-toggle-thumb${displayedCycle === "yearly" ? " is-yearly" : ""}`} />
            <button ref={monthlyButton} type="button" aria-pressed={billingCycle === "monthly"} data-active={displayedCycle === "monthly"} onClick={() => changeCycle("monthly")}>{t("Monthly")}</button>
            <button ref={yearlyButton} type="button" aria-pressed={billingCycle === "yearly"} data-active={displayedCycle === "yearly"} onClick={() => changeCycle("yearly")}>{t("Yearly")}</button>
            <span className="landing-pricing-discount">{arabic ? <>خصم <bdi dir="ltr">{yearlyDiscountPercent}%</bdi></> : `${yearlyDiscountPercent}% off`}</span>
          </div>
          <button ref={previewButton} className="landing-pricing-preview" type="button" onClick={togglePreview}>
            {t(previewRunning ? "Stop billing preview" : "Preview billing options")}
          </button>
        </div>
        <div className="landing-pricing-grid">
          {planCatalog.map((plan) => (
            <article className={`landing-plan-card${plan.recommended ? " is-recommended" : ""}${plan.recommended && previewRunning && cursor?.lift ? " is-preview-hover" : ""}`} key={plan.id}>
              <div className="landing-plan-title"><h3 lang={arabic && plan.id === "free" ? "ar-EG" : "en"} ref={plan.recommended ? premiumTitle : null}>{planLabel(plan)}</h3><p>{t(plan.audience)}</p></div>
              <RollingPlanPrice className="landing-plan-price" plan={plan} billingCycle={displayedCycle} arabic={arabic} />
              <ul className="landing-plan-features">
                {plan.features.map((feature) => <li key={feature}><Check aria-hidden="true" /><span>{t(feature)}</span></li>)}
              </ul>
              <Link className={`landing-plan-cta${plan.id === "free" ? " is-free" : ""}`} to={isAuthenticated ? (plan.id === "free" ? "/overview" : "/checkout") : "/register"} onClick={() => choosePlan(plan)}>
                {arabic
                  ? plan.id === "free" ? "ابدأ بباقة مجاني" : <><span>اختار باقة</span>{" "}<bdi lang="en">{plan.name}</bdi></>
                  : plan.id === "free" ? "Start with Free" : `Choose ${plan.name}`}
              </Link>
            </article>
          ))}
        </div>
        <p className="rolling-price-accessible" role="status">
          {t(billingCycle === "monthly" ? "Monthly plan" : "Yearly plan, billed monthly")}. {planCatalog.map((plan) => {
            const rate = getPlanPrice(plan, billingCycle).toLocaleString("en-US");
            return arabic ? `${planLabel(plan)} ${rate} جنيه في الشهر` : `${plan.name} EGP ${rate} per month`;
          }).join(" · ")}.
        </p>
        {previewRunning && cursor && (
          <span aria-hidden="true" className={`landing-pricing-cursor${cursor.clicking ? " is-clicking" : ""}`} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}>
            <MousePointer2 size={24} />
          </span>
        )}
      </div>
    </section>
  );
}

