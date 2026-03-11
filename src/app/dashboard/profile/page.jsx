"use client";
import { Camera, ShieldCheck, Mail } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <div>
          <p className="text-sm text-slate-500">Dashboard</p>
          <h1 className="text-3xl font-black text-slate-900">Profile</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-3xl bg-slate-100 flex items-center justify-center">
                <Camera size={26} className="text-slate-400" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Mahfuj</p>
                <p className="text-sm text-slate-500">Premium User</p>
              </div>
              <button className="ml-auto text-sm font-semibold text-blue-600">Change Photo</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full Name</label>
                <input className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm" defaultValue="Mahfuj Rahman" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Phone</label>
                <input className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm" defaultValue="+880 1XXXXXXX" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email</label>
                <input className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm" defaultValue="mahfuj@example.com" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Country</label>
                <input className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm" defaultValue="Bangladesh" />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button className="px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold">Save Changes</button>
              <button className="px-6 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold">Cancel</button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                <ShieldCheck size={14} /> Security
              </div>
              <p className="font-semibold text-slate-900">Account Protection</p>
              <p className="text-sm text-slate-500 mt-2">Enable two-factor authentication for extra security.</p>
              <button className="mt-4 text-sm font-semibold text-blue-600">Enable 2FA</button>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                <Mail size={14} /> Notifications
              </div>
              <p className="font-semibold text-slate-900">Email Alerts</p>
              <p className="text-sm text-slate-500 mt-2">Get updates on exchange status and approvals.</p>
              <button className="mt-4 text-sm font-semibold text-blue-600">Manage Alerts</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
