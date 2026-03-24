export const dynamic = "force-dynamic";

import DashboardMoneyActions from "@/components/dashboard/DashboardMoneyActions";

export default function WithdrawPage() {
  return <DashboardMoneyActions forcedFlow="withdraw" />;
}
