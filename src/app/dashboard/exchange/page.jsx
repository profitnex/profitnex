export const dynamic = "force-dynamic";

import DashboardMoneyActions from "@/components/dashboard/DashboardMoneyActions";

export default function ExchangePage() {
  return <DashboardMoneyActions forcedFlow="all" />;
}
