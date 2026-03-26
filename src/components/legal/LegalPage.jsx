import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function LegalPage({
  eyebrow,
  title,
  intro,
  updatedAt,
  sections,
}) {
  return (
    <main className="min-h-screen bg-white">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(223,22,32,0.12),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(15,23,42,0.08),transparent_38%)]" />
        <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="rounded-[2rem] border border-rose-100 bg-white/90 p-8 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur md:p-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-100 bg-rose-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-[#df1620]">
              <ShieldCheck size={15} />
              {eyebrow}
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-black tracking-tight text-slate-950 md:text-5xl">
              {title}
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600">{intro}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-500">
              <span>Last updated: {updatedAt}</span>
              <Link href="/contact" className="inline-flex items-center gap-2 text-[#df1620]">
                Need clarification <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            {sections.map((section) => (
              <article
                key={section.title}
                className="rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-[0_14px_40px_rgba(15,23,42,0.05)]"
              >
                <h2 className="text-2xl font-black tracking-tight text-slate-950">{section.title}</h2>
                <div className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
