"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Headphones,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { DEFAULT_DASHBOARD_SETTINGS } from "@/lib/exchangeDefaults";
import Image from "next/image";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Exchange", href: "/exchange" },
  { label: "Rates", href: "/rates" },
  { label: "Freelancer Corner", href: "/freelancer-corner" },
  { label: "Contact", href: "/contact" },
];

const legalLinks = [
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "AML & KYC Policy", href: "/aml-kyc-policy" },
  { label: "Refund Policy", href: "/refund-policy" },
];

const supportLinks = DEFAULT_DASHBOARD_SETTINGS?.supportLinks || [];
const telegram = supportLinks.find((item) => item.label?.toLowerCase() === "telegram");
const whatsapp = supportLinks.find((item) => item.label?.toLowerCase() === "whatsapp");
const email = supportLinks.find((item) => item.label?.toLowerCase() === "email");

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-rose-100 bg-[linear-gradient(180deg,#fff5f5_0%,#ffffff_38%,#fff8f8_100%)] text-slate-900">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#df1620]/60 to-transparent" />
      <div className="absolute left-0 top-0 h-64 w-64 rounded-full bg-[#df1620]/10 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr_0.9fr_1fr]">
          <div className="rounded-[2rem] border border-white/80 bg-white/85 p-7 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur">
            <div className="inline-flex items-center gap-3 rounded-full border border-rose-100 bg-rose-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-[#df1620]">
              <BadgeCheck size={15} />
              Verified Exchange Platform
            </div>
            <div className="flex-shrink-0 flex items-center">
            <Link href="/" className=" items-center gap-3">
              <Image
                src="/profitnix3.png"
                alt="Profitnix"
                width={140}
                height={140}
                className="h-full w-full rounded-2xl object-cover"
                priority
              />
          
            </Link>
          </div>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
              Profitnix delivers secure exchange handling, local payout support, and guided compliance for customers who need fast and reliable transaction service.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                href={telegram?.href || "https://t.me/icash_support"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:text-[#df1620]"
              >
                <span className="flex items-center gap-2">
                  <Send size={16} className="text-[#df1620]" />
                  Telegram
                </span>
                <ArrowUpRight size={16} />
              </a>
              <a
                href={whatsapp?.href || "https://wa.me/8801711000000"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:text-[#df1620]"
              >
                <span className="flex items-center gap-2">
                  <Headphones size={16} className="text-[#df1620]" />
                  Live Support
                </span>
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>

          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-slate-500">Navigation</p>
            <ul className="mt-6 space-y-4">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-[#df1620]"
                  >
                    <ArrowUpRight size={15} className="text-[#df1620]" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-slate-500">Legal</p>
            <ul className="mt-6 space-y-4">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-[#df1620]"
                  >
                    <ShieldCheck size={15} className="text-[#df1620]" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-slate-500">Contact</p>
            <div className="mt-6 space-y-4">
              <div className="rounded-[1.5rem] border border-slate-200 bg-white/90 p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 rounded-xl bg-rose-50 p-2 text-[#df1620]">
                    <Mail size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Email</p>
                    <a
                      href={email?.href || "mailto:support@icash.one"}
                      className="mt-1 block text-sm font-semibold text-slate-700 hover:text-[#df1620]"
                    >
                      {email?.value || "support@icash.one"}
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200 bg-white/90 p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 rounded-xl bg-rose-50 p-2 text-[#df1620]">
                    <Phone size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">WhatsApp</p>
                    <a
                      href={whatsapp?.href || "https://wa.me/8801711000000"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block text-sm font-semibold text-slate-700 hover:text-[#df1620]"
                    >
                      {whatsapp?.value || "+880 1711-000000"}
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200 bg-white/90 p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 rounded-xl bg-rose-50 p-2 text-[#df1620]">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Office</p>
                    <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">
                      Level 4, Financial Center, Gulshan-2, Dhaka 1212, Bangladesh
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-rose-100 pt-6 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>
            © {currentYear} <span className="font-bold text-slate-700">Profitnix</span>. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_18px_rgba(16,185,129,0.5)]" />
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">System status: Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
