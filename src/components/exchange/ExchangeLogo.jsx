"use client";

import Image from "next/image";
import { useState } from "react";

export default function ExchangeLogo({ src, alt, size = "md" }) {
  const [failed, setFailed] = useState(false);
  const box = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-10 w-10";
  const pixel = size === "sm" ? 20 : size === "lg" ? 28 : 24;
  const initials = alt
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`flex ${box} items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white`}>
      {src && !failed ? (
        <Image
          src={src}
          alt={alt || "logo"}
          width={pixel}
          height={pixel}
          unoptimized={src.includes("google.com/s2/favicons")}
          className="object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-[10px] font-bold uppercase text-slate-600">{initials || "NA"}</span>
      )}
    </div>
  );
}
