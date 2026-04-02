import { toast } from "../toast";

/**
 * Standard API error response structure
 */
export interface ApiError {
  success: false;
  error: string;
  code?: string;
  errors?: string | string[] | Record<string, string[]>;
  message?: string;
}

/**
 * Enhanced error object that components can use
 */
export interface EnhancedError {
  title: string;
  message: string;
  details?: string[];
  field?: string;
  originalError: any;
}

/**
 * Extract and format error messages from API responses
 */
export function extractErrorMessage(error: any): EnhancedError {
  // Default error structure
  const defaultError: EnhancedError = {
    title: "Request Failed",
    message: "An unexpected error occurred. Please try again.",
    originalError: error,
  };

  try {
    // Handle axios error responses
    if (error?.response?.data) {
      const apiError = error.response.data as ApiError;

      // If we have a structured API error response
      if (apiError && typeof apiError === "object") {
        const title = apiError.error || "Request Failed";

        // Extract the actual error message
        let message = "";
        let details: string[] = [];
        let field: string | undefined;

        if (apiError.errors) {
          if (typeof apiError.errors === "string") {
            message = apiError.errors;
          } else if (Array.isArray(apiError.errors)) {
            message = apiError.errors[0] || "Multiple errors occurred";
            details = apiError.errors;
          } else if (typeof apiError.errors === "object") {
            // Handle validation errors: { field: ['error1', 'error2'] }
            const fields = Object.keys(apiError.errors);

            // Detect bulk/row-level validation errors (e.g. "rows.0.ingredientName")
            const rowErrors = fields.filter((f) => /^rows\.\d+\./.test(f));

            if (rowErrors.length > 0) {
              const uniqueRows = new Set(rowErrors.map((f) => f.split(".")[1]));
              const uniqueFields = new Set(
                rowErrors.map((f) => f.split(".").slice(2).join(".")),
              );
              const fieldNames = Array.from(uniqueFields).join(", ");
              message = `${uniqueRows.size} row(s) have validation errors (${fieldNames})`;
              details = rowErrors.map((f) => {
                const fieldErrors = (
                  apiError.errors as Record<string, string[]>
                )[f];
                const errorMsg = Array.isArray(fieldErrors)
                  ? fieldErrors[0]
                  : String(fieldErrors);
                return `${f}: ${errorMsg}`;
              });
            } else {
              const firstField = fields[0];
              if (firstField) {
                field = firstField;
                const fieldErrors = (
                  apiError.errors as Record<string, string[]>
                )[firstField];
                message = Array.isArray(fieldErrors)
                  ? fieldErrors[0]
                  : String(fieldErrors);
                details = Array.isArray(fieldErrors)
                  ? fieldErrors
                  : [String(fieldErrors)];
              }
            }
          }
        } else if (apiError.message) {
          message = apiError.message;
        } else {
          message = title;
        }

        return {
          title,
          message: message || defaultError.message,
          details: details.length > 0 ? details : undefined,
          field,
          originalError: error,
        };
      }
    }

    // Handle direct error messages
    if (error?.message) {
      return {
        title: "Error",
        message: error.message,
        originalError: error,
      };
    }

    // Handle string errors
    if (typeof error === "string") {
      return {
        title: "Error",
        message: error,
        originalError: error,
      };
    }
  } catch (e) {
    // If error parsing fails, return default
    console.error("Error parsing API error:", e);
  }

  return defaultError;
}

/**
 * Handle API errors with consistent toast notifications
 */
export function handleApiError(
  error: any,
  customTitle?: string,
): EnhancedError {
  const enhancedError = extractErrorMessage(error);
  const errorCode = error?.response?.data?.code;

  if (errorCode === "ORDER_SESSION_MISMATCH") {
    enhancedError.title = "Session Mismatch";
    enhancedError.message =
      "This order belongs to another session and cannot be modified in the current session.";
  } else if (errorCode === "SESSION_CLOSE_BLOCKED") {
    enhancedError.title = "Session Close Blocked";
    enhancedError.message =
      "Complete active orders and clear occupied tables before closing the session.";
  } else if (customTitle) {
    // Use custom title if provided
    enhancedError.title = customTitle;
  }

  // Show error toast
  toast.error(enhancedError.title, enhancedError.message);

  // Log for debugging
  console.error("API Error:", enhancedError);

  return enhancedError;
}

/**
 * Handle API success with consistent toast notifications
 */
export function handleApiSuccess(
  data: any,
  message: string,
  title = "Success",
): void {
  toast.success(title, message);
}

/**
 * Higher-order function for mutation error handling
 * Use this in TanStack Query mutations for consistent error handling
 */
export function createMutationErrorHandler(customTitle?: string) {
  return (error: any) => handleApiError(error, customTitle);
}

/**
 * Higher-order function for mutation success handling
 * Use this in TanStack Query mutations for consistent success handling
 */
export function createMutationSuccessHandler(
  title: string,
  getMessage: (data: any) => string,
) {
  return (data: any) => handleApiSuccess(data, getMessage(data), title);
}

/**
 * Utility to get error state for UI components
 * Returns null if no error, or an error object for display
 */
export function getErrorForDisplay(error: any): EnhancedError | null {
  if (!error) return null;
  return extractErrorMessage(error);
}

/**
 * Check if error is a specific type (e.g., validation, not found, etc.)
 */
export function isErrorType(
  error: any,
  type: "validation" | "not_found" | "unauthorized" | "forbidden",
): boolean {
  const status = error?.response?.status;

  switch (type) {
    case "validation":
      return status === 400 || status === 422;
    case "not_found":
      return status === 404;
    case "unauthorized":
      return status === 401;
    case "forbidden":
      return status === 403;
    default:
      return false;
  }
}

/**
 * Get field-specific error for form validation
 */
export function getFieldError(error: any, fieldName: string): string | null {
  const enhancedError = extractErrorMessage(error);

  if (enhancedError.field === fieldName && enhancedError.message) {
    return enhancedError.message;
  }

  // Check if errors is an object with field-specific errors
  if (
    error?.response?.data?.errors &&
    typeof error.response.data.errors === "object"
  ) {
    const fieldErrors = error.response.data.errors[fieldName];
    if (fieldErrors) {
      return Array.isArray(fieldErrors) ? fieldErrors[0] : String(fieldErrors);
    }
  }

  return null;
}
