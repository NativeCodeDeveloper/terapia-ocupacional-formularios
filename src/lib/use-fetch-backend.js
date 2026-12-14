"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";
import { fetchBackend } from "@/lib/api-backend";

export function useFetchBackend() {
  const { getToken } = useAuth();

  return useCallback(
    (path, init) => fetchBackend(path, { getToken, init }),
    [getToken],
  );
}