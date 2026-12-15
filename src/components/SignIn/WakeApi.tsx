"use client";

import { useEffect } from "react";

import { wakeApi } from "@/lib/api";

export function WakeApi() {
  useEffect(() => {
    void wakeApi();
  }, []);

  return null;
}
