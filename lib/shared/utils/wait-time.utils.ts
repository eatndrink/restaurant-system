export interface WaitTimeConfig {
  defaultPrepTime: number
  queueIncrement: number
  maxQueueAdd: number
  maxWaitTime: number
}

const DEFAULT_CONFIG: WaitTimeConfig = {
  defaultPrepTime: 15,
  queueIncrement: 3,
  maxQueueAdd: 30,
  maxWaitTime: 45,
}

export function calculateEstimatedPrepTime(
  itemPrepTimes: number[],
  ordersAhead: number,
  config: Partial<WaitTimeConfig> = {},
): number {
  const { defaultPrepTime, queueIncrement, maxQueueAdd, maxWaitTime } = {
    ...DEFAULT_CONFIG,
    ...config,
  }

  const prepTimes = itemPrepTimes.length > 0
    ? itemPrepTimes.map((t) => t ?? defaultPrepTime)
    : [defaultPrepTime]

  const baseTime = Math.max(...prepTimes)
  const queueOverhead = Math.min(ordersAhead * queueIncrement, maxQueueAdd)
  const estimatedTime = Math.min(baseTime + queueOverhead, maxWaitTime)

  return estimatedTime
}
