import { Card, CardBody } from "@heroui/card"

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">History</h1>
      </div>

      <Card radius="lg" shadow="sm">
        <CardBody className="p-6">
          <p className="text-default-500">Order history will be implemented in Sub-Phase 1I</p>
        </CardBody>
      </Card>
    </div>
  )
}
