"use client";
import { motion } from "framer-motion";
import ExchangeLogo from "@/components/exchange/ExchangeLogo";

const container = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1 },
};

export default function HomeAcceptedSection({ payoutMethods = [], exchangeCategories = [] }) {
  const bettingItems = exchangeCategories.find((category) => category.id === "betting")?.platforms || [];
  const cryptoItems = payoutMethods.filter((entry) => entry.type === "Crypto" || entry.type === "Wallet").slice(0, 10);
  const localItems = payoutMethods.filter((entry) => entry.type === "Mobile Banking" || entry.type === "Bank").slice(0, 8);
  const connectItems = [
    { id: "icash-one", name: "iCash.one", badge: "Verified", logo: "/icash-one-logo.svg" },
    ...bettingItems.slice(0, 5),
  ];

  const groups = [
    { id: "connect", eyebrow: "Connect With", title: "Betting site and iCash.one", items: connectItems },
    { id: "local", eyebrow: "Local Method", title: "bKash, Nagad, Rocket and more", items: localItems.map((entry) => ({ ...entry, name: entry.label, badge: entry.type })) },
    { id: "crypto", eyebrow: "Crypto", title: "Wallet and crypto support", items: cryptoItems.map((entry) => ({ ...entry, name: entry.label, badge: entry.type })) },
  ];

  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">Payment Accepted</p>
          <h2 className="mt-4 font-antique text-4xl text-slate-900 md:text-5xl">Payment methods and connected services</h2>
          <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
            Clean grouped access to connected services, local methods, and crypto-ready rails.
          </p>
        </div>

        <div className="space-y-6">
          {groups.map((group) => (
            <motion.div
              key={group.id}
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.05)] premium-card"
            >
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">{group.eyebrow}</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">{group.title}</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
                {group.items.map((entry) => (
                  <motion.div
                    key={entry.id}
                    variants={item}
                    whileHover={{ y: -4, scale: 1.01 }}
                    className="rounded-[1.5rem] border border-slate-200 bg-white p-4 text-center shadow-sm"
                  >
                    <div className="mx-auto flex w-fit items-center justify-center">
                      <ExchangeLogo src={entry.logo} alt={entry.name} size="lg" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-900">{entry.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{entry.badge || entry.region || "Live"}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
