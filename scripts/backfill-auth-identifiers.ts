import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

import { generateAuthCode, isValidAuthCode, normalizeAuthCode } from '../lib/shared/utils/auth-identifier.utils'

const prisma = new PrismaClient()

function allocateUniqueCode(initialCode: string, usedCodes: Set<string>) {
  const baseCode = normalizeAuthCode(initialCode) || 'CODE'
  let nextCode = baseCode.slice(0, 12).padEnd(4, '0')
  let counter = 1

  while (usedCodes.has(nextCode)) {
    const suffix = String(counter)
    nextCode = `${baseCode.slice(0, Math.max(4, 12 - suffix.length))}${suffix}`.slice(0, 12).padEnd(4, '0')
    counter += 1
  }

  usedCodes.add(nextCode)
  return nextCode
}

async function backfillTenantLoginCodes() {
  const tenants = await prisma.tenant.findMany({
    orderBy: { createdAt: 'asc' }
  })

  const usedCodes = new Set<string>()

  for (const tenant of tenants) {
    const preferredCode = tenant.loginCode && isValidAuthCode(tenant.loginCode)
      ? normalizeAuthCode(tenant.loginCode)
      : generateAuthCode(tenant.slug || tenant.name, 'OUTLET')
    const loginCode = allocateUniqueCode(preferredCode, usedCodes)

    if (tenant.loginCode !== loginCode) {
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: { loginCode }
      })
    }
  }
}

async function backfillStaffCodes() {
  const users = await prisma.userProfile.findMany({
    where: {
      tenantId: { not: null }
    },
    orderBy: [
      { tenantId: 'asc' },
      { createdAt: 'asc' }
    ],
    select: {
      id: true,
      name: true,
      tenantId: true,
      staffCode: true
    }
  })

  const usedCodesByTenant = new Map<string, Set<string>>()

  for (const user of users) {
    if (!user.tenantId) continue

    const usedCodes = usedCodesByTenant.get(user.tenantId) ?? new Set<string>()
    usedCodesByTenant.set(user.tenantId, usedCodes)

    const preferredCode = user.staffCode && isValidAuthCode(user.staffCode)
      ? normalizeAuthCode(user.staffCode)
      : generateAuthCode(user.name, 'STAFF')
    const staffCode = allocateUniqueCode(preferredCode, usedCodes)

    if (user.staffCode !== staffCode) {
      await prisma.userProfile.update({
        where: { id: user.id },
        data: { staffCode }
      })
    }
  }
}

async function backfillSuperAdminPasswords() {
  const bootstrapPassword = process.env.INITIAL_SUPER_ADMIN_PASSWORD?.trim()

  if (!bootstrapPassword) {
    throw new Error('INITIAL_SUPER_ADMIN_PASSWORD is required to backfill super admin passwords.')
  }

  const passwordHash = await bcrypt.hash(bootstrapPassword, 12)
  const globalAdmins = await prisma.userProfile.findMany({
    where: {
      tenantId: null,
      roles: {
        some: {
          name: 'Super Admin'
        }
      }
    },
    select: { id: true }
  })

  for (const admin of globalAdmins) {
    await prisma.userProfile.update({
      where: { id: admin.id },
      data: {
        passwordHash,
        mustChangePassword: true,
        failedLoginAttempts: 0,
        lockedUntil: null
      }
    })
  }
}

async function main() {
  await backfillTenantLoginCodes()
  await backfillStaffCodes()
  await backfillSuperAdminPasswords()
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error('Auth backfill failed:', error)
    await prisma.$disconnect()
    process.exit(1)
  })
