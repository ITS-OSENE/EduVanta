import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { isRecord } from "../lib/openai-response";

const membershipPriceNgn = 2500;
const exchangeRateUrl = "https://open.er-api.com/v6/latest/NGN";

type CurrencyOption = {
  code: string;
  name: string;
};

type ExchangeRates = {
  rates: Record<string, number>;
  rateUpdatedAt: string;
};

type MembershipPlanProps = {
  currencies: CurrencyOption[];
  searchParams: Promise<{ currency?: string | string[] }>;
};

async function getNgnExchangeRates(): Promise<ExchangeRates> {
  "use cache";
  cacheLife("days");

  const response = await fetch(exchangeRateUrl, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error("The exchange rate service is unavailable.");
  }

  const data: unknown = await response.json();
  if (
    !isRecord(data) ||
    data.result !== "success" ||
    data.base_code !== "NGN" ||
    !isRecord(data.rates) ||
    typeof data.time_last_update_utc !== "string"
  ) {
    throw new Error("The exchange rate service returned invalid data.");
  }

  const rates: Record<string, number> = {};
  for (const [code, rate] of Object.entries(data.rates)) {
    if (typeof rate === "number" && Number.isFinite(rate) && rate > 0) {
      rates[code] = rate;
    }
  }

  return { rates, rateUpdatedAt: data.time_last_update_utc };
}

function formatNgnPrice() {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(membershipPriceNgn);
}

function MembershipPlanFallback() {
  return (
    <article className="membership-plan-card">
      <div className="membership-plan-heading">
        <span className="membership-plan-badge">STUDENT PLAN</span>
        <h3>EduVanta Premium</h3>
        <p>One plan. More room to grow.</p>
      </div>
      <div className="membership-price">
        <strong>{formatNgnPrice()}</strong>
        <span>/ month</span>
      </div>
      <p className="membership-price-note">Base price: ₦2,500 NGN per month.</p>
      <p className="membership-currency-note" role="status">
        Loading currency options and exchange rates…
      </p>
    </article>
  );
}

async function MembershipPlanContent({
  currencies,
  searchParams,
}: MembershipPlanProps) {
  const params = await searchParams;
  const requestedCurrency = Array.isArray(params.currency)
    ? params.currency[0]
    : params.currency;
  const selectedCurrency = currencies.find(
    (option) => option.code === requestedCurrency,
  );

  let displayPrice = selectedCurrency ? "Unavailable" : formatNgnPrice();
  let rateUpdatedAt = "";
  let priceError =
    requestedCurrency && !selectedCurrency
      ? "Choose a supported currency."
      : "";

  if (selectedCurrency) {
    try {
      const exchangeRates = await getNgnExchangeRates();
      const rate = exchangeRates.rates[selectedCurrency.code];
      if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
        priceError = `A current rate for ${selectedCurrency.code} is unavailable.`;
      } else {
        displayPrice = new Intl.NumberFormat("en", {
          style: "currency",
          currency: selectedCurrency.code,
        }).format(membershipPriceNgn * rate);
        rateUpdatedAt = exchangeRates.rateUpdatedAt;
      }
    } catch {
      priceError =
        `Exchange rates are temporarily unavailable. The price in ${selectedCurrency.code} cannot be shown right now.`;
    }
  }

  return (
    <article className="membership-plan-card">
      <div className="membership-plan-heading">
        <span className="membership-plan-badge">STUDENT PLAN</span>
        <h3>EduVanta Premium</h3>
        <p>One plan. More room to grow.</p>
      </div>

      <div className="membership-price">
        <strong>{displayPrice}</strong>
        <span>/ month</span>
      </div>
      <p className="membership-price-note">
        {selectedCurrency
          ? `Converted from ₦${membershipPriceNgn.toLocaleString("en-NG")} NGN to ${selectedCurrency.name} (${selectedCurrency.code}).`
          : "Base price: ₦2,500 NGN per month."}
      </p>
      {priceError && (
        <p className="membership-price-error" role="alert">
          {priceError}
        </p>
      )}

      <form action="/membership" className="membership-currency-form" method="get">
        <label className="membership-currency-label" htmlFor="membership-currency">
          Your country’s currency
        </label>
        <select
          className="membership-currency-select"
          defaultValue={selectedCurrency?.code ?? ""}
          id="membership-currency"
          name="currency"
        >
          <option disabled value="">Select a currency</option>
          {currencies.map(({ code, name }) => (
            <option key={code} value={code}>
              {name} ({code})
            </option>
          ))}
        </select>
        <button className="membership-currency-submit" type="submit">
          Show price
        </button>
      </form>
      <p className="membership-currency-note">
        {rateUpdatedAt
          ? `Indicative daily exchange rates, updated ${rateUpdatedAt}.`
          : "Converted prices use indicative daily exchange rates."}
        {" "}
        <a href="https://www.exchangerate-api.com" rel="noreferrer" target="_blank">
          Rates by ExchangeRate-API
        </a>
      </p>

      <button className="membership-checkout-button" disabled type="button">
        Checkout coming soon
      </button>
      <p className="membership-checkout-note" role="status">
        Payments are not connected yet. You will not be charged from this page.
      </p>
    </article>
  );
}

export default function MembershipPlan(props: MembershipPlanProps) {
  return (
    <Suspense fallback={<MembershipPlanFallback />}>
      <MembershipPlanContent {...props} />
    </Suspense>
  );
}
