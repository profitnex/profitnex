"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Chrome } from "lucide-react";
import Link from "next/link";
import { getSession, signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Swal from "sweetalert2";

function getRoleDestination(role, fallbackFrom) {
  if (fallbackFrom) return fallbackFrom;

  const normalizedRole = String(role || "user").toLowerCase();
  if (normalizedRole === "admin") return "/admin";
  if (normalizedRole === "manager") return "/manager";
  return "/dashboard?welcome=1";
}

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const searchParams = useSearchParams();
  const from = searchParams?.get("from");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    if (!email || !password) {
      return;
    }

    if (!rememberMe) {
      await Swal.fire({
        title: "Action required",
        text: "Please enable 'Keep me logged in' to continue.",
        icon: "warning",
        confirmButtonText: "Ok",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Provide clearer UX when the email is not registered.
      const existsRes = await fetch("/api/auth/email-exists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!existsRes.ok) {
        if (existsRes.status === 404) {
          await Swal.fire({
            title: "Email not registered",
            text: "This email does not exist in our system. Please use Register or try Forgot Password.",
            icon: "warning",
            confirmButtonText: "Ok",
          });
          return;
        }

        await Swal.fire({
          title: "Login failed",
          text: "Unable to validate email. Please try again.",
          icon: "error",
          confirmButtonText: "Try again",
        });
        return;
      }

      const result = await signIn("credentials", {
        email,
        password,
        remember: rememberMe,
        redirect: false,
      });

      if (result?.ok) {
        // Wait a moment for the next-auth cookie to be written, then navigate by role.
        await new Promise((r) => setTimeout(r, 300));
        const session = await getSession();
        const destination = getRoleDestination(session?.user?.role, from);
        window.location.href = destination;
      } else if (result?.error) {
        await Swal.fire({
          title: "Login failed",
          text: "Invalid password. Please try again.",
          icon: "error",
          confirmButtonText: "Try again",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto lg:mx-0">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <div className="mb-10">
          <h2 className="text-3xl font-black text-gray-900 mb-2">{"Welcome Back!"}</h2>
          <p className="text-gray-500 font-medium">
            {"Login to your Exonpay account to start exchanging."}
          </p>
        </div>

        {/* Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Email Field */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{"Email Address"}</label>
            <div className="relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                name="email"
                type="email" 
                autoComplete="email"
                placeholder="name@example.com"
                className="w-full bg-gray-50 border border-gray-100 focus:border-blue-300 focus:bg-white rounded-2xl py-4 pl-14 pr-4 outline-none transition-all font-medium text-gray-700"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{"Password"}</label>
              <Link href="/forgot-password" className="text-xs font-bold text-blue-600 hover:underline">
                {"Forgot password?"}
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                name="password"
                type={showPassword ? "text" : "password"} 
                autoComplete="current-password"
                placeholder="********"
                className="w-full bg-gray-50 border border-gray-100 focus:border-blue-300 focus:bg-white rounded-2xl py-4 pl-14 pr-12 outline-none transition-all font-medium text-gray-700"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-3 px-1">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="remember" className="text-sm font-medium text-gray-500 cursor-pointer">
              {"Keep me logged in"}
            </label>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black text-lg transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span>{"Login to Account"}</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        {/* Social Login Divider */}
        <div className="my-8 flex items-center gap-4">
          <div className="h-px bg-gray-100 flex-1"></div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{"Or continue with"}</span>
          <div className="h-px bg-gray-100 flex-1"></div>
        </div>

        {/* Social Buttons */}
        {/* <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/dashboard?welcome=1" })}
            className="flex items-center justify-center gap-2 border border-gray-100 rounded-2xl py-3 px-4 hover:bg-gray-50 transition-all font-bold text-sm text-gray-700"
          >
            <Chrome size={18} className="text-red-500" />
            <span>{"Google"}</span>
          </button>
        </div> */}

        <div className="mt-10 text-center space-y-2">
          <p className="text-gray-500 text-sm">Need access? Contact support to get your account enabled.</p>
          <Link href="/contact" className="text-blue-600 font-bold hover:underline text-sm">
            {"Contact Support"}
          </Link>
        </div>
              <div className="mt-6 text-center">
          <p className="text-gray-500 text-sm">
            {"Don't have an account? "}
            <Link href="/register" className="text-blue-600 font-bold hover:underline">
              {"Register Here"}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginForm;

