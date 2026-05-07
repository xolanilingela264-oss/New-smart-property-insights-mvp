"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import NextStepBanner from "@/components/NextStepBanner";

const CALCULATORS = {
  buying: {
    label: "Buying",
    emoji: "🏠",
    title: "Bond Affordability Calculator",
    desc: "Find out how much you can borrow and what your monthly repayment will be.",
  },
  renting: {
    label: "Renting",
    emoji: "🔑",
    title: "Rent Affordability Calculator",
    desc: "Find out how much rent you can comfortably afford based on your income.",
  },
  investing: {
    label: "Investing",
    emoji: "📈",
    title: "Investment Returns Calculator",
    desc: "Calculate ROI, rental yield, and monthly cash flow for an investment property.",
  },
  selling: {
    label: "Selling",
    emoji: "🏷️",
    title: "Property Pricing Calculator",
    desc: "Estimate your realistic selling price range and strategy.",
  },
  relocating: {
    label: "Relocating",
    emoji: "🗺️",
    title: "Relocation Cost Calculator",
    desc: "Calculate what you can afford to spend on housing at your new location.",
  },
};

function calcBuying({
  monthlyIncome,
  monthlyExpenses,
  interestRate,
  loanTerm,
  deposit,
}) {
  const income = parseFloat(monthlyIncome) || 0;
  const expenses = parseFloat(monthlyExpenses) || 0;
  const rate = parseFloat(interestRate) || 11.5;
  const term = parseFloat(loanTerm) || 20;
  const dep = parseFloat(deposit) || 0;
  const safePayment = (income - expenses) * 0.3;
  const mr = rate / 100 / 12;
  const n = term * 12;
  const loanAmount =
    mr === 0
      ? safePayment * n
      : safePayment * ((1 - Math.pow(1 + mr, -n)) / mr);
  const propertyBudget = loanAmount + dep;
  return {
    safePayment: Math.round(safePayment),
    loanAmount: Math.round(loanAmount),
    propertyBudget: Math.round(propertyBudget),
    depositRequired: Math.round(propertyBudget * 0.1),
    totalExtraCosts: Math.round(propertyBudget * 0.12),
    affordable: safePayment > 0,
  };
}

function calcRenting({ monthlyIncome, monthlyExpenses }) {
  const disposable =
    (parseFloat(monthlyIncome) || 0) - (parseFloat(monthlyExpenses) || 0);
  return {
    safeRent: Math.round(disposable * 0.3),
    maxRent: Math.round(disposable * 0.4),
    warningRent: Math.round(disposable * 0.5),
    depositNeeded: Math.round(disposable * 0.6),
    disposable: Math.round(disposable),
    affordable: disposable * 0.3 > 0,
  };
}

function calcInvesting({
  purchasePrice,
  monthlyRent,
  monthlyExpenses,
  deposit,
  interestRate,
  loanTerm,
}) {
  const price = parseFloat(purchasePrice) || 0;
  const rent = parseFloat(monthlyRent) || 0;
  const expenses = parseFloat(monthlyExpenses) || 0;
  const dep = parseFloat(deposit) || price * 0.1;
  const mr = (parseFloat(interestRate) || 11.5) / 100 / 12;
  const n = (parseFloat(loanTerm) || 20) * 12;
  const loan = price - dep;
  const bond = mr === 0 ? loan / n : (loan * mr) / (1 - Math.pow(1 + mr, -n));
  const cashFlow = rent - bond - expenses;
  const annualRent = rent * 12;
  const grossYield =
    price > 0 ? ((annualRent / price) * 100).toFixed(1) : "0.0";
  const netYield =
    price > 0
      ? (((annualRent - expenses * 12) / price) * 100).toFixed(1)
      : "0.0";
  const roi = dep > 0 ? (((cashFlow * 12) / dep) * 100).toFixed(1) : "0.0";
  return {
    bondPayment: Math.round(bond),
    cashFlow: Math.round(cashFlow),
    breakEven: Math.round(bond + expenses),
    grossYield,
    netYield,
    roi,
    profitable: cashFlow > 0,
  };
}

function calcSelling({ propertyValue, condition, urgency }) {
  const value = parseFloat(propertyValue) || 0;
  const condMap = { excellent: 1.0, good: 0.93, minor: 0.87, major: 0.78 };
  const urgMap = { "best-price": 1.0, flexible: 0.96, "quick-sale": 0.88 };
  const price = value * (condMap[condition] || 0.9) * (urgMap[urgency] || 0.95);
  const agentFee = price * 0.055;
  return {
    recommendedPrice: Math.round(price),
    quickSalePrice: Math.round(price * 0.92),
    premiumPrice: Math.round(price * 1.05),
    agentFee: Math.round(agentFee),
    netProceeds: Math.round(price - agentFee - price * 0.02),
  };
}

const CITY_INDEX = {
  "cape town": 1.15,
  johannesburg: 1.0,
  pretoria: 0.9,
  durban: 0.85,
  sandton: 1.2,
  stellenbosch: 1.1,
};

function calcRelocating({ monthlyIncome, householdSize, destination }) {
  const income = parseFloat(monthlyIncome) || 0;
  const size = parseFloat(householdSize) || 1;
  const city = Object.keys(CITY_INDEX).find((c) =>
    (destination || "").toLowerCase().includes(c),
  );
  const idx = city ? CITY_INDEX[city] : 1.0;
  const housing = Math.round(income * 0.3 * idx);
  const food = Math.round(size * 2500 * idx);
  const transport = Math.round(size * 1200 * idx);
  const utilities = Math.round(1500 * idx);
  const total = housing + food + transport + utilities;
  return {
    recommendedRent: housing,
    foodEstimate: food,
    transportEstimate: transport,
    utilitiesEstimate: utilities,
    totalMonthly: total,
    surplus: Math.round(income - total),
    comfortable: income > total,
  };
}

const fmt = (n) => `R ${Number(n).toLocaleString()}`;

// *** CRITICAL: These helper components are defined OUTSIDE CalculatorPage ***
// Defining them inside would cause React to remount inputs on every state change,
// making it impossible to type more than one character at a time.
function InputRow({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  note,
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        inputMode={type === "text" ? "numeric" : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {note && <p className="text-xs text-gray-400 mt-1">{note}</p>}
    </div>
  );
}

function ResultRow({ label, value, highlight, positive, badge, danger }) {
  return (
    <div
      className={`flex justify-between items-center p-4 rounded-xl ${highlight && positive !== false ? "bg-blue-50 border border-blue-100" : danger || (highlight && positive === false) ? "bg-red-50 border border-red-100" : "bg-gray-50"}`}
    >
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">{label}</span>
        {badge && (
          <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </div>
      <span
        className={`font-semibold ${highlight && positive !== false ? "text-blue-700 text-base" : danger || (highlight && positive === false) ? "text-red-700 text-base" : "text-gray-900"}`}
      >
        {value}
      </span>
    </div>
  );
}

export default function CalculatorPage() {
  const [activeGoal, setActiveGoal] = useState("buying");
  const [journey, setJourney] = useState(null);
  const [user, setUser] = useState(null);
  const [results, setResults] = useState(null);

  const [buyingInputs, setBuyingInputs] = useState({
    monthlyIncome: "",
    monthlyExpenses: "",
    interestRate: "11.5",
    loanTerm: "20",
    deposit: "",
  });
  const [rentingInputs, setRentingInputs] = useState({
    monthlyIncome: "",
    monthlyExpenses: "",
  });
  const [investingInputs, setInvestingInputs] = useState({
    purchasePrice: "",
    monthlyRent: "",
    monthlyExpenses: "",
    deposit: "",
    interestRate: "11.5",
    loanTerm: "20",
  });
  const [sellingInputs, setSellingInputs] = useState({
    propertyValue: "",
    condition: "excellent",
    urgency: "flexible",
  });
  const [relocatingInputs, setRelocatingInputs] = useState({
    monthlyIncome: "",
    householdSize: "1",
    destination: "",
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setUser(u);
        fetch(`/api/journey?email=${encodeURIComponent(u.email)}`)
          .then((r) => r.json())
          .then((d) => {
            if (d.journey) {
              setJourney(d.journey);
              prefill(d.journey);
              localStorage.setItem("journeyCache", JSON.stringify(d.journey));
            }
          })
          .catch(() => {});
      } catch {}
    } else {
      const cached = localStorage.getItem("journeyCache");
      if (cached) {
        try {
          const j = JSON.parse(cached);
          setJourney(j);
          prefill(j);
        } catch {}
      }
    }
  }, []);

  const prefill = (j) => {
    if (!j) return;
    if (j.goal && CALCULATORS[j.goal]) setActiveGoal(j.goal);
    const a = j.answers || {};
    if (a.monthlyIncome) {
      setBuyingInputs((p) => ({ ...p, monthlyIncome: a.monthlyIncome }));
      setRentingInputs((p) => ({ ...p, monthlyIncome: a.monthlyIncome }));
      setRelocatingInputs((p) => ({ ...p, monthlyIncome: a.monthlyIncome }));
    }
    if (a.budget) {
      setBuyingInputs((p) => ({
        ...p,
        deposit: String(Math.round(parseInt(a.budget) * 0.1)),
      }));
      setInvestingInputs((p) => ({ ...p, purchasePrice: a.budget }));
    }
    if (a.estimatedValue)
      setSellingInputs((p) => ({ ...p, propertyValue: a.estimatedValue }));
    if (a.destination)
      setRelocatingInputs((p) => ({ ...p, destination: a.destination }));
    const sizeMap = {
      "Just me": "1",
      "2 people": "2",
      "Small family (3–4)": "3",
      "Larger family (5+)": "5",
    };
    if (a.householdSize)
      setRelocatingInputs((p) => ({
        ...p,
        householdSize: sizeMap[a.householdSize] || "1",
      }));
    if (a.monthlyExpenses)
      setRentingInputs((p) => ({ ...p, monthlyExpenses: a.monthlyExpenses }));
  };

  const trackCalc = async (calcResults) => {
    const email = user?.email;
    if (!email) return;

    // Extract financial data per calculator type
    let income = 0,
      expenses = 0,
      budgetMax = 0,
      budgetMin = 0,
      maxAffordablePrice = 0,
      affordabilityStatus = "unknown";

    if (activeGoal === "buying") {
      income = parseFloat(buyingInputs.monthlyIncome) || 0;
      expenses = parseFloat(buyingInputs.monthlyExpenses) || 0;
      budgetMax = calcResults?.propertyBudget || 0;
      budgetMin = Math.round(budgetMax * 0.7);
      maxAffordablePrice = budgetMax;
      affordabilityStatus = calcResults?.affordable ? "safe" : "risky";
    } else if (activeGoal === "renting") {
      income = parseFloat(rentingInputs.monthlyIncome) || 0;
      expenses = parseFloat(rentingInputs.monthlyExpenses) || 0;
      budgetMax = calcResults?.maxRent || 0;
      affordabilityStatus = calcResults?.affordable ? "safe" : "risky";
    } else if (activeGoal === "investing") {
      budgetMax = parseFloat(investingInputs.purchasePrice) || 0;
      maxAffordablePrice = budgetMax;
      affordabilityStatus = calcResults?.profitable ? "safe" : "stretch";
    } else if (activeGoal === "selling") {
      budgetMax = calcResults?.recommendedPrice || 0;
    } else if (activeGoal === "relocating") {
      income = parseFloat(relocatingInputs.monthlyIncome) || 0;
      budgetMax = calcResults?.recommendedRent || 0;
      affordabilityStatus = calcResults?.comfortable ? "safe" : "stretch";
    }

    const metadata = {
      calculatorType: activeGoal,
      income,
      expenses,
      budgetMax,
      budgetMin,
      maxAffordablePrice: maxAffordablePrice || budgetMax,
      affordabilityStatus,
    };

    try {
      const res = await fetch("/api/journey/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, action: "calculator_used", metadata }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.journey) {
          localStorage.setItem("journeyCache", JSON.stringify(d.journey));
          // Notify other components (NextStepBanner, etc.) of journey update
          window.dispatchEvent(
            new StorageEvent("storage", {
              key: "journeyCache",
              newValue: JSON.stringify(d.journey),
            }),
          );
        }
      }
    } catch {
      /* network error — not fatal */
    }
  };

  const handleCalculate = () => {
    let res = null;
    if (activeGoal === "buying")
      res = { type: "buying", ...calcBuying(buyingInputs) };
    else if (activeGoal === "renting")
      res = { type: "renting", ...calcRenting(rentingInputs) };
    else if (activeGoal === "investing")
      res = { type: "investing", ...calcInvesting(investingInputs) };
    else if (activeGoal === "selling")
      res = { type: "selling", ...calcSelling(sellingInputs) };
    else if (activeGoal === "relocating")
      res = { type: "relocating", ...calcRelocating(relocatingInputs) };
    if (res) {
      setResults(res);
      trackCalc(res); // pass results so we can extract financial data
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              🧮 Smart Property Calculators
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-3 tracking-tight">
              {CALCULATORS[activeGoal]?.title}
            </h1>
            <p className="text-lg text-gray-500">
              {CALCULATORS[activeGoal]?.desc}
            </p>
          </div>

          {/* Goal tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            {Object.keys(CALCULATORS).map((g) => (
              <button
                key={g}
                onClick={() => {
                  setActiveGoal(g);
                  setResults(null);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex-shrink-0 ${activeGoal === g ? "bg-blue-600 text-white shadow-sm" : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"}`}
              >
                {CALCULATORS[g].emoji} {CALCULATORS[g].label}
              </button>
            ))}
          </div>

          <div className="mb-6">
            <NextStepBanner compact />
          </div>

          {journey && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3 mb-6 flex items-center gap-3">
              <span className="text-blue-500">🔗</span>
              <p className="text-sm text-blue-700">
                <strong>Connected to your {journey.goal} journey</strong> —
                inputs pre-filled. Results update your dashboard.
              </p>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Input Panel */}
            <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">
                Your Information
              </h2>

              {activeGoal === "buying" && (
                <div className="space-y-4">
                  <InputRow
                    label="Monthly Income (R)"
                    value={buyingInputs.monthlyIncome}
                    onChange={(v) =>
                      setBuyingInputs((p) => ({ ...p, monthlyIncome: v }))
                    }
                    placeholder="e.g. 25000"
                  />
                  <InputRow
                    label="Monthly Expenses (R)"
                    value={buyingInputs.monthlyExpenses}
                    onChange={(v) =>
                      setBuyingInputs((p) => ({ ...p, monthlyExpenses: v }))
                    }
                    placeholder="e.g. 8000"
                    note="Food, transport, debts, etc."
                  />
                  <InputRow
                    label="Interest Rate (%)"
                    value={buyingInputs.interestRate}
                    onChange={(v) =>
                      setBuyingInputs((p) => ({ ...p, interestRate: v }))
                    }
                    placeholder="11.5"
                    note="SA prime rate currently ~11.5%"
                  />
                  <InputRow
                    label="Loan Term (years)"
                    value={buyingInputs.loanTerm}
                    onChange={(v) =>
                      setBuyingInputs((p) => ({ ...p, loanTerm: v }))
                    }
                    placeholder="20"
                  />
                  <InputRow
                    label="Deposit Available (R)"
                    value={buyingInputs.deposit}
                    onChange={(v) =>
                      setBuyingInputs((p) => ({ ...p, deposit: v }))
                    }
                    placeholder="e.g. 80000"
                    note="At least 10% recommended"
                  />
                </div>
              )}

              {activeGoal === "renting" && (
                <div className="space-y-4">
                  <InputRow
                    label="Monthly Income (R)"
                    value={rentingInputs.monthlyIncome}
                    onChange={(v) =>
                      setRentingInputs((p) => ({ ...p, monthlyIncome: v }))
                    }
                    placeholder="e.g. 18000"
                  />
                  <InputRow
                    label="Monthly Expenses excluding rent (R)"
                    value={rentingInputs.monthlyExpenses}
                    onChange={(v) =>
                      setRentingInputs((p) => ({ ...p, monthlyExpenses: v }))
                    }
                    placeholder="e.g. 7000"
                    note="Food, transport, phone, insurance, debts"
                  />
                </div>
              )}

              {activeGoal === "investing" && (
                <div className="space-y-4">
                  <InputRow
                    label="Purchase Price (R)"
                    value={investingInputs.purchasePrice}
                    onChange={(v) =>
                      setInvestingInputs((p) => ({ ...p, purchasePrice: v }))
                    }
                    placeholder="e.g. 650000"
                  />
                  <InputRow
                    label="Expected Monthly Rent (R)"
                    value={investingInputs.monthlyRent}
                    onChange={(v) =>
                      setInvestingInputs((p) => ({ ...p, monthlyRent: v }))
                    }
                    placeholder="e.g. 6500"
                  />
                  <InputRow
                    label="Monthly Expenses — rates, levies, insurance (R)"
                    value={investingInputs.monthlyExpenses}
                    onChange={(v) =>
                      setInvestingInputs((p) => ({ ...p, monthlyExpenses: v }))
                    }
                    placeholder="e.g. 1500"
                  />
                  <InputRow
                    label="Your Deposit (R)"
                    value={investingInputs.deposit}
                    onChange={(v) =>
                      setInvestingInputs((p) => ({ ...p, deposit: v }))
                    }
                    placeholder="e.g. 65000"
                  />
                  <InputRow
                    label="Interest Rate (%)"
                    value={investingInputs.interestRate}
                    onChange={(v) =>
                      setInvestingInputs((p) => ({ ...p, interestRate: v }))
                    }
                    placeholder="11.5"
                  />
                  <InputRow
                    label="Loan Term (years)"
                    value={investingInputs.loanTerm}
                    onChange={(v) =>
                      setInvestingInputs((p) => ({ ...p, loanTerm: v }))
                    }
                    placeholder="20"
                  />
                </div>
              )}

              {activeGoal === "selling" && (
                <div className="space-y-4">
                  <InputRow
                    label="Estimated Property Value (R)"
                    value={sellingInputs.propertyValue}
                    onChange={(v) =>
                      setSellingInputs((p) => ({ ...p, propertyValue: v }))
                    }
                    placeholder="e.g. 1200000"
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Property Condition
                    </label>
                    <select
                      value={sellingInputs.condition}
                      onChange={(e) =>
                        setSellingInputs((p) => ({
                          ...p,
                          condition: e.target.value,
                        }))
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="excellent">
                        Excellent — move-in ready
                      </option>
                      <option value="good">Good — minor cosmetic work</option>
                      <option value="minor">Needs minor repairs</option>
                      <option value="major">Needs major repairs</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Selling Priority
                    </label>
                    <select
                      value={sellingInputs.urgency}
                      onChange={(e) =>
                        setSellingInputs((p) => ({
                          ...p,
                          urgency: e.target.value,
                        }))
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="best-price">
                        Best price — I can wait
                      </option>
                      <option value="flexible">Flexible — either works</option>
                      <option value="quick-sale">
                        Quick sale — I need speed
                      </option>
                    </select>
                  </div>
                </div>
              )}

              {activeGoal === "relocating" && (
                <div className="space-y-4">
                  <InputRow
                    label="Monthly Income (R)"
                    value={relocatingInputs.monthlyIncome}
                    onChange={(v) =>
                      setRelocatingInputs((p) => ({ ...p, monthlyIncome: v }))
                    }
                    placeholder="e.g. 30000"
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Household Size
                    </label>
                    <select
                      value={relocatingInputs.householdSize}
                      onChange={(e) =>
                        setRelocatingInputs((p) => ({
                          ...p,
                          householdSize: e.target.value,
                        }))
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="1">Just me</option>
                      <option value="2">2 people</option>
                      <option value="3">Small family (3–4)</option>
                      <option value="5">Larger family (5+)</option>
                    </select>
                  </div>
                  <InputRow
                    label="Destination City"
                    type="text"
                    value={relocatingInputs.destination}
                    onChange={(v) =>
                      setRelocatingInputs((p) => ({ ...p, destination: v }))
                    }
                    placeholder="e.g. Cape Town, Durban"
                    note="Supported: Cape Town, Johannesburg, Pretoria, Durban, Sandton, Stellenbosch"
                  />
                </div>
              )}

              <button
                onClick={handleCalculate}
                className="w-full mt-6 bg-blue-600 text-white py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
              >
                Calculate →
              </button>
            </div>

            {/* Results Panel */}
            <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
              {!results ? (
                <div className="h-full flex items-center justify-center text-center min-h-[300px]">
                  <div>
                    <div className="text-5xl mb-4">
                      {CALCULATORS[activeGoal]?.emoji}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Your results will appear here
                    </h3>
                    <p className="text-gray-500 text-sm">
                      Fill in your details and tap Calculate.
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-5">
                    {results.type === "buying"
                      ? results.affordable
                        ? "✅ You can afford a home!"
                        : "⚠️ Budget may be stretched"
                      : results.type === "renting"
                        ? "🔑 Your rent range"
                        : results.type === "investing"
                          ? results.profitable
                            ? "✅ Positive cash flow!"
                            : "⚠️ Review your numbers"
                          : results.type === "selling"
                            ? "🏷️ Your pricing strategy"
                            : results.comfortable
                              ? "✅ Cost breakdown for your move"
                              : "⚠️ Budget is tight for this city"}
                  </h3>

                  {results.type === "buying" && (
                    <div className="space-y-3">
                      <ResultRow
                        label="Safe monthly repayment"
                        value={fmt(results.safePayment)}
                        highlight
                        positive
                      />
                      <ResultRow
                        label="Estimated loan amount"
                        value={fmt(results.loanAmount)}
                      />
                      <ResultRow
                        label="Estimated property budget"
                        value={fmt(results.propertyBudget)}
                        highlight
                        positive
                      />
                      <ResultRow
                        label="Minimum deposit required (10%)"
                        value={fmt(results.depositRequired)}
                      />
                      <ResultRow
                        label="Estimated extra costs (transfer + bond)"
                        value={fmt(results.totalExtraCosts)}
                      />
                      <div className="pt-4 flex gap-3">
                        <a
                          href="/properties?listingType=For+Sale"
                          className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium text-sm text-center hover:bg-blue-700 transition-colors"
                        >
                          Browse Properties →
                        </a>
                        <a
                          href="/find-agents"
                          className="flex-1 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-medium text-sm text-center hover:bg-gray-50 transition-colors"
                        >
                          Find Agent
                        </a>
                      </div>
                    </div>
                  )}

                  {results.type === "renting" && (
                    <div className="space-y-3">
                      <ResultRow
                        label="Comfortable rent (30% of disposable)"
                        value={fmt(results.safeRent)}
                        highlight
                        positive
                        badge="Ideal"
                      />
                      <ResultRow
                        label="Maximum rent (40% of disposable)"
                        value={fmt(results.maxRent)}
                        badge="Stretch"
                      />
                      <ResultRow
                        label="Danger zone (50%+ of disposable)"
                        value={fmt(results.warningRent)}
                        danger
                        badge="Too high"
                      />
                      <ResultRow
                        label="Deposit needed (2 months)"
                        value={fmt(results.depositNeeded)}
                      />
                      <ResultRow
                        label="Monthly disposable income"
                        value={fmt(results.disposable)}
                      />
                      <div className="pt-4">
                        <a
                          href="/properties?listingType=For+Rent"
                          className="block w-full bg-blue-600 text-white py-3 rounded-xl font-medium text-sm text-center hover:bg-blue-700 transition-colors"
                        >
                          Browse Rental Properties →
                        </a>
                      </div>
                    </div>
                  )}

                  {results.type === "investing" && (
                    <div className="space-y-3">
                      <ResultRow
                        label="Estimated bond payment"
                        value={fmt(results.bondPayment)}
                      />
                      <ResultRow
                        label="Monthly cash flow"
                        value={`${results.cashFlow >= 0 ? "+" : ""}${fmt(results.cashFlow)}`}
                        highlight
                        positive={results.cashFlow >= 0}
                      />
                      <ResultRow
                        label="Break-even rent needed"
                        value={fmt(results.breakEven)}
                      />
                      <ResultRow
                        label="Gross rental yield"
                        value={`${results.grossYield}%`}
                        highlight
                        positive={parseFloat(results.grossYield) >= 7}
                      />
                      <ResultRow
                        label="Net rental yield"
                        value={`${results.netYield}%`}
                      />
                      <ResultRow
                        label="Return on deposit"
                        value={`${results.roi}%`}
                      />
                      <div className="pt-4">
                        <a
                          href="/properties"
                          className="block w-full bg-blue-600 text-white py-3 rounded-xl font-medium text-sm text-center hover:bg-blue-700 transition-colors"
                        >
                          Browse Investment Properties →
                        </a>
                      </div>
                    </div>
                  )}

                  {results.type === "selling" && (
                    <div className="space-y-3">
                      <ResultRow
                        label="Recommended listing price"
                        value={fmt(results.recommendedPrice)}
                        highlight
                        positive
                      />
                      <ResultRow
                        label="Quick sale price"
                        value={fmt(results.quickSalePrice)}
                        badge="Fast"
                      />
                      <ResultRow
                        label="Premium price target"
                        value={fmt(results.premiumPrice)}
                        badge="Ambitious"
                      />
                      <ResultRow
                        label="Estimated agent commission (5.5%)"
                        value={fmt(results.agentFee)}
                      />
                      <ResultRow
                        label="Estimated net proceeds"
                        value={fmt(results.netProceeds)}
                        highlight
                        positive
                      />
                      <div className="pt-4">
                        <a
                          href="/find-agents"
                          className="block w-full bg-blue-600 text-white py-3 rounded-xl font-medium text-sm text-center hover:bg-blue-700 transition-colors"
                        >
                          Find an Agent to Sell →
                        </a>
                      </div>
                    </div>
                  )}

                  {results.type === "relocating" && (
                    <div className="space-y-3">
                      <ResultRow
                        label="Recommended housing budget"
                        value={fmt(results.recommendedRent)}
                        highlight
                        positive
                      />
                      <ResultRow
                        label="Estimated food costs"
                        value={fmt(results.foodEstimate)}
                      />
                      <ResultRow
                        label="Estimated transport"
                        value={fmt(results.transportEstimate)}
                      />
                      <ResultRow
                        label="Estimated utilities"
                        value={fmt(results.utilitiesEstimate)}
                      />
                      <ResultRow
                        label="Total estimated monthly cost"
                        value={fmt(results.totalMonthly)}
                      />
                      <ResultRow
                        label="Monthly surplus"
                        value={fmt(results.surplus)}
                        highlight
                        positive={results.surplus >= 0}
                      />
                      <div className="pt-4">
                        <a
                          href="/properties"
                          className="block w-full bg-blue-600 text-white py-3 rounded-xl font-medium text-sm text-center hover:bg-blue-700 transition-colors"
                        >
                          Browse Properties in Your City →
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {user && (
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500 mb-2">
                Your calculation is connected to your journey dashboard.
              </p>
              <a
                href="/my-journey"
                className="text-blue-600 font-medium text-sm hover:text-blue-700"
              >
                View My Journey Dashboard →
              </a>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
