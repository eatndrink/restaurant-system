'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeSlashIcon, StorefrontIcon } from '@phosphor-icons/react'
import { Button } from '@heroui/button'
import { Card, CardBody } from '@heroui/card'
import { Input } from '@heroui/input'

import { ROUTES } from '@/lib/shared/constants/routes'
import { toast } from '@/lib/client/toast'
import { useChangePassword } from '@/lib/client/queries'
import { useAuthStore } from '@/lib/client/stores'
import { passwordResetFormSchema, type PasswordResetFormData } from '@/lib/client/validations/auth.schema'

export default function AdminResetPasswordPage() {
  const router = useRouter()
  const { isAuthenticated, isInitialized, user } = useAuthStore()
  const changePasswordMutation = useChangePassword()
  const [visibleFields, setVisibleFields] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  })

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordResetFormData>({
    resolver: zodResolver(passwordResetFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  })

  useEffect(() => {
    if (!isInitialized) return

    if (!isAuthenticated || !user) {
      router.replace(ROUTES.AUTH.ADMIN_LOGIN)
      return
    }

    if (!user.mustChangePassword) {
      router.replace(ROUTES.ADMIN.DASHBOARD)
    }
  }, [isAuthenticated, isInitialized, router, user])

  const onSubmit = async (data: PasswordResetFormData) => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      })

      toast.success('Password updated', 'Your password has been changed successfully.')
      router.push(ROUTES.ADMIN.DASHBOARD)
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Password change failed.'
      toast.error('Update Failed', errorMessage)
    }
  }

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <div className="grid min-h-screen w-full lg:grid-cols-[minmax(420px,460px)_minmax(0,1fr)]">
        <div className="relative flex items-center justify-center overflow-hidden border-b border-divider px-4 py-10 lg:border-b-0 lg:border-r lg:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(239,68,68,0.16),_transparent_40%),linear-gradient(180deg,_rgba(24,24,27,0.98),_rgba(9,9,11,1))]" />

          <Card radius="lg" shadow="lg" className="relative z-10 w-full max-w-md border border-white/10 bg-content1/90 backdrop-blur">
            <CardBody className="gap-6 p-8">
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <div className="space-y-4">
                  <div className="inline-flex items-center rounded-full border border-danger/30 bg-danger/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-danger">
                    Password rotation required
                  </div>

                  <div>
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning text-xl font-bold text-black shadow-lg shadow-warning/20">
                      <StorefrontIcon size={28} weight="duotone" />
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight">Reset Admin Password</h1>
                    <p className="mt-2 text-sm leading-6 text-default-500">
                      Your session is active, but admin APIs stay blocked until you replace the current password.
                    </p>
                  </div>
                </div>

                <Controller
                  name="currentPassword"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type={visibleFields.currentPassword ? 'text' : 'password'}
                      label="Current Password"
                      placeholder="Enter the password you just used"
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
                      placeholder="Create a new password"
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

                <div className="rounded-2xl border border-danger/20 bg-danger/10 p-4 text-sm text-default-600">
                  The current password must match the one that authenticated this session. After a successful update, the reset requirement is cleared automatically.
                </div>

                <Button
                  color="warning"
                  type="submit"
                  radius="lg"
                  isLoading={changePasswordMutation.isPending}
                  className="h-12 font-semibold"
                >
                  Update Password
                </Button>

                <div className="text-center text-sm text-default-500">
                  Need to start over?{' '}
                  <Link href={ROUTES.AUTH.ADMIN_LOGIN} className="font-medium text-warning">
                    Return to admin login
                  </Link>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>

        <div className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,_rgba(23,23,23,1)_0%,_rgba(17,24,39,1)_42%,_rgba(127,29,29,0.95)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,_rgba(248,113,113,0.18),_transparent_26%),radial-gradient(circle_at_78%_16%,_rgba(251,191,36,0.16),_transparent_22%),radial-gradient(circle_at_74%_78%,_rgba(255,255,255,0.08),_transparent_22%)]" />

          <div className="relative z-10 flex w-full flex-col justify-between p-14 text-white">
            <div className="max-w-xl space-y-6">
              <div className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.28em] text-danger-300">
                Session restricted
              </div>
              <div className="space-y-3">
                <h2 className="text-5xl font-semibold leading-tight">
                  Signed in, but not cleared to operate yet.
                </h2>
                <p className="max-w-lg text-base leading-7 text-white/68">
                  This gate exists so seeded or bootstrap credentials do not remain valid beyond the first administrative session.
                </p>
              </div>
            </div>

            <div className="grid max-w-2xl gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.22em] text-danger-300">Verified</div>
                <div className="mt-3 text-xl font-semibold">Current password check</div>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  The reset request is rejected unless the submitted current password matches the stored hash.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.22em] text-danger-300">Automatic</div>
                <div className="mt-3 text-xl font-semibold">Flag cleared on save</div>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  A successful update sets `mustChangePassword` to false and issues fresh auth cookies.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.22em] text-danger-300">Immediate</div>
                <div className="mt-3 text-xl font-semibold">Dashboard unlocked</div>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  Once changed, the session can move straight into the admin dashboard without logging in again.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
