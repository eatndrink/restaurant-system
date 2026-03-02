import type { KotData } from '@/lib/shared/types'

const ORDER_TYPE_LABELS: Record<string, string> = {
  DINE_IN: 'Dine-In',
  TAKEAWAY: 'Takeaway',
  DELIVERY: 'Delivery',
}

function formatTime(date: Date): string {
  return date.toLocaleString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

const styles = {
  container: {
    width: '302px',
    fontFamily: "'Courier New', 'Lucida Console', monospace",
    fontSize: '14px',
    lineHeight: '1.5',
    color: '#000',
    padding: '8px 4px',
  } as const,
  title: {
    textAlign: 'center' as const,
    fontWeight: 'bold' as const,
    fontSize: '18px',
    letterSpacing: '1px',
    padding: '4px 0',
  },
  divider: {
    borderTop: '1px dashed #000',
    margin: '6px 0',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    lineHeight: '1.6',
  },
  label: {
    color: '#333',
  },
  value: {
    fontWeight: 'bold' as const,
  },
  itemsHeader: {
    display: 'flex',
    fontSize: '13px',
    fontWeight: 'bold' as const,
    color: '#333',
    gap: '12px',
  },
  itemRow: {
    display: 'flex',
    fontSize: '15px',
    fontWeight: 'bold' as const,
    lineHeight: '1.6',
    gap: '12px',
  },
  itemQty: {
    width: '30px',
    textAlign: 'right' as const,
    flexShrink: 0,
  },
  itemName: {
    flex: 1,
  },
  itemNotes: {
    fontSize: '14px',
    paddingLeft: '42px',
    fontWeight: 'bold' as const,
    fontStyle: 'italic' as const,
  },
  footer: {
    textAlign: 'center' as const,
    fontWeight: 'bold' as const,
    fontSize: '16px',
    letterSpacing: '1px',
    padding: '6px 0',
  },
}

interface KotTicketProps {
  data: KotData
}

export function KotTicket({ data }: KotTicketProps) {
  return (
    <div style={styles.container}>
      {/* Title */}
      <div style={styles.title}>*** KITCHEN ORDER ***</div>

      <div style={styles.divider} />

      {/* Order Info */}
      <div style={styles.row}>
        <span style={styles.label}>Order:</span>
        <span style={styles.value}>{data.orderNumber}</span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>
          {data.tableNumber ? `Table: ${data.tableNumber}` : ORDER_TYPE_LABELS[data.orderType] ?? data.orderType}
        </span>
        <span style={styles.value}>
          {data.tableNumber ? ORDER_TYPE_LABELS[data.orderType] ?? data.orderType : ''}
        </span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Time:</span>
        <span style={styles.value}>{formatTime(data.createdAt)}</span>
      </div>
      <div style={styles.row}>
        <span style={styles.label}>Waiter:</span>
        <span style={styles.value}>{data.createdBy}</span>
      </div>

      <div style={styles.divider} />

      {/* Items Header */}
      <div style={styles.itemsHeader}>
        <span style={styles.itemQty}>Qty</span>
        <span style={styles.itemName}>Item</span>
      </div>

      <div style={styles.divider} />

      {/* Items */}
      {data.items.map((item, i) => (
        <div key={i}>
          <div style={styles.itemRow}>
            <span style={styles.itemQty}>{item.quantity}</span>
            <span style={styles.itemName}>
              {item.productName}
              {item.variantName ? ` (${item.variantName})` : ''}
            </span>
          </div>
          {item.notes && (
            <div style={styles.itemNotes}>&gt;&gt; {item.notes}</div>
          )}
        </div>
      ))}

      <div style={styles.divider} />

      {/* Footer */}
      <div style={styles.footer}>
        {data.isReprint ? '** REPRINT **' : '** NEW ORDER **'}
      </div>
    </div>
  )
}
