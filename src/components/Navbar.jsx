"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { motion } from "framer-motion"; // à¦à¦¨à¦¿à¦®à§‡à¦¶à¦¨à§‡à¦° à¦œà¦¨à§à¦¯ à¦‡à¦®à¦ªà§‹à¦°à§à¦Ÿ

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role || "user";
  const dashboardHref = role === "admin" ? "/admin" : role === "manager" ? "/manager" : "/dashboard";

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Exchange", href: "/dashboard/exchange" },
    { name: "Rates", href: "/dashboard/rates" },
    { name: "Contact", href: "/dashboard/support" },
  ];

  const activeClass = "bg-blue-600 text-white px-5 py-2 rounded-lg font-medium transition shadow-md";
  const inactiveClass = "text-gray-600 font-medium hover:text-blue-600 px-5 py-2 transition";

  return (
    <nav className="bg-white/70 backdrop-blur-xl sticky top-0 z-50 relative">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/Profinix05.png"
                alt="Profitnex"
                width={280}
                height={200}
                className="h-25 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`font-medium transition ${
                  pathname === link.href ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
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
                  className="text-gray-600 font-medium hover:text-blue-600 px-5 py-2 transition"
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

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600">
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

      {/* --- à¦à¦¨à¦¿à¦®à§‡à¦Ÿà§‡à¦¡ à§ª à¦°à¦™à§‡à¦° à¦¬à¦°à§à¦¡à¦¾à¦° (à¦¨à¦¿à¦šà§‡) --- */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] overflow-hidden">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear",
          }}
          className="w-full h-full bg-gradient-to-r from-blue-500 via-cyan-400 via-indigo-500 to-purple-500"
          style={{ width: "200%" }} 
        />
      </div>

      {/* Mobile Menu Items */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 p-4 space-y-4">
          {navLinks.map((link) => (
            <Link key={link.name} href={link.href} className="block text-gray-600 font-medium">
              {link.name}
            </Link>
          ))}
          <div className="flex flex-col space-y-2 border-t pt-4">
            {session ? (
              <>
                <Link
                  href={dashboardHref}
                  className={pathname?.startsWith(dashboardHref) ? "bg-blue-600 text-white p-2 text-center rounded" : "text-center p-2 border"}
                >
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/profile"
                  className={pathname === "/dashboard/profile" ? "bg-blue-600 text-white p-2 text-center rounded" : "text-center p-2 border"}
                >
                  Profile
                </Link>
                <button onClick={() => signOut({ callbackUrl: "/login" })} className="text-center p-2 border">
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className={pathname === "/login" ? "bg-blue-600 text-white p-2 text-center rounded" : "text-center p-2 border"}>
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


