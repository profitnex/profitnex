"use client";

export default function HomePromoSection() {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
        <div className="w-full overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <div className="bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/partnership-web.png"
              alt="Profitnex and iCash promotional banner"
              className="aspect-[4/1] w-full rounded-[1.4rem] object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
