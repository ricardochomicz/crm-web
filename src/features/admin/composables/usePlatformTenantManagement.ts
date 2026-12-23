import { computed, ref } from 'vue'
import { adminApi, type PlatformTenant } from '../api'
import { errorMessage } from '@/lib/feedback'

export function usePlatformTenantManagement(updated: () => void) {
  const tenant = ref<PlatformTenant>()
  const action = ref('')
  const days = ref('30')
  const reason = ref('')
  const saving = ref(false)
  const error = ref('')
  const options = computed(() => {
    const current = tenant.value
    if (!current) return []
    const result: { value: string; label: string }[] = []
    if (current.status === 'ACTIVE') {
      if (current.subscription?.status === 'TRIALING') result.push({ value: 'trial', label: 'Prorrogar período de teste' })
      result.push({ value: 'SUSPENDED', label: 'Suspender empresa' })
    } else if (current.status === 'SUSPENDED') result.push({ value: 'ACTIVE', label: 'Reativar empresa' })
    return result
  })
  const canSave = computed(() => !saving.value && options.value.some(option => option.value === action.value) && reason.value.trim().length >= 10 && reason.value.trim().length <= 2000)
  function show(current: PlatformTenant) {
    tenant.value = current
    action.value = options.value[0]?.value ?? ''
    days.value = '30'
    reason.value = ''
    error.value = ''
  }
  function close() { if (!saving.value) tenant.value = undefined }
  async function confirm() {
    if (!tenant.value || !canSave.value) return
    saving.value = true
    error.value = ''
    try {
      if (action.value === 'trial') await adminApi.extendTrial(tenant.value.id, Number(days.value), reason.value.trim())
      else await adminApi.updateStatus(tenant.value.id, action.value, reason.value.trim())
      tenant.value = undefined
      updated()
    } catch (failure) {
      error.value = errorMessage(failure)
    } finally { saving.value = false }
  }
  return { tenant, action, days, reason, saving, error, options, canSave, show, close, confirm }
}
