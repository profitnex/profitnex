"use client";
import { motion } from "framer-motion";

// লোগো ডেটাবেজ
const gatewayPartners = [
  { name: "Skrill", label: "Skrill", accent: "from-blue-600 to-cyan-500" },
  { name: "Neteller", label: "Neteller", accent: "from-emerald-600 to-teal-500" },
  { name: "MoneyGo", label: "MoneyGo", accent: "from-indigo-600 to-blue-500" },
  { name: "Icash.one", label: "Icash.one", accent: "from-amber-500 to-orange-500" },
  { name: "Perfect Money", label: "Perfect Money", accent: "from-slate-700 to-slate-500" },
  { name: "Payeer", label: "Payeer", accent: "from-fuchsia-600 to-pink-500" },
  { name: "Wise", label: "Wise", accent: "from-sky-600 to-indigo-500" },
  { name: "Bank Wire", label: "Bank Wire", accent: "from-gray-700 to-slate-500" },
];

const connectionPartners = [
  { name: "1XBET", logo: "https://i.ibb.co.com/YFc3RP3Y/1xbet-logo-png-seeklogo-355459.png", label: "1XBET" },
  { name: "MELBET", logo: "https://i.ibb.co.com/DgtKbk7y/melbet-logo-png-seeklogo-373961.png", label: "MELBET", dark: true },
  { name: "BETWINNER", logo: "https://i.ibb.co.com/mV0S5XQY/image-260nw-2519219227.webp", label: "BETWINNER", dark: true },
  { name: "LineBet", logo: "https://seeklogo.com/images/L/linebet-logo-509A6D28A2-seeklogo.com.png", label: "LineBet" },
];

const localPartners = [
  { name: "bKash", label: "bKash", accent: "from-pink-600 to-rose-500" },
  { name: "Nagad", label: "Nagad", accent: "from-orange-500 to-amber-500" },
  { name: "Rocket", label: "Rocket", accent: "from-purple-600 to-indigo-500" },
  { name: "Bank Transfer", label: "Bank Transfer", accent: "from-slate-700 to-slate-500" },
  { name: "Upay", label: "Upay", accent: "from-emerald-500 to-teal-500" },
  { name: "NPSB", label: "NPSB", accent: "from-blue-700 to-cyan-600" },
  { name: "SureCash", label: "SureCash", accent: "from-lime-600 to-emerald-500" },
  { name: "Tap", label: "Tap", accent: "from-gray-700 to-slate-600" },
];

const getInitials = (name) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();

const Partners = () => {
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1 }
  };

  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 space-y-20">
        
        {/* --- Category 1: Payment Gateways --- */}
        <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px bg-gray-100 flex-1"></div>
            <h3 className="text-xl font-bold text-gray-800">
              Payment <span className="text-blue-600">Gateways</span> We Accept
            </h3>
            <div className="h-px bg-gray-100 flex-1"></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {gatewayPartners.map((item, i) => (
              <motion.div key={i} variants={itemVariants} className="bg-white border border-gray-100 rounded-[2rem] p-6 flex flex-col items-center shadow-sm premium-card group">
                <div className={`h-14 w-14 rounded-2xl bg-gradient-to-r ${item.accent} text-white flex items-center justify-center font-black text-sm mb-4 shadow-lg shadow-black/10`}>
                  {getInitials(item.name)}
                </div>
                <span className="text-[11px] font-black text-gray-700 uppercase tracking-[0.25em]">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* --- Category 2: Connections --- */}
        <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
            <h3 className="text-xl font-bold text-gray-800">We are connected with</h3>
            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {connectionPartners.map((item, i) => (
              <motion.div key={i} variants={itemVariants} 
                className={`${item.dark ? 'bg-[#f2f2fa]' : 'bg-white'} border border-gray-100 rounded-2xl p-6 flex items-center justify-center shadow-sm h-20 premium-card`}
              >
                <img src={item.logo} alt={item.name} className="h-8 object-contain" />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* --- Category 3: Local Payment --- */}
        <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px border-t-2 border-dashed border-gray-200 flex-1"></div>
            <h3 className="text-xl font-bold text-gray-800">
              Local <span className="text-green-600">Payment</span> We Accept
            </h3>
            <div className="h-px border-t-2 border-dashed border-gray-200 flex-1"></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {localPartners.map((item, i) => (
              <motion.div key={i} variants={itemVariants} className="bg-white border border-gray-100 rounded-[2rem] p-6 flex flex-col items-center shadow-sm premium-card group">
                <div className={`h-14 w-14 rounded-2xl bg-gradient-to-r ${item.accent} text-white flex items-center justify-center font-black text-sm mb-3 shadow-lg shadow-black/10`}>
                  {getInitials(item.name)}
                </div>
                <span className="text-[11px] font-black text-gray-700 uppercase tracking-[0.25em]">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
};

export default Partners;
