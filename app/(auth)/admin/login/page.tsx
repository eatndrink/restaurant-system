'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { Button } from '@heroui/button'
import { Card, CardBody } from '@heroui/card'
import { Input } from '@heroui/input'

import { ROUTES } from '@/lib/shared/constants/routes'
import { toast } from '@/lib/client/toast'
import { useAdminLogin } from '@/lib/client/queries'
import { useAuthStore } from '@/lib/client/stores'
import { adminLoginFormSchema, type AdminLoginFormData } from '@/lib/client/validations/auth.schema'

export default function AdminLoginPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const adminLoginMutation = useAdminLogin()
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginFormData>({
    resolver: zodResolver(adminLoginFormSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  })

  useEffect(() => {
    if (!user) return

    if (user.mustChangePassword) {
      router.replace(ROUTES.AUTH.ADMIN_RESET_PASSWORD)
      return
    }

    if (user.roles.some(role => role.name === 'Super Admin')) {
      router.replace(ROUTES.ADMIN.DASHBOARD)
    }
  }, [router, user])

  const onSubmit = async (data: AdminLoginFormData) => {
    try {
      const response = await adminLoginMutation.mutateAsync(data)

      toast.success('Welcome back!', `Signed in as ${response.user.name}`)
      router.push(response.mustChangePassword ? ROUTES.AUTH.ADMIN_RESET_PASSWORD : ROUTES.ADMIN.DASHBOARD)
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Login failed. Please try again.'
      toast.error('Login Failed', errorMessage)
    }
  }

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <div className="grid min-h-screen w-full lg:grid-cols-[minmax(420px,460px)_minmax(0,1fr)]">
        <div className="relative flex items-center justify-center overflow-hidden border-b border-divider px-4 py-10 lg:border-b-0 lg:border-r lg:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.18),_transparent_42%),linear-gradient(180deg,_rgba(24,24,27,0.98),_rgba(9,9,11,1))]" />

          <Card radius="lg" shadow="lg" className="relative z-10 w-full max-w-md border border-white/10 bg-content1/90 backdrop-blur">
            <CardBody className="gap-6 p-8">
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <div className="space-y-4">
                  <div className="inline-flex items-center rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-warning">
                    Admin access only
                  </div>

                  <div>
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning text-xl font-bold text-black shadow-lg shadow-warning/20">
                      RFC
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight">Super Admin Login</h1>
                    <p className="mt-2 text-sm leading-6 text-default-500">
                      Sign in with your global admin email and password to access the control panel.
                    </p>
                  </div>
                </div>

                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="email"
                      label="Admin Email"
                      placeholder="admin@rfcrestaurant.com"
                      isInvalid={!!errors.email}
                      errorMessage={errors.email?.message}
                      radius="lg"
                      variant="flat"
                    />
                  )}
                />

                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type={isPasswordVisible ? 'text' : 'password'}
                      label="Password"
                      placeholder="Enter your password"
                      isInvalid={!!errors.password}
                      errorMessage={errors.password?.message}
                      radius="lg"
                      variant="flat"
                      endContent={(
                        <button
                          type="button"
                          aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                          className="text-default-400 transition-colors hover:text-default-700"
                          onClick={() => setIsPasswordVisible((current) => !current)}
                        >
                          {isPasswordVisible ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
                        </button>
                      )}
                    />
                  )}
                />

                <div className="rounded-2xl border border-warning/20 bg-warning/10 p-4 text-sm text-default-600">
                  First-time super admin sign-ins are forced through a password reset before dashboard access is granted.
                </div>

                <Button
                  color="warning"
                  type="submit"
                  radius="lg"
                  isLoading={adminLoginMutation.isPending}
                  className="h-12 font-semibold"
                >
                  Continue to Admin
                </Button>

                <div className="text-center text-sm text-default-500">
                  Staff terminal?{' '}
                  <Link href={ROUTES.AUTH.LOGIN} className="font-medium text-warning">
                    Go to login
                  </Link>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>

        <div className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,_rgba(17,24,39,1)_0%,_rgba(10,10,10,1)_45%,_rgba(120,53,15,0.92)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,_rgba(251,191,36,0.22),_transparent_28%),radial-gradient(circle_at_80%_18%,_rgba(249,115,22,0.18),_transparent_24%),radial-gradient(circle_at_70%_76%,_rgba(255,255,255,0.08),_transparent_22%)]" />

          <div className="relative z-10 flex w-full flex-col justify-between p-14 text-white">
            <div className="max-w-xl space-y-6">
              <div className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.28em] text-warning-300">
                RFC Control Plane
              </div>
              <div className="space-y-3">
                <h2 className="text-5xl font-semibold leading-tight">
                  One door for outlet admins, another for the terminals.
                </h2>
                <p className="max-w-lg text-base leading-7 text-white/68">
                  This login is reserved for global administrative actions such as outlet setup, role control, workflow policy, and platform configuration.
                </p>
              </div>
            </div>

            <div className="grid max-w-2xl gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.22em] text-warning-300">Scoped</div>
                <div className="mt-3 text-xl font-semibold">Global admin only</div>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  Tenant staff cannot authenticate through this route.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.22em] text-warning-300">Protected</div>
                <div className="mt-3 text-xl font-semibold">Password reset gate</div>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  Seeded super admins must rotate the bootstrap password immediately.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
                <div className="text-xs uppercase tracking-[0.22em] text-warning-300">Locked</div>
                <div className="mt-3 text-xl font-semibold">Attempt throttling</div>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  Five failed attempts lock the account for fifteen minutes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
