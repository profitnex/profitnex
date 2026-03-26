"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Mail, Megaphone, Send, Sparkles, Users } from "lucide-react";
import { DEFAULT_DASHBOARD_SETTINGS } from "@/lib/exchangeDefaults";

export default function FreelancerCornerPage() {
  const supportLinks = DEFAULT_DASHBOARD_SETTINGS?.supportLinks || [];
  const telegram = supportLinks.find((l) => l.label?.toLowerCase() === "telegram") || {
    value: "@profitnix_support",
    href: "https://t.me/icash_support",
  };
  const whatsapp = supportLinks.find((l) => l.label?.toLowerCase() === "whatsapp") || {
    value: "+880 1711-000000",
    href: "https://wa.me/8801711000000",
  };
  const email = supportLinks.find((l) => l.label?.toLowerCase() === "email") || {
    value: "support@icash.one",
    href: "mailto:support@icash.one",
  };

  const news = useMemo(
    () => [
      {
        id: "n1",
        tag: "Freelancer Update",
        title: "Instant payout status alerts (coming soon)",
        detail:
          "Soon you will see real-time updates for approved transfers, so you never wonder where your payout is.",
      },
      {
        id: "n2",
        tag: "New Benefit",
        title: "Priority support channel for freelancers",
        detail:
          "If you share your request reference, our team will route your case faster with clearer handoffs.",
      },
      {
        id: "n3",
        tag: "Community",
        title: "Freelancer Telegram news + rate drops",
        detail:
          "Join the community feed for exchange announcements, rate changes, and helpful tips in one place.",
      },
    ],
    []
  );

  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((v) => (v + 1) % news.length), 5500);
    return () => clearInterval(t);
  }, [news.length]);

  return (
    <main className="min-h-screen bg-white">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(220,38,38,0.12),transparent_55%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.14),transparent_55%)]" />

        <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8 py-12 md:py-16 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700">
              <Sparkles size={16} className="text-[#df1620]" /> Freelancer Corner
            </div>

            <h1 className="mt-6 text-4xl md:text-6xl font-black tracking-tight text-slate-950">
              Some <span className="text-[#df1620]">exciting offers</span> are coming soon for the freelancers!
            </h1>

            <p className="mt-5 max-w-2xl text-lg text-slate-600 leading-relaxed">
              Get upcoming feature previews, payout tips, and community announcements in one premium place.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={telegram.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#df1620] px-6 py-3 text-sm font-bold text-white shadow-[0_18px_40px_rgba(223,22,32,0.25)]"
              >
                <Send size={18} /> Join Telegram
              </a>
              <a
                href={email.href}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white"
              >
                <Mail size={18} /> Email Support
              </a>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                <Users size={18} /> Create Account <ArrowRight size={18} />
              </Link>
            </div>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="rounded-[2rem] border border-slate-200 bg-white/80 p-6 md:p-8 shadow-[0_18px_50px_rgba(15,23,42,0.06)]"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                    Live Preview
                  </p>
                  <h2 className="mt-3 text-2xl md:text-3xl font-black text-slate-950">
                    {news[active]?.title}
                  </h2>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Megaphone size={20} />
                </div>
              </div>

              <p className="mt-4 text-slate-600 leading-relaxed">
                {news[active]?.detail}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {news.map((n, idx) => (
                    <button
                      key={n.id}
                      onClick={() => setActive(idx)}
                      className={
                        idx === active
                          ? "rounded-full bg-[#df1620] px-4 py-2 text-xs font-bold text-white"
                          : "rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                      }
                    >
                      {n.tag}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-600">Need quick help?</span>
                  <a
                    href={whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-green-700"
                  >
                    <span>WhatsApp</span> <ArrowRight size={18} />
                  </a>
                </div>
              </div>
            </motion.section>

            <motion.aside
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="rounded-[2rem] border border-slate-200 bg-white p-6 md:p-8"
            >
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                What you can expect
              </p>

              <div className="mt-6 space-y-4">
                <div className="rounded-[1.3rem] border border-slate-100 bg-slate-50 p-4">
                  <p className="font-bold text-slate-900">Faster payout clarity</p>
                  <p className="mt-1 text-sm text-slate-600">Status updates designed for freelancers.</p>
                </div>
                <div className="rounded-[1.3rem] border border-slate-100 bg-slate-50 p-4">
                  <p className="font-bold text-slate-900">Clear support workflow</p>
                  <p className="mt-1 text-sm text-slate-600">Share your reference ID, get routed fast.</p>
                </div>
                <div className="rounded-[1.3rem] border border-slate-100 bg-slate-50 p-4">
                  <p className="font-bold text-slate-900">Premium community feed</p>
                  <p className="mt-1 text-sm text-slate-600">Telegram announcements and tips.</p>
                </div>
              </div>

              <div className="mt-8 rounded-[1.5rem] bg-[#df1620] p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/80">Support channels</p>
                <p className="mt-2 text-lg font-black">Telegram: {telegram.value}</p>
                <p className="mt-1 text-sm text-white/90">Email: {email.value}</p>
              </div>
            </motion.aside>
          </div>
        </div>
      </div>
    </main>
  );
}

