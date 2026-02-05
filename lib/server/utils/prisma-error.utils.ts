import { Prisma } from '@prisma/client'

export interface PrismaErrorDetails {
  message: string
  statusCode: number
  field?: string
}

/**
 * Map Prisma error codes to user-friendly messages and HTTP status codes
 */
export function mapPrismaError(error: unknown): PrismaErrorDetails {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002': {
        const target = error.meta?.target as string[] | undefined
        const field = target?.[1] || target?.[0] || 'field'
        return {
          message: `A record with this ${field} already exists`,
          statusCode: 409,
          field
        }
      }

      case 'P2025': {
        return {
          message: 'Record not found',
          statusCode: 404
        }
      }

      case 'P2003': {
        const field = error.meta?.field_name as string | undefined
        return {
          message: field
            ? `Invalid reference: ${field} does not exist`
            : 'Foreign key constraint failed',
          statusCode: 400,
          field
        }
      }

      case 'P2014': {
        return {
          message: 'The change would violate a required relation',
          statusCode: 400
        }
      }

      default: {
        return {
          message: 'Database operation failed',
          statusCode: 500
        }
      }
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      message: 'Invalid data provided',
      statusCode: 400
    }
  }

  return {
    message: 'An unexpected error occurred',
    statusCode: 500
  }
}

/**
 * Check if error is a Prisma error
 */
export function isPrismaError(error: unknown): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError
}
