'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeSlashIcon, LockKeyIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import { Button } from '@heroui/button'
import { Card, CardBody } from '@heroui/card'
import { Input } from '@heroui/input'

import { useChangePassword } from '@/lib/client/queries'
import { useAuthStore } from '@/lib/client/stores'
import { toast } from '@/lib/client/toast'
import { passwordResetFormSchema, type PasswordResetFormData } from '@/lib/client/validations/auth.schema'

export default function AdminSettingsPage() {
  const { user, currentTenant, isSuperAdmin } = useAuthStore()
  const changePasswordMutation = useChangePassword()
  const [visibleFields, setVisibleFields] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  })

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<PasswordResetFormData>({
    resolver: zodResolver(passwordResetFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  })

  const onSubmit = async (data: PasswordResetFormData) => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      })

      toast.success('Password updated', 'Your admin password has been changed successfully.')
      reset({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Password change failed.'
      toast.error('Update Failed', errorMessage)
    }
  }

  if (!isSuperAdmin()) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold">Account Settings</h1>
          <p className="mt-1 text-default-500">
            Password management is only available for super admin accounts.
          </p>
        </div>

        <Card radius="lg" shadow="sm">
          <CardBody className="p-6 text-sm text-default-600">
            This screen is reserved for super admin account security. If you need outlet access changes, use role and user management instead.
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Account Settings</h1>
          <p className="mt-1 text-default-500">
            Manage the password for your admin account separately from POS staff PINs.
          </p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card radius="lg" shadow="sm">
          <CardBody className="gap-6 p-6">
            <div className="space-y-2">
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Admin security
              </div>
              <div>
                <h2 className="text-xl font-semibold">Change password</h2>
                <p className="mt-1 text-sm text-default-500">
                  Use a strong password here for admin login. This does not affect 6-digit staff PINs used in POS.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Controller
                name="currentPassword"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type={visibleFields.currentPassword ? 'text' : 'password'}
                    label="Current Password"
                    placeholder="Enter your current admin password"
                    isInvalid={!!errors.currentPassword}
                    errorMessage={errors.currentPassword?.message}
                    radius="lg"
                    variant="flat"
                    endContent={(
                      <button
                        type="button"
                        aria-label={visibleFields.currentPassword ? 'Hide current password' : 'Show current password'}
                        className="text-default-400 transition-colors hover:text-default-700"
                        onClick={() => setVisibleFields((current) => ({ ...current, currentPassword: !current.currentPassword }))}
                      >
                        {visibleFields.currentPassword ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
                      </button>
                    )}
                  />
                )}
              />

              <Controller
                name="newPassword"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type={visibleFields.newPassword ? 'text' : 'password'}
                    label="New Password"
                    placeholder="Create a new admin password"
                    isInvalid={!!errors.newPassword}
                    errorMessage={errors.newPassword?.message}
                    radius="lg"
                    variant="flat"
                    endContent={(
                      <button
                        type="button"
                        aria-label={visibleFields.newPassword ? 'Hide new password' : 'Show new password'}
                        className="text-default-400 transition-colors hover:text-default-700"
                        onClick={() => setVisibleFields((current) => ({ ...current, newPassword: !current.newPassword }))}
                      >
                        {visibleFields.newPassword ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
                      </button>
                    )}
                  />
                )}
              />

              <Controller
                name="confirmPassword"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type={visibleFields.confirmPassword ? 'text' : 'password'}
                    label="Confirm Password"
                    placeholder="Repeat the new password"
                    isInvalid={!!errors.confirmPassword}
                    errorMessage={errors.confirmPassword?.message}
                    radius="lg"
                    variant="flat"
                    endContent={(
                      <button
                        type="button"
                        aria-label={visibleFields.confirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        className="text-default-400 transition-colors hover:text-default-700"
                        onClick={() => setVisibleFields((current) => ({ ...current, confirmPassword: !current.confirmPassword }))}
                      >
                        {visibleFields.confirmPassword ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
                      </button>
                    )}
                  />
                )}
              />

              <div className="rounded-2xl border border-default-200 bg-default-50/50 p-4 text-sm text-default-600 dark:bg-default-100/10">
                Password updates apply to your admin login immediately. Outlet staff continue signing in with their own staff codes and PINs.
              </div>

              <Button
                color="primary"
                type="submit"
                radius="lg"
                className="h-12 font-semibold"
                isLoading={changePasswordMutation.isPending}
              >
                Update Password
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card radius="lg" shadow="sm">
          <CardBody className="gap-5 p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-success/10 p-3 text-success">
                <ShieldCheckIcon size={22} weight="duotone" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Account scope</h3>
                <p className="mt-1 text-sm text-default-500">
                  This password secures your admin access across the platform.
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-default-200 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Admin</p>
                <p className="mt-1 font-medium">{user?.name || 'Current user'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Role</p>
                <p className="mt-1 font-medium">{user?.roles?.[0]?.name || 'Super Admin'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Current Outlet Context</p>
                <p className="mt-1 font-medium">{currentTenant?.name || 'Global admin context'}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-default-700 dark:text-default-500">
              When you open POS for an outlet, use the POS screens for operations and come back here for admin account security changes.
            </div>

            <div className="rounded-2xl border border-primary/20 bg-primary/10 p-4 text-sm text-default-700 dark:text-default-500">
              <div className="flex items-start gap-3">
                <LockKeyIcon size={18} weight="duotone" className="mt-0.5 shrink-0 text-primary" />
                <p>
                  Staff PINs and admin passwords are intentionally separate so outlet operations can stay portable without weakening platform-level access.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
