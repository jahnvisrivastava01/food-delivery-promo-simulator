import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Flame,
  Sliders,
  ShoppingBag,
  Sparkles,
  Sun,
  Moon,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Info,
} from 'lucide-react';
import Orders from './Orders';
import Charts from './Charts';

export default function App({ onLogout }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('craveoptima_theme');
    return saved ? saved === 'dark' : true;
  });

  const [selectedSegment, setSelectedSegment] = useState('All');
  const [view, setView] = useState('simulator');
  const [insights, setInsights] = useState(null);

  const [promoType, setPromoType] = useState('FLAT_OFF');
  const [discountValueINR, setDiscountValueINR] = useState(75);
  const [minOrderValueINR, setMinOrderValueINR] = useState(249);
  const [maxDiscountCapINR, setMaxDiscountCapINR] = useState(100);
  const [costs, setCosts] = useState({ commissionPct: 24, riderCostINR: 32, deliveryFeeINR: 40 });
  const [simResult, setSimResult] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('craveoptima_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('craveoptima_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    axios
      .get(`/api/promo/insights?segment=${encodeURIComponent(selectedSegment)}`)
      .then((res) => setInsights(res.data))
      .catch((err) => console.error('Insights fetch error:', err));
  }, [selectedSegment]);

  useEffect(() => {
    axios
      .post('/api/promo/simulate', {
        segment: selectedSegment,
        promoType,
        discountValueINR,
        minOrderValueINR,
        maxDiscountCapINR,
        ...costs,
      })
      .then((res) => setSimResult(res.data))
      .catch((err) => console.error('Simulation error:', err));
  }, [selectedSegment, promoType, discountValueINR, minOrderValueINR, maxDiscountCapINR, costs]);

  const applyPreset = (type, disc, mov, cap = 100) => {
    setPromoType(type);
    setDiscountValueINR(disc);
    setMinOrderValueINR(mov);
    setMaxDiscountCapINR(cap);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-stone-50 text-stone-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200">
      {/* Top Studio Header */}
      <header className="w-full border-b border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur lg:sticky lg:top-0 z-10">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-3.5 sm:py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Brand + Actions Row */}
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="p-2 sm:p-2.5 bg-orange-600 rounded-xl shadow-sm shrink-0">
                <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight leading-tight min-w-0">
                CraveOptima{' '}
                <span className="block sm:inline text-xs sm:text-xl font-bold sm:font-extrabold text-orange-600 dark:text-orange-500">
                  Promo &amp; Checkout Studio
                </span>
              </h1>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 xl:hidden">
              <button
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label="Toggle theme"
                className="p-2 rounded-xl bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:border-orange-500 transition"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-orange-600" />}
              </button>
              <button
                onClick={onLogout}
                className="px-2.5 py-2 rounded-xl text-xs whitespace-nowrap font-semibold border border-stone-300 dark:border-zinc-700 hover:border-orange-500 hover:text-orange-600 transition"
              >
                Log out
              </button>
            </div>
          </div>

          {/* Segment Pills + Desktop Controls */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap xl:justify-end no-scrollbar">
            {['All', 'Discount Hunter', 'Late-Night Craver', 'Loyal Subscriber', 'Office Lunch Regular'].map((seg) => (
              <button
                key={seg}
                onClick={() => setSelectedSegment(seg)}
                className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap shrink-0 font-semibold transition ${
                  selectedSegment === seg
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'bg-stone-100 dark:bg-zinc-800 text-stone-700 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-zinc-700'
                }`}
              >
                {seg}
              </button>
            ))}

            <div className="hidden xl:flex items-center gap-1.5 ml-2 shrink-0">
              <button
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label="Toggle theme"
                className="p-2.5 rounded-xl bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:border-orange-500 transition"
              >
                {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-orange-600" />}
              </button>
              <button
                onClick={onLogout}
                className="px-3 py-2 rounded-xl text-xs whitespace-nowrap font-semibold border border-stone-300 dark:border-zinc-700 hover:border-orange-500 hover:text-orange-600 transition"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Concise "What Is This About?" Context Strip */}
      <div className="w-full px-4 sm:px-6 lg:px-10 pt-4 sm:pt-5">
        <div className="w-full bg-orange-500/10 border border-orange-500/25 rounded-2xl px-4 sm:px-5 py-3 flex items-start sm:items-center gap-3">
          <Info className="w-5 h-5 text-orange-500 shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-sm text-stone-800 dark:text-zinc-200 leading-snug">
            <strong>How to use:</strong> 1. Pick a customer group at the top. 2. Choose a coupon, or move the sliders. 3. Read the profit per order: green makes money, red loses it.
          </p>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="w-full px-4 sm:px-6 lg:px-10 pt-4 flex items-center gap-2 overflow-x-auto">
        {[['simulator', 'Try a coupon'], ['orders', 'Browse orders'], ['charts', 'Charts']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setView(id)}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-sm whitespace-nowrap shrink-0 font-semibold transition ${
              view === id
                ? 'bg-orange-600 text-white'
                : 'bg-stone-200 dark:bg-zinc-800 text-stone-700 dark:text-zinc-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'orders' ? (
        <Orders segment={selectedSegment} />
      ) : view === 'charts' ? (
        <Charts segment={selectedSegment} />
      ) : (
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-10 py-5 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 min-w-0">
          {/* LEFT COLUMN (4 cols): Live Checkout Funnel & Abandonment Drivers */}
          <section className="lg:col-span-4 flex flex-col gap-5 sm:gap-6 min-w-0">
            <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm min-w-0">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-1">
                <ShoppingBag className="w-5 h-5 text-orange-500 shrink-0" /> Order outcomes
              </h2>
              <p className="text-sm text-stone-500 dark:text-zinc-400 mb-5">
                Placed orders that reached delivery ({selectedSegment})
              </p>

              <div className="space-y-4">
                {insights?.funnel?.map((step) => (
                  <div key={step.stage}>
                    <div className="flex justify-between gap-2 text-sm font-semibold mb-1.5">
                      <span className="truncate">{step.stage}</span>
                      <span className="text-orange-600 dark:text-orange-400 whitespace-nowrap">
                        {step.users} orders ({step.pct}%)
                      </span>
                    </div>
                    <div className="w-full h-3.5 bg-stone-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-rose-500 rounded-full transition-all duration-300"
                        style={{ width: `${step.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm flex-1 min-w-0">
              <h2 className="text-lg font-bold mb-4">Why orders were not delivered</h2>
              <div className="space-y-3">
                {insights?.abandonReasons?.length ? (
                  insights.abandonReasons.map((r) => (
                    <div
                      key={r.reason}
                      className="p-3.5 sm:p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-bold text-rose-700 dark:text-rose-300 break-words">{r.reason}</p>
                        <p className="text-xs sm:text-sm text-stone-500 dark:text-zinc-400">{r.count} orders</p>
                      </div>
                      <span className="text-xs sm:text-sm font-bold px-2.5 sm:px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0 whitespace-nowrap">
                        -₹{r.lostGMV} GMV
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-stone-500">Zero abandoned carts in this segment.</p>
                )}
              </div>
            </div>
          </section>

          {/* CENTER COLUMN (5 cols): Interactive Promo Policy & Margin Sandbox */}
          <section className="lg:col-span-5 flex flex-col gap-5 sm:gap-6 min-w-0">
            <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm min-w-0">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-orange-500 shrink-0" /> Promo Strategy Simulator
                  </h2>
                  <p className="text-sm text-stone-500 dark:text-zinc-400">
                    Test coupon rules and watch profit per order react live
                  </p>
                </div>
                <Sparkles className="w-6 h-6 text-amber-500 shrink-0" />
              </div>

              {/* One-Click Strategy Presets */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-6">
                <button
                  onClick={() => applyPreset('PERCENT_CAP', 50, 149, 200)}
                  className="p-3 rounded-xl border border-stone-200 dark:border-zinc-700 hover:border-rose-500 text-left transition"
                >
                  <span className="block text-xs font-bold text-rose-500 uppercase">Aggressive Burn</span>
                  <span className="text-sm font-bold mt-0.5 block">50% Off (₹149+)</span>
                </button>
                <button
                  onClick={() => applyPreset('FLAT_OFF', 75, 249, 75)}
                  className="p-3 rounded-xl border-2 border-orange-500/60 bg-orange-500/5 hover:border-orange-500 text-left transition"
                >
                  <span className="block text-xs font-bold text-emerald-500 uppercase">Sweet Spot</span>
                  <span className="text-sm font-bold mt-0.5 block">₹75 Off (₹249+)</span>
                </button>
                <button
                  onClick={() => applyPreset('FREE_DELIVERY', 40, 199, 40)}
                  className="p-3 rounded-xl border border-stone-200 dark:border-zinc-700 hover:border-orange-500 text-left transition"
                >
                  <span className="block text-xs font-bold text-amber-500 uppercase">Low Burn</span>
                  <span className="text-sm font-bold mt-0.5 block">Free Del (₹199+)</span>
                </button>
              </div>

              {/* Sliders & Policy Type */}
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-bold text-stone-700 dark:text-zinc-300 block mb-2">
                    Coupon Mechanics
                  </label>
                  <select
                    value={promoType}
                    onChange={(e) => setPromoType(e.target.value)}
                    className="w-full bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm sm:text-base font-medium"
                  >
                    <option value="FLAT_OFF">Flat ₹ Off Above Minimum Cart</option>
                    <option value="FREE_DELIVERY">Free Delivery Above Threshold</option>
                    <option value="PERCENT_CAP">Percentage Off With Max Cap</option>
                  </select>
                </div>

                {promoType !== 'FREE_DELIVERY' && (
                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-1.5">
                      <span>{promoType === 'PERCENT_CAP' ? 'Discount Percentage (%)' : 'Flat Discount (₹)'}</span>
                      <span className="text-base font-extrabold text-orange-600 dark:text-orange-400">
                        {promoType === 'PERCENT_CAP' ? `${discountValueINR}%` : `₹${discountValueINR}`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={promoType === 'PERCENT_CAP' ? 10 : 20}
                      max={promoType === 'PERCENT_CAP' ? 60 : 180}
                      step={5}
                      value={discountValueINR}
                      onChange={(e) => setDiscountValueINR(Number(e.target.value))}
                      className="w-full h-2 accent-orange-600 cursor-pointer"
                    />
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1.5">
                    <span>Minimum Order Value (MOV)</span>
                    <span className="text-base font-extrabold text-orange-600 dark:text-orange-400">₹{minOrderValueINR}</span>
                  </div>
                  <input
                    type="range"
                    min={99}
                    max={999}
                    step={25}
                    value={minOrderValueINR}
                    onChange={(e) => setMinOrderValueINR(Number(e.target.value))}
                    className="w-full h-2 accent-orange-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[['commissionPct', 'Commission %'], ['riderCostINR', 'Rider cost ₹'], ['deliveryFeeINR', 'Delivery fee ₹']].map(([key, label]) => (
                  <label key={key} className="text-sm font-semibold">
                    {label}
                    <input
                      type="number"
                      min="0"
                      value={costs[key]}
                      onChange={(e) => setCosts({ ...costs, [key]: Math.max(0, Number(e.target.value)) })}
                      className="mt-1 w-full rounded-lg px-3 py-2 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700"
                    />
                  </label>
                ))}
              </div>

              {/* Live Simulated Outcome Card */}
              {simResult?.metrics && (
                <div className="mt-6 pt-5 border-t border-stone-200 dark:border-zinc-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                      Simulated Policy Outcome
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-bold ${
                        simResult.metrics.avgProfitPerOrderINR < 0
                          ? 'bg-rose-500/15 text-rose-500'
                          : simResult.metrics.conversionRatePct < 42
                          ? 'bg-amber-500/15 text-amber-500'
                          : 'bg-emerald-500/15 text-emerald-500'
                      }`}
                    >
                      {simResult.metrics.avgProfitPerOrderINR < 0 ? (
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      )}
                      {simResult.metrics.verdict}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="p-4 rounded-xl bg-stone-100 dark:bg-zinc-800/80">
                      <span className="text-sm text-stone-600 dark:text-zinc-400">Simulated Conversion</span>
                      <p className="text-2xl sm:text-3xl font-extrabold mt-1 text-orange-600 dark:text-orange-400">
                        {simResult.metrics.conversionRatePct}%
                      </p>
                      <span className="text-xs text-stone-500 dark:text-zinc-400 mt-1 block">
                        {simResult.metrics.simulatedOrders} / {simResult.metrics.totalSessionsEvaluated} orders
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-stone-100 dark:bg-zinc-800/80">
                      <span className="text-sm text-stone-600 dark:text-zinc-400">Net Profit / Order</span>
                      <p
                        className={`text-2xl sm:text-3xl font-extrabold mt-1 ${
                          simResult.metrics.avgProfitPerOrderINR >= 0 ? 'text-emerald-500' : 'text-rose-500'
                        }`}
                      >
                        ₹{simResult.metrics.avgProfitPerOrderINR}
                      </p>
                      <span className="text-xs text-stone-500 dark:text-zinc-400 mt-1 block">
                        Total Net: ₹{simResult.metrics.totalNetProfitINR}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* RIGHT COLUMN (3 cols): Live App Checkout Banner & Cohort Unit Economics */}
          <section className="lg:col-span-3 flex flex-col gap-5 sm:gap-6 min-w-0">
            <div className="bg-gradient-to-br from-orange-600 to-rose-600 text-white rounded-2xl p-5 sm:p-6 shadow-md">
              <span className="text-xs uppercase tracking-wider font-bold bg-white/20 px-3 py-1 rounded-full">
                Live App Checkout Banner
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold mt-3">
                {promoType === 'FREE_DELIVERY'
                  ? `FREE DELIVERY on ₹${minOrderValueINR}+`
                  : promoType === 'PERCENT_CAP'
                  ? `GET ${discountValueINR}% OFF above ₹${minOrderValueINR}`
                  : `FLAT ₹${discountValueINR} OFF above ₹${minOrderValueINR}`}
              </h3>
              <p className="text-sm text-orange-100 mt-1.5">
                Target Cohort: <strong>{selectedSegment}</strong>
              </p>
              <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-sm">
                <span>Promo Burn % of GMV</span>
                <span className="font-extrabold text-base">{simResult?.metrics?.burnPctOfGMV ?? 0}%</span>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm flex-1 min-w-0">
              <h2 className="text-base font-bold flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-emerald-500 shrink-0" /> Historical Cohort Margin
              </h2>
              <div className="space-y-3">
                {insights?.segmentStats?.map((st) => (
                  <div
                    key={st.segment}
                    onClick={() => setSelectedSegment(st.segment)}
                    className="p-3.5 rounded-xl border border-stone-200 dark:border-zinc-800 hover:border-orange-500 cursor-pointer transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{st.segment}</span>
                      <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2.5 text-xs">
                      <div>
                        <span className="text-stone-400 block">Conv.</span>
                        <span className="font-bold text-sm">{st.conversionRatePct}%</span>
                      </div>
                      <div>
                        <span className="text-stone-400 block">Burn</span>
                        <span className="font-bold text-sm text-amber-500">₹{st.avgBurnINR}</span>
                      </div>
                      <div>
                        <span className="text-stone-400 block">Margin</span>
                        <span
                          className={`font-extrabold text-sm ${
                            st.avgMarginINR >= 0 ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          ₹{st.avgMarginINR}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}