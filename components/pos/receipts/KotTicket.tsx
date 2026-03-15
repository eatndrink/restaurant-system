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

const THERMAL_FONT_STACK = "'Arial Narrow', Arial, 'Helvetica Neue', Helvetica, sans-serif"

const styles = {
  container: {
    width: '302px',
    fontFamily: THERMAL_FONT_STACK,
    fontSize: '13px',
    lineHeight: '1.3',
    color: '#000',
    fontWeight: 600,
    padding: '0 4px 4px',
  } as const,
  title: {
    textAlign: 'center' as const,
    fontWeight: 800,
    fontSize: '17px',
    letterSpacing: '0.2px',
    padding: '0 0 2px',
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
    fontSize: '13px',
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
  itemsHeader: {
    display: 'flex',
    fontSize: '12px',
    fontWeight: 700,
    color: '#000',
    gap: '8px',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'flex-start',
    fontSize: '14px',
    fontWeight: 700,
    lineHeight: '1.25',
    gap: '8px',
  },
  itemQty: {
    width: '34px',
    textAlign: 'right' as const,
    flexShrink: 0,
  },
  itemName: {
    flex: 1,
    color: '#000',
    fontSize: '13px',
    lineHeight: '1.2',
  },
  itemNotes: {
    fontSize: '12px',
    paddingLeft: '42px',
    fontWeight: 600,
    color: '#000',
    fontStyle: 'italic' as const,
  },
  footer: {
    textAlign: 'center' as const,
    fontWeight: 800,
    fontSize: '15px',
    letterSpacing: '0.2px',
    padding: '4px 0 0',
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

      <div style={styles.divider} />

      {/* Items Header */}
      <div style={styles.itemsHeader}>
        <span style={styles.itemQty}>Qty</span>
        <span style={styles.itemName}>SKU</span>
      </div>

      <div style={styles.divider} />

      {/* Items */}
      {data.items.map((item, i) => (
        <div key={i}>
          <div style={styles.itemRow}>
            <span style={styles.itemQty}>{item.quantity}</span>
            <span style={styles.itemName}>{item.sku ?? 'NO SKU'}</span>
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
