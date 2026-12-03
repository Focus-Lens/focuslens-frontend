import { useLandingLanguage } from "../landing/landingLanguage";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, CreditCard, Crown, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import DashboardHeader from "../../components/ui/DashboardHeader";
import { dashboardMockData } from "../../data/mockData";
import { getPlanPrice, planCatalog, readPlanSelection, yearlyCheckoutUnavailable } from "../../data/subscriptionPlans";
import { api } from "../../services/api";
import visaLogo from "../../assets/payments/visa.svg";
import mastercardLogo from "../../assets/payments/mastercard.svg";
import paymentPendingArt from "../../assets/payments/payment-pending.svg";
import paymentSuccessArt from "../../assets/payments/payment-success.svg";
import paymentFailedArt from "../../assets/payments/payment-failed.svg";
import "../../css/dashboard/PurchaseCheckout.css";
import "../../css/dashboard/SecurePayment.css";

const ATTEMPT_KEY = "focusLensPaymentAttempt";
const methods = [
  { id: "Card", title: "Credit or debit card", description: "Pay securely on Paymob", icon: CreditCard },
  { id: "MobileWallet", title: "Mobile wallet", description: "Continue to Paymob to choose an available wallet", icon: Smartphone },
];

function formatMoney(piasters, currency = "EGP") {
  const amount = Number(piasters) / 100;
  return `${amount.toLocaleString("en-EG", { maximumFractionDigits: 2 })} ${currency}`;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "—" : new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function planLabel(value) {
  return planCatalog.find((item) => item.id === value?.toLowerCase())?.name || value || "FocusLens";
}

function checkPaymentAmount(checkout, expectedAmountPiasters) {
  if (checkout.status === "Pending" && expectedAmountPiasters != null &&
      (checkout.amountPiasters !== expectedAmountPiasters || checkout.currency !== "EGP")) {
    throw new Error("This price is not available at checkout yet. Return to Plans to review your options.");
  }
}

function checkoutErrorMessage(error, fallback) {
  if (error?.status === 400) return error.message || "The payment details were rejected. Check the billing phone and selected method.";
  if (error?.status === 403) return "This plan or one of the selected children is unavailable for this account.";
  if (error?.status === 404) return "Checkout not found. Go back to Plans to start a new purchase.";
  if (error?.status === 409) return "This checkout ID belongs to different purchase details. Start a new attempt from Plans.";
  return error?.message || fallback;
}

function readAttempt() {
  try { return JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) || "null"); } catch { return null; }
}

function writeAttempt(attempt) {
  try { sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt)); } catch { /* Payment remains usable without tab storage. */ }
}

export default function SecurePayment({ previewOnly = false }) {
  const { t } = useLandingLanguage();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const selection = readPlanSelection();
  const planId = selection?.planId;
  const plan = planCatalog.find((item) => item.id === planId && item.id !== "free") || planCatalog[1];
  const term = selection?.billingCycle === "yearly" ? "Yearly" : "Monthly";
  const price = getPlanPrice(plan, term === "Yearly" ? "yearly" : "monthly");
  const checkoutUnavailable = term === "Yearly" && !previewOnly;
  const [billingOverview, setBillingOverview] = useState(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(!previewOnly);
  const [method, setMethod] = useState("Card");
  const [billingPhoneNumber, setBillingPhoneNumber] = useState("");
  const [checkout, setCheckout] = useState(null);
  const [checkoutId, setCheckoutId] = useState(params.get("checkoutId") || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [previewStatus, setPreviewStatus] = useState(null);
  const isFamily = plan.id === "family";
  const maxStudents = isFamily ? 3 : 1;
  const billingChildren = Array.isArray(billingOverview?.children) ? billingOverview.children : [];
  const students = isFamily ? billingChildren : billingChildren.filter((student) => !student.isPaused);
  const cardAvailable = Boolean(billingOverview?.cardAvailable);
  const walletAvailable = Boolean(billingOverview?.walletAvailable);
  const selectedStudents = useMemo(() => new Set(selectedStudentIds), [selectedStudentIds]);
  const expectedAmountPiasters = Math.round(price * 100);
  const selectionFingerprint = `${plan.id}|${term}|${method}|${[...selectedStudentIds].sort().join(",")}|${billingPhoneNumber.trim()}|${expectedAmountPiasters}`;
  const returnedCheckoutId = params.get("checkoutId");
  const isPreviewOutcome = previewOnly && ["success", "pending", "failed"].includes(params.get("card-status"));
  const previewData = previewOnly ? {
    previewOnly: true,
    subscription: { planId: plan.id, billingCycle: term.toLowerCase(), status: "active" },
    parent: { firstName: dashboardMockData.profile.fullName.split(/\s+/)[0] },
    child: { preferredName: dashboardMockData.child.preferredName, grade: "Grade 10" },
  } : null;

  useEffect(() => {
    if (previewOnly) return undefined;
    let active = true;
    setStudentsLoading(true);
    api("/api/payments/billing")
      .then((data) => {
        if (!active) return;
        setBillingOverview(data);
        if (!data?.cardAvailable && data?.walletAvailable) setMethod("MobileWallet");
      })
      .catch((requestError) => { if (active) setError(requestError.message || "We couldn’t load billing and linked children."); })
      .finally(() => { if (active) setStudentsLoading(false); });
    return () => { active = false; };
  }, [previewOnly]);

  const refreshCheckout = useCallback(async (id) => {
    if (!id) return;
    setBusy(true);
    setError("");
    try {
      const result = await api(`/api/payments/checkouts/${encodeURIComponent(id)}`);
      const saved = readAttempt();
      if (saved?.checkoutId === id) checkPaymentAmount(result, saved.expectedAmountPiasters);
      setCheckout(result);
      setCheckoutId(result.checkoutId || id);
      writeAttempt({ ...(readAttempt() || {}), checkoutId: result.checkoutId || id, response: result });
    } catch (requestError) {
      if (requestError.status === 401) {
        navigate("/sign-in", { state: { returnTo: `/checkout/payment?checkoutId=${encodeURIComponent(id)}` } });
      } else if (requestError.status === 404) setError("Checkout not found. Go back to Plans to start a new purchase.");
      else setError(checkoutErrorMessage(requestError, "We couldn’t confirm the payment status. Your attempt is still saved; try refreshing the status."));
    } finally { setBusy(false); }
  }, [navigate]);

  useEffect(() => {
    if (previewOnly) {
      setPreviewStatus(isPreviewOutcome ? params.get("card-status") : null);
      return;
    }
    if (returnedCheckoutId) {
      setCheckoutId(returnedCheckoutId);
      void refreshCheckout(returnedCheckoutId);
      return;
    }
    const saved = readAttempt();
    if (saved?.checkoutId && saved?.fingerprint === selectionFingerprint) {
      setCheckoutId(saved.checkoutId);
      if (saved.response) setCheckout(saved.response);
      else void refreshCheckout(saved.checkoutId);
    } else {
      setCheckout(null);
      setCheckoutId("");
    }
  }, [previewOnly, isPreviewOutcome, params, returnedCheckoutId, refreshCheckout, selectionFingerprint]);

  function toggleStudent(studentId) {
    setError("");
    setSelectedStudentIds((current) => {
      if (current.includes(studentId)) return current.filter((id) => id !== studentId);
      if (current.length >= maxStudents) return current;
      return [...current, studentId];
    });
  }

  function beginFreshAttempt() {
    setCheckout(null);
    setCheckoutId("");
    setError("");
    setParams({}, { replace: true });
    try { sessionStorage.removeItem(ATTEMPT_KEY); } catch { /* Best effort. */ }
  }

  async function startCheckout(event) {
    event.preventDefault();
    if (previewOnly) return;
    if (checkoutUnavailable) return;
    if (!selectedStudentIds.length || selectedStudentIds.length > maxStudents || new Set(selectedStudentIds).size !== selectedStudentIds.length) {
      setError(isFamily ? "Select one to three eligible children for Family." : "Select one connected child for Premium.");
      return;
    }
    if (checkout?.status === "Pending" && checkoutId) {
      setError("This payment is still pending. Refresh its status before starting another payment.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      let saved = readAttempt();
      if (!saved || saved.fingerprint !== selectionFingerprint) {
        saved = {
          checkoutId: crypto.randomUUID(),
          fingerprint: selectionFingerprint,
          expectedAmountPiasters,
          request: {
            plan: isFamily ? "Family" : "Plus",
            term,
            method,
            studentIds: [...selectedStudentIds],
            billingPhoneNumber: billingPhoneNumber.trim() || null,
          },
        };
        writeAttempt(saved);
      }
      setCheckoutId(saved.checkoutId);
      const result = await api("/api/payments/checkouts", { method: "POST", body: { checkoutId: saved.checkoutId, ...saved.request } });
      checkPaymentAmount(result, expectedAmountPiasters);
      setCheckout(result);
      writeAttempt({ ...saved, response: result });
      if (result.status === "Pending" && result.checkoutUrl) {
        let hostedUrl;
        try { hostedUrl = new URL(result.checkoutUrl); } catch { throw new Error("Paymob returned an invalid checkout link. Refresh the payment status to continue."); }
        if (hostedUrl.protocol !== "https:") throw new Error("The payment provider returned an insecure checkout link. Refresh the payment status to continue.");
        const returnPath = `/checkout/payment?checkoutId=${encodeURIComponent(result.checkoutId || saved.checkoutId)}`;
        window.history.replaceState(window.history.state, "", returnPath);
        window.location.assign(hostedUrl.href);
        return;
      }
    } catch (requestError) {
      if (requestError.status === 401) {
        const saved = readAttempt();
        navigate("/sign-in", { state: { returnTo: `/checkout/payment?checkoutId=${encodeURIComponent(saved?.checkoutId || checkoutId)}` } });
      } else setError(checkoutErrorMessage(requestError, "We couldn’t open checkout. Your attempt is saved so you can retry safely."));
    } finally { setBusy(false); }
  }

  async function retryOriginalRequest() {
    const saved = readAttempt();
    if (!saved?.checkoutId || !saved?.request) return;
    setBusy(true);
    setError("");
    try {
      const result = await api("/api/payments/checkouts", { method: "POST", body: { checkoutId: saved.checkoutId, ...saved.request } });
      checkPaymentAmount(result, saved.expectedAmountPiasters);
      setCheckout(result);
      writeAttempt({ ...saved, response: result });
      if (result.status === "Pending" && result.checkoutUrl) {
        const hostedUrl = new URL(result.checkoutUrl);
        if (hostedUrl.protocol !== "https:") throw new Error("The payment provider returned an insecure checkout link.");
        window.history.replaceState(window.history.state, "", `/checkout/payment?checkoutId=${encodeURIComponent(result.checkoutId || saved.checkoutId)}`);
        window.location.assign(hostedUrl.href);
      }
    } catch (requestError) {
      if (requestError.status === 401) {
        navigate("/sign-in", { state: { returnTo: `/checkout/payment?checkoutId=${encodeURIComponent(saved.checkoutId)}` } });
      } else setError(checkoutErrorMessage(requestError, "We couldn’t reopen checkout. The same attempt is saved for another retry."));
    } finally { setBusy(false); }
  }

  const currentStatus = previewOnly ? previewStatus : checkout?.status?.toLowerCase();
  const backPath = previewOnly ? "/checkout-preview" : "/checkout";

  return (
    <div className="secure-payment-shell">
      <DashboardHeader activePage="payment" previewData={previewData} />
      <main className="secure-payment-page">
        <header className="secure-payment-heading">
          <h1>{currentStatus === "success" || currentStatus === "paid" ? "Payment successful" : currentStatus === "failed" ? "Payment failed" : currentStatus === "pending" ? "Payment pending" : "Secure payment"}</h1>
          <p>{currentStatus ? "Payment confirmation comes from FocusLens after the provider confirms the transaction." : "Choose a payment method and the children covered by this plan."}</p>
        </header>
        <ol className="purchase-stepper secure-payment-stepper" aria-label="Purchase progress">
          <li className="complete"><span><Check size={15} /></span><small>Plan</small></li><i className="complete-line" aria-hidden="true" />
          <li className="complete"><span><Check size={15} /></span><small>Summary</small></li><i className="complete-line" aria-hidden="true" />
          <li className="active" aria-current="step"><span>3</span><small>Payment</small></li><i aria-hidden="true" />
          <li><span>4</span><small>Done</small></li>
        </ol>

        <section className={`secure-payment-card${currentStatus ? " has-payment-review" : ""}`} aria-label="Secure checkout">
          {currentStatus ? (
            <div className={`payment-result payment-result-${currentStatus}`}>
              {currentStatus === "paid" || currentStatus === "success" ? <img className="card-payment-status-illustration success" src={paymentSuccessArt} alt="" /> : currentStatus === "failed" ? <img className="card-payment-status-illustration failed" src={paymentFailedArt} alt="" /> : <img className="card-payment-status-illustration pending" src={paymentPendingArt} alt="" />}
              <h2>{currentStatus === "paid" || currentStatus === "success" ? "Payment successful" : currentStatus === "failed" ? "Payment failed" : "Payment pending"}</h2>
              <p className="card-payment-modal-subtitle">{currentStatus === "pending" ? "The provider has not confirmed this payment yet. Refresh to check again." : currentStatus === "failed" ? "The payment was not completed. You can start a new attempt with the same plan." : checkout?.isSandbox ? "This was a test payment." : "Your payment has been confirmed by FocusLens."}</p>
              {(checkout || previewOnly) && <div className="card-payment-summary">
                <div><span><span className="card-payment-summary-icon"><Crown size={15} /></span>Plan</span><strong>{checkout ? planLabel(checkout.plan) : plan.name}</strong></div>
                <div><span><span className="card-payment-summary-icon"><CreditCard size={15} /></span>Amount</span><strong>{checkout ? formatMoney(checkout.amountPiasters, checkout.currency) : `${price.toLocaleString("en-EG")} EGP`}</strong></div>
                {checkout && <div><span><span className="card-payment-summary-icon"><Smartphone size={15} /></span>Method</span><strong>{checkout.method === "MobileWallet" ? "Mobile wallet" : "Card"}</strong></div>}
                {(checkout?.paidThroughUtc) && <div><span><span className="card-payment-summary-icon"><CalendarDays size={15} /></span>Paid through</span><strong>{formatDate(checkout.paidThroughUtc)}</strong></div>}
                {checkout?.isSandbox && <div><span><span className="card-payment-summary-icon"><ShieldCheck size={15} /></span>Environment</span><strong>Test payment</strong></div>}
              </div>}
              {error && <p className="secure-payment-error" role="alert">{error}</p>}
              <div className="payment-result-actions">
                {currentStatus === "pending" && !previewOnly && <button className="card-payment-modal-primary" type="button" disabled={busy} onClick={() => refreshCheckout(checkoutId)}><RefreshCw size={14} /> Refresh status</button>}
                {currentStatus === "failed" && !previewOnly && <button className="card-payment-modal-primary" type="button" onClick={beginFreshAttempt}>Try again</button>}
                {error && checkoutId && !previewOnly && <button className="card-payment-modal-secondary" type="button" disabled={busy} onClick={retryOriginalRequest}>Retry same attempt</button>}
                <Link className="card-payment-modal-secondary" to={currentStatus === "failed" ? "/plans" : "/overview"}>{currentStatus === "failed" ? "Back to Plans" : "Go to Dashboard"}</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={startCheckout}>
              <div className="secure-payment-plan-summary"><strong>{plan.name} · {term}</strong><span>{price.toLocaleString("en-EG")} EGP / month</span></div>
              <fieldset className="payment-beneficiaries" disabled={studentsLoading || busy}>
                <legend>Choose {isFamily ? "one to three children" : "one child"}</legend>
                {studentsLoading ? <p>Loading billing and linked children…</p> : students.length === 0 ? <p>No eligible linked children are available for this plan.</p> : students.map((student) => {
                  const id = String(student.studentId);
                  const name = student.name || "Child";
                  const selected = selectedStudents.has(id);
                  return <label className={`payment-beneficiary${selected ? " selected" : ""}`} key={id}>
                    <input type={isFamily ? "checkbox" : "radio"} name="beneficiaries" checked={selected} onChange={() => isFamily ? toggleStudent(id) : setSelectedStudentIds([id])} />
                    <span><strong>{name}</strong>{student.isPaused && <small>Billing paused · eligible for Family</small>}{student.completedSessions != null && <small>{student.completedSessions} completed sessions</small>}</span>
                  </label>;
                })}
                {isFamily && students.length > 3 && <small className="payment-selection-count">Select up to 3 children ({selectedStudentIds.length}/3)</small>}
              </fieldset>

              <div className="secure-payment-options" role="radiogroup" aria-label="Payment method">
                {methods.map(({ id, title, description, icon: Icon }) => {
                  const available = id === "Card" ? cardAvailable : walletAvailable;
                  return <button className={`secure-payment-option${method === id ? " selected" : ""}${available ? "" : " unavailable"}`} data-method={id} key={id} type="button" role="radio" aria-checked={method === id} disabled={!available} onClick={() => setMethod(id)}>
                  <span className="secure-payment-radio" aria-hidden="true">{method === id && <span />}</span><span className={`secure-payment-method-icon ${id === "MobileWallet" ? "wallet" : "card"}`}><Icon size={18} /></span><span className="secure-payment-copy"><strong>{title}</strong><small>{description}</small></span><span className="secure-payment-logos">{id === "Card" && <><img className="secure-payment-logo visa" src={visaLogo} alt="Visa" /><img className="secure-payment-logo mastercard" src={mastercardLogo} alt="Mastercard" /></>}</span>
                  </button>;
                })}
              </div>

              <label className="secure-payment-field billing-phone-field"><span>Billing phone (optional)</span><input type="tel" autoComplete="tel" inputMode="tel" value={billingPhoneNumber} onChange={(event) => setBillingPhoneNumber(event.target.value)} placeholder="Add a phone if your account needs one" /></label>
              {checkoutUnavailable && <p className="secure-payment-error" role="status">{yearlyCheckoutUnavailable}</p>}
              {error && <p className="secure-payment-error" role="alert">{error}</p>}
              {checkout?.status === "Pending" && <div className="payment-pending-inline"><p>Your checkout is pending. Check its status before starting another payment.</p><button type="button" disabled={busy} onClick={() => refreshCheckout(checkoutId)}>Refresh status</button></div>}
              <div className="secure-payment-actions"><Link className="secure-payment-back" to={backPath}>{t("Back")}</Link><button className="secure-payment-pay" type="submit" disabled={checkoutUnavailable || busy || studentsLoading || students.length === 0 || selectedStudentIds.length === 0 || checkout?.status === "Pending" || (method === "Card" ? !cardAvailable : !walletAvailable)}>{busy ? "Opening secure checkout…" : error && checkoutId ? "Retry same attempt" : "Continue to Paymob"}</button></div>
            </form>
          )}
        </section>
        <p className="secure-payment-note"><LockKeyholeFallback /> You’ll enter payment details on Paymob’s secure hosted page.</p>
      </main>
    </div>
  );
}

function LockKeyholeFallback() {
  return <ShieldCheck size={14} aria-hidden="true" />;
}
