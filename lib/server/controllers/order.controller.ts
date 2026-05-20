import type { AuthContext } from "@/lib/server/middleware/auth.middleware";
import type { OrderEventAction, OrderChanges } from "@/lib/shared/types";

import { NextResponse } from "next/server";

import {
  CreateOrderInput,
  CreateOrderWithPaymentInput,
  UpdateOrderStatusInput,
  UpdateOrderItemsInput,
  UpdateOrderMetadataInput,
  UpdateOrderResponsibleUserInput,
  ProcessPaymentInput,
  type OrderQueryInput,
  orderIdParamSchema,
} from "@/lib/server/validations/order.schema";
import { isAppError } from "@/lib/server/errors/app-error";
import {
  createApiResponse,
  createApiError,
  getErrorStatusCode,
} from "@/lib/server/utils/api.utils";
import { orderService } from "@/lib/server/services/order.service";
import { emitSocketEvent } from "@/lib/server/utils/socket-emitter";
import { amountToCents } from "@/lib/shared/utils/order-pricing";

function emitOrderEvent(
  tenantId: string,
  event:
    | "order:created"
    | "order:updated"
    | "order:cancelled"
    | "order:payment",
  order: any,
  action: OrderEventAction,
  context: AuthContext,
  changes?: OrderChanges,
) {
  if (!context.tenantSettings?.enableRealtimeOrders) return

  emitSocketEvent(tenantId, event, {
    order,
    action,
    actorId: context.userId,
    actorName: context.user.name,
    tenantId,
    timestamp: new Date().toISOString(),
    ...(changes && { changes }),
  });
}

function handleControllerError(
  error: any,
  fallbackMessage: string,
  fallbackStatus: number,
) {
  if (isAppError(error)) {
    return NextResponse.json(createApiError(error), {
      status: getErrorStatusCode(error),
    });
  }

  const message = error?.message
    ? `${fallbackMessage}: ${error.message}`
    : fallbackMessage;
  return NextResponse.json(createApiError(message), { status: fallbackStatus });
}

export const orderController = {
  async getOrders(queryParams: OrderQueryInput, context: AuthContext) {
    try {
      const tenantId = context.tenantId;

      if (!tenantId) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const canViewAll =
        context.isSuperAdmin || context.permissions.includes("orders.viewAll");
      const createdByFilter = canViewAll ? undefined : context.userId;
      const result = await orderService.getOrders(
        queryParams,
        tenantId,
        context.tenantSettings,
        createdByFilter,
      );

      return NextResponse.json(
        createApiResponse(result, "Orders retrieved successfully"),
      );
    } catch (error: any) {
      console.error("Error getting orders:", error);
      return handleControllerError(error, "Failed to retrieve orders", 500);
    }
  },

  async createOrder(validatedData: CreateOrderInput, context: AuthContext) {
    try {
      const userId = context.userId;
      const tenantId = context.tenantId;
      const tenantSettings = context.tenantSettings;
      const canManageResponsibleStaff =
        context.isSuperAdmin || context.permissions.includes("orders.manage");

      if (!tenantId || !tenantSettings) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const order = await orderService.createOrder(
        validatedData,
        userId,
        tenantId,
        tenantSettings,
        context.openSession!.id,
        canManageResponsibleStaff,
      );

      emitOrderEvent(tenantId, "order:created", order, "created", context);

      return NextResponse.json(
        createApiResponse(order, "Order created successfully"),
        { status: 201 },
      );
    } catch (error: any) {
      console.error("Error creating order:", error);
      return handleControllerError(error, "Failed to create order", 400);
    }
  },

  async createOrderWithPayment(
    validatedData: CreateOrderWithPaymentInput,
    context: AuthContext,
  ) {
    try {
      const userId = context.userId;
      const tenantId = context.tenantId;
      const tenantSettings = context.tenantSettings;
      const applyingDiscount = amountToCents(validatedData.discount ?? 0) > 0;
      const canManageResponsibleStaff =
        context.isSuperAdmin || context.permissions.includes("orders.manage");

      if (!tenantId || !tenantSettings) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      if (
        applyingDiscount &&
        !context.isSuperAdmin &&
        !context.permissions.includes("orders.update")
      ) {
        return NextResponse.json(
          createApiError("Insufficient permissions to apply discounts"),
          { status: 403 },
        );
      }

      const order = await orderService.createOrderWithPayment(
        validatedData,
        userId,
        tenantId,
        tenantSettings,
        context.openSession!.id,
        canManageResponsibleStaff,
      );

      emitOrderEvent(tenantId, "order:created", order, "created", context);

      return NextResponse.json(
        createApiResponse(order, "Order created and payment processed"),
        { status: 201 },
      );
    } catch (error: any) {
      console.error("Error creating order with payment:", error);
      return handleControllerError(error, "Failed to create order", 400);
    }
  },

  async getOrderById(context: AuthContext, params: { id: string }) {
    try {
      const { id } = orderIdParamSchema.parse(params);
      const tenantId = context.tenantId;

      if (!tenantId) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const order = await orderService.getOrderById(id, tenantId);

      if (!order) {
        return NextResponse.json(createApiError("Order not found"), {
          status: 404,
        });
      }

      return NextResponse.json(
        createApiResponse(order, "Order retrieved successfully"),
      );
    } catch (error: any) {
      console.error("Error getting order:", error);
      return handleControllerError(error, "Failed to retrieve order", 500);
    }
  },

  async getAssignableStaff(context: AuthContext) {
    try {
      const tenantId = context.tenantId;

      if (!tenantId) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const staff = await orderService.getAssignableStaff(tenantId);

      return NextResponse.json(
        createApiResponse(staff, "Assignable staff retrieved successfully"),
      );
    } catch (error: any) {
      console.error("Error getting assignable staff:", error);
      return handleControllerError(
        error,
        "Failed to retrieve assignable staff",
        500,
      );
    }
  },

  async updateOrderStatus(
    orderId: string,
    validatedData: UpdateOrderStatusInput,
    context: AuthContext,
  ) {
    try {
      const tenantId = context.tenantId;

      if (!tenantId) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const result = await orderService.updateOrderStatus(
        orderId,
        validatedData,
        tenantId,
        context.openSession!.id,
        context.userId,
      );

      emitOrderEvent(
        tenantId,
        "order:updated",
        result.order,
        "status_updated",
        context,
        result.changes,
      );

      return NextResponse.json(
        createApiResponse(result.order, "Order status updated successfully"),
      );
    } catch (error: any) {
      console.error("Error updating order status:", error);
      return handleControllerError(error, "Failed to update order status", 400);
    }
  },

  async updateOrderItems(
    orderId: string,
    validatedData: UpdateOrderItemsInput,
    context: AuthContext,
  ) {
    try {
      const tenantId = context.tenantId;
      const tenantSettings = context.tenantSettings;

      if (!tenantId || !tenantSettings) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const result = await orderService.updateOrderItems(
        orderId,
        validatedData,
        tenantId,
        tenantSettings,
        context.openSession!.id,
      );

      emitOrderEvent(
        tenantId,
        "order:updated",
        result.order,
        "items_updated",
        context,
        result.changes,
      );

      return NextResponse.json(
        createApiResponse(result.order, "Order items updated successfully"),
      );
    } catch (error: any) {
      console.error("Error updating order items:", error);
      return handleControllerError(error, "Failed to update order items", 400);
    }
  },

  async updateOrderMetadata(
    orderId: string,
    validatedData: UpdateOrderMetadataInput,
    context: AuthContext,
  ) {
    try {
      const tenantId = context.tenantId;

      if (!tenantId) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const result = await orderService.updateOrderMetadata(
        orderId,
        validatedData,
        tenantId,
        context.openSession!.id,
      );

      emitOrderEvent(
        tenantId,
        "order:updated",
        result.order,
        "metadata_updated",
        context,
        result.changes,
      );

      return NextResponse.json(
        createApiResponse(result.order, "Order info updated successfully"),
      );
    } catch (error: any) {
      console.error("Error updating order metadata:", error);
      return handleControllerError(error, "Failed to update order info", 400);
    }
  },

  async updateResponsibleUser(
    orderId: string,
    validatedData: UpdateOrderResponsibleUserInput,
    context: AuthContext,
  ) {
    try {
      const tenantId = context.tenantId;

      if (!tenantId) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const result = await orderService.updateResponsibleUser(
        orderId,
        validatedData,
        tenantId,
        context.openSession!.id,
      );

      emitOrderEvent(
        tenantId,
        "order:updated",
        result.order,
        "metadata_updated",
        context,
        result.changes,
      );

      return NextResponse.json(
        createApiResponse(
          result.order,
          "Responsible staff updated successfully",
        ),
      );
    } catch (error: any) {
      console.error("Error updating responsible staff:", error);
      return handleControllerError(
        error,
        "Failed to update responsible staff",
        400,
      );
    }
  },

  async processPayment(
    orderId: string,
    validatedData: ProcessPaymentInput,
    context: AuthContext,
  ) {
    try {
      const tenantId = context.tenantId;

      if (!tenantId) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const order = await orderService.processPayment(
        orderId,
        validatedData,
        tenantId,
        context.openSession!.id,
        context.userId,
      );

      emitOrderEvent(
        tenantId,
        "order:payment",
        order,
        "payment_processed",
        context,
      );

      return NextResponse.json(
        createApiResponse(order, "Payment processed successfully"),
      );
    } catch (error: any) {
      console.error("Error processing payment:", error);
      return handleControllerError(error, "Failed to process payment", 400);
    }
  },

  async cancelOrder(context: AuthContext, params: { id: string }) {
    try {
      const { id } = orderIdParamSchema.parse(params);
      const tenantId = context.tenantId;

      if (!tenantId) {
        return NextResponse.json(createApiError("Tenant context required"), {
          status: 400,
        });
      }

      const order = await orderService.cancelOrder(
        id,
        tenantId,
        context.openSession!.id,
      );

      emitOrderEvent(tenantId, "order:cancelled", order, "cancelled", context);

      return NextResponse.json(
        createApiResponse(order, "Order cancelled successfully"),
      );
    } catch (error: any) {
      console.error("Error cancelling order:", error);
      return handleControllerError(error, "Failed to cancel order", 400);
    }
  },
};
