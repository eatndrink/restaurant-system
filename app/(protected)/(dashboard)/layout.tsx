export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full">
      {/* TODO: Add tab navigation here */}
      <div className="p-6">{children}</div>
    </div>
  );
}
