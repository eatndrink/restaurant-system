import type {
  CreateOrderItemInput,
  OrderStatus,
  ResponsibleStaffSummary,
  UpdateOrderMetadataRequest,
} from "@/lib/shared/types";

import { useState, useMemo } from "react";

import { useOrderCreation } from "./useOrderCreation";

import {
  useOrder,
  useCancelOrder,
  useUpdateOrderResponsibleUser,
  useUpdateOrderItems,
  useUpdateOrderMetadata,
  useUpdateOrderStatus,
} from "@/lib/client/queries/order.query";
import { useWorkflowConfig } from "@/lib/client/queries/workflow.query";
import { useAuthStore } from "@/lib/client/stores/auth.store";
import {
  computeOrderItemsDiff,
  type OrderItemsDiff,
} from "@/lib/client/utils/order-diff";
import {
  DEFAULT_ORDER_LOCK_STATUS,
  WORKFLOW_TEMPLATES,
} from "@/lib/shared/constants/workflow-data.constants";
import { logger } from "@/lib/shared/utils/logger";
import {
  buildWorkflowRuntimeConfig,
  isOrderLockedForChanges,
} from "@/lib/shared/utils/workflow.utils";

export function useOrderDetailsDrawer(orderId: string | null) {
  const [editMode, setEditMode] = useState<
    "items" | "metadata" | "responsibleStaff" | null
  >(null);
  const [metadataDraft, setMetadataDraft] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    deliveryCharge: "",
  });
  const [responsibleStaffDraft, setResponsibleStaffDraft] =
    useState<ResponsibleStaffSummary | null>(null);

  const { data: order, isLoading, error } = useOrder(orderId || "");
  const { data: workflowConfig } = useWorkflowConfig(Boolean(orderId));
  const { tenantSettings, user } = useAuthStore();

  const updateItemsMutation = useUpdateOrderItems();
  const updateMetadataMutation = useUpdateOrderMetadata();
  const updateResponsibleUserMutation = useUpdateOrderResponsibleUser();
  const updateStatusMutation = useUpdateOrderStatus();
  const cancelOrderMutation = useCancelOrder();

  const orderCreation = useOrderCreation({
    taxRate: tenantSettings?.taxRate ?? 0.12,
    serviceCharge: tenantSettings?.serviceCharge ?? 0.1,
    enableTableManagement: tenantSettings?.enableTableManagement,
    defaultResponsibleStaff: user
      ? {
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          staffCode: user.staffCode,
          hotkey: null,
        }
      : null,
  });

  const runtimeWorkflowConfig = useMemo(
    () =>
      workflowConfig ??
      buildWorkflowRuntimeConfig(
        WORKFLOW_TEMPLATES.STANDARD,
        DEFAULT_ORDER_LOCK_STATUS,
      ),
    [workflowConfig],
  );

  const workflowStatuses = runtimeWorkflowConfig.statuses;

  const validNextStatuses = useMemo(() => {
    if (!order) return [];
    return runtimeWorkflowConfig.transitions[order.status] ?? [];
  }, [order, runtimeWorkflowConfig]);

  const isLockedForChanges = useMemo(() => {
    if (!order) return true;

    return isOrderLockedForChanges(
      order.status,
      runtimeWorkflowConfig.statuses,
      runtimeWorkflowConfig.lockStatus,
    );
  }, [order, runtimeWorkflowConfig]);

  const isFinalized = useMemo(() => {
    if (!order) return true;
    return order.status === "COMPLETED" || order.status === "CANCELLED";
  }, [order]);

  const canEditResponsibleStaff = useMemo(() => {
    if (!order) return false;
    return order.status !== "COMPLETED" && order.status !== "CANCELLED";
  }, [order]);

  const handleAddItems = () => {
    if (!order || isLockedForChanges) return;

    orderCreation.setDeliveryCharge(
      order.deliveryCharge > 0 ? order.deliveryCharge.toFixed(2) : "",
    );
    orderCreation.initializeFromOrderItems(order.items);
    setEditMode("items");
  };

  const handleEditMetadata = () => {
    if (!order || isFinalized) return;

    setMetadataDraft({
      customerName: order.customerName ?? "",
      customerPhone: order.customerPhone ?? "",
      customerAddress: order.customerAddress ?? "",
      deliveryCharge:
        order.deliveryCharge > 0 ? order.deliveryCharge.toFixed(2) : "",
    });
    setEditMode("metadata");
  };

  const handleCancelAddItems = () => {
    setEditMode(null);
    orderCreation.reset();
  };

  const handleCancelEditMetadata = () => {
    setEditMode(null);
    setMetadataDraft({
      customerName: "",
      customerPhone: "",
      customerAddress: "",
      deliveryCharge: "",
    });
  };

  const handleEditResponsibleStaff = () => {
    if (!order || !canEditResponsibleStaff) return;

    setResponsibleStaffDraft(
      order.responsibleUserId && order.responsibleUserName
        ? {
            id: order.responsibleUserId,
            name: order.responsibleUserName,
            avatar: order.responsibleUserAvatar ?? null,
            staffCode: order.responsibleUserStaffCode ?? null,
            hotkey: null,
          }
        : null,
    );
    setEditMode("responsibleStaff");
  };

  const handleCancelEditResponsibleStaff = () => {
    setEditMode(null);
    setResponsibleStaffDraft(null);
  };

  const handleConfirmAddItems = async (): Promise<OrderItemsDiff | null> => {
    if (!order) return null;

    const diff = computeOrderItemsDiff(order.items, orderCreation.items);

    if (!diff.hasChanges) {
      setEditMode(null);
      orderCreation.reset();
      return null;
    }

    const selectedItems = Array.from(orderCreation.items.values()).map(
      (item): CreateOrderItemInput => ({
        productVariantId: item.selectedVariant.id,
        quantity: item.quantity,
        notes: item.notes,
      }),
    );

    try {
      await updateItemsMutation.mutateAsync({
        id: order.id,
        data: { items: selectedItems },
      });
      setEditMode(null);
      orderCreation.reset();
      return diff;
    } catch (error) {
      logger.error("Failed to update items:", error);
      return null;
    }
  };

  const handleMetadataDraftChange = (
    field: keyof typeof metadataDraft,
    value: string,
  ) => {
    setMetadataDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleConfirmEditMetadata = async () => {
    if (!order) return;

    const metadata: UpdateOrderMetadataRequest = {
      customerName: metadataDraft.customerName,
      customerPhone: metadataDraft.customerPhone,
      customerAddress: metadataDraft.customerAddress,
      ...(order.type === "DELIVERY"
        ? { deliveryCharge: parseFloat(metadataDraft.deliveryCharge) || 0 }
        : {}),
    };

    try {
      await updateMetadataMutation.mutateAsync({
        id: order.id,
        data: metadata,
      });
      handleCancelEditMetadata();
    } catch (error) {
      logger.error("Failed to update order metadata:", error);
    }
  };

  const handleResponsibleStaffDraftChange = (
    staff: ResponsibleStaffSummary | null,
  ) => {
    setResponsibleStaffDraft(staff);
  };

  const handleConfirmEditResponsibleStaff = async () => {
    if (!order || !responsibleStaffDraft?.id) return;

    try {
      await updateResponsibleUserMutation.mutateAsync({
        id: order.id,
        data: {
          responsibleUserId: responsibleStaffDraft.id,
        },
      });
      handleCancelEditResponsibleStaff();
    } catch (error) {
      logger.error("Failed to update responsible staff:", error);
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (!order || quantity < 1) return;

    const updatedItems = order.items.map(
      (item): CreateOrderItemInput =>
        item.id === itemId
          ? {
              productVariantId: item.productVariantId,
              quantity,
              notes: item.notes,
            }
          : {
              productVariantId: item.productVariantId,
              quantity: item.quantity,
              notes: item.notes,
            },
    );

    try {
      await updateItemsMutation.mutateAsync({
        id: order.id,
        data: { items: updatedItems },
      });
    } catch (error) {
      logger.error("Failed to update quantity:", error);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!order) return;

    const updatedItems = order.items
      .filter((item) => item.id !== itemId)
      .map(
        (item): CreateOrderItemInput => ({
          productVariantId: item.productVariantId,
          quantity: item.quantity,
          notes: item.notes,
        }),
      );

    try {
      await updateItemsMutation.mutateAsync({
        id: order.id,
        data: { items: updatedItems },
      });
    } catch (error) {
      logger.error("Failed to remove item:", error);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!order) return;

    try {
      if (newStatus === "CANCELLED") {
        await cancelOrderMutation.mutateAsync(order.id);
        return;
      }

      await updateStatusMutation.mutateAsync({
        id: order.id,
        data: { status: newStatus as OrderStatus },
      });
    } catch (error) {
      logger.error("Failed to change status:", error);
    }
  };

  const handleReset = () => {
    setEditMode(null);
    orderCreation.reset();
    setMetadataDraft({
      customerName: "",
      customerPhone: "",
      customerAddress: "",
      deliveryCharge: "",
    });
    setResponsibleStaffDraft(null);
  };

  return {
    order,
    isLoading,
    error,
    isAddingItems: editMode === "items",
    isEditingMetadata: editMode === "metadata",
    isEditingResponsibleStaff: editMode === "responsibleStaff",
    metadataDraft,
    responsibleStaffDraft,
    orderCreation,
    workflowStatuses,
    validNextStatuses,
    isLockedForChanges,
    isFinalized,
    canEditResponsibleStaff,
    updateStatusMutation,
    cancelOrderMutation,
    updateItemsMutation,
    updateMetadataMutation,
    updateResponsibleUserMutation,
    handleAddItems,
    handleEditMetadata,
    handleEditResponsibleStaff,
    handleCancelAddItems,
    handleCancelEditMetadata,
    handleCancelEditResponsibleStaff,
    handleConfirmAddItems,
    handleMetadataDraftChange,
    handleConfirmEditMetadata,
    handleResponsibleStaffDraftChange,
    handleConfirmEditResponsibleStaff,
    handleUpdateQuantity,
    handleRemoveItem,
    handleStatusChange,
    handleReset,
  };
}
