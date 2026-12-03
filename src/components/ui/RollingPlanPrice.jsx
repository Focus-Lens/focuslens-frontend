import { useLayoutEffect, useRef } from "react";
import { getPlanPrice } from "../../data/subscriptionPlans";
import "../../css/components/RollingPlanPrice.css";

const digits = Array.from({ length: 30 }, (_, index) => index % 10);
const rollTransform = (step) => `translateY(${-step * 100 / digits.length}%)`;
const priceFormat = new Intl.NumberFormat("en-US");

function PriceDigit({ digit, ones, billingCycle }) {
  const reel = useRef(null);
  const previous = useRef({ digit, billingCycle });
  const animation = useRef(null);
  const target = Number(digit);

  useLayoutEffect(() => () => animation.current?.animation.cancel(), []);

  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = { digit, billingCycle };
    const current = animation.current;
    const progress = current?.effect.getComputedTiming().progress;
    const position = progress == null ? Number(last.digit) : current.from + (current.to - current.from) * progress;
    current?.animation.cancel();
    animation.current = null;

    if (last.billingCycle === billingCycle || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const from = position % 10;
    const to = target + (from > target ? 10 : 0) + (ones ? 10 : 0);
    if (from === to) return;

    const roll = reel.current.animate(
      [{ transform: rollTransform(from) }, { transform: rollTransform(to) }],
      { duration: ones ? 740 : 420, easing: "cubic-bezier(.22,.75,.24,1)" },
    );
    const effect = roll.effect;
    animation.current = { animation: roll, effect, from, to };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = (event) => { if (event.matches) roll.cancel(); };
    motion.addEventListener("change", stop);
    const stopListening = () => motion.removeEventListener("change", stop);
    roll.finished.then(stopListening, stopListening);
  }, [billingCycle, digit, ones, target]);

  return (
    <span className="rolling-price-window">
      <span className="rolling-price-reel" ref={reel} style={{ transform: rollTransform(target) }}>
        {digits.map((value, index) => <span key={index}>{value}</span>)}
      </span>
    </span>
  );
}

export default function RollingPlanPrice({ plan, billingCycle, className, arabic = false }) {
  const yearly = billingCycle === "yearly";
  const free = plan.monthlyPrice === 0;
  const monthlyPrice = getPlanPrice(plan, billingCycle);
  const rate = priceFormat.format(monthlyPrice);
  const yearlyTotal = priceFormat.format(monthlyPrice * 12);
  const monthlyTotal = priceFormat.format(plan.monthlyPrice * 12);
  const currency = arabic ? "جنيه" : "EGP";
  const monthlyNote = arabic ? `الدفع كل شهر · ${monthlyTotal} جنيه في 12 شهر` : `Billed monthly · ${monthlyTotal} EGP over 12 months`;
  const yearlyNote = arabic ? "الدفع كل شهر · اشتراك لمدة 12 شهر" : "Billed monthly · 12-month commitment";
  const comparison = arabic
    ? `${yearlyTotal} جنيه في السنة بدل ${monthlyTotal} جنيه بالسعر الشهري`
    : `${yearlyTotal} EGP/year vs ${monthlyTotal} EGP at the monthly rate`;

  return (
    <div className={className}>
      <strong>
        <span className="rolling-price-accessible">{arabic ? `${rate} جنيه في الشهر` : `${rate} EGP per month`}</span>
        <span className="rolling-price-amount" aria-hidden="true">
          <bdi dir="ltr">
            {Array.from(rate, (digit, index) => {
              const place = rate.length - 1 - index;
              return digit === "," ? <span key={place}>,</span>
                : <PriceDigit key={place} digit={digit} ones={place === 0} billingCycle={billingCycle} />;
            })}
          </bdi>
          <span className="rolling-price-currency">{currency}</span>
          <span className="rolling-price-unit">{arabic ? " / شهر" : " / month"}</span>
        </span>
      </strong>
      {free ? <span className="rolling-price-billing">{arabic ? "من غير دفع" : "No payment required"}</span> : (
        <span className="rolling-price-billing">
          <span className="rolling-price-accessible">{yearly ? `${yearlyNote}, ${comparison}` : monthlyNote}</span>
          <span aria-hidden="true" className={yearly ? "" : "is-visible"}>{monthlyNote}</span>
          <span aria-hidden="true" className={yearly ? "is-visible" : ""}>
            {yearlyNote}
            <span className="rolling-price-comparison">{comparison}</span>
          </span>
        </span>
      )}
    </div>
  );
}
