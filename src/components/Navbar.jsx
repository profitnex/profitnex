"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { motion } from "framer-motion";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role || "user";
  const dashboardHref = role === "admin" ? "/admin" : role === "manager" ? "/manager" : "/dashboard";

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Deposit", href: "/dashboard/deposit" },
    { name: "Rates", href: "/dashboard/rates" },
    { name: "Freelancer Corner", href: "/freelancer-corner" },
    { name: "Contact", href: "/contact" },
  ];

  const activeClass =
    "rounded-full bg-[#df1620] px-5 py-2 text-sm font-semibold text-white transition shadow-[0_12px_24px_rgba(223,22,32,0.2)]";
  const inactiveClass =
    "rounded-full px-5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#df1620]";

  return (
    <nav className="sticky top-0 z-50 relative border-b border-slate-200 bg-white/90 backdrop-blur-xl">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/profitnix3.png"
                alt="Profitnex"
                width={140}
                height={140}
                className="h-full w-full rounded-2xl object-cover"
                priority
              />
              {/* <div className="flex flex-col leading-none">
                <span className="text-xl font-bold tracking-[-0.04em] text-slate-950">Profitnex</span>
                <span className="mt-1 text-[11px] uppercase tracking-[0.28em] text-slate-400">
                  Exchange Platform
                </span>
              </div> */}
            </Link>
          </div>

          <div className="hidden md:flex space-x-8 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`font-medium transition ${
                  pathname === link.href ? "text-[#df1620]" : "text-slate-600 hover:text-[#df1620]"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-2">
            {session ? (
              <>
                <Link href={dashboardHref} className={pathname?.startsWith(dashboardHref) ? activeClass : inactiveClass}>
                  Dashboard
                </Link>
                <Link href="/dashboard/profile" className={pathname === "/dashboard/profile" ? activeClass : inactiveClass}>
                  Profile
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="rounded-full px-5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-[#fff1f2] hover:text-[#df1620]"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className={pathname === "/login" ? activeClass : inactiveClass}>
                Login
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-700">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-[2px] overflow-hidden">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear",
          }}
          className="h-full w-full bg-gradient-to-r from-[#df1620] via-[#ff7a82] to-[#df1620]"
          style={{ width: "200%" }}
        />
      </div>

      {isOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white p-4 space-y-4">
          {navLinks.map((link) => (
            <Link key={link.name} href={link.href} className="block font-medium text-slate-700">
              {link.name}
            </Link>
          ))}
          <div className="flex flex-col space-y-2 border-t pt-4">
            {session ? (
              <>
                <Link
                  href={dashboardHref}
                  className={
                    pathname?.startsWith(dashboardHref)
                      ? "rounded-xl bg-[#df1620] p-2 text-center text-white"
                      : "rounded-xl border border-slate-200 p-2 text-center"
                  }
                >
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/profile"
                  className={
                    pathname === "/dashboard/profile"
                      ? "rounded-xl bg-[#df1620] p-2 text-center text-white"
                      : "rounded-xl border border-slate-200 p-2 text-center"
                  }
                >
                  Profile
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="rounded-xl border border-slate-200 p-2 text-center"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className={
                  pathname === "/login"
                    ? "rounded-xl bg-[#df1620] p-2 text-center text-white"
                    : "rounded-xl border border-slate-200 p-2 text-center"
                }
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

