import type { CashBookPrintData } from '@/lib/shared/types'

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: 'Cash',
  CARD: 'Card',
  BANK_TRANSFER: 'Bank Transfer',
  DIGITAL_WALLET: 'Digital Wallet',
}

function formatCurrency(amount: number): string {
  return `₨ ${amount.toLocaleString('en-PK')}`
}

interface CashBookReportProps {
  data: CashBookPrintData
}

export function CashBookReport({ data }: CashBookReportProps) {
  const totalExpenses = data.expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <div style={{ fontFamily: "Arial, 'Helvetica Neue', Helvetica, sans-serif", fontSize: '11px', color: '#000' }}>
      {/* Header */}
      <div className="report-header">
        <h1>{data.tenantName}</h1>
        <h2>Daily Cash Book</h2>
        <p>{data.date} &bull; {data.sessionInfo}</p>
      </div>

      {/* Income Breakdown */}
      <div className="section-title">Income Breakdown</div>
      <table>
        <thead>
          <tr>
            <th>Payment Method</th>
            <th className="amount">Amount</th>
          </tr>
        </thead>
        <tbody>
          {[
            { label: 'Cash Sales', value: data.income.cash },
            { label: 'Card Sales', value: data.income.card },
            { label: 'Bank Transfer', value: data.income.bankTransfer },
            { label: 'Digital Wallet', value: data.income.digitalWallet },
          ].map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td className="amount">{formatCurrency(row.value)}</td>
            </tr>
          ))}
          <tr className="total-row">
            <td>Total Revenue ({data.income.orderCount} orders)</td>
            <td className="amount">{formatCurrency(data.income.totalRevenue)}</td>
          </tr>
        </tbody>
      </table>

      {/* Individual Expenses */}
      <div className="section-title">Expenses</div>
      {data.expenses.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th style={{ width: '30px' }}>#</th>
              <th>Category</th>
              <th>Description</th>
              <th>Payment</th>
              <th className="amount">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.expenses.map((expense, i) => (
              <tr key={expense.id}>
                <td className="center">{i + 1}</td>
                <td>{expense.categoryName}</td>
                <td>{expense.description || '—'}</td>
                <td>{PAYMENT_METHOD_LABELS[expense.paymentMethod] || expense.paymentMethod}</td>
                <td className="amount">{formatCurrency(expense.amount)}</td>
              </tr>
            ))}
            <tr className="total-row">
              <td colSpan={4}>Total Expenses</td>
              <td className="amount">{formatCurrency(totalExpenses)}</td>
            </tr>
          </tbody>
        </table>
      ) : (
        <p className="no-data">No expenses recorded</p>
      )}

      {/* Cash Flow Summary */}
      <div className="section-title">Cash Flow Summary</div>
      <table>
        <tbody>
          <tr>
            <td>Opening Cash</td>
            <td className="amount">{formatCurrency(data.summary.openingCash)}</td>
          </tr>
          <tr>
            <td>Cash In (Cash Sales)</td>
            <td className="amount">{formatCurrency(data.summary.cashIn)}</td>
          </tr>
          <tr>
            <td>Cash Out (Cash Expenses)</td>
            <td className="amount">{formatCurrency(data.summary.cashOut)}</td>
          </tr>
          <tr className="total-row">
            <td>Cash in Register</td>
            <td className="amount">{formatCurrency(data.summary.cashInHand)}</td>
          </tr>
        </tbody>
      </table>

      {/* Net Profit/Loss */}
      <table style={{ marginTop: '4px' }}>
        <tbody>
          <tr className="total-row">
            <td>Net {data.summary.netProfitLoss >= 0 ? 'Profit' : 'Loss'}</td>
            <td className="amount">{formatCurrency(data.summary.netProfitLoss)}</td>
          </tr>
        </tbody>
      </table>

      {/* Signature Block */}
      <div className="signature-block">
        <div className="signature-line">Prepared By</div>
        <div className="signature-line">Verified By</div>
        <div className="signature-line">Date</div>
      </div>
    </div>
  )
}
