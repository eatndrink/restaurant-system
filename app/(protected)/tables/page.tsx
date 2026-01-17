import { Card, CardBody } from "@heroui/card"

export default function TablesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Tables</h1>
      </div>

      <Card radius="lg" shadow="sm">
        <CardBody className="p-6">
          <p className="text-default-500">Table management will be implemented in Phase 2</p>
        </CardBody>
      </Card>
    </div>
  )
}
