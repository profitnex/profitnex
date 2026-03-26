"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const cards = [
  {
    id: "markets",
    title: "Emerging Markets",
    description:
      "Profitnix opens access across fast-moving regions, helping users exchange with less friction across Asia, Africa & Latin America.",
    rotation: -5,
  },
  {
    id: "payments",
    title: "Local Payments",
    description:
      "The platform is shaped around familiar local rails so every exchange feels easier to understand, confirm, and complete.",
    rotation: 4,
  },
  {
    id: "security",
    title: "Trusted Security",
    description:
      "Every step is designed for clear review, stronger confidence, and a more dependable transfer experience from start to finish.",
    rotation: -3,
  },
];

export default function WhyChooseUs() {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    const nodes = cardsRef.current.filter(Boolean);

    mm.add("(min-width: 1024px)", () => {
      gsap.set(nodes, {
        y: (index) => index * 28,
        scale: (index) => 1 - index * 0.03,
        opacity: (index) => 1 - index * 0.08,
        rotation: (index) => cards[index]?.rotation ?? 0,
        zIndex: (index) => nodes.length - index,
        transformOrigin: "center center",
      });

      const timeline = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          scrub: true,
          start: "top top",
          end: "+=2000",
          anticipatePin: 1,
        },
      });

      nodes.slice(0, -1).forEach((card, index) => {
        const nextCard = nodes[index + 1];
        const remainingCards = nodes.slice(index + 1);

        timeline
          .to(
            card,
            {
              y: "-100vh",
              opacity: 0,
              scale: 0.94,
              duration: 1,
            },
            index === 0 ? 0 : ">-0.08"
          )
          .to(
            remainingCards,
            {
              y: (itemIndex) => itemIndex * 16,
              stagger: 0.08,
              duration: 1,
            },
            "<"
          )
          .to(
            nextCard,
            {
              scale: 1,
              opacity: 1,
              duration: 1,
            },
            "<"
          );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-white py-20 lg:min-h-screen lg:py-0"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#ffffff_0%,#ffffff_100%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(226,232,240,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(226,232,240,0.8)_1px,transparent_1px)] [background-size:84px_84px]" />

      <div className="relative mx-auto flex min-h-screen max-w-[1440px] items-center px-4 sm:px-6 lg:px-8">
        <div className="grid w-full gap-14 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.42em] text-slate-400">
              Why Profitnix
            </p>
            <h2 className="mt-5 text-4xl leading-[0.95] text-black sm:text-5xl lg:text-[5rem]">
              Same stacked card motion, same clean white look.
            </h2>
            <p className="mt-6 max-w-[34rem] text-base leading-8 text-[#8f8a88] sm:text-lg">
              The card model is now simplified to match the reference direction: white surface,
              soft neutral border, red mark, large headline, and muted paragraph text.
            </p>
          </div>

          <div className="relative min-h-[420px] lg:min-h-[700px]">
            <div className="hidden h-full lg:block">
              {cards.map((card, index) => (
                <article
                  key={card.id}
                  ref={(node) => {
                    cardsRef.current[index] = node;
                  }}
                  className="absolute left-1/2 top-1/2 flex h-[540px] w-full max-w-[860px] -translate-x-1/2 -translate-y-1/2 flex-col justify-start rounded-[3.4rem] border border-slate-200 bg-white px-16 py-14 shadow-none"
                >
                  <div className="mb-14 flex h-[5.25rem] w-[3.5rem] flex-col overflow-hidden rounded-[999px] bg-[#ef0009]">
                    <div className="h-1/2 w-full bg-[#ef0009]" />
                    <div className="h-1/2 w-full bg-[#ffb4b8]" />
                  </div>

                  <h3 className="max-w-[12ch] text-[4rem] leading-[0.92] font-medium tracking-[-0.05em] text-black">
                    {card.title}
                  </h3>

                  <p className="mt-8 max-w-[28ch] text-[2rem] leading-[1.25] tracking-[-0.03em] text-[#9a9897]">
                    {card.description}
                  </p>
                </article>
              ))}
            </div>

            <div className="grid gap-5 lg:hidden">
              {cards.map((card) => (
                <article
                  key={card.id}
                  className="rounded-[2.4rem] border border-slate-200 bg-white px-7 py-8"
                >
                  <div className="mb-8 flex h-14 w-10 flex-col overflow-hidden rounded-[999px] bg-[#ef0009]">
                    <div className="h-1/2 w-full bg-[#ef0009]" />
                    <div className="h-1/2 w-full bg-[#ffb4b8]" />
                  </div>
                  <h3 className="max-w-[12ch] text-[2.5rem] leading-[0.95] tracking-[-0.05em] text-black">
                    {card.title}
                  </h3>
                  <p className="mt-5 max-w-[24ch] text-xl leading-[1.35] tracking-[-0.03em] text-[#9a9897]">
                    {card.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
