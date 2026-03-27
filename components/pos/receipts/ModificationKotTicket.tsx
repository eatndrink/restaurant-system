import type { ModificationKotData, ModificationKotItem } from '@/lib/shared/types'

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
  sectionHeader: {
    fontSize: '14px',
    fontWeight: 800,
    color: '#000',
    padding: '2px 0',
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

function ItemList({ items }: { items: ModificationKotItem[] }) {
  return (
    <>
      {items.map((item, i) => (
        <div key={i}>
          <div style={styles.itemRow}>
            <span style={styles.itemQty}>{item.quantity}</span>
            <span style={styles.itemName}>{item.sku ?? item.productName}</span>
          </div>
          {item.notes && (
            <div style={styles.itemNotes}>&gt;&gt; {item.notes}</div>
          )}
        </div>
      ))}
    </>
  )
}

interface ModificationKotTicketProps {
  data: ModificationKotData
}

export function ModificationKotTicket({ data }: ModificationKotTicketProps) {
  return (
    <div style={styles.container}>
      <div style={styles.title}>*** ORDER MODIFICATION ***</div>

      <div style={styles.divider} />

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
        <span style={styles.value}>{formatTime(data.modifiedAt)}</span>
      </div>

      <div style={styles.divider} />

      {data.additions.length > 0 && (
        <>
          <div style={styles.sectionHeader}>&gt;&gt;&gt; ADD:</div>
          <ItemList items={data.additions} />
          <div style={styles.divider} />
        </>
      )}

      {data.cancellations.length > 0 && (
        <>
          <div style={styles.sectionHeader}>&gt;&gt;&gt; CANCEL:</div>
          <ItemList items={data.cancellations} />
          <div style={styles.divider} />
        </>
      )}

      <div style={styles.footer}>** MODIFICATION **</div>
    </div>
  )
}
