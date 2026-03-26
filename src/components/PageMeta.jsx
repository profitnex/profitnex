"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function formatSegment(segment) {
  return segment
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getPageTitle(pathname) {
  if (!pathname || pathname === "/") {
    return "Profitnix";
  }

  const segments = pathname.split("/").filter(Boolean).map(formatSegment);
  return `${segments.join(" / ")} | Profitnix`;
}

export default function PageMeta() {
  const pathname = usePathname();

  useEffect(() => {
    document.title = getPageTitle(pathname);

    const description =
      document.querySelector('meta[name="description"]') ??
      (() => {
        const meta = document.createElement("meta");
        meta.name = "description";
        document.head.appendChild(meta);
        return meta;
      })();

    description.setAttribute(
      "content",
      "Profitnix provides secure exchange, local payment support, and fast transaction handling across every page."
    );
  }, [pathname]);

  return null;
}
