"use client";
import GatewayRatesTable from "@/components/exchange/GatewayRatesTable";
import ReserveMethodsTable from "@/components/exchange/ReserveMethodsTable";

export default function HomeRateReserveSection({ reserveBoard = [], gatewayBoard = [] }) {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">Market Board</p>
          <h2 className="mt-4 font-antique text-4xl text-slate-900 md:text-5xl">Live reserve and rate board</h2>
          <p className="mt-4 text-base leading-8 text-slate-600">
            Admin can update reserve rows and gateway rows from the control panel and the same tables can be reused anywhere in the product.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr_1fr]">
          <ReserveMethodsTable items={reserveBoard} />
          <GatewayRatesTable items={gatewayBoard} />
        </div>
      </div>
    </section>
  );
}
