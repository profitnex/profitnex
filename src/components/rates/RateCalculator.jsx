"use client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calculator, ArrowRightLeft, Info, Zap, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useExchangeRatesQuery } from "@/components/exchange/useExchangeRatesQuery";

const RateCalculator = () => {
  const { data } = useExchangeRatesQuery();
  const pairs = useMemo(() => data?.items || [], [data]);
  const defaultPair = pairs[0] || { pair: "USD/BDT", rate: 120 };
  const options = pairs.length ? pairs : [defaultPair];

  const [amount, setAmount] = useState(100);
  const [selectedPair, setSelectedPair] = useState(defaultPair);
  const [result, setResult] = useState(0);

  useEffect(() => {
    const calculated = Number(amount || 0) * Number(selectedPair.rate || 0);
    setResult(calculated.toFixed(2));
  }, [amount, selectedPair]);

  useEffect(() => {
    if (pairs.length) {
      setSelectedPair(pairs[0]);
    }
  }, [pairs]);

  const [base, quote] = String(selectedPair.pair || "USD/BDT").split("/");

  return (
    <section className="py-16 mx-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="relative bg-gray-900 rounded-[3rem] p-8 md:p-12 overflow-hidden shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-[80px] -z-0"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-600/10 rounded-full blur-[80px] -z-0"></div>

        <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-sm mb-4">
              <Calculator size={18} />
              <span>{"Quick Converter"}</span>
            </div>
            <h2 className="text-4xl font-extrabold text-white mb-6 leading-tight">
              {"Estimate Your "} <br />
              <span className="text-blue-500">{"Exchange Value"}</span>
            </h2>
            <p className="text-gray-400 text-lg mb-8 leading-relaxed">
              {"Calculate exactly how much you will receive before making a transaction. Our rates are transparent with no hidden service fees."}
            </p>

            <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
              <div className="flex items-center gap-1.5">
                <TrendingUp size={16} className="text-green-500" />
                <span>{"Real-time Market Rates"}</span>
              </div>
              <div className="w-1 h-1 bg-gray-700 rounded-full"></div>
              <span>{"Last Update: 1m ago"}</span>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-inner">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">{"Amount You Send"}</label>
                <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl p-4 focus-within:border-blue-500/50 transition-all">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="bg-transparent text-2xl font-black text-white outline-none w-full"
                  />
                  <select
                    className="bg-gray-800 text-white border-none rounded-xl px-3 py-2 font-bold text-sm outline-none cursor-pointer"
                    value={selectedPair.id || selectedPair.pair}
                    onChange={(e) => setSelectedPair(options.find((p) => (p.id || p.pair) === e.target.value) || defaultPair)}
                  >
                    {options.map((pair) => (
                      <option key={pair.id || pair.pair} value={pair.id || pair.pair}>
                        {pair.pair}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-center -my-3">
                <div className="bg-blue-600 p-2 rounded-full text-white shadow-lg border-4 border-gray-900">
                  <ArrowRightLeft size={18} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">{"Estimated Receive"}</label>
                <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl p-4">
                  <input
                    type="text"
                    value={result}
                    readOnly
                    className="bg-transparent text-2xl font-black text-blue-400 outline-none w-full"
                  />
                  <div className="bg-gray-800 text-white border-none rounded-xl px-3 py-2 font-bold text-sm">
                    {quote}
                  </div>
                </div>
              </div>

              <div className="bg-white/5 rounded-2xl p-4 flex items-start gap-3 border border-white/5">
                <Info className="text-gray-400 mt-1" size={16} />
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  {"Note: The final amount may vary slightly due to network fees or market fluctuations during the transaction process."}
                </p>
              </div>

              <Link href="/dashboard/exchange" className="block">
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black text-lg transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2 group">
                  <Zap size={20} fill="currentColor" />
                  <span>{"Exchange Now"}</span>
                </button>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default RateCalculator;

