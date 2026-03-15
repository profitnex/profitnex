"use client";
import { useQuery } from "@tanstack/react-query";

export async function fetchExchangeRates() {
  const res = await fetch("/api/exchange/rates");
  if (!res.ok) {
    throw new Error("Failed to load rates");
  }
  return res.json();
}

export function useExchangeRatesQuery() {
  return useQuery({
    queryKey: ["exchange", "rates"],
    queryFn: fetchExchangeRates,
    staleTime: 60 * 1000,
  });
}
