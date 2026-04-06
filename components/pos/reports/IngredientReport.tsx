import type { IngredientReportPrintData } from '@/lib/shared/types'

function formatNumber(n: number): string {
  return n.toFixed(1)
}

interface IngredientReportProps {
  data: IngredientReportPrintData
}

export function IngredientReport({ data }: IngredientReportProps) {
  return (
    <div style={{ fontFamily: "Arial, 'Helvetica Neue', Helvetica, sans-serif", fontSize: '11px', color: '#000' }}>
      {data.categories.map((category, categoryIndex) => (
        <div key={category.name} className={categoryIndex > 0 ? 'page-break' : ''}>
          {/* Header — repeated on each category page */}
          <div className="report-header">
            <h1>{data.tenantName}</h1>
            <h2>Daily Ingredient Report</h2>
            <p>{data.date} &bull; {data.sessionInfo}</p>
          </div>

          <div className="section-title">{category.name}</div>

          {category.items.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th style={{ width: '30px' }}>#</th>
                  <th>Ingredient</th>
                  <th>Unit</th>
                  <th className="amount">Opening</th>
                  <th className="amount">Intake</th>
                  <th className="amount">Usage</th>
                  <th className="amount">Waste</th>
                  <th className="amount">Adjust</th>
                  <th className="amount">Closing</th>
                </tr>
              </thead>
              <tbody>
                {category.items.map((item, i) => (
                  <tr key={item.ingredientId}>
                    <td className="center">{i + 1}</td>
                    <td>{item.ingredientName}</td>
                    <td>{item.usageUnit}</td>
                    <td className="amount">{formatNumber(item.openingStock)}</td>
                    <td className="amount" style={{ color: item.totalIntake > 0 ? '#16a34a' : undefined }}>
                      {item.totalIntake > 0 ? `+${formatNumber(item.totalIntake)}` : formatNumber(item.totalIntake)}
                    </td>
                    <td className="amount" style={{ color: item.totalUsage > 0 ? '#dc2626' : undefined }}>
                      {item.totalUsage > 0 ? `-${formatNumber(item.totalUsage)}` : formatNumber(item.totalUsage)}
                    </td>
                    <td className="amount" style={{ color: item.totalWaste > 0 ? '#ca8a04' : undefined }}>
                      {item.totalWaste > 0 ? `-${formatNumber(item.totalWaste)}` : formatNumber(item.totalWaste)}
                    </td>
                    <td className="amount" style={{ color: item.adjustments !== 0 ? (item.adjustments > 0 ? '#16a34a' : '#dc2626') : undefined }}>
                      {item.adjustments > 0 ? `+${formatNumber(item.adjustments)}` : formatNumber(item.adjustments)}
                    </td>
                    <td className="amount" style={{ fontWeight: 700 }}>{formatNumber(item.closingStock)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="no-data">No ingredients in this category</p>
          )}

          {/* Signature Block */}
          <div className="signature-block">
            <div className="signature-line">Responsible Person</div>
            <div className="signature-line">Signature</div>
            <div className="signature-line">Date</div>
          </div>
        </div>
      ))}
    </div>
  )
}
