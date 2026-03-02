import type { BillReceiptData } from '@/lib/shared/types'

const ORDER_TYPE_LABELS: Record<string, string> = {
  DINE_IN: 'Dine-In',
  TAKEAWAY: 'Takeaway',
  DELIVERY: 'Delivery',
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: 'Cash',
  CARD: 'Card',
  BANK_TRANSFER: 'Bank Transfer',
  DIGITAL_WALLET: 'Digital Wallet',
}

function formatCurrency(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

function formatDate(date: Date): string {
  return date.toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function formatPercent(rate: number): string {
  return `${Math.round(rate * 100)}%`
}

const styles = {
  container: {
    width: '302px',
    fontFamily: "'Courier New', 'Lucida Console', monospace",
    fontSize: '12px',
    lineHeight: '1.4',
    color: '#000',
    padding: '8px 4px',
  } as const,
  center: {
    textAlign: 'center' as const,
  },
  bold: {
    fontWeight: 'bold' as const,
  },
  tenantName: {
    textAlign: 'center' as const,
    fontWeight: 'bold' as const,
    fontSize: '16px',
    marginBottom: '2px',
  },
  headerText: {
    textAlign: 'center' as const,
    fontSize: '11px',
    whiteSpace: 'pre-line' as const,
    marginBottom: '4px',
  },
  divider: {
    borderTop: '1px dashed #000',
    margin: '6px 0',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    lineHeight: '1.6',
  },
  label: {
    color: '#333',
  },
  value: {
    fontWeight: 'bold' as const,
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    lineHeight: '1.5',
  },
  itemVariant: {
    fontSize: '11px',
    paddingLeft: '16px',
    color: '#333',
  },
  itemNotes: {
    fontSize: '11px',
    paddingLeft: '16px',
    color: '#555',
    fontStyle: 'italic' as const,
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '16px',
    fontWeight: 'bold' as const,
    lineHeight: '1.8',
  },
  footerText: {
    textAlign: 'center' as const,
    fontSize: '11px',
    whiteSpace: 'pre-line' as const,
    marginTop: '4px',
  },
  itemsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    fontWeight: 'bold' as const,
    color: '#333',
  },
}

interface BillReceiptProps {
  data: BillReceiptData
}

export function BillReceipt({ data }: BillReceiptProps) {
  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.tenantName}>{data.tenantName}</div>
      {data.receiptHeader && (
        <div style={styles.headerText}>{data.receiptHeader}</div>
      )}

      <div style={styles.divider} />

      {/* Order Info */}
      <div style={styles.row}>
        <span style={styles.label}>Order:</span>
        <span style={styles.value}>{data.orderNumber}</span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Date:</span>
        <span style={styles.value}>{formatDate(data.createdAt)}</span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Type:</span>
        <span style={styles.value}>
          {ORDER_TYPE_LABELS[data.orderType] ?? data.orderType}
          {data.tableNumber ? `  Table: ${data.tableNumber}` : ''}
        </span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Cashier:</span>
        <span style={styles.value}>{data.createdBy}</span>
      </div>
      {data.customerName && (
        <div style={styles.row}>
          <span style={styles.label}>Customer:</span>
          <span style={styles.value}>{data.customerName}</span>
        </div>
      )}

      <div style={styles.divider} />

      {/* Items Header */}
      <div style={styles.itemsHeader}>
        <span>Item</span>
        <span>Qty&nbsp;&nbsp;&nbsp;Amt</span>
      </div>
      <div style={styles.divider} />

      {/* Items */}
      {data.items.map((item, i) => (
        <div key={i}>
          <div style={styles.itemRow}>
            <span>{item.productName}</span>
            <span style={{ whiteSpace: 'nowrap' }}>
              {item.quantity}&nbsp;&nbsp;&nbsp;{item.total.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
            </span>
          </div>
          {item.variantName && (
            <div style={styles.itemVariant}>{item.variantName}</div>
          )}
          {item.notes && (
            <div style={styles.itemNotes}>&gt;&gt; {item.notes}</div>
          )}
        </div>
      ))}

      <div style={styles.divider} />

      {/* Pricing */}
      <div style={styles.row}>
        <span>Subtotal:</span>
        <span>{data.subtotal.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
      </div>
      {data.taxAmount > 0 && (
        <div style={styles.row}>
          <span>Tax ({formatPercent(data.taxRate)}):</span>
          <span>{data.taxAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
        </div>
      )}
      {data.serviceCharge > 0 && (
        <div style={styles.row}>
          <span>Service ({formatPercent(data.serviceChargeRate)}):</span>
          <span>{data.serviceCharge.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
        </div>
      )}
      {data.discount > 0 && (
        <div style={styles.row}>
          <span>Discount:</span>
          <span>-{data.discount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
        </div>
      )}

      <div style={styles.divider} />

      {/* Total */}
      <div style={styles.totalRow}>
        <span>TOTAL:</span>
        <span>{formatCurrency(data.total, data.currency)}</span>
      </div>

      <div style={styles.divider} />

      {/* Payment */}
      {data.paymentMethod && (
        <>
          <div style={styles.row}>
            <span>Payment:</span>
            <span style={styles.value}>{PAYMENT_METHOD_LABELS[data.paymentMethod] ?? data.paymentMethod}</span>
          </div>
          <div style={styles.row}>
            <span>Status:</span>
            <span style={styles.value}>{data.paymentStatus}</span>
          </div>
          <div style={styles.divider} />
        </>
      )}

      {/* Footer */}
      {data.receiptFooter && (
        <div style={styles.footerText}>{data.receiptFooter}</div>
      )}
    </div>
  )
}
