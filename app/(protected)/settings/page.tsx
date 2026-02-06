import { Card, CardBody } from "@heroui/card"

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      <Card radius="lg" shadow="sm">
        <CardBody className="p-6">
          <p className="text-default-500">Settings will be implemented in a future phase</p>
        </CardBody>
      </Card>
    </div>
  )
}
