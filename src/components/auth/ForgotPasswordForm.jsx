"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, ArrowRight } from "lucide-react";
import Link from "next/link";

const ForgotPasswordForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");

    if (!email) {
      setMessage("Please enter your email address.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setMessage(data?.error || "Unable to send reset link. Try again.");
        setResetUrl("");
      } else {
        const data = await response.json().catch(() => ({}));
        setResetUrl(data?.resetUrl || "");
        setMessage(data?.resetUrl ? "Reset link is ready. Open it to change your password." : "If the email exists, a reset link has been sent.");
      }
    } catch (error) {
      setMessage("Something went wrong. Please try again.");
      setResetUrl("");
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
        <div className="mb-10">
          <h2 className="text-3xl font-black text-gray-900 mb-2">{"Reset Password"}</h2>
          <p className="text-gray-500 font-medium">
            {"Enter your email and we will send you a reset link."}
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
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

          {message ? (
            <div className="rounded-2xl bg-blue-50 text-blue-700 text-sm font-semibold px-4 py-3">
              {message}
            </div>
          ) : null}

          {resetUrl ? (
            <a
              href={resetUrl}
              className="block text-center rounded-2xl bg-blue-600 hover:bg-blue-700 text-white py-4 text-sm font-bold transition-all shadow-xl shadow-blue-100"
            >
              Open Reset Password Page
            </a>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black text-lg transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span>{"Send Reset Link"}</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="text-gray-500 text-sm">
            {"Remember your password? "}
            <Link href="/login" className="text-blue-600 font-bold hover:underline">
              {"Back to Login"}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPasswordForm;
