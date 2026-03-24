"use client";

import Image from "next/image";
import { useState } from "react";

export default function ExchangeLogo({ src, alt, size = "md" }) {
  const [failed, setFailed] = useState(false);
  const box = size === "sm" ? "h-9 w-9" : size === "lg" ? "h-14 w-14" : "h-11 w-11";
  const pixel = size === "sm" ? 22 : size === "lg" ? 34 : 28;
  const initials = alt
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`relative flex ${box} items-center justify-center overflow-hidden rounded-[1.1rem] border border-slate-200/90 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.98),rgba(241,245,249,0.92))] shadow-[0_10px_24px_rgba(15,23,42,0.08)]`}>
      <div className="absolute inset-x-2 top-0 h-3 rounded-full bg-white/70 blur-md" />
      {src && !failed ? (
        <Image
          src={src}
          alt={alt || "logo"}
          width={pixel}
          height={pixel}
          unoptimized={src.includes("google.com/s2/favicons")}
          className="relative object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="relative text-[10px] font-black uppercase tracking-[0.18em] text-slate-700">{initials || "NA"}</span>
      )}
    </div>
  );
}
