import Link from "next/link";
import { ShieldCheck, ChevronLeft } from "lucide-react";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-white flex flex-col lg:flex-row">
      <section className="hidden lg:flex lg:w-1/2 bg-blue-600 relative overflow-hidden flex-col justify-between p-16 text-white">
        <div className="absolute top-0 left-0 w-full h-full -z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[520px] h-[520px] bg-blue-400 rounded-full blur-[120px] opacity-40"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[420px] h-[420px] bg-indigo-500 rounded-full blur-[110px] opacity-40"></div>
        </div>

        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
              <ChevronLeft size={20} />
            </div>
            <span className="font-bold">{"Back to Home"}</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <h1 className="text-5xl font-black mb-6 leading-tight">
            {"Recover Your "}
            <span className="text-blue-200">{"Access."}</span>
          </h1>
          <p className="text-blue-100 text-lg mb-12 leading-relaxed">
            {"We will send a secure reset link so you can get back to exchanging quickly."}
          </p>

          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-[2.5rem] space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
              <ShieldCheck size={16} /> {"Secure Recovery"}
            </div>
            <p className="text-sm text-blue-100">
              {"Your account stays protected with encrypted reset links that expire quickly."}
            </p>
          </div>
        </div>

        <div className="relative z-10 text-blue-200 text-xs font-bold uppercase tracking-[0.2em]">
          {"Trusted by thousands of traders"}
        </div>
      </section>

      <section className="flex-1 flex flex-col justify-center p-8 md:p-16 lg:p-24 bg-white">
        <div className="lg:hidden mb-12">
          <Link href="/" className="text-2xl font-black text-blue-600">{"Exonpay"}</Link>
        </div>

        <ForgotPasswordForm />
      </section>
    </main>
  );
}
