import { Card, CardBody } from "@heroui/card"

export default function MenuPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Menu</h1>
      </div>

      <Card radius="lg" shadow="sm">
        <CardBody className="p-6">
          <p className="text-default-500">Menu management will be implemented in Phase 3</p>
        </CardBody>
      </Card>
    </div>
  )
}
