import ExchangeLogo from "@/components/exchange/ExchangeLogo";

export default function ReserveMethodsTable({ title = "Reserve", items = [] }) {
  return (
    <div className="overflow-hidden rounded-[1.9rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,rgba(248,250,252,0.96))] shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 sm:px-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Liquidity</p>
          <h3 className="mt-1 text-lg font-black text-slate-900">{title}</h3>
        </div>
        <div className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Reserve</div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-950 text-left text-white">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Method</th>
              <th className="px-5 py-3.5 font-semibold">Total Reserved</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className={`border-t border-slate-200/80 ${index % 2 === 0 ? "bg-white" : "bg-slate-50/70"}`}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <ExchangeLogo src={item.logo} alt={item.label} size="md" />
                    <div>
                      <p className="font-semibold text-slate-900">{item.label}</p>
                      <p className="text-xs text-slate-500">Liquidity source</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 font-semibold text-slate-800">{Number(item.totalReserved || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })} {item.currency}</td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Available</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
