import {
  BadgePercent,
  BadgeCheck,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Repeat,
  ShieldEllipsis,
  TrendingUp,
} from "lucide-react";

export function getUserDashboardNavItems() {
  return [
    { label: "Home / Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "New Exchange", href: "/dashboard/exchange", icon: Repeat },
    { label: "Transactions", href: "/dashboard/transactions", icon: ReceiptText },
    { label: "Current Rate", href: "/dashboard/rates", icon: TrendingUp },
    { label: "Reserve", href: "/dashboard/wallet", icon: ShieldEllipsis },
    { label: "Bonus Center", href: "/dashboard/bonus", icon: BadgePercent },
    { label: "Profile", href: "/dashboard/profile", icon: BadgeCheck },
    { label: "Support", href: "/dashboard/support", icon: CircleHelp },
  ];
}

export const logoutNavItem = { label: "Logout", href: "/logout", icon: LogOut };
