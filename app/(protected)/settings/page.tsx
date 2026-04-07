"use client"

import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@heroui/button"
import { Card, CardBody } from "@heroui/card"
import { InputOtp } from "@heroui/input-otp"
import { Tab, Tabs } from "@heroui/tabs"
import { Switch } from "@heroui/switch"
import { ArrowSquareOutIcon, GearIcon, KeyIcon, ShieldIcon, BellIcon, SpeakerHighIcon } from "@phosphor-icons/react"

import { PageHeader } from "@/components/pos/ui/PageHeader"
import { useChangePin } from "@/lib/client/queries"
import { useAuthStore } from "@/lib/client/stores"
import { useSoundPreferences } from "@/lib/client/stores/sound-preferences.store"
import { playNotificationSound } from "@/lib/client/utils/sound"
import { toast } from "@/lib/client/toast"
import { changePinFormSchema, type ChangePinFormData } from "@/lib/client/validations/auth.schema"
import { ROUTES } from "@/lib/shared/constants/routes"

export default function SettingsPage() {
  const router = useRouter()
  const { user, currentTenant, isAssumedTenant, revertTenant } = useAuthStore()
  const changePinMutation = useChangePin()
  const roleName = user?.roles?.[0]?.name || "Employee"
  const outletName = currentTenant?.name || "Outlet staff account"
  const isSuperAdmin = user?.roles?.some((role) => role.name === "Super Admin") ?? false

  const soundPrefs = useSoundPreferences()

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ChangePinFormData>({
    resolver: zodResolver(changePinFormSchema),
    defaultValues: {
      currentPin: "",
      newPin: "",
      confirmPin: "",
    },
  })

  const values = watch()

  const onSubmit = async (data: ChangePinFormData) => {
    try {
      await changePinMutation.mutateAsync({
        currentPin: data.currentPin,
        newPin: data.newPin,
      })

      toast.success("PIN updated", "Your POS login PIN has been changed successfully.")
      reset({
        currentPin: "",
        newPin: "",
        confirmPin: "",
      })
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || "PIN change failed."
      toast.error("Update Failed", errorMessage)
    }
  }

  const isSubmitDisabled = (
    values.currentPin.length !== 6 ||
    values.newPin.length !== 6 ||
    values.confirmPin.length !== 6
  )

  const handleOpenAdminSettings = async () => {
    try {
      if (isAssumedTenant) {
        await revertTenant()
      }
      router.push(ROUTES.ADMIN.SETTINGS)
    } catch {
      toast.error("Navigation Failed", "Could not open admin settings right now.")
    }
  }

  if (isSuperAdmin) {
    return (
      <div className="space-y-4">
        <PageHeader
          icon={<GearIcon size={32} weight="duotone" className="text-foreground" />}
          title="Account Settings"
        />

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <Card radius="lg" shadow="sm">
            <CardBody className="gap-6 p-6">
              <div className="space-y-2">
                <div className="inline-flex items-center rounded-full border border-warning/20 bg-warning/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-warning-700">
                  Admin account
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Password changes stay in the admin portal</h2>
                  <p className="mt-1 text-sm text-default-500">
                    You&apos;re operating POS in an assumed outlet context. To update your admin account password, return to the admin portal and use the dedicated account settings screen.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-default-200 bg-default-50/50 p-4 text-sm text-default-600 dark:bg-default-100/10">
                POS staff use a 6-digit PIN here. Super admin credentials are managed separately so account security stays consistent across outlets.
              </div>

              <Button
                color="primary"
                radius="lg"
                className="h-12 font-semibold"
                startContent={<ArrowSquareOutIcon size={18} weight="bold" />}
                onPress={handleOpenAdminSettings}
              >
                Open Admin Settings
              </Button>
            </CardBody>
          </Card>

          <Card radius="lg" shadow="sm">
            <CardBody className="gap-5 p-6">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-success/10 p-3 text-success">
                  <ShieldIcon size={22} weight="duotone" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Current session</h3>
                  <p className="mt-1 text-sm text-default-500">
                    This POS session is operating under your super admin access.
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-default-200 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Admin</p>
                  <p className="mt-1 font-medium">{user?.name || "Current user"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Role</p>
                  <p className="mt-1 font-medium">{roleName}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Outlet Context</p>
                  <p className="mt-1 font-medium">{outletName}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-default-700 dark:text-default-500">
                Staff PIN management remains available only for employee POS accounts.
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PageHeader
        icon={<KeyIcon size={32} weight="duotone" className="text-foreground" />}
        title="PIN Settings"
      />

      <Tabs
        aria-label="Settings sections"
        defaultSelectedKey="change-pin"
        variant="underlined"
        color="primary"
      >
        <Tab
          key="change-pin"
          title={(
            <div className="flex items-center gap-2">
              <KeyIcon size={18} />
              <span>Change PIN</span>
            </div>
          )}
        >
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Card radius="lg" shadow="sm">
              <CardBody className="gap-6 p-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                    POS security
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Change your login PIN</h2>
                    <p className="mt-1 text-sm text-default-500">
                      Verify your current PIN, then set a new 6-digit PIN for future POS sign-ins.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="space-y-2">
                    <label htmlFor="current-pin-input" className="text-sm font-medium text-foreground">
                      Current PIN
                    </label>
                    <Controller
                      name="currentPin"
                      control={control}
                      render={({ field }) => (
                        <InputOtp
                          {...field}
                          id="current-pin-input"
                          length={6}
                          variant="flat"
                          size="md"
                          isInvalid={!!errors.currentPin}
                        />
                      )}
                    />
                    {errors.currentPin && (
                      <p className="text-tiny text-danger">{errors.currentPin.message}</p>
                    )}
                    <p className="text-tiny text-default-500">
                      Enter the PIN you currently use to sign in.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="new-pin-input" className="text-sm font-medium text-foreground">
                      New PIN
                    </label>
                    <Controller
                      name="newPin"
                      control={control}
                      render={({ field }) => (
                        <InputOtp
                          {...field}
                          id="new-pin-input"
                          length={6}
                          variant="flat"
                          size="md"
                          isInvalid={!!errors.newPin}
                        />
                      )}
                    />
                    {errors.newPin && (
                      <p className="text-tiny text-danger">{errors.newPin.message}</p>
                    )}
                    <p className="text-tiny text-default-500">
                      Pick a 6-digit PIN that is different from the current one.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="confirm-pin-input" className="text-sm font-medium text-foreground">
                      Confirm new PIN
                    </label>
                    <Controller
                      name="confirmPin"
                      control={control}
                      render={({ field }) => (
                        <InputOtp
                          {...field}
                          id="confirm-pin-input"
                          length={6}
                          variant="flat"
                          size="md"
                          isInvalid={!!errors.confirmPin}
                        />
                      )}
                    />
                    {errors.confirmPin && (
                      <p className="text-tiny text-danger">{errors.confirmPin.message}</p>
                    )}
                    <p className="text-tiny text-default-500">
                      Re-enter the new PIN to confirm it.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-default-200 bg-default-50/50 p-4 text-sm text-default-600 dark:bg-default-100/10">
                    Email-based verification will be added later. For now, the current PIN is required before any change is saved.
                  </div>

                  <Button
                    color="primary"
                    type="submit"
                    radius="lg"
                    className="h-12 font-semibold"
                    isLoading={changePinMutation.isPending}
                    isDisabled={isSubmitDisabled}
                  >
                    Update PIN
                  </Button>
                </form>
              </CardBody>
            </Card>

            <Card radius="lg" shadow="sm">
              <CardBody className="gap-5 p-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-success/10 p-3 text-success">
                    <ShieldIcon size={22} weight="duotone" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Account security</h3>
                    <p className="mt-1 text-sm text-default-500">
                      PIN changes apply immediately for this employee account.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-default-200 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Employee</p>
                    <p className="mt-1 font-medium">{user?.name || "Current user"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Role</p>
                    <p className="mt-1 font-medium">{roleName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Outlet</p>
                    <p className="mt-1 font-medium">{outletName}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-default-700 dark:text-default-500">
                  After the change, use the new PIN the next time you log into the POS terminal.
                </div>
              </CardBody>
            </Card>
          </div>
        </Tab>

        <Tab
          key="notifications"
          title={(
            <div className="flex items-center gap-2">
              <BellIcon size={18} />
              <span>Notifications</span>
            </div>
          )}
        >
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Card radius="lg" shadow="sm">
              <CardBody className="gap-6 p-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                    Alerts
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Notification sounds</h2>
                    <p className="mt-1 text-sm text-default-500">
                      Play a sound when another user creates or updates an order in your outlet.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-default-200 p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                      <SpeakerHighIcon size={20} weight="duotone" />
                    </div>
                    <div>
                      <p className="font-medium">Enable sounds</p>
                      <p className="text-sm text-default-500">
                        {soundPrefs.enabled ? "Notification sounds are on" : "Notification sounds are off"}
                      </p>
                    </div>
                  </div>
                  <Switch
                    isSelected={soundPrefs.enabled}
                    onValueChange={(value) => {
                      soundPrefs.setEnabled(value)
                      if (value) {
                        playNotificationSound()
                      }
                    }}
                    size="sm"
                    color="primary"
                  />
                </div>

                <Button
                  variant="flat"
                  radius="lg"
                  startContent={<SpeakerHighIcon size={18} />}
                  onPress={() => playNotificationSound()}
                  isDisabled={!soundPrefs.enabled}
                >
                  Test sound
                </Button>
              </CardBody>
            </Card>

            <Card radius="lg" shadow="sm">
              <CardBody className="gap-5 p-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                    <BellIcon size={22} weight="duotone" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">How it works</h3>
                    <p className="mt-1 text-sm text-default-500">
                      Real-time notifications keep your team in sync.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-default-200 p-4 text-sm text-default-600">
                  <p>When enabled, you will hear a sound when:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>A new order is created by another user</li>
                    <li>An order status is changed</li>
                    <li>A payment is processed</li>
                    <li>An order is cancelled</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-default-200 bg-default-50/50 p-4 text-sm text-default-600 dark:bg-default-100/10">
                  You will also see a toast message with the details of each change, regardless of sound settings.
                </div>
              </CardBody>
            </Card>
          </div>
        </Tab>
      </Tabs>
    </div>
  )
}
