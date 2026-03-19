"use client";

export default function HomePromoSection({ content }) {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 overflow-hidden rounded-[2.2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.06)] premium-card lg:grid-cols-[1.08fr_0.92fr] lg:p-8">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">Featured Update</p>
            <h2 className="mt-4 font-antique text-4xl text-slate-900 md:text-5xl">{content?.promoTitle}</h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">{content?.promoDescription}</p>
          </div>
          <div className="min-h-[260px] overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={content?.promoImage || "/icash-one-logo.svg"} alt={content?.promoTitle || "Homepage promo"} className="h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}
