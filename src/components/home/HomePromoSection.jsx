"use client";

export default function HomePromoSection({ content }) {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm premium-card lg:grid-cols-[1.1fr_0.9fr] lg:p-8">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Featured Update</p>
            <h2 className="font-antique mt-4 text-4xl text-slate-900 md:text-5xl">{content?.promoTitle}</h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">{content?.promoDescription}</p>
          </div>
          <div className="min-h-[260px] overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50">
            <img src={content?.promoImage || "/icash-one-logo.svg"} alt={content?.promoTitle || "Homepage promo"} className="h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}
