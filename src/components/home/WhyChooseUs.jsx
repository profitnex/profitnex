"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  Globe,
  TrendingUp,
  Lock,
  Sparkles,
  BadgeCheck,
  ArrowUpRight,
} from "lucide-react";

const features = [
  {
    id: 1,
    title: "Agents Community",
    desc: "A trusted operating flow built for active users, returning clients, and long-term payment confidence.",
    icon: ShieldCheck,
    className: "lg:col-span-7",
  },
  {
    id: 2,
    title: "Locally Adapted Payments",
    desc: "Designed around local payment habits so the exchange path feels natural, fast, and easy to verify.",
    icon: Globe,
    className: "lg:col-span-5",
  },
  {
    id: 3,
    title: "Emerging Markets",
    desc: "Built for users who need practical digital exchange access across fast-moving regions and real local methods.",
    icon: TrendingUp,
    className: "lg:col-span-4",
  },
  {
    id: 4,
    title: "Advanced Security",
    desc: "Strong operational review, proof-based transactions, and admin oversight help every exchange feel protected.",
    icon: Lock,
    className: "lg:col-span-4",
  },
  {
    id: 5,
    title: "Premium Experience",
    desc: "A minimal interface, clear steps, and refined visual hierarchy make the product feel modern and trustworthy.",
    icon: Sparkles,
    className: "lg:col-span-4",
  },
  {
    id: 6,
    title: "Reliable Delivery",
    desc: "A polished system for faster handling, cleaner approvals, and a more confident end-to-end exchange journey.",
    icon: BadgeCheck,
    className: "lg:col-span-12",
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 34 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

function FeatureCard({ feature }) {
  const Icon = feature.icon;

  return (
    <motion.article
      variants={item}
      whileHover={{ y: -8 }}
      className={`group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.05)] transition-all duration-500 hover:border-slate-300 hover:shadow-[0_28px_70px_rgba(15,23,42,0.1)] ${feature.className}`}
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(248,250,252,0.9),transparent_42%,rgba(241,245,249,0.75)_100%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-slate-100 opacity-70 blur-2xl transition-transform duration-500 group-hover:scale-125" />
      <div className="absolute right-6 top-6 text-slate-300 transition-all duration-500 group-hover:text-slate-500 group-hover:translate-x-1 group-hover:-translate-y-1">
        <ArrowUpRight size={20} />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between">
        <div>
          <div className="flex h-14 w-14 items-center justify-center rounded-[1.35rem] border border-slate-200 bg-slate-50 text-slate-700 transition-all duration-500 group-hover:scale-105 group-hover:bg-white">
            <Icon size={24} />
          </div>

          <h3 className="mt-6 max-w-[16ch] text-[1.7rem] font-semibold leading-tight text-slate-900">
            {feature.title}
          </h3>
        </div>

        <div className="mt-8">
          <p className="max-w-[42ch] text-sm leading-7 text-slate-600">{feature.desc}</p>
          <div className="mt-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gradient-to-r from-slate-300 via-slate-200 to-transparent" />
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-slate-400">
              Trusted
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-white py-20 lg:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[10px] font-bold uppercase tracking-[0.38em] text-slate-500"
          >
            Why Us
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            viewport={{ once: true }}
            className="mt-5 font-antique text-4xl text-slate-900 sm:text-5xl lg:text-[4rem]"
          >
            Built To Feel Trusted
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            viewport={{ once: true }}
            className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg"
          >
            Clean structure, stronger motion, and a more balanced card composition designed to make the section feel premium.
          </motion.p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.12 }}
          className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12"
        >
          {features.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
