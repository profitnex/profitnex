import ExchangeLogo from "@/components/exchange/ExchangeLogo";

export default function ReserveMethodsTable({ title = "Reserve", items = [] }) {
  return (
    <div className="finance-table overflow-hidden rounded-[1.75rem]">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">Liquidity</p>
          <h3 className="mt-1 text-lg font-bold text-slate-900">{title}</h3>
        </div>
        <div className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">Live</div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-white">
            <tr>
              <th className="px-5 py-3.5">Logo</th>
              <th className="px-5 py-3.5">Method Name</th>
              <th className="px-5 py-3.5">Total Reserved</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-slate-200/80">
                <td className="px-5 py-4"><ExchangeLogo src={item.logo} alt={item.label} size="md" /></td>
                <td className="px-5 py-4 font-medium text-slate-900">{item.label}</td>
                <td className="px-5 py-4 font-medium text-slate-700">{Number(item.totalReserved).toFixed(2)} {item.currency}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
