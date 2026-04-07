import type { OrderChanges } from "@/lib/shared/types";

import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_ENTRIES_PER_ORDER = 20;

export interface ActivityEntry {
  id: string;
  action: string;
  actorName: string;
  timestamp: string;
  detail?: string;
  changes?: OrderChanges;
}

interface OrderActivityState {
  activityLog: Record<string, ActivityEntry[]>;
  unseenCounts: Record<string, number>;

  addActivity: (orderId: string, entry: Omit<ActivityEntry, "id">) => void;
  markSeen: (orderId: string) => void;
  markAllSeen: () => void;
  getActivities: (orderId: string) => ActivityEntry[];
  getUnseenCount: (orderId: string) => number;
  getTotalUnseenCount: () => number;
}

export const useOrderActivityStore = create<OrderActivityState>()(
  persist(
    (set, get) => ({
      activityLog: {},
      unseenCounts: {},

      addActivity: (orderId, entry) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((state) => {
          const existing = state.activityLog[orderId] ?? [];
          const updated = [{ ...entry, id }, ...existing].slice(
            0,
            MAX_ENTRIES_PER_ORDER,
          );
          return {
            activityLog: { ...state.activityLog, [orderId]: updated },
            unseenCounts: {
              ...state.unseenCounts,
              [orderId]: (state.unseenCounts[orderId] ?? 0) + 1,
            },
          };
        });
      },

      markSeen: (orderId) => {
        set((state) => ({
          unseenCounts: { ...state.unseenCounts, [orderId]: 0 },
        }));
      },

      markAllSeen: () => {
        set((state) => {
          const cleared: Record<string, number> = {};
          for (const key of Object.keys(state.unseenCounts)) {
            cleared[key] = 0;
          }
          return { unseenCounts: cleared };
        });
      },

      getActivities: (orderId) => {
        return get().activityLog[orderId] ?? [];
      },

      getUnseenCount: (orderId) => {
        return get().unseenCounts[orderId] ?? 0;
      },

      getTotalUnseenCount: () => {
        return Object.values(get().unseenCounts).reduce((sum, c) => sum + c, 0);
      },
    }),
    {
      name: "order-activity",
    },
  ),
);
