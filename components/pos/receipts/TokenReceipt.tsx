import type { TokenReceiptData } from '@/lib/shared/types'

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
    fontSize: '12px',
    lineHeight: '1.3',
    color: '#000',
    fontWeight: 600,
    padding: '0 4px 4px',
    textAlign: 'center' as const,
  },
  tenantName: {
    fontWeight: 800,
    fontSize: '15px',
    lineHeight: '1.2',
    marginBottom: '4px',
  },
  tokenLabel: {
    fontSize: '12px',
    fontWeight: 600,
    marginBottom: '0px',
    letterSpacing: '1px',
    textTransform: 'uppercase' as const,
  },
  tokenNumber: {
    fontSize: '64px',
    fontWeight: 900,
    lineHeight: '1.1',
    marginBottom: '4px',
  },
  orderType: {
    fontSize: '14px',
    fontWeight: 700,
    marginBottom: '4px',
  },
  divider: {
    borderTop: '1px dashed #000',
    margin: '4px 0',
  },
  waitTime: {
    fontSize: '14px',
    fontWeight: 700,
    marginBottom: '2px',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    fontWeight: 600,
    lineHeight: '1.3',
    textAlign: 'left' as const,
  },
  itemName: {
    flex: 1,
  },
  itemQty: {
    width: '30px',
    textAlign: 'right' as const,
    flexShrink: 0,
  },
  timestamp: {
    fontSize: '11px',
    fontWeight: 600,
    marginTop: '4px',
  },
}

interface TokenReceiptProps {
  data: TokenReceiptData
}

export function TokenReceipt({ data }: TokenReceiptProps) {
  return (
    <div style={styles.container}>
      <div style={styles.tenantName}>{data.tenantName}</div>

      <div style={styles.divider} />

      <div style={styles.tokenLabel}>Your Token</div>
      <div style={styles.tokenNumber}>{data.tokenNumber}</div>

      <div style={styles.orderType}>
        {ORDER_TYPE_LABELS[data.orderType] ?? data.orderType}
      </div>

      {data.estimatedWaitMinutes !== null && (
        <div style={styles.waitTime}>
          Est. Wait: ~{data.estimatedWaitMinutes} min
        </div>
      )}

      <div style={styles.divider} />

      {data.items.map((item, i) => (
        <div key={i} style={styles.itemRow}>
          <span style={styles.itemName}>
            {item.productName}
            {item.variantName ? ` (${item.variantName})` : ''}
          </span>
          <span style={styles.itemQty}>x{item.quantity}</span>
        </div>
      ))}

      <div style={styles.divider} />

      <div style={styles.timestamp}>{formatTime(data.createdAt)}</div>
    </div>
  )
}
