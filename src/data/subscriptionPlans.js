export const yearlyDiscountPercent = 15;
export const yearlyCheckoutUnavailable = "Checkout for yearly plans with monthly payments is temporarily unavailable.";

export const planCatalog = [
  {
    id: "free",
    name: "Free",
    audience: "Core study tools for one student",
    monthlyPrice: 0,
    features: [
      "Session Lock and app allowlisting",
      "Study behavior insights",
      "AI content understanding",
      "Comprehension checks",
      "Adaptive interventions",
      "AI study chatbot",
      "Detailed analytics",
    ],
  },
  {
    id: "plus",
    name: "Premium",
    audience: "For one student",
    monthlyPrice: 159,
    recommended: true,
    features: [
      "Everything in Free",
      "More study sessions",
      "More access to the AI study chatbot",
      "Advanced personalization",
      "Progress reports and downloads",
      "Relevant notifications",
      "Enhanced parent insights",
    ],
  },
  {
    id: "family",
    name: "Family",
    audience: "Up to 3 students",
    monthlyPrice: 349,
    features: [
      "Premium access for each student",
      "Individual student profiles",
      "Separate analytics and reports",
      "Unified parent dashboard",
      "One household subscription",
    ],
  },
];

export const planSelectionStorageKey = "focuslensPlanSelection.v2";
export const activeSubscriptionStorageKey = "focuslensActiveSubscription.v1";

export function getPlanPrice(plan, billingCycle) {
  if (billingCycle !== "yearly") return plan.monthlyPrice;
  return Math.round(plan.monthlyPrice * (100 - yearlyDiscountPercent) / 100);
}

export function readPlanSelection() {
  try {
    const value = JSON.parse(sessionStorage.getItem(planSelectionStorageKey));
    if (!value?.planId || !["monthly", "yearly"].includes(value.billingCycle)) return null;
    return value;
  } catch {
    return null;
  }
}

export function readActiveSubscription(user = null) {
  try {
    const stored = JSON.parse(localStorage.getItem(activeSubscriptionStorageKey));
    if (isActivePaidPlan(stored)) return stored;
  } catch {
    // Ignore unavailable or malformed local subscription data.
  }

  const candidates = [
    user?.subscription,
    user?.activeSubscription,
    user?.currentSubscription,
    user?.plan && typeof user.plan === "object" ? user.plan : null,
  ];

  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object") continue;
    const rawPlanId = candidate.planId || candidate.plan?.id || candidate.plan?.slug || candidate.id || candidate.slug;
    const planId = findPlanId(rawPlanId || candidate.planName || candidate.name);
    const status = String(candidate.status || candidate.subscriptionStatus || "active").toLowerCase();
    if (planId && planId !== "free" && ["active", "paid", "trialing", "current"].includes(status)) {
      return {
        ...candidate,
        planId,
        billingCycle: candidate.billingCycle === "yearly" ? "yearly" : "monthly",
        status,
      };
    }
  }

  const userPlanId = findPlanId(user?.planId || user?.subscriptionPlanId || user?.subscriptionPlan || user?.planName);
  const userStatus = String(user?.subscriptionStatus || user?.planStatus || "").toLowerCase();
  if (userPlanId && userPlanId !== "free" && ["active", "paid", "trialing", "current"].includes(userStatus)) {
    return { planId: userPlanId, billingCycle: user?.billingCycle === "yearly" ? "yearly" : "monthly", status: userStatus };
  }

  return null;
}

export function isActivePaidPlan(subscription) {
  if (!subscription || typeof subscription !== "object") return false;
  const planId = findPlanId(subscription.planId || subscription.plan?.id || subscription.plan?.slug);
  const status = String(subscription.status || subscription.subscriptionStatus || "").toLowerCase();
  return Boolean(planId && planId !== "free" && ["active", "paid", "trialing", "current"].includes(status));
}

export function saveActiveSubscription(subscription) {
  localStorage.setItem(activeSubscriptionStorageKey, JSON.stringify(subscription));
}

export function updateActiveSubscription(updates) {
  const current = readActiveSubscription();
  if (!current) return null;
  const next = { ...current, ...updates };
  saveActiveSubscription(next);
  return next;
}

function findPlanId(value) {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  const matched = planCatalog.find((plan) => plan.id === normalized || plan.name.toLowerCase() === normalized);
  return matched?.id || null;
}


export function getPaidPlanCheckoutPath(fallback = null) {
  const selection = readPlanSelection();
  const isPaidPlan = planCatalog.some((plan) => plan.id === selection?.planId && plan.id !== "free");
  return isPaidPlan ? "/checkout" : fallback;
}
