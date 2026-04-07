import type { Order, OrderStatus } from "./order.types";

export type OrderEventAction =
  | "created"
  | "status_updated"
  | "items_updated"
  | "metadata_updated"
  | "payment_processed"
  | "cancelled";

export interface OrderItemChange {
  name: string;
  type: "added" | "removed" | "quantity_changed";
  quantity?: number;
  from?: number;
  to?: number;
  sku?: string | null;
  notes?: string | null;
  excludeFromKOT?: boolean;
}

export interface OrderFieldChange {
  field: string;
  from?: string | null;
  to?: string | null;
}

export interface OrderChanges {
  items?: OrderItemChange[];
  fields?: OrderFieldChange[];
}

export interface OrderEventPayload {
  order: Order;
  action: OrderEventAction;
  actorId: string;
  actorName: string;
  tenantId: string;
  timestamp: string;
  previousStatus?: OrderStatus;
  changes?: OrderChanges;
}

export interface ServerToClientEvents {
  "order:created": (payload: OrderEventPayload) => void;
  "order:updated": (payload: OrderEventPayload) => void;
  "order:cancelled": (payload: OrderEventPayload) => void;
  "order:payment": (payload: OrderEventPayload) => void;
}

export interface ClientToServerEvents {
  "join:tenant": (data: { tenantId: string }) => void;
  "leave:tenant": (data: { tenantId: string }) => void;
}

export interface SocketEmitRequest {
  room: string;
  event: keyof ServerToClientEvents;
  payload: OrderEventPayload;
  secret: string;
}
