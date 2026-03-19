"use client";

import { useState } from "react";

type RankMode = "quantity" | "revenue";

export function useProductReport() {
  const [rankMode, setRankMode] = useState<RankMode>("quantity");

  return {
    rankMode,
    setRankMode,
  };
}
