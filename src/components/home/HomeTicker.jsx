"use client";

export default function HomeTicker({ text }) {
  if (!text) return null;

  return (
    <section className="border-y border-slate-200 bg-slate-950 text-white">
      <div className="mx-auto flex max-w-full items-center overflow-hidden px-4 py-3 sm:px-6 lg:px-8">
        <span className="mr-4 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-white">Live Post</span>
        <div className="relative flex-1 overflow-hidden">
          <div className="home-marquee whitespace-nowrap text-sm font-medium text-white/85">
            <span className="mx-8">{text}</span>
            <span className="mx-8">{text}</span>
            <span className="mx-8">{text}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
