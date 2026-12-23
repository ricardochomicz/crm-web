<script setup lang="ts">
import SearchSelect from '@/components/ui/SearchSelect.vue'
import { usePlatformTenantManagement } from '../composables/usePlatformTenantManagement'
import type { PlatformTenant } from '../api'
const emit = defineEmits<{ updated: [] }>()
const { tenant, action, days, reason, saving, error, options, canSave, show, close, confirm } = usePlatformTenantManagement(() => emit('updated'))
const periods = [7, 15, 30, 60, 90].map(value => ({ value: String(value), label: value + ' dias' }))
function dateLabel(value?: string | null) {
  return value ? new Date(value).toLocaleString('pt-BR') : 'Não informado'
}
defineExpose({ show: (current: PlatformTenant) => show(current) })
</script>

<template>
  <Teleport to="body">
    <div v-if="tenant" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" @click.self="close" @keydown.esc="close">
      <section role="dialog" aria-modal="true" aria-labelledby="tenant-management-title" class="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <h2 id="tenant-management-title" class="text-xl font-semibold">Gerenciar empresa</h2>
        <p class="mt-2 text-sm text-slate-500">{{ tenant.name }}</p>
        <div class="mt-4 rounded-xl bg-stone-50 p-4 text-sm">
          <p>Plano: {{ tenant.subscription?.plan_name ?? 'Sem assinatura' }}</p>
          <p>Vencimento do teste: {{ dateLabel(tenant.subscription?.trial_ends_at) }}</p>
          <p>Alterações: {{ tenant.status === 'ACTIVE' && tenant.subscription?.allows_operational_writes ? 'Permitidas' : 'Bloqueadas' }}</p>
        </div>
        <form class="mt-5 space-y-4" @submit.prevent="confirm">
          <label v-if="options.length" class="block text-sm font-medium">Ação administrativa
            <SearchSelect v-model="action" :options="options" :disabled="saving" />
          </label>
          <p v-else class="text-sm text-slate-500">Não há ações disponíveis para esta situação.</p>
          <label v-if="action === 'trial'" class="block text-sm font-medium">Prorrogar por
            <SearchSelect v-model="days" :options="periods" :disabled="saving" />
          </label>
          <label v-if="options.length" class="block text-sm font-medium">Justificativa (mínimo de 10 caracteres)
            <textarea v-model="reason" class="field mt-2 w-full" rows="3" maxlength="2000" :disabled="saving" required />
          </label>
          <p v-if="error" role="alert" class="text-sm text-rose-700">{{ error }}</p>
          <div class="flex justify-end gap-3">
            <button type="button" class="rounded-xl border border-stone-300 px-4 py-2 text-sm" :disabled="saving" @click="close">Fechar</button>
            <button type="submit" class="rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" :disabled="!canSave">{{ saving ? 'Salvando…' : 'Confirmar' }}</button>
          </div>
        </form>
      </section>
    </div>
  </Teleport>
</template>
