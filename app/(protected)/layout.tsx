"use client";

import { Tabs, Tab } from "@heroui/tabs";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { User } from "@heroui/user";
import { 
  ChartBar, 
  ShoppingCart, 
  Table, 
  ForkKnife, 
  FileText, 
  Gear,
  SignOut
} from "@phosphor-icons/react";

import { useAuthStore } from "@/lib/client/stores";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, clearAuth } = useAuthStore();

  const handleSignOut = () => {
    clearAuth();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Header */}
      <div className="border-b border-default-200 bg-content1">
        <div className="flex items-center justify-between px-6 py-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">RFC</span>
            </div>
            <h1 className="text-xl font-bold">RFC POS</h1>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-4">
            <User
              name={user?.name || "User"}
              description={user?.roles?.[0]?.name || "Employee"}
              avatarProps={{
                size: "sm",
                src: user?.avatar || "",
                fallback: user?.name?.charAt(0).toUpperCase() || "U"
              }}
            />
            <Button
              isIconOnly
              variant="flat"
              size="sm"
              radius="lg"
              onClick={handleSignOut}
            >
              <SignOut size={18} />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content with Tabs */}
      <div className="px-6 py-4">
        <Tabs 
          aria-label="POS Navigation" 
          size="lg"
          radius="lg"
          variant="underlined"
          classNames={{
            tabList: "gap-6 w-full relative rounded-none p-0 border-b border-divider",
            cursor: "w-full bg-primary",
            tab: "max-w-fit px-4 h-12",
            tabContent: "group-data-[selected=true]:text-primary"
          }}
        >
          <Tab
            key="dashboard"
            title={
              <div className="flex items-center gap-2">
                <ChartBar size={18} />
                <span>Dashboard</span>
              </div>
            }
          >
            <div className="py-6">
              {children}
            </div>
          </Tab>
          
          <Tab
            key="orders"
            title={
              <div className="flex items-center gap-2">
                <ShoppingCart size={18} />
                <span>Orders</span>
              </div>
            }
          >
            <Card radius="lg" shadow="sm">
              <CardBody className="p-6">
                <h2 className="text-xl font-semibold mb-4">Orders Management</h2>
                <p className="text-default-500">Orders content will go here...</p>
              </CardBody>
            </Card>
          </Tab>
          
          <Tab
            key="tables"
            title={
              <div className="flex items-center gap-2">
                <Table size={18} />
                <span>Tables</span>
              </div>
            }
          >
            <Card radius="lg" shadow="sm">
              <CardBody className="p-6">
                <h2 className="text-xl font-semibold mb-4">Table Management</h2>
                <p className="text-default-500">Tables content will go here...</p>
              </CardBody>
            </Card>
          </Tab>
          
          <Tab
            key="menu"
            title={
              <div className="flex items-center gap-2">
                <ForkKnife size={18} />
                <span>Menu</span>
              </div>
            }
          >
            <Card radius="lg" shadow="sm">
              <CardBody className="p-6">
                <h2 className="text-xl font-semibold mb-4">Menu Management</h2>
                <p className="text-default-500">Menu content will go here...</p>
              </CardBody>
            </Card>
          </Tab>
          
          <Tab
            key="reports"
            title={
              <div className="flex items-center gap-2">
                <FileText size={18} />
                <span>Reports</span>
              </div>
            }
          >
            <Card radius="lg" shadow="sm">
              <CardBody className="p-6">
                <h2 className="text-xl font-semibold mb-4">Reports & Analytics</h2>
                <p className="text-default-500">Reports content will go here...</p>
              </CardBody>
            </Card>
          </Tab>
          
          <Tab
            key="settings"
            title={
              <div className="flex items-center gap-2">
                <Gear size={18} />
                <span>Settings</span>
              </div>
            }
          >
            <Card radius="lg" shadow="sm">
              <CardBody className="p-6">
                <h2 className="text-xl font-semibold mb-4">Settings</h2>
                <p className="text-default-500">Settings content will go here...</p>
              </CardBody>
            </Card>
          </Tab>
        </Tabs>
      </div>
    </div>
  );
}
