"use client";

export default function StepSection({ step, index, isActive, onClick, stepRef }) {
  return (
    <article
      ref={stepRef}
      className={`group relative overflow-hidden rounded-[2rem] border px-6 py-7 transition-all duration-500 ${
        isActive
          ? "border-slate-200 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.1)]"
          : "border-slate-200 bg-white/95 hover:border-slate-200 hover:bg-white"
      } backdrop-blur-xl`}
    >
      <button
        type="button"
        onClick={onClick}
        className="absolute inset-0 z-10 cursor-pointer"
        aria-label={`Show ${step.title}`}
      />
      <div
        className={`absolute inset-0 bg-[linear-gradient(135deg,rgba(248,250,252,0.6),transparent_42%,rgba(255,255,255,0.2)_100%)] transition-opacity duration-500 ${
          isActive ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="relative z-20">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.35rem] border text-sm font-black transition-all duration-500 ${
              isActive
                ? "border-slate-200 bg-slate-50 text-slate-700"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-slate-500">
              Step {index + 1}
            </p>
            <h3 className="mt-2 text-[1.55rem] font-semibold leading-tight text-slate-900 lg:text-[1.75rem]">
              {step.title}
            </h3>
          </div>
        </div>
        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 lg:text-[15px]">
          {step.description}
        </p>
      </div>
    </article>
  );
}
