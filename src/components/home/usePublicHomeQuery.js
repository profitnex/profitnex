"use client";
import { useQuery } from "@tanstack/react-query";

async function fetchHomeData() {
  const res = await fetch("/api/home");
  if (!res.ok) {
    throw new Error("Failed to load home data");
  }
  return res.json();
}

export function usePublicHomeQuery() {
  return useQuery({
    queryKey: ["public-home"],
    queryFn: fetchHomeData,
  });
}
