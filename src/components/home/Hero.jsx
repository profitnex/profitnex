"use client";

import { motion } from "framer-motion";
import Lottie from "lottie-react";
import heroAnimation from "../../../public/herobg.json";
import HomeExchangeCalculator from "@/components/home/HomeExchangeCalculator";
import { DEFAULT_DASHBOARD_SETTINGS } from "@/lib/exchangeDefaults";

export default function Hero({ homeData }) {
  const content = homeData?.content || DEFAULT_DASHBOARD_SETTINGS.content;
  const payoutMethods = homeData?.payoutMethods || DEFAULT_DASHBOARD_SETTINGS.payoutMethods;
  const exchangeCategories = homeData?.exchangeCategories || DEFAULT_DASHBOARD_SETTINGS.exchangeCategories;
  const gatewayBoard = homeData?.gatewayBoard || DEFAULT_DASHBOARD_SETTINGS.gatewayBoard;
  const exchangeRules = homeData?.exchangeRules || DEFAULT_DASHBOARD_SETTINGS.exchangeRules;

  return (
    <section className="relative flex min-h-[90vh] items-center overflow-hidden bg-white py-16 lg:py-24">
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-40">
        <div className="h-full w-full lg:scale-125">
          <Lottie animationData={heroAnimation} loop style={{ width: "100%", height: "100%" }} />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-full w-full px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 inline-block rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold uppercase tracking-wide text-blue-600">
              Trusted by 10k+ users
            </div>
            <h1 className="font-antique text-5xl leading-tight text-gray-900 lg:text-7xl">
              Secure & Fast <br />
              <span className="text-blue-600">Currency Exchange</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-gray-600">
              {content?.introDescription ||
                "Experience the easiest way to buy, sell, and exchange Dollars, Euros, and Cryptocurrencies at the best market rates. Reliable service, available 24/7."}
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <button className="rounded-xl bg-blue-600 px-8 py-4 font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700">
                Get Started
              </button>
              <button className="rounded-xl border-2 border-gray-200 bg-white px-8 py-4 font-bold text-gray-700 transition-all hover:border-blue-600">
                Check Rates
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <HomeExchangeCalculator
              content={content}
              payoutMethods={payoutMethods}
              exchangeCategories={exchangeCategories}
              gatewayBoard={gatewayBoard}
              exchangeRules={exchangeRules}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
