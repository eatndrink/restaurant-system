"use client";

import { useState } from "react";

type RankMode = "quantity" | "revenue";

export function useProductAnalytics() {
  const [rankMode, setRankMode] = useState<RankMode>("quantity");

  return {
    rankMode,
    setRankMode,
  };
}
