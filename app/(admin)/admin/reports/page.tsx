"use client";

import type { RangeValue } from "@react-types/shared";
import type { DateValue } from "@internationalized/date";
import type { ReportDatePreset } from "@/lib/client/hooks/reports/useReportsPage";

import { Button } from "@heroui/button";
import { ButtonGroup } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { DateRangePicker } from "@heroui/date-picker";
import { Select, SelectItem } from "@heroui/select";
import { Spinner } from "@heroui/spinner";
import { Tab, Tabs } from "@heroui/tabs";
import { PrinterIcon, WarningCircleIcon } from "@phosphor-icons/react";

import {
  ReportSummaryHeader,
  ProductSalesTable,
  EmployeeTable,
  ExpenseDetailTable,
  SessionSummaryTable,
  CancelledOrdersTable,
  PaymentBreakdownTable,
} from "@/components/admin/reports";
import { useReportsPage } from "@/lib/client/hooks/reports";

const REPORT_PRESETS: {
  key: Exclude<ReportDatePreset, "custom">;
  label: string;
}[] = [
    { key: "today", label: "Today" },
    { key: "thisWeek", label: "This Week" },
    { key: "thisMonth", label: "This Month" },
  ];

export default function ReportsPage() {
  const {
    isSuper,
    selectedTenantId,
    setSelectedTenantId,
    tenantsQuery,
    datePreset,
    calendarRange,
    handlePresetChange,
    handleCalendarChange,
    activeTab,
    setActiveTab,
    reportQuery,
  } = useReportsPage();

  const report = reportQuery.data;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="mt-1 text-default-500">
            Detailed operational reports for daily auditing
          </p>
        </div>
        <Button
          variant="flat"
          startContent={<PrinterIcon size={18} />}
          onPress={() => window.print()}
          isDisabled={!report}
        >
          Print
        </Button>
      </div>

      {/* Controls */}
      <Card shadow="sm" radius="lg">
        <CardBody>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            {isSuper && tenantsQuery.data?.tenants && (
              <Select
                label="Outlet"
                size="sm"
                className="sm:max-w-[200px]"
                selectedKeys={selectedTenantId ? [selectedTenantId] : []}
                onSelectionChange={(keys) => {
                  const val = Array.from(keys)[0] as string;
                  if (val) setSelectedTenantId(val);
                }}
              >
                {tenantsQuery.data.tenants.map((t) => (
                  <SelectItem key={t.id}>{t.name}</SelectItem>
                ))}
              </Select>
            )}

            <DateRangePicker
              aria-label="Report date range"
              size="sm"
              radius="lg"
              variant="flat"
              visibleMonths={1}
              value={calendarRange}
              onChange={(range: RangeValue<DateValue> | null) => {
                if (range) handleCalendarChange(range);
              }}
              className="sm:max-w-[260px]"
              CalendarTopContent={
                <ButtonGroup
                  size="sm"
                  variant="flat"
                  className="w-full px-3 pt-2"
                  radius="lg"
                >
                  {REPORT_PRESETS.map((preset) => (
                    <Button
                      key={preset.key}
                      color={
                        datePreset === preset.key ? "primary" : "default"
                      }
                      variant={
                        datePreset === preset.key ? "flat" : "light"
                      }
                      className="flex-1"
                      onPress={() => handlePresetChange(preset.key)}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </ButtonGroup>
              }
            />
          </div>
        </CardBody>
      </Card>

      {/* Content */}
      {reportQuery.isLoading && (
        <div className="flex justify-center py-20">
          <Spinner size="lg" label="Loading report..." variant="wave" />
        </div>
      )}

      {reportQuery.isError && (
        <Card shadow="sm" radius="lg">
          <CardBody className="flex flex-col items-center gap-3 py-12">
            <WarningCircleIcon
              size={40}
              className="text-danger"
              weight="duotone"
            />
            <p className="text-default-500">
              Failed to load report. Please try again.
            </p>
          </CardBody>
        </Card>
      )}

      {report && (
        <div className="space-y-4 print-report">
          {/* Summary always visible */}
          <ReportSummaryHeader
            summary={report.summary}
            comparison={report.comparison}
          />

          {/* Tabbed data sections */}
          <Tabs
            aria-label="Report sections"
            variant="solid"
            color="primary"
            selectedKey={activeTab}
            onSelectionChange={(key) => setActiveTab(key as string)}
            radius='lg'
            size='sm'
          >
            <Tab key="products" title="Products">
              <ProductSalesTable data={report.productSales} />
            </Tab>
            <Tab key="employees" title="Employees">
              <EmployeeTable data={report.employees} />
            </Tab>
            <Tab key="expenses" title="Expenses">
              <ExpenseDetailTable data={report.expenses} />
            </Tab>
            <Tab key="sessions" title="Sessions">
              <SessionSummaryTable data={report.sessions} />
            </Tab>
            <Tab key="cancelled" title="Cancelled">
              <CancelledOrdersTable data={report.cancelledOrders} />
            </Tab>
            <Tab key="payments" title="Payments">
              <PaymentBreakdownTable data={report.paymentBreakdown} />
            </Tab>
          </Tabs>
        </div>
      )}
    </div>
  );
}
