import {
  ArrowDownCircle,
  ArrowUpCircle,
  BadgeCheck,
  BadgePercent,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Repeat,
  Send,
  ShieldEllipsis,
  TrendingUp,
} from "lucide-react";

export function getUserDashboardNavItems() {
  return [
    { label: "Home / Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Deposit", href: "/dashboard/deposit", icon: ArrowDownCircle },
    { label: "Withdraw", href: "/dashboard/withdraw", icon: ArrowUpCircle },
    { label: "Send Money", href: "/dashboard/send-money", icon: Send },
    { label: "Exchange", href: "/dashboard/exchange", icon: Repeat },
    { label: "Transactions", href: "/dashboard/transactions", icon: ReceiptText },
    { label: "Current Rate", href: "/dashboard/rates", icon: TrendingUp },
    { label: "Total Reserve", href: "/dashboard/wallet", icon: ShieldEllipsis },
    { label: "Bonus Center", href: "/dashboard/bonus", icon: BadgePercent },
    { label: "Profile", href: "/dashboard/profile", icon: BadgeCheck },
    { label: "Support", href: "/dashboard/support", icon: CircleHelp },
  ];
}

export const logoutNavItem = { label: "Logout", href: "/logout", icon: LogOut };
