'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@heroui/button'
import { Card, CardBody } from '@heroui/card'
import { Checkbox } from '@heroui/checkbox'
import { Input } from '@heroui/input'
import { InputOtp } from '@heroui/input-otp'

import { ROUTES } from '@/lib/shared/constants/routes'
import { toast } from '@/lib/client/toast'
import { useStaffLogin } from '@/lib/client/queries'
import { useAuthStore, useStaffLoginPreferencesStore } from '@/lib/client/stores'
import { staffLoginFormSchema, type StaffLoginFormData } from '@/lib/client/validations/auth.schema'
import { normalizeAuthCode } from '@/lib/shared/utils/auth-identifier.utils'

export default function LoginPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const staffLoginMutation = useStaffLogin()
  const rememberedOutletCode = useStaffLoginPreferencesStore((state) => state.rememberedOutletCode)
  const hasRememberedOutlet = useStaffLoginPreferencesStore((state) => state.hasRememberedOutlet)
  const hasHydrated = useStaffLoginPreferencesStore((state) => state.hasHydrated)
  const setRememberedOutlet = useStaffLoginPreferencesStore((state) => state.setRememberedOutlet)
  const clearRememberedOutlet = useStaffLoginPreferencesStore((state) => state.clearRememberedOutlet)
  const [rememberDevice, setRememberDevice] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
    watch,
  } = useForm<StaffLoginFormData>({
    resolver: zodResolver(staffLoginFormSchema),
    defaultValues: {
      outletCode: '',
      staffCode: '',
      pin: ''
    }
  })

  useEffect(() => {
    if (!hasHydrated) return

    const savedOutletCode = hasRememberedOutlet && rememberedOutletCode
      ? normalizeAuthCode(rememberedOutletCode)
      : ''

    reset({
      outletCode: savedOutletCode,
      staffCode: '',
      pin: '',
    })
    setRememberDevice(Boolean(savedOutletCode))

    const focusTimer = window.setTimeout(() => {
      if (savedOutletCode) {
        setFocus('staffCode')
        return
      }

      setFocus('outletCode')
    }, 0)

    return () => window.clearTimeout(focusTimer)
  }, [hasHydrated, hasRememberedOutlet, rememberedOutletCode, reset, setFocus])

  useEffect(() => {
    if (!user) return

    if (user.mustChangePassword) {
      router.replace(ROUTES.AUTH.ADMIN_RESET_PASSWORD)
      return
    }

    if (user.roles.some(role => role.name === 'Super Admin')) {
      router.replace(ROUTES.ADMIN.DASHBOARD)
      return
    }

    router.replace(ROUTES.POS.DASHBOARD)
  }, [router, user])

  const values = watch()

  const onSubmit = async (data: StaffLoginFormData) => {
    try {
      const normalizedOutletCode = normalizeAuthCode(data.outletCode)
      const normalizedStaffCode = normalizeAuthCode(data.staffCode)

      const response = await staffLoginMutation.mutateAsync({
        outletCode: normalizedOutletCode,
        staffCode: normalizedStaffCode,
        pin: data.pin
      })

      if (rememberDevice) {
        setRememberedOutlet(normalizedOutletCode)
      } else {
        clearRememberedOutlet()
      }

      toast.success('Welcome back!', `Signed in as ${response.user.name}`)
      router.push(ROUTES.POS.DASHBOARD)
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Login failed. Please try again.'
      toast.error('Login Failed', errorMessage)
    }
  }

  const handleForgetRememberedOutlet = () => {
    clearRememberedOutlet()
    setRememberDevice(false)
    reset({
      outletCode: '',
      staffCode: '',
      pin: '',
    })
    setFocus('outletCode')
  }

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <div className="grid min-h-screen w-full lg:grid-cols-[minmax(420px,660px)_minmax(0,1fr)]">
        <div className="relative flex items-center justify-center overflow-hidden border-b border-divider px-4 py-10 lg:border-b-0 lg:border-r lg:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.1),_transparent_42%),linear-gradient(180deg,_rgba(15,23,42,0.98),_rgba(2,6,23,1))]" />

          <Card radius="lg" shadow="lg" className="relative z-10 w-full max-w-lg">
            <CardBody className="gap-6 p-8">
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <div className="space-y-4">
                  <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-default-500">
                    Terminal Login
                  </div>

                  <div>
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/12 text-xl font-bold text-primary">
                      RFC
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight">Staff Login</h1>
                    <p className="mt-2 text-sm leading-6 text-default-500">
                      Use your assigned login details to access the outlet terminal.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Controller
                    name="outletCode"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        label="Outlet Code"
                        placeholder="Enter outlet login code"
                        value={field.value}
                        onChange={(event) => field.onChange(normalizeAuthCode(event.target.value))}
                        isInvalid={!!errors.outletCode}
                        errorMessage={errors.outletCode?.message}
                        radius="lg"
                        variant="flat"
                      />
                    )}
                  />

                  {hasRememberedOutlet && (
                    <div className="flex items-center justify-between px-1 text-xs">
                      <p className="text-default-500">Saved on this terminal.</p>
                      <button
                        type="button"
                        onClick={handleForgetRememberedOutlet}
                        className="font-medium text-primary underline-offset-2 transition-colors hover:underline"
                      >
                        Forget saved outlet
                      </button>
                    </div>
                  )}
                </div>

                <Controller
                  name="staffCode"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Staff Code"
                      placeholder="Enter your staff code"
                      value={field.value}
                      onChange={(event) => field.onChange(normalizeAuthCode(event.target.value))}
                      isInvalid={!!errors.staffCode}
                      errorMessage={errors.staffCode?.message}
                      radius="lg"
                      variant="flat"
                    />
                  )}
                />

                <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="staff-pin-input" className="text-sm font-medium text-foreground">
                      PIN
                    </label>
                    <div className="flex justify-center">
                      <Controller
                        name="pin"
                        control={control}
                        render={({ field }) => (
                          <InputOtp
                            {...field}
                            id="staff-pin-input"
                            length={6}
                            variant="flat"
                            size="md"
                            isInvalid={!!errors.pin}
                            classNames={{
                              base: "gap-2 sm:gap-3",
                              input: "text-center text-base font-semibold",
                            }}
                          />
                        )}
                      />
                    </div>
                    {errors.pin && (
                      <p className="text-center text-tiny text-danger">{errors.pin.message}</p>
                    )}
                    <p className="text-center text-tiny text-default-500">
                      Enter your 6-digit staff PIN.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                  <Checkbox
                    isSelected={rememberDevice}
                    onValueChange={setRememberDevice}
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">Remember this device</span>
                      <span className="text-tiny text-default-500">
                        Saves this outlet code on this terminal. PIN is never saved.
                      </span>
                    </div>
                  </Checkbox>
                </div>

                <Button
                  color="primary"
                  type="submit"
                  radius="lg"
                  isLoading={staffLoginMutation.isPending}
                  isDisabled={!values.outletCode || !values.staffCode || values.pin.length !== 6}
                  className="h-12 font-semibold"
                >
                  Sign In
                </Button>

                <div className="text-center text-sm text-default-500">
                  Need admin access?{' '}
                  <Link href={ROUTES.AUTH.ADMIN_LOGIN} className="font-medium text-primary">
                    Admin Login
                  </Link>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>

        <div className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,_rgba(15,23,42,1)_0%,_rgba(9,14,26,1)_48%,_rgba(17,24,39,0.98)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_20%,_rgba(56,189,248,0.1),_transparent_30%),radial-gradient(circle_at_78%_22%,_rgba(148,163,184,0.08),_transparent_26%),radial-gradient(circle_at_70%_78%,_rgba(255,255,255,0.05),_transparent_22%)]" />

          <div className="relative z-10 flex w-full flex-col justify-between p-14 text-white">
            <div className="max-w-2xl space-y-6">
              <div className="inline-flex items-center rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-300">
                RFC POS
              </div>
              <div className="space-y-3">
                <h2 className="max-w-3xl text-4xl font-semibold leading-tight text-white/92">
                  Terminal access, reduced to the essentials.
                </h2>
                <p className="max-w-xl text-base leading-7 text-white/60">
                  A clean sign-in surface for shared devices, with outlet context and permissions applied immediately after authentication.
                </p>
              </div>
            </div>

            <div className="grid max-w-3xl gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-white/8 bg-white/[0.04] p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-300">Shared</div>
                <div className="mt-3 text-lg font-semibold text-white/92">Device ready</div>
                <p className="mt-2 text-sm leading-6 text-white/58">
                  Fast handoff for outlet terminals used across shifts.
                </p>
              </div>
              <div className="rounded-3xl border border-white/8 bg-white/[0.04] p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-300">Context</div>
                <div className="mt-3 text-lg font-semibold text-white/92">Outlet aware</div>
                <p className="mt-2 text-sm leading-6 text-white/58">
                  Each sign-in lands in the correct outlet scope automatically.
                </p>
              </div>
              <div className="rounded-3xl border border-white/8 bg-white/[0.04] p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-300">Access</div>
                <div className="mt-3 text-lg font-semibold text-white/92">Role filtered</div>
                <p className="mt-2 text-sm leading-6 text-white/58">
                  Permissions remain aligned with the assigned staff role.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
