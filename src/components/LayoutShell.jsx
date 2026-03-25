"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import PageMeta from "@/components/PageMeta";

const HIDE_CHROME_ROUTES = ["/dashboard", "/admin", "/manager", "/login", "/register", "/forgot-password"];

export default function LayoutShell({ children }) {
  const pathname = usePathname();
  const hideChrome = HIDE_CHROME_ROUTES.some((route) => pathname?.startsWith(route));

  return (
    <>
      <PageMeta />
      {!hideChrome ? <Navbar /> : null}
      <main>{children}</main>
      {!hideChrome ? <Footer /> : null}
      {!hideChrome ? <ScrollToTop /> : null}
    </>
  );
}
