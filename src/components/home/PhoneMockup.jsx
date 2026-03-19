"use client";

import Lottie from "lottie-react";

export default function PhoneMockup({ steps, activeStep, phoneRef, contentRef }) {
  return (
    <div ref={phoneRef} className="relative mx-auto w-full max-w-[375px] lg:mr-0">
      <div className="absolute inset-[-22%] bg-[radial-gradient(circle,rgba(148,163,184,0.08),transparent_32%),radial-gradient(circle_at_78%_20%,rgba(15,23,42,0.1),transparent_24%),radial-gradient(circle_at_26%_76%,rgba(248,250,252,0.7),transparent_24%)] blur-3xl" />
      <div className="relative translate-z-0 rotate-[-5deg] scale-[0.97] transform-gpu transition-transform duration-700 lg:hover:rotate-[-3deg] lg:hover:scale-100">
        <div className="rounded-[3rem] border border-slate-200 bg-white p-[10px] shadow-[0_45px_140px_rgba(148,163,184,0.28)]">
          <div className="rounded-[2.55rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#fff7f7_58%,#fff1f2)] p-[10px]">
            <div className="relative overflow-hidden rounded-[2.05rem] border border-slate-200 bg-[radial-gradient(circle_at_top,rgba(255,255,255,1),rgba(255,245,245,1)_72%)] shadow-inner">
              <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center pt-3">
                <div className="h-6 w-32 rounded-full bg-slate-900 shadow-[0_12px_30px_rgba(15,23,42,0.18)]" />
              </div>

              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(254,242,242,0.9),transparent_20%,transparent_72%,rgba(248,250,252,0.45))]" />
              <div className="absolute inset-x-4 top-11 z-20 rounded-[1.45rem] border border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-xl">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500">
                  Premium Flow
                </p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold leading-tight text-slate-900">{steps[activeStep]?.title}</p>
                    <p className="text-xs text-slate-500">Minimal mobile experience</p>
                  </div>
                  <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-700">
                    Live
                  </div>
                </div>
              </div>

              <div className="relative h-[560px] px-4 pb-5 pt-24 sm:h-[610px]">
                <div ref={contentRef} className="relative h-full rounded-[1.75rem] border border-slate-200 bg-white/80 backdrop-blur-md">
                  {steps.map((step, index) => (
                    <div
                      key={step.id}
                      data-phone-panel={index}
                      className={`absolute inset-0 p-5 transition-all duration-500 ${
                        activeStep === index
                          ? "scale-100 opacity-100 blur-0"
                          : "pointer-events-none scale-[0.94] opacity-0 blur-md"
                      }`}
                    >
                      <div className="flex h-full flex-col rounded-[1.45rem] border border-slate-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,248,248,0.98))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
                        <div className="mb-4 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-slate-400">
                              Step {index + 1}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-slate-900">{step.phoneTitle}</p>
                          </div>
                          <div className="h-2.5 w-2.5 rounded-full bg-red-400 shadow-[0_0_18px_rgba(248,113,113,0.5)]" />
                        </div>

                        <div className="relative flex-1 overflow-hidden rounded-[1.35rem] border border-slate-200 bg-[radial-gradient(circle_at_top,rgba(248,250,252,0.6),transparent_32%),linear-gradient(180deg,rgba(255,255,255,0.94),rgba(255,255,255,0.82))]">
                          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(254,202,202,0.45),transparent_30%)]" />
                          <div className="absolute inset-0 flex items-center justify-center p-8">
                            <Lottie animationData={step.animation} loop autoplay />
                          </div>
                        </div>

                        <div className="mt-4 rounded-[1.35rem] border border-slate-200 bg-slate-50/80 p-4">
                          <div className="mb-3 flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-slate-500">
                            <span>{step.metricLabel}</span>
                            <span>{step.metricValue}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[linear-gradient(90deg,#e2e8f0,#94a3b8,#cbd5e1)] transition-all duration-700"
                              style={{ width: step.progress }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
