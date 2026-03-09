import { seedPrisma as prisma } from "./client";

export async function seedTables() {
  console.log("🪑 Creating tables for each outlet...");

  const tenants = await prisma.tenant.findMany();
  let totalTables = 0;

  for (const tenant of tenants) {
    console.log(`📋 Creating tables for ${tenant.name}...`);

    const tables = [
      { number: "T1", name: "Window Table 1", capacity: 2 },
      { number: "T2", name: "Window Table 2", capacity: 2 },
      { number: "T3", name: "Corner Table", capacity: 4 },
      { number: "T4", name: "Center Table 1", capacity: 4 },
      { number: "T5", name: "Center Table 2", capacity: 4 },
      { number: "T6", name: "Family Table", capacity: 6 },
      { number: "T7", name: "VIP Table 1", capacity: 8 },
      { number: "T8", name: "VIP Table 2", capacity: 8 },
      { number: "T9", name: "Booth 1", capacity: 4 },
      { number: "T10", name: "Booth 2", capacity: 4 },
    ];

    for (const tableData of tables) {
      await prisma.table.upsert({
        where: {
          tenantId_number: { tenantId: tenant.id, number: tableData.number },
        },
        update: tableData,
        create: {
          ...tableData,
          tenantId: tenant.id,
          status: "AVAILABLE",
        },
      });
      totalTables++;
    }

    console.log(`✅ Created ${tables.length} tables for ${tenant.name}`);
  }

  console.log(`✅ Created ${totalTables} total tables across all outlets`);
  return totalTables;
}
