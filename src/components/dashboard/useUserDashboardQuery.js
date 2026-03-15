"use client";
import { useQuery } from "@tanstack/react-query";

export async function fetchUserDashboard() {
  const res = await fetch("/api/dashboard/user");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

export function useUserDashboardQuery() {
  return useQuery({
    queryKey: ["dashboard", "user"],
    queryFn: fetchUserDashboard,
    staleTime: 60 * 1000,
  });
}
