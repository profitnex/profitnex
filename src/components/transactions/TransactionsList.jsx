"use client";
import TransactionCard from "@/components/transactions/TransactionCard";

function SkeletonCard() {
  return (
    <div className="h-24 rounded-2xl bg-slate-100 animate-pulse"></div>
  );
}

export default function TransactionsList({
  isLoading,
  items,
  onReview,
  showReview = true,
  onApprove,
  onReject,
  actionBusyId,
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (!items?.length) {
    return (
      <div className="border border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-500">
        <p className="text-lg font-semibold text-slate-700">No transactions yet</p>
        <p className="text-sm mt-2">Start a deposit or withdraw request to see your activity here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((tx) => (
        <TransactionCard
          key={tx.recordId}
          transaction={tx}
          onReview={onReview}
          showReview={showReview}
          onApprove={onApprove}
          onReject={onReject}
          actionBusy={actionBusyId === tx.recordId}
        />
      ))}
    </div>
  );
}
