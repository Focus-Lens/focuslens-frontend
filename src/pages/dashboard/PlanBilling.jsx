import { useLandingLanguage } from "../landing/landingLanguage";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, RotateCcw, ShieldCheck, Users } from "lucide-react";
import DashboardHeader from "../../components/ui/DashboardHeader";
import { ParentLayout } from "../../components/ui/CommonUI";
import { api } from "../../services/api";
import { planCatalog, planSelectionStorageKey } from "../../data/subscriptionPlans";
import "../../css/dashboard/PlanBilling.css";

const paidStatuses = new Set(["Active", "CancellationScheduled", "RenewalDue", "PaymentFailed"]);

function idForPlan(value) {
  const normalized = String(value || "").toLowerCase();
  return planCatalog.find((item) => item.id === normalized || item.name.toLowerCase() === normalized)?.id || "free";
}

function formatDate(value, fallback = "—") {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? fallback : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function formatMoney(payment) {
  if (!payment || typeof payment.amountPiasters !== "number") return "—";
  return `${(payment.amountPiasters / 100).toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${payment.currency || "EGP"}`;
}

function paymentMethod(payment) {
  if (!payment) return "—";
  if (payment.method === "MobileWallet") return "Mobile wallet";
  if (payment.cardBrand && payment.cardLastFour) return `${payment.cardBrand} ending in ${payment.cardLastFour}`;
  if (payment.cardBrand) return payment.cardBrand;
  if (payment.cardLastFour) return `Card ending in ${payment.cardLastFour}`;
  return payment.method === "Card" ? "Card" : "—";
}

function routeLabel(page) {
  return ({
    contact: "Billing contact",
    cancel: "Switch to Free",
    "choose-child": "Choose a child",
    scheduled: "Change scheduled",
    "payment-method": "Last payment method",
    "payment-attention": "Payment needs attention",
  })[page] || "Plan & Billing";
}

export default function PlanBilling() {
  const { t } = useLandingLanguage();
  const { page = "overview" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedChildId, setSelectedChildId] = useState("");
  const [contact, setContact] = useState({ fullName: "", email: "", city: "", country: "", address: "" });

  const loadBilling = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError("");
    try {
      const data = await api("/api/payments/billing");
      setBilling(data);
      setContact({
        fullName: data?.contact?.fullName || "",
        email: data?.contact?.email || "",
        city: data?.contact?.city || "",
        country: data?.contact?.country || "",
        address: data?.contact?.address || "",
      });
      return data;
    } catch (requestError) {
      if (requestError.status === 401) {
        navigate("/sign-in", { state: { returnTo: `${location.pathname}${location.search}` } });
      } else setError(requestError.message || "We couldn’t load your billing details.");
      return null;
    } finally { if (showLoading) setLoading(false); }
  }, [location.pathname, location.search, navigate]);

  useEffect(() => { void loadBilling(); }, [loadBilling]);

  const status = billing?.status || "Free";
  const lastPayment = billing?.lastPayment || null;
  const openCheckout = billing?.openCheckout || null;
  const paidPlanId = paidStatuses.has(status) && lastPayment ? idForPlan(lastPayment.plan) : "free";
  const plan = planCatalog.find((item) => item.id === paidPlanId) || planCatalog[0];
  const term = lastPayment?.term === "Yearly" ? "Yearly" : "Monthly";
  const linkedChildren = useMemo(() => Array.isArray(billing?.children) ? billing.children : [], [billing?.children]);
  const connectedChildren = linkedChildren.filter((child) => !child.isPaused);
  const cancellationDate = billing?.cancellationEffectiveAtUtc;
  const paidThrough = lastPayment?.paidThroughUtc || cancellationDate;
  const keepChild = linkedChildren.find((child) => String(child.studentId) === String(billing?.keepStudentId));
  const keepChildName = keepChild?.name || "your selected child";

  function beginNewTerm(planToBuy = lastPayment?.plan || "Plus", termToBuy = lastPayment?.term || "Monthly") {
    const nextPlanId = idForPlan(planToBuy);
    if (nextPlanId === "free") return;
    const nextSelection = { planId: nextPlanId, billingCycle: String(termToBuy).toLowerCase() === "yearly" ? "yearly" : "monthly" };
    sessionStorage.setItem(planSelectionStorageKey, JSON.stringify(nextSelection));
    navigate("/checkout");
  }

  function startCancellationReview() {
    if (!paidStatuses.has(status) || !lastPayment?.checkoutId) {
      setError("There is no confirmed paid term to change to Free.");
      return;
    }
    if (connectedChildren.length) navigate("/billing/choose-child");
    else void submitCancellation(null);
  }

  async function submitCancellation(keepStudentId) {
    if (!lastPayment?.checkoutId) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const updated = await api("/api/payments/billing/cancellation", {
        method: "PUT",
        body: { checkoutId: lastPayment.checkoutId, keepStudentId: keepStudentId || null },
      });
      setBilling(updated);
      setNotice(updated?.isSandbox ? "The sandbox billing preview has been updated." : "Your plan change has been scheduled.");
      navigate("/billing/scheduled", { replace: true });
    } catch (requestError) {
      if (requestError.status === 409) {
        await loadBilling(false);
        setError("Billing changed while you were here. The latest plan details have been loaded.");
      } else setError(requestError.message || "We couldn’t schedule the plan change.");
    } finally { setBusy(false); }
  }

  async function resumePlan() {
    if (!lastPayment?.checkoutId) return;
    setBusy(true);
    setError("");
    try {
      const updated = await api(`/api/payments/billing/cancellation/${encodeURIComponent(lastPayment.checkoutId)}`, { method: "DELETE" });
      setBilling(updated);
      setNotice("The scheduled move to Free has been resumed.");
      navigate("/billing", { replace: true });
    } catch (requestError) {
      if (requestError.status === 409) {
        await loadBilling(false);
        setError("Billing changed while you were here. The latest plan details have been loaded.");
      } else setError(requestError.message || "We couldn’t resume the paid plan.");
    } finally { setBusy(false); }
  }

  async function saveContact(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const saved = await api("/api/payments/billing/contact", {
        method: "PUT",
        body: {
          fullName: contact.fullName.trim(),
          email: contact.email.trim(),
          city: contact.city.trim(),
          country: contact.country.trim().toUpperCase(),
          address: contact.address.trim() || null,
        },
      });
      setBilling((current) => current ? { ...current, contact: saved } : current);
      setContact({ fullName: saved?.fullName || "", email: saved?.email || "", city: saved?.city || "", country: saved?.country || "", address: saved?.address || "" });
      setNotice("Billing contact saved for future checkouts.");
    } catch (requestError) {
      if (requestError.status === 409) {
        await loadBilling(false);
        setError("Billing changed while you were here. The latest details have been loaded.");
      } else setError(requestError.message || "We couldn’t save your billing contact.");
    } finally { setBusy(false); }
  }

  const title = routeLabel(page);
  const showStatusMessage = (text) => <p className="plan-billing-inline-message" role="status">{text}</p>;
  const pendingCheckoutPath = openCheckout?.checkoutId
    ? `/checkout/payment?checkoutId=${encodeURIComponent(openCheckout.checkoutId)}`
    : "/checkout";

  return (
    <div className="plan-billing-shell">
      <DashboardHeader activePage="payment" />
      <ParentLayout>
        <main className="plan-billing-page">
          <header className="plan-billing-heading">
            <div><p>{t("Account")}</p><h1>{title}</h1></div>
            <button type="button" className="plan-billing-refresh" onClick={() => loadBilling()} disabled={loading || busy}><RotateCcw size={15} /> Refresh</button>
          </header>
          {billing?.isSandbox && <p className="plan-billing-sandbox"><ShieldCheck size={15} /> Sandbox billing preview</p>}
          {error && <p className="plan-billing-error" role="alert">{error}</p>}
          {notice && showStatusMessage(notice)}

          {loading ? <section className="plan-billing-card plan-billing-loading" role="status">Loading your plan and billing details…</section> : !billing ? (
            <section className="plan-billing-card plan-billing-empty"><h2>Billing details aren’t available</h2><p>Try again in a moment.</p><button type="button" onClick={() => loadBilling()}>Try again</button></section>
          ) : page === "contact" ? (
            <form className="plan-billing-card plan-billing-form" onSubmit={saveContact}>
              <p className="plan-billing-eyebrow">For future checkouts</p><h2>Billing contact</h2>
              <div className="plan-billing-form-grid">
                <label>Full name<input required autoComplete="name" value={contact.fullName} onChange={(event) => setContact({ ...contact, fullName: event.target.value })} /></label>
                <label>Email<input required type="email" autoComplete="email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} /></label>
                <label>City<input required autoComplete="address-level2" value={contact.city} onChange={(event) => setContact({ ...contact, city: event.target.value })} /></label>
                <label>Country code<input required maxLength={2} autoComplete="country" value={contact.country} onChange={(event) => setContact({ ...contact, country: event.target.value.toUpperCase() })} placeholder="EG" /></label>
                <label className="plan-billing-address">Billing address (optional)<input autoComplete="street-address" value={contact.address} onChange={(event) => setContact({ ...contact, address: event.target.value })} /></label>
              </div>
              <p className="plan-billing-muted">These details apply to future checkouts. Existing payments keep their original details.</p>
              <div className="plan-billing-actions"><Link className="plan-billing-button secondary" to="/billing">{t("Cancel")}</Link><button className="plan-billing-button primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save contact"}</button></div>
            </form>
          ) : page === "cancel" ? (
            <section className="plan-billing-card plan-billing-review">
              <p className="plan-billing-eyebrow">Review plan change</p><h2>Switch from {plan.name} to Free?</h2>
              <p>Your {plan.name} plan stays active through <strong>{formatDate(paidThrough, "the paid-through date")}</strong>. You can use its benefits until then. Renewal is manual; no future card debit is scheduled.</p>
              {plan.id === "family" && <p>At the effective date, keep one connected child. Other connections will be billing-paused, and their relationships and study history are retained.</p>}
              {billing.isSandbox && <p>This changes the sandbox billing preview only.</p>}
              <div className="plan-billing-actions"><Link className="plan-billing-button secondary" to="/billing">Keep current plan</Link><button className="plan-billing-button primary" type="button" onClick={startCancellationReview} disabled={busy || !lastPayment?.checkoutId}>{t("Continue")}</button></div>
            </section>
          ) : page === "choose-child" ? (
            <section className="plan-billing-card plan-billing-review">
              <p className="plan-billing-eyebrow">Keep one connection</p><h2>Choose which child stays connected</h2>
              {connectedChildren.length ? <div className="plan-billing-child-options">{connectedChildren.map((child) => <label key={child.studentId} className={`plan-billing-child-option${String(selectedChildId) === String(child.studentId) ? " selected" : ""}`}><input type="radio" name="keep-child" value={child.studentId} checked={String(selectedChildId) === String(child.studentId)} onChange={() => setSelectedChildId(String(child.studentId))} /><span><strong>{child.name || "Child"}</strong>{child.completedSessions != null && <small>{child.completedSessions} completed sessions</small>}</span></label>)}</div> : <p>No connected children are available. You can continue without selecting one.</p>}
              <p className="plan-billing-muted">Paused connections remain paused. Existing relationships and study history are retained.</p>
              <div className="plan-billing-actions"><Link className="plan-billing-button secondary" to="/billing/cancel">{t("Back")}</Link><button className="plan-billing-button primary" type="button" disabled={busy || (connectedChildren.length > 0 && !selectedChildId)} onClick={() => submitCancellation(selectedChildId || null)}>{busy ? "Saving…" : "Schedule move to Free"}</button></div>
            </section>
          ) : page === "scheduled" ? (
            <section className="plan-billing-card plan-billing-review">
              <span className="plan-billing-status scheduled"><CheckCircle2 size={15} /> Change scheduled</span><h2>Your plan stays active through {formatDate(cancellationDate, "the paid-through date")}</h2>
              <p>After that date, your account moves to Free. {plan.id === "family" ? `${keepChildName} stays connected; other connections are billing-paused, with their history retained.` : "Your child connection and study history are retained."}</p>
              {billing.isSandbox && <p>This is a sandbox preview; no live subscription or future debit is scheduled.</p>}
              {new Date(cancellationDate || 0).getTime() > Date.now() && <button className="plan-billing-button secondary" type="button" onClick={resumePlan} disabled={busy}>{busy ? "Updating…" : "Resume paid plan"}</button>}
              <Link className="plan-billing-back-link" to="/billing"><ArrowLeft size={15} /> Back to Plan &amp; Billing</Link>
            </section>
          ) : page === "payment-method" ? (
            <section className="plan-billing-card">
              <p className="plan-billing-eyebrow">Last confirmed payment</p><h2>{paymentMethod(lastPayment)}</h2>
              {lastPayment?.paidAtUtc && <p>Paid on {formatDate(lastPayment.paidAtUtc)}</p>}
              <dl className="plan-billing-facts"><div><dt>Plan</dt><dd>{lastPayment ? `${planCatalog.find((item) => item.id === idForPlan(lastPayment.plan))?.name || lastPayment.plan} · ${lastPayment.term}` : "No confirmed payment"}</dd></div><div><dt>Amount</dt><dd>{formatMoney(lastPayment)}</dd></div><div><dt>Card</dt><dd>{lastPayment?.cardBrand || lastPayment?.cardLastFour ? paymentMethod(lastPayment) : "No card details supplied"}</dd></div></dl>
              <p className="plan-billing-muted">Payment method selection happens on your next hosted checkout. FocusLens does not store card details or expiry dates.</p>
              <div className="plan-billing-actions"><Link className="plan-billing-button secondary" to="/billing">Back to billing</Link><button className="plan-billing-button primary" type="button" onClick={() => beginNewTerm()} disabled={!billing.cardAvailable && !billing.walletAvailable}>{billing.cardAvailable || billing.walletAvailable ? "Continue securely" : "Payment unavailable"}</button></div>
            </section>
          ) : page === "payment-attention" ? (
            <section className="plan-billing-card plan-billing-review">
              <span className="plan-billing-status attention">{status === "RenewalDue" ? "Renewal due" : "Payment failed"}</span><h2>{openCheckout?.status === "Pending" ? "A payment is still pending" : status === "RenewalDue" ? "Your paid period has ended" : "Your latest payment needs attention"}</h2>
              {openCheckout && <dl className="plan-billing-facts"><div><dt>Attempt</dt><dd>{openCheckout.status}</dd></div><div><dt>Amount</dt><dd>{formatMoney(openCheckout)}</dd></div></dl>}
              <div className="plan-billing-actions"><Link className="plan-billing-button secondary" to="/billing">Back to billing</Link>{openCheckout?.status === "Pending" && openCheckout?.checkoutId ? <Link className="plan-billing-button primary" to={pendingCheckoutPath}>Check payment status</Link> : <button className="plan-billing-button primary" type="button" onClick={() => beginNewTerm()}>{openCheckout?.status === "Failed" ? "Try this plan again" : "Buy another term"}</button>}</div>
            </section>
          ) : (
            <>
              {openCheckout && <section className={`plan-billing-card plan-billing-open-checkout${openCheckout.status === "Failed" ? " failed" : ""}`}><div><strong>{openCheckout.status === "Pending" ? "Payment pending" : "Payment failed"}</strong><span>{formatMoney(openCheckout)} · {openCheckout.plan} · {openCheckout.term}</span></div><Link to={openCheckout.status === "Pending" ? pendingCheckoutPath : "/billing/payment-attention"}>{openCheckout.status === "Pending" ? "Check status" : "Review payment"} <ArrowRight size={14} /></Link></section>}
              <div className="plan-billing-grid">
                <section className="plan-billing-card plan-billing-current">
                  <div className="plan-billing-card-heading"><div><p className="plan-billing-eyebrow">Current plan</p><h2>{plan.name}</h2></div><span className={`plan-billing-status ${status.toLowerCase()}`}>{status === "CancellationScheduled" ? "Change scheduled" : status === "RenewalDue" ? "Renewal due" : status === "PaymentFailed" ? "Payment failed" : status === "Free" ? "Free" : "Active"}</span></div>
                  {lastPayment && paidPlanId !== "free" ? <><p className="plan-billing-term">{term} term · {formatMoney(lastPayment)}</p><dl className="plan-billing-facts"><div><dt>Last confirmed payment</dt><dd>{formatDate(lastPayment.paidAtUtc)}</dd></div><div><dt>Paid through</dt><dd>{formatDate(paidThrough)}</dd></div></dl></> : <p>You are currently using the Free plan.</p>}
                  <div className="plan-billing-actions"><Link className="plan-billing-button primary" to={paidPlanId === "free" ? "/plans" : "/plans?change=1"}>{paidPlanId === "free" ? "Explore plans" : "Change plan"}</Link>{paidStatuses.has(status) && lastPayment && status !== "CancellationScheduled" && <Link className="plan-billing-button secondary" to="/billing/cancel">Switch to Free</Link>}</div>
                </section>
                <section className="plan-billing-card"><div className="plan-billing-card-heading"><div><p className="plan-billing-eyebrow">Billing</p><h2>Last payment</h2></div><CreditCard size={20} /></div><strong className="plan-billing-large-value">{formatMoney(lastPayment)}</strong><p>{paymentMethod(lastPayment)}{lastPayment?.paidAtUtc ? ` · ${formatDate(lastPayment.paidAtUtc)}` : ""}</p><div className="plan-billing-link-row"><Link to="/billing/payment-method">Payment details <ArrowRight size={14} /></Link><Link to="/billing/contact">Edit billing contact <ArrowRight size={14} /></Link></div></section>
              </div>
              <section className="plan-billing-card plan-billing-contact-summary"><div><p className="plan-billing-eyebrow">Billing contact</p><h2>{billing.contact?.fullName || "Add your billing contact"}</h2><p>{[billing.contact?.email, billing.contact?.city, billing.contact?.country].filter(Boolean).join(" · ") || "No billing contact saved"}</p>{billing.contact?.address && <p>{billing.contact.address}</p>}</div><Link className="plan-billing-button secondary" to="/billing/contact">Edit contact</Link></section>
              <section className="plan-billing-card plan-billing-usage"><div className="plan-billing-card-heading"><div><p className="plan-billing-eyebrow">Usage</p><h2>Completed study sessions</h2></div><Users size={20} /></div>{billing.usageFromUtc && billing.usageToUtc && <p className="plan-billing-muted">{formatDate(billing.usageFromUtc)} – {formatDate(billing.usageToUtc)}</p>}{linkedChildren.length ? <div className="plan-billing-children">{linkedChildren.map((child) => <div className="plan-billing-child-row" key={child.studentId}><span><strong>{child.name || "Child"}</strong><small>{child.isPaused ? "Billing paused" : "Connected"}</small></span><strong>{child.completedSessions == null ? "Usage unavailable" : `${child.completedSessions} completed`}</strong></div>)}</div> : <p>No linked children yet.</p>}{lastPayment?.studentIds?.length > 0 && <p className="plan-billing-muted">This paid term covers {lastPayment.studentIds.length} {lastPayment.studentIds.length === 1 ? "child" : "children"}.</p>}</section>
              {status === "CancellationScheduled" && <section className="plan-billing-card plan-billing-scheduled-banner"><span className="plan-billing-status scheduled">Change scheduled</span><h2>Paid through {formatDate(cancellationDate)}</h2><p>{keepChildName} stays connected after the paid period. Resume the plan before it ends.</p><button className="plan-billing-button secondary" type="button" onClick={resumePlan} disabled={busy}>{busy ? "Updating…" : "Resume plan"}</button></section>}
            </>
          )}
        </main>
      </ParentLayout>
    </div>
  );
}
