"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck 
} from "lucide-react";
import Link from "next/link";
import { getSession, signIn } from "next-auth/react";
import Swal from "sweetalert2";

function getRoleDestination(role) {
  const normalizedRole = String(role || "user").toLowerCase();
  if (normalizedRole === "admin") return "/admin";
  if (normalizedRole === "manager") return "/manager";
  return "/dashboard?welcome=1";
}

const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");
    const confirm = formData.get("confirm");

    if (!email || !password || password !== confirm) {
      return;
    }

    if (!termsAccepted) {
      await Swal.fire({
        title: "Terms required",
        text: "Please accept the Terms of Service and Privacy Policy to continue.",
        icon: "warning",
        confirmButtonText: "Ok",
      });
      return;
    }

    setIsSubmitting(true);
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, termsAccepted }),
    });

    if (response.ok) {
      const result = await signIn("credentials", { email, password, remember: true, redirect: false });
      if (result?.ok) {
        // Wait a moment for next-auth cookie to be written before navigation.
        await new Promise((r) => setTimeout(r, 300));
        const session = await getSession();
        window.location.href = getRoleDestination(session?.user?.role);
      } else if (result?.error) {
        await Swal.fire({
          title: "Login failed",
          text: "Please try logging in again.",
          icon: "error",
          confirmButtonText: "Ok",
        });
      }
    } else if (response.status === 409) {
      await Swal.fire({
        title: "Email already used",
        text: "Try a different email or log in instead.",
        icon: "warning",
        confirmButtonText: "Ok",
      });
    } else {
      await Swal.fire({
        title: "Registration failed",
        text: "Please check your details and try again.",
        icon: "error",
        confirmButtonText: "Ok",
      });
    }

    setIsSubmitting(false);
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
          <h2 className="text-3xl font-black text-gray-900 mb-2">{"Create Account"}</h2>
          <p className="text-gray-500 font-medium">
            {"Join Exonpay today and experience the fastest currency exchange."}
          </p>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          {/* Full Name Field */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{"Full Name"}</label>
            <div className="relative">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                name="name"
                type="text" 
                autoComplete="name"
                placeholder="e.g. Ariful Islam"
                className="w-full bg-gray-50 border border-gray-100 focus:border-blue-300 focus:bg-white rounded-2xl py-4 pl-14 pr-4 outline-none transition-all font-medium text-gray-700"
              />
            </div>
          </div>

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{"Password"}</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  name="password"
                  type={showPassword ? "text" : "password"} 
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="w-full bg-gray-50 border border-gray-100 focus:border-blue-300 focus:bg-white rounded-2xl py-4 pl-12 pr-10 outline-none transition-all font-medium text-gray-700 text-sm"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{"Confirm"}</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  name="confirm"
                  type={showConfirmPassword ? "text" : "password"} 
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="w-full bg-gray-50 border border-gray-100 focus:border-blue-300 focus:bg-white rounded-2xl py-4 pl-12 pr-10 outline-none transition-all font-medium text-gray-700 text-sm"
                />
                <button 
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="flex items-start gap-3 px-1">
            <input
              type="checkbox"
              id="terms"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="terms" className="text-xs font-medium text-gray-500 cursor-pointer leading-relaxed">
              {"I agree to the "}
              <Link href="/terms" className="text-blue-600 font-bold hover:underline">{"Terms of Service"}</Link>
              {" and "}
              <Link href="/privacy" className="text-blue-600 font-bold hover:underline">{"Privacy Policy"}</Link>
            </label>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black text-lg transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span>{"Create My Account"}</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        {/* Social Register Divider */}
        <div className="my-8 flex items-center gap-4">
          <div className="h-px bg-gray-100 flex-1"></div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{"Sign up with"}</span>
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

        {/* Login Link */}
        <div className="mt-10 text-center">
          <p className="text-gray-500 text-sm">
            {"Already have an account? "}
            <Link href="/login" className="text-blue-600 font-bold hover:underline">
              {"Login Here"}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterForm;
