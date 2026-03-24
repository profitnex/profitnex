export const dynamic = "force-dynamic";

import DashboardMoneyActions from "@/components/dashboard/DashboardMoneyActions";

export default function DepositPage() {
  return <DashboardMoneyActions forcedFlow="deposit" />;
}
