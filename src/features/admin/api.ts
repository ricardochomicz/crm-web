import { mutate, request } from '@/lib/http'
import type { Page } from '@/features/tenants/types'
export interface PlatformTenant {
  id: string
  name: string
  type: string
  status: string
  users_count: number
  subscription: {
    plan_name: string | null
    status: string
    trial_ends_at?: string | null
    allows_operational_writes: boolean
  } | null
}
export const adminApi = {
  extendTrial: (id: string, days: number, reason: string) => mutate(`/api/v1/admin/tenants/${id}/trial`, { days, reason }, 'PATCH'),
  updateStatus: (id: string, status: string, reason: string) => mutate(`/api/v1/admin/tenants/${id}/status`, { status, reason }, 'PATCH'),
  tenants: (page: number, name: string, status: string) => {
    const query = new URLSearchParams({ page: String(page), per_page: '20' })
    if (name.trim()) query.set('name', name.trim())
    if (status) query.set('status', status)
    return request<Page<PlatformTenant> & { meta?: Omit<Page<PlatformTenant>, 'data'> }>(`/api/v1/admin/tenants?${query}`).then(response => ({ ...response, ...response.meta }))
  },
}
