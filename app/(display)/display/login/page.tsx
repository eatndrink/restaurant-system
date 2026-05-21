'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@heroui/button'
import { Card, CardBody, CardHeader } from '@heroui/card'
import { Input } from '@heroui/input'
import { InputOtp } from '@heroui/input-otp'
import { MonitorIcon } from '@phosphor-icons/react'

import { useDisplayLogin } from '@/lib/client/queries/display.query'
import { useDisplayAuthStore } from '@/lib/client/stores/display-auth.store'
import { ROUTES } from '@/lib/shared/constants/routes'

export default function DisplayLoginPage() {
  const router = useRouter()
  const loginMutation = useDisplayLogin()
  const setAuth = useDisplayAuthStore((s) => s.setAuth)

  const [outletCode, setOutletCode] = useState('')
  const [displayPin, setDisplayPin] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!outletCode.trim()) {
      setError('Outlet code is required')
      return
    }

    if (displayPin.length < 4) {
      setError('PIN must be at least 4 digits')
      return
    }

    try {
      const result = await loginMutation.mutateAsync({
        outletCode: outletCode.trim(),
        displayPin,
      })

      setAuth(result.token, result.tenantId, result.tenantName)
      router.push(ROUTES.DISPLAY.BOARD)
    } catch {
      setError('Invalid outlet code or display PIN')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md bg-content1" shadow="lg" radius="lg">
        <CardHeader className="flex flex-col items-center gap-2 pb-0 pt-8">
          <MonitorIcon size={48} weight="duotone" className="text-primary" />
          <h1 className="text-2xl font-bold">Display Board</h1>
          <p className="text-small text-default-500">
            Enter your outlet code and display PIN
          </p>
        </CardHeader>
        <CardBody className="px-8 pb-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Input
              label="Outlet Code"
              placeholder="Enter outlet code"
              value={outletCode}
              onValueChange={setOutletCode}
              variant="bordered"
              radius="lg"
              size="lg"
            />

            <div className="flex flex-col gap-2">
              <span className="text-small text-default-600">Display PIN</span>
              <InputOtp
                length={6}
                value={displayPin}
                onValueChange={setDisplayPin}
                variant="bordered"
                radius="lg"
                size="lg"
                className="justify-center"
              />
            </div>

            {error && (
              <p className="text-center text-small text-danger">{error}</p>
            )}

            <Button
              type="submit"
              color="primary"
              size="lg"
              radius="lg"
              isLoading={loginMutation.isPending}
              isDisabled={!outletCode.trim() || displayPin.length < 4}
              className="mt-2"
            >
              Connect Display
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}
