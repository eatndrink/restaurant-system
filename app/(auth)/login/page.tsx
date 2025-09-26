'use client'

import type { Tenant } from '@/lib/shared/types'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@heroui/button'
import { Card, CardBody } from '@heroui/card'
import { InputOtp } from '@heroui/input-otp'
import { Avatar } from '@heroui/avatar'
import { Select, SelectItem } from '@heroui/select'
import { Switch } from '@heroui/switch'
import { Crown } from '@phosphor-icons/react'

import { ROUTES } from '@/lib/shared/constants/routes'
import { toast } from '@/lib/client/toast'
import { useActiveEmployees, useLoginWithPin, useTenants } from '@/lib/client/queries'
import { loginFormSchema, type LoginFormData } from '@/lib/client/validations/auth.schema'

interface Employee {
  id: string
  name: string
  email: string
  avatar: string | null
  role: string
  tenantId: string | null
  isGlobal?: boolean
}

export default function LoginPage() {
  const [showSuperAdmin, setShowSuperAdmin] = useState(false)
  const router = useRouter()

  // React Hook Form setup
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      tenantId: '',
      userId: '',
      pin: ''
    }
  })

  const { handleSubmit, watch, setValue, control, formState: { errors } } = form
  const watchedValues = watch()

  // Queries
  const { data: tenants = [], isLoading: tenantsLoading } = useTenants() as { data: Tenant[], isLoading: boolean }

  // For Super Admin mode, only get global users; for regular mode, get tenant-specific users
  const { data: employees = [], isLoading: employeesLoading } = useActiveEmployees(
    showSuperAdmin ? undefined : (watchedValues.tenantId || undefined), // No tenantId for super admin
    false, // includeGlobal - not needed since we use onlyGlobal for super admin
    showSuperAdmin // onlyGlobal - only Super Admin users when in super admin mode
  )

  // Mutations
  const loginMutation = useLoginWithPin()

  // Auto-select Super Admin user when entering super admin mode
  useEffect(() => {
    if (showSuperAdmin && employees.length > 0 && !watchedValues.userId) {
      // Find the first Super Admin user and auto-select
      const superAdmin = employees.find((emp: Employee) => emp.isGlobal)
      if (superAdmin) {
        setValue('userId', superAdmin.id)
      }
    }
  }, [showSuperAdmin, employees, watchedValues.userId, setValue])

  const handleTenantChange = (tenantId: string) => {
    setValue('tenantId', tenantId)
    setValue('userId', '') // Reset user selection when tenant changes
    setValue('pin', '') // Reset PIN when tenant changes
    setShowSuperAdmin(false) // Reset super admin mode
  }

  const handleSuperAdminToggle = () => {
    const newShowSuperAdmin = !showSuperAdmin
    setShowSuperAdmin(newShowSuperAdmin)
    setValue('tenantId', '') // Clear tenant selection for super admin
    setValue('userId', '') // Reset user selection
    setValue('pin', '') // Reset PIN

    // Auto-select Super Admin user when entering super admin mode
    // We'll set this after the employees data loads
  }

  const onSubmit = async (data: LoginFormData) => {
    // For regular employees, tenant is required
    if (!showSuperAdmin && !data.tenantId) {
      toast.warning('Missing Information', 'Please select outlet')
      return
    }

    try {
      await loginMutation.mutateAsync({
        tenantId: showSuperAdmin ? null : (data.tenantId || null), // null for super admin
        userId: data.userId,
        pin: data.pin
      })

      const selectedEmployee = employees.find((emp: Employee) => emp.id === data.userId)
      const selectedTenantData = tenants.find(tenant => tenant.id === data.tenantId)

      if (selectedEmployee?.isGlobal) {
        toast.success('Welcome back!', `Logged in as ${selectedEmployee.name} - Super Admin Access`)
        router.push(ROUTES.ADMIN.DASHBOARD) // Super admin goes to admin panel
      } else {
        toast.success(
          'Welcome back!',
          `Logged in as ${selectedEmployee?.name || 'User'}${selectedTenantData?.name ? ` at ${selectedTenantData.name}` : ''}`
        )
        router.push(ROUTES.POS.DASHBOARD) // Regular users go to dashboard
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Login failed. Please try again.'
      toast.error('Login Failed', errorMessage)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-grow">
      {/* Left side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-md">
          <Card radius="lg" shadow="lg">
            <CardBody className="gap-6 p-8">
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-2">
                    <span className="text-white font-bold text-lg">RFC</span>
                  </div>
                  <h1 className="text-2xl font-bold">RFC Restaurant POS</h1>
                  <p className="text-default-500 mt-2">Employee Login</p>
                </div>

                {/* Super Admin Toggle */}
                <div className="flex items-center justify-center gap-2 py-2">
                  <Switch
                    size="sm"
                    isSelected={showSuperAdmin}
                    onValueChange={handleSuperAdminToggle}
                    startContent={<Crown size={16} />}
                    color="warning"
                  />
                  <span className="text-sm text-default-600">
                    {showSuperAdmin ? 'Super Admin Access' : 'Regular Employee'}
                  </span>
                </div>

                {/* Outlet Selection - Hide for Super Admin */}
                {!showSuperAdmin && (
                  <Select
                    label="Select Outlet"
                    placeholder="Choose your outlet"
                    selectedKeys={watchedValues.tenantId ? [watchedValues.tenantId] : []}
                    onSelectionChange={(keys) => {
                      const selected = Array.from(keys)[0] as string
                      handleTenantChange(selected)
                    }}
                    isLoading={tenantsLoading}
                    radius="lg"
                    variant="flat"
                    isInvalid={!!errors.tenantId}
                    errorMessage={errors.tenantId?.message}
                    renderValue={(items) => {
                      return items.map((item) => {
                        const tenant = tenants.find(t => t.id === item.key)
                        return tenant ? (
                          <div key={item.key} className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-primary/20 rounded flex items-center justify-center">
                              <span className="text-xs font-medium text-primary">
                                {tenant.name.charAt(0)}
                              </span>
                            </div>
                            <span>{tenant.name}</span>
                          </div>
                        ) : null
                      })
                    }}
                  >
                    {tenants.map((tenant) => (
                      <SelectItem
                        key={tenant.id}
                        startContent={
                          <div className="w-6 h-6 bg-primary/20 rounded flex items-center justify-center">
                            <span className="text-xs font-medium text-primary">
                              {tenant.name.charAt(0)}
                            </span>
                          </div>
                        }
                      >
                        <div className="flex flex-col">
                          <span>{tenant.name}</span>
                          <span className="text-xs text-default-400">{tenant.address}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </Select>
                )}

                {/* Employee Selection */}
                <Select
                  label={showSuperAdmin ? "Super Admin Login" : "Select Your Profile"}
                  placeholder={showSuperAdmin ? "Super Administrator" : "Choose your account"}
                  selectedKeys={watchedValues.userId ? [watchedValues.userId] : []}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as string
                    setValue('userId', selected)
                    setValue('pin', '') // Reset PIN when user changes
                  }}
                  isDisabled={!showSuperAdmin && !watchedValues.tenantId}
                  isLoading={employeesLoading}
                  isInvalid={!!errors.userId}
                  errorMessage={errors.userId?.message}
                  radius="lg"
                  variant="flat"
                  renderValue={(items) => {
                    return items.map((item) => {
                      const employee = employees.find((emp: Employee) => emp.id === item.key)
                      return employee ? (
                        <div key={item.key} className="flex items-center gap-2">
                          <Avatar
                            src={employee.avatar || undefined}
                            name={employee.name}
                            size="sm"
                          />
                          <div className="flex items-center gap-1">
                            <span>{employee.name}</span>
                            {employee.isGlobal && (
                              <Crown size={14} className="text-warning" />
                            )}
                          </div>
                        </div>
                      ) : null
                    })
                  }}
                >
                  {employees.map((employee: Employee) => (
                    <SelectItem
                      key={employee.id}
                      startContent={
                        <Avatar
                          src={employee.avatar || undefined}
                          name={employee.name}
                          size="sm"
                        />
                      }
                    >
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span>{employee.name}</span>
                          {employee.isGlobal && (
                            <Crown size={14} className="text-warning" />
                          )}
                        </div>
                        <span className="text-xs text-default-400">{employee.role}</span>
                      </div>
                    </SelectItem>
                  ))}
                </Select>

                {/* PIN Input */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    Enter your 6-digit PIN
                  </p>
                  <div className="flex justify-center">
                    <Controller
                      control={control}
                      name="pin"
                      render={({ field }) => (
                        <InputOtp
                          {...field}
                          length={6}
                          size="lg"
                          isDisabled={!watchedValues.userId}
                          isInvalid={!!errors.pin}
                          errorMessage={errors.pin?.message}
                          radius="lg"
                          variant="flat"
                          classNames={{
                            base: "gap-3",
                            input: "text-center text-lg font-semibold",
                          }}
                        />
                      )}
                      rules={{
                        required: "PIN is required",
                        minLength: {
                          value: 6,
                          message: "PIN must be 6 digits",
                        },
                        pattern: {
                          value: /^\d{6}$/,
                          message: "PIN must contain only numbers",
                        },
                      }}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  color="primary"
                  size="lg"
                  radius="lg"
                  className="w-full"
                  isLoading={loginMutation.isPending}
                  isDisabled={(!showSuperAdmin && !watchedValues.tenantId) || !watchedValues.userId || watchedValues.pin.length !== 6}
                >
                  Sign In
                </Button>

                {/* Login Credentials Helper */}
                <div className="text-center text-sm text-default-500">
                  <div className="space-y-1">
                    <p>Test Credentials:</p>
                    {showSuperAdmin ? (
                      <p className="text-xs text-warning">Super Admin: PIN 000000</p>
                    ) : (
                      <>
                        <p className="text-xs">Managers: PIN 111111</p>
                        <p className="text-xs">Cashiers: PIN 222222</p>
                        <p className="text-xs">Waiters: PIN 333333</p>
                      </>
                    )}
                  </div>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Right side - Preview (hidden on mobile) */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <div className="absolute inset-0 m-8 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg flex items-center justify-center">
          <div className="text-center text-white p-8">
            <div className="w-24 h-24 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">🍽️</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Multi-Tenant POS System</h2>
            <p className="text-white/80 mb-6">
              Streamline operations across all your restaurant outlets with secure role-based access
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white/10 p-3 rounded-lg">
                <div className="font-semibold">Fast Orders</div>
                <div className="text-white/60">Quick order processing</div>
              </div>
              <div className="bg-white/10 p-3 rounded-lg">
                <div className="font-semibold">Multi-Outlet</div>
                <div className="text-white/60">Manage multiple locations</div>
              </div>
              <div className="bg-white/10 p-3 rounded-lg">
                <div className="font-semibold">Real-time Reports</div>
                <div className="text-white/60">Live sales analytics</div>
              </div>
              <div className="bg-white/10 p-3 rounded-lg">
                <div className="font-semibold">Role Management</div>
                <div className="text-white/60">Secure access control</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
