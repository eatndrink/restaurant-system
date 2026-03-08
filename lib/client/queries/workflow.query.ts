import { useQuery } from '@tanstack/react-query'

import { workflowService } from '@/lib/client/services/workflow.service'

export const WORKFLOW_QUERY_KEYS = {
  all: ['workflow'] as const,
  config: () => [...WORKFLOW_QUERY_KEYS.all, 'config'] as const,
}

export function useWorkflowConfig(enabled = true) {
  return useQuery({
    queryKey: WORKFLOW_QUERY_KEYS.config(),
    queryFn: () => workflowService.getConfig(),
    enabled,
  })
}
