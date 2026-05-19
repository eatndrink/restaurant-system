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

const THERMAL_FONT_STACK = "'Arial Narrow', Arial, 'Helvetica Neue', Helvetica, sans-serif"

const styles = {
  container: {
    width: '302px',
    fontFamily: THERMAL_FONT_STACK,
    fontSize: '12px',
    lineHeight: '1.3',
    color: '#000',
    fontWeight: 600,
    padding: '0 4px 4px',
  } as const,
  tenantName: {
    textAlign: 'center' as const,
    fontWeight: 800,
    fontSize: '17px',
    lineHeight: '1.2',
    marginBottom: '2px',
  },
  headerText: {
    textAlign: 'center' as const,
    fontSize: '11px',
    fontWeight: 600,
    lineHeight: '1.25',
    whiteSpace: 'pre-line' as const,
    marginBottom: '4px',
  },
  divider: {
    borderTop: '1px dashed #000',
    margin: '4px 0',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '6px',
    fontSize: '12px',
    lineHeight: '1.35',
  },
  label: {
    color: '#000',
    fontWeight: 600,
  },
  value: {
    color: '#000',
    fontWeight: 700,
    textAlign: 'right' as const,
  },
  multilineValue: {
    color: '#000',
    fontWeight: 700,
    textAlign: 'right' as const,
    whiteSpace: 'pre-line' as const,
    wordBreak: 'break-word' as const,
    maxWidth: '180px',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '4px',
    fontSize: '12px',
    lineHeight: '1.25',
    fontWeight: 700,
  },
  itemName: {
    flex: 1,
    color: '#000',
    fontSize: '11px',
    lineHeight: '1.2',
  },
  itemQty: {
    width: '24px',
    color: '#000',
    fontWeight: 700,
    textAlign: 'right' as const,
    flexShrink: 0,
  },
  itemAmt: {
    width: '50px',
    color: '#000',
    fontWeight: 700,
    textAlign: 'right' as const,
    flexShrink: 0,
  },
  itemVariant: {
    fontSize: '11px',
    fontWeight: 600,
    paddingLeft: '12px',
    color: '#000',
  },
  itemNotes: {
    fontSize: '11px',
    fontWeight: 600,
    paddingLeft: '12px',
    color: '#000',
    fontStyle: 'italic' as const,
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '6px',
    fontSize: '16px',
    fontWeight: 800,
    lineHeight: '1.35',
  },
  footerText: {
    textAlign: 'center' as const,
    fontSize: '11px',
    fontWeight: 600,
    whiteSpace: 'pre-line' as const,
    marginTop: '4px',
  },
  itemsHeader: {
    display: 'flex',
    gap: '4px',
    fontSize: '11px',
    fontWeight: 700,
    color: '#000',
  },
  itemsHeaderName: {
    flex: 1,
  },
  itemsHeaderQty: {
    width: '24px',
    textAlign: 'right' as const,
    flexShrink: 0,
  },
  itemsHeaderAmt: {
    width: '50px',
    textAlign: 'right' as const,
    flexShrink: 0,
  },
}

interface BillReceiptProps {
  data: BillReceiptData
}

export function BillReceipt({ data }: BillReceiptProps) {
  const receiptHeader = data.receiptHeader?.trim() || null
  const receiptFooter = data.receiptFooter?.trim() || null
  const isDelivery = data.orderType === 'DELIVERY'

  return (
    <div style={styles.container}>
      {/* Header */}
      {data.receiptLogoUrl && (
        <div style={{ textAlign: 'center', marginBottom: '4px' }}>
          <img
            src={data.receiptLogoUrl}
            alt="Logo"
            style={{
              maxWidth: '100px',
              maxHeight: '80px',
              objectFit: 'contain',
              display: 'inline-block',
            }}
          />
        </div>
      )}
      <div style={styles.tenantName}>{data.tenantName}</div>
      {receiptHeader && (
        <div style={styles.headerText}>{receiptHeader}</div>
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
      {isDelivery && data.customerPhone && (
        <div style={styles.row}>
          <span style={styles.label}>Phone:</span>
          <span style={styles.value}>{data.customerPhone}</span>
        </div>
      )}
      {isDelivery && data.customerAddress && (
        <div style={styles.row}>
          <span style={styles.label}>Address:</span>
          <span style={styles.multilineValue}>{data.customerAddress}</span>
        </div>
      )}

      <div style={styles.divider} />

      {/* Items Header */}
      <div style={styles.itemsHeader}>
        <span style={styles.itemsHeaderName}>Item</span>
        <span style={styles.itemsHeaderQty}>Qty</span>
        <span style={styles.itemsHeaderAmt}>Amt</span>
      </div>
      <div style={styles.divider} />

      {/* Items */}
      {data.items.map((item, i) => (
        <div key={i}>
          <div style={styles.itemRow}>
            <span style={styles.itemName}>{item.productName} {item?.variantName}</span>
            <span style={styles.itemQty}>{item.quantity}</span>
            <span style={styles.itemAmt}>
              {item.total.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
            </span>
          </div>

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
      {data.deliveryCharge > 0 && (
        <div style={styles.row}>
          <span>Delivery:</span>
          <span>{data.deliveryCharge.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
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
      {receiptFooter && (
        <div style={styles.footerText}>{receiptFooter}</div>
      )}
    </div>
  )
}
