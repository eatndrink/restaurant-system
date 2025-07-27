import { Card, CardBody, CardHeader } from "@heroui/card";
import { LoadingSkeleton, CardSkeleton } from "@/components/common/LoadingSkeleton";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </div>
      
      {/* Metrics Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card radius="lg" shadow="sm">
          <CardBody className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <span className="text-primary text-xl">₨</span>
              </div>
              <div>
                <p className="text-2xl font-bold">₨25,430</p>
                <p className="text-small text-default-500">Today's Sales</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card radius="lg" shadow="sm">
          <CardBody className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                <span className="text-warning text-xl">📋</span>
              </div>
              <div>
                <p className="text-2xl font-bold">24</p>
                <p className="text-small text-default-500">Active Orders</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card radius="lg" shadow="sm">
          <CardBody className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                <span className="text-success text-xl">✓</span>
              </div>
              <div>
                <p className="text-2xl font-bold">156</p>
                <p className="text-small text-default-500">Completed Orders</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card radius="lg" shadow="sm">
          <CardBody className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-default/10 rounded-lg flex items-center justify-center">
                <span className="text-default-600 text-xl">🍽️</span>
              </div>
              <div>
                <p className="text-2xl font-bold">8/12</p>
                <p className="text-small text-default-500">Tables Occupied</p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <Card radius="lg" shadow="sm" className="lg:col-span-2">
          <CardHeader>
            <h3 className="text-lg font-semibold">Recent Orders</h3>
          </CardHeader>
          <CardBody>
            <LoadingSkeleton lines={5} />
          </CardBody>
        </Card>

        {/* Quick Actions */}
        <Card radius="lg" shadow="sm">
          <CardHeader>
            <h3 className="text-lg font-semibold">Quick Actions</h3>
          </CardHeader>
          <CardBody>
            <LoadingSkeleton lines={4} />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
