import type {
  AdminLoginRequest,
  StaffLoginRequest,
  ChangePasswordRequest,
  ChangePinRequest,
} from "@/lib/server/validations/auth.schema";
import type {
  AccessTokenPayload,
  RefreshTokenPayload,
  TokenTenantSettings,
} from "@/lib/shared/types";
import type { AuthUser } from "@/lib/shared/types/user.types";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { tokenBlacklistService } from "./token-blacklist.service";

import { prisma } from "@/lib/server/prisma";
import { getEnv } from "@/lib/server/env";
import { logger } from "@/lib/shared/utils/logger";
import { normalizeAuthCode } from "@/lib/shared/utils/auth-identifier.utils";

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

const authUserSelect = {
  id: true,
  name: true,
  email: true,
  avatar: true,
  staffCode: true,
  pin: true,
  passwordHash: true,
  isActive: true,
  tenantId: true,
  mustChangePassword: true,
  failedLoginAttempts: true,
  lockedUntil: true,
  tenant: {
    select: {
      id: true,
      name: true,
      slug: true,
      isActive: true,
      settings: {
        select: {
          taxRate: true,
          serviceCharge: true,
          timezone: true,
          enableRealtimeOrders: true,
          enablePWAPrompt: true,
          enableTableManagement: true,
          enableExpenseTracking: true,
          enableSelfServiceDisplay: true,
          defaultPrepTime: true,
          queueIncrement: true,
          maxQueueAdd: true,
          maxWaitTime: true,
        },
      },
    },
  },
  roles: {
    select: {
      id: true,
      name: true,
      permissions: {
        select: {
          id: true,
          resource: true,
          action: true,
        },
      },
    },
  },
} as const;

function hasSuperAdminRole(roles: Array<{ name: string }>) {
  return roles.some((role) => role.name === "Super Admin");
}

function isLocked(user: { lockedUntil: Date | null }) {
  return Boolean(user.lockedUntil && user.lockedUntil > new Date());
}

function buildLockoutDate() {
  return new Date(Date.now() + LOGIN_LOCKOUT_MS);
}

export const authService = {
  async findUserById(userId: string) {
    return await prisma.userProfile.findUnique({
      where: { id: userId },
      select: authUserSelect,
    });
  },

  async findAdminUserByEmail(email: string) {
    return await prisma.userProfile.findFirst({
      where: {
        email: {
          equals: email.trim(),
          mode: "insensitive",
        },
      },
      select: authUserSelect,
    });
  },

  async findStaffUser(outletCode: string, staffCode: string) {
    const tenant = await prisma.tenant.findUnique({
      where: { loginCode: normalizeAuthCode(outletCode) },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!tenant || !tenant.isActive) {
      return null;
    }

    return await prisma.userProfile.findFirst({
      where: {
        tenantId: tenant.id,
        staffCode: normalizeAuthCode(staffCode),
      },
      select: authUserSelect,
    });
  },

  async verifyPin(hashedPin: string, plainPin: string) {
    return await bcrypt.compare(plainPin, hashedPin);
  },

  async verifyPassword(hashedPassword: string, plainPassword: string) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  },

  async hashPassword(password: string) {
    return await bcrypt.hash(password, 12);
  },

  async hashPin(pin: string) {
    return await bcrypt.hash(pin, 12);
  },

  async recordFailedLogin(user: { id: string; failedLoginAttempts: number }) {
    const failedLoginAttempts = user.failedLoginAttempts + 1;

    return await prisma.userProfile.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts,
        lockedUntil:
          failedLoginAttempts >= MAX_FAILED_LOGIN_ATTEMPTS
            ? buildLockoutDate()
            : null,
      },
    });
  },

  async markStaffLoginSuccess(userId: string) {
    return await prisma.userProfile.update({
      where: { id: userId },
      data: {
        lastLoginAt: new Date(),
        pinExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  },

  async markAdminLoginSuccess(userId: string) {
    return await prisma.userProfile.update({
      where: { id: userId },
      data: {
        lastLoginAt: new Date(),
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  },

  async updatePassword(userId: string, input: ChangePasswordRequest) {
    const passwordHash = await authService.hashPassword(input.newPassword);

    return await prisma.userProfile.update({
      where: { id: userId },
      data: {
        passwordHash,
        mustChangePassword: false,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      select: authUserSelect,
    });
  },

  async updatePin(userId: string, input: ChangePinRequest) {
    const pin = await authService.hashPin(input.newPin);

    return await prisma.userProfile.update({
      where: { id: userId },
      data: {
        pin,
        failedLoginAttempts: 0,
        lockedUntil: null,
        pinExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
      select: authUserSelect,
    });
  },

  async validateStaffLogin(credentials: StaffLoginRequest) {
    const user = await authService.findStaffUser(
      credentials.outletCode,
      credentials.staffCode,
    );

    if (!user || !user.isActive || !user.tenantId) {
      return { success: false, error: "Invalid credentials" };
    }

    if (isLocked(user)) {
      return {
        success: false,
        error: "Account temporarily locked. Please try again later.",
      };
    }

    if (
      !user.pin ||
      !(await authService.verifyPin(user.pin, credentials.pin))
    ) {
      await authService.recordFailedLogin(user);
      return { success: false, error: "Invalid credentials" };
    }

    return { success: true, user };
  },

  async validateAdminLogin(credentials: AdminLoginRequest) {
    const user = await authService.findAdminUserByEmail(credentials.email);

    if (
      !user ||
      !user.isActive ||
      user.tenantId !== null ||
      !user.passwordHash ||
      !hasSuperAdminRole(user.roles)
    ) {
      return { success: false, error: "Invalid credentials" };
    }

    if (isLocked(user)) {
      return {
        success: false,
        error: "Account temporarily locked. Please try again later.",
      };
    }

    if (
      !(await authService.verifyPassword(
        user.passwordHash,
        credentials.password,
      ))
    ) {
      await authService.recordFailedLogin(user);
      return { success: false, error: "Invalid credentials" };
    }

    return { success: true, user };
  },

  async generateTokenPair(user: {
    id: string;
    tenantId: string | null;
    name?: string;
    tenant?: {
      id: string;
      name: string;
      slug: string;
      settings?: TokenTenantSettings | null;
    } | null;
    roles?: Array<{
      id: string;
      name: string;
      permissions: Array<{ resource: string; action: string }>;
    }>;
    mustChangePassword?: boolean;
  }): Promise<{
    accessToken: string;
    refreshToken: string;
    accessExpiresAt: Date;
    refreshExpiresAt: Date;
  }> {
    let permissions: string[] = [];
    let isSuperAdmin = false;

    if (user.roles) {
      const permSet = new Set<string>();

      user.roles.forEach((role) => {
        if (role.name === "Super Admin") {
          isSuperAdmin = true;
        }

        role.permissions.forEach((perm) => {
          permSet.add(`${perm.resource}.${perm.action}`);
        });
      });

      permissions = Array.from(permSet);
    }

    const now = Date.now();
    const accessExpiresAt = new Date(now + 15 * 60 * 1000);
    const accessPayload: AccessTokenPayload = {
      userId: user.id,
      tenantId: user.tenantId,
      userName: user.name,
      tenantName: user.tenant?.name,
      tenantSettings: user.tenant?.settings,
      permissions,
      isSuperAdmin,
      mustChangePassword: user.mustChangePassword ?? false,
      type: "access",
      iat: Math.floor(now / 1000),
      exp: Math.floor(accessExpiresAt.getTime() / 1000),
    };

    const refreshExpiresAt = new Date(now + 7 * 24 * 60 * 60 * 1000);
    const refreshPayload: RefreshTokenPayload = {
      userId: user.id,
      tenantId: user.tenantId,
      type: "refresh",
      iat: Math.floor(now / 1000),
      exp: Math.floor(refreshExpiresAt.getTime() / 1000),
    };

    return {
      accessToken: jwt.sign(accessPayload, getEnv().JWT_SECRET),
      refreshToken: jwt.sign(refreshPayload, getEnv().JWT_SECRET),
      accessExpiresAt,
      refreshExpiresAt,
    };
  },

  async verifyToken(token: string) {
    try {
      if (await tokenBlacklistService.isTokenBlacklisted(token)) {
        logger.debug("Token is blacklisted");
        return null;
      }

      const payload = jwt.verify(token, getEnv().JWT_SECRET) as any;

      if (!payload.userId) {
        return null;
      }

      const user = await authService.findUserById(payload.userId);

      if (!user || !user.isActive) {
        return null;
      }

      return user;
    } catch (error) {
      logger.debug(
        "Token verification failed:",
        error instanceof Error ? error.message : "Unknown error",
      );
      return null;
    }
  },

  async verifyRefreshToken(token: string) {
    try {
      if (await tokenBlacklistService.isTokenBlacklisted(token)) {
        return null;
      }

      const payload = jwt.verify(token, getEnv().JWT_SECRET) as any;

      if (!payload.userId || payload.type !== "refresh") {
        return null;
      }

      const user = await authService.findUserById(payload.userId);

      if (!user || !user.isActive) {
        return null;
      }

      return {
        user,
        tokenTenantId: (payload.tenantId as string | null) ?? null,
      };
    } catch (error) {
      logger.debug(
        "Refresh token verification failed:",
        error instanceof Error ? error.message : "Unknown error",
      );
      return null;
    }
  },

  toAuthUser(user: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
    staffCode: string | null;
    tenantId: string | null;
    mustChangePassword: boolean;
    tenant: {
      id: string;
      name: string;
      slug: string;
    } | null;
    roles: Array<{
      id: string;
      name: string;
      permissions: Array<{
        id: string;
        resource: string;
        action: string;
      }>;
    }>;
  }): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      staffCode: user.staffCode,
      mustChangePassword: user.mustChangePassword,
      tenantId: user.tenantId,
      tenant: user.tenant
        ? {
            id: user.tenant.id,
            name: user.tenant.name,
            slug: user.tenant.slug,
          }
        : null,
      roles: user.roles.map((role) => ({
        id: role.id,
        name: role.name,
        permissions: role.permissions.map((permission) => ({
          id: permission.id,
          resource: permission.resource,
          action: permission.action,
        })),
      })),
    };
  },
};
