"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, TrendingUp, TrendingDown, Wallet, Zap } from "lucide-react";
import Link from "next/link";
import { useExchangeRatesQuery } from "@/components/exchange/useExchangeRatesQuery";

const RatesTable = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");
  const { data } = useExchangeRatesQuery();
  const items = data?.items || [];

  const rows = useMemo(() => {
    return items.map((rate, index) => {
      const [base, quote] = String(rate.pair || "USD/BDT").split("/");
      const buy = Number(rate.rate || 0);
      const fee = Number(rate.fee || 0);
      const sell = buy + (buy * fee) / 100;
      return {
        id: rate.id || `${rate.pair}-${index}`,
        name: `${base} ? ${quote}`,
        buy: buy.toFixed(2),
        sell: sell.toFixed(2),
        stock: "",
        trend: index % 2 === 0 ? "up" : "down",
        type: quote || "FX",
        icon: base?.slice(0, 2) || "FX",
      };
    });
  }, [items]);

  const filteredRates = rows.filter((rate) => {
    const matchesSearch = rate.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "All" || rate.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const types = ["All", ...new Set(rows.map((row) => row.type))];

  return (
    <div className="w-full px-4">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search currency..."
            className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-blue-300 shadow-sm transition-all"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-2 bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                filterType === type ? "bg-blue-600 text-white shadow-lg shadow-blue-200" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest">{"Currency"}</th>
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-center">{"Buy Rate"}</th>
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-center">{"Sell Rate"}</th>
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-center">{"Stock"}</th>
                <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-right">{"Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              <AnimatePresence mode="popLayout">
                {filteredRates.map((rate) => (
                  <motion.tr
                    key={rate.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="hover:bg-blue-50/20 transition-colors group"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center font-bold text-gray-600 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                          {rate.icon}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 leading-none mb-1">{rate.name}</p>
                          <p className="text-[10px] font-bold text-blue-500 uppercase tracking-tighter">{rate.type}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-8 py-6 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span className="text-lg font-black text-gray-800">{`?${rate.buy}`}</span>
                        <span className="text-[10px] text-green-500 font-bold flex items-center gap-0.5">
                          <TrendingUp size={10} /> {"1.2%"}
                        </span>
                      </div>
                    </td>

                    <td className="px-8 py-6 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span className="text-lg font-black text-gray-800">{`?${rate.sell}`}</span>
                        <span
                          className={`text-[10px] font-bold flex items-center gap-0.5 ${
                            rate.trend === "up" ? "text-green-500" : "text-red-500"
                          }`}
                        >
                          {rate.trend === "up" ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                          {rate.trend === "up" ? "0.5%" : "0.3%"}
                        </span>
                      </div>
                    </td>

                    <td className="px-8 py-6 text-center">
                      <div className="flex flex-col items-center">
                        <div className="flex items-center gap-1.5 text-gray-600 mb-1">
                          <Wallet size={14} className="opacity-40" />
                          <span className="font-bold text-sm">{rate.stock}</span>
                        </div>
                        <div className="w-20 h-1 bg-gray-100 rounded-full overflow-hidden">
                          <div className="w-2/3 h-full bg-blue-500"></div>
                        </div>
                      </div>
                    </td>

                    <td className="px-8 py-6 text-right">
                      <Link href="/dashboard/exchange">
                        <button className="bg-gray-900 text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-blue-600 transition-all flex items-center gap-2 ml-auto group/btn">
                          <span>{"Exchange"}</span>
                          <Zap size={14} fill="currentColor" className="group-hover/btn:scale-110" />
                        </button>
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.div>

      <div className="mt-8 p-6 bg-blue-50 rounded-3xl border border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-blue-700 font-medium text-center sm:text-left">
          {"Rates are updated automatically based on global market fluctuations."}
        </p>
        <button className="text-sm font-black text-blue-600 uppercase tracking-widest hover:underline">
          {"Download CSV"}
        </button>
      </div>
    </div>
  );
};

export default RatesTable;
