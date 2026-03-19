"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import step1Animation from "../../../public/lottie/how-it-works-step-1.json";
import step2Animation from "../../../public/lottie/how-it-works-step-2.json";
import step3Animation from "../../../public/lottie/how-it-works-step-3.json";
import PhoneMockup from "@/components/home/PhoneMockup";
import StepSection from "@/components/home/StepSection";

const steps = [
  {
    id: "step-1",
    title: "Choose your exchange path",
    description:
      "Select what you want to send and receive, then preview a clean high-trust rate flow before you continue.",
    phoneTitle: "Choose route",
    metricLabel: "Step ready",
    metricValue: "12 sec",
    progress: "30%",
    animation: step1Animation,
  },
  {
    id: "step-2",
    title: "Complete payment and add proof",
    description:
      "Use the shown local method, submit the transfer, and attach the screenshot so your order enters verification instantly.",
    phoneTitle: "Upload screenshot",
    metricLabel: "Verification",
    metricValue: "Live",
    progress: "64%",
    animation: step2Animation,
  },
  {
    id: "step-3",
    title: "Track progress and receive funds",
    description:
      "Your request is reviewed, approved, and paid out while the mobile screen keeps each update clear and visible.",
    phoneTitle: "Receive payout",
    metricLabel: "Completion",
    metricValue: "98%",
    progress: "94%",
    animation: step3Animation,
  },
];

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const rootRef = useRef(null);
  const phoneRef = useRef(null);
  const phoneContentRef = useRef(null);
  const stepRefs = useRef([]);

  const desktopSteps = useMemo(() => steps, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const ctx = gsap.context(() => {
        if (!rootRef.current || !phoneRef.current) return;

        gsap.fromTo(
          phoneRef.current,
          { y: 30, opacity: 0, rotate: -10, scale: 0.92 },
          { y: 0, opacity: 1, rotate: -5, scale: 1, duration: 1.05, ease: "power3.out" }
        );

        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top top+=90",
          end: "bottom bottom-=90",
          pin: phoneRef.current,
          pinSpacing: false,
          scrub: true,
        });

        stepRefs.current.forEach((step, index) => {
          if (!step) return;

          ScrollTrigger.create({
            trigger: step,
            start: "top center+=40",
            end: "bottom center-=20",
            scrub: true,
            onEnter: () => setActiveStep(index),
            onEnterBack: () => setActiveStep(index),
          });

          gsap.fromTo(
            step,
            { opacity: 0.35, y: 50 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: step,
                start: "top 82%",
              },
            }
          );
        });
      }, rootRef);

      return () => ctx.revert();
    });

    mm.add("(max-width: 1023px)", () => {
      setActiveStep(0);
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (!phoneContentRef.current) return;

    const panels = phoneContentRef.current.querySelectorAll("[data-phone-panel]");
    const activePanel = panels[activeStep];
    if (!activePanel) return;

    gsap.fromTo(
      activePanel,
      { opacity: 0, scale: 0.94, filter: "blur(14px)" },
      { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.55, ease: "power3.out" }
    );

    gsap.fromTo(
      phoneRef.current,
      { y: 0 },
      {
        y: -8,
        duration: 0.42,
        ease: "power2.out",
        yoyo: true,
        repeat: 1,
      }
    );
  }, [activeStep]);

  return (
    <section
      id="how-it-works"
      ref={rootRef}
      className="relative overflow-hidden bg-white py-20 text-slate-900 lg:py-28"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(226,232,240,0.5),transparent_24%),radial-gradient(circle_at_80%_16%,rgba(148,163,184,0.08),transparent_20%),radial-gradient(circle_at_bottom,rgba(255,255,255,0.6),transparent_24%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[880px] text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-500">
            Smooth Digital Exchange
          </p>
          <h2 className="mt-5 font-antique text-4xl text-slate-900 sm:text-5xl lg:text-[4.2rem]">
            How It Works
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            A cleaner, darker, mobile-first exchange flow designed to feel premium, fast, and easy to trust from the
            first scroll to the final payout.
          </p>
        </div>

        <div className="mt-16 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,395px)] lg:gap-20">
          <div className="order-2 space-y-6 lg:order-1 lg:space-y-10 lg:pr-4">
            {desktopSteps.map((step, index) => (
              <StepSection
                key={step.id}
                step={step}
                index={index}
                isActive={activeStep === index}
                onClick={() => setActiveStep(index)}
                stepRef={(node) => {
                  stepRefs.current[index] = node;
                }}
              />
            ))}
          </div>

          <div className="order-1 lg:order-2">
            <PhoneMockup
              steps={desktopSteps}
              activeStep={activeStep}
              phoneRef={phoneRef}
              contentRef={phoneContentRef}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
