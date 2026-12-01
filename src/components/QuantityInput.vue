<script setup>
import { nextTick, ref, watch } from 'vue';

const quantity = defineModel({ type: Number, required: true });
const props = defineProps({
  min: { type: Number, default: 0 },
  max: { type: Number, default: Number.MAX_SAFE_INTEGER },
  step: { type: Number, default: 1, validator: (value) => Number.isSafeInteger(value) && value > 0 },
  label: { type: String, default: 'Quantity' },
});

// A draft lets users clear the field while typing without removing the cart item.
const draft = ref(String(quantity.value));
watch(quantity, (value) => { draft.value = String(value); });

function parsedDraft() {
  if (String(draft.value).trim() === '') return null;
  const value = Number(draft.value);
  return Number.isSafeInteger(value) && value >= props.min && value <= props.max ? value : null;
}

function commit() {
  const value = parsedDraft();
  if (value !== null) publish(value);
  else draft.value = String(quantity.value);
}

function publish(value) {
  draft.value = String(value);
  quantity.value = value;
  // A parent may defer a change until confirmation (for example, removal at 0).
  nextTick(() => { draft.value = String(quantity.value); });
}

function adjust(direction) {
  const current = parsedDraft() ?? quantity.value;
  const next = Math.min(props.max, Math.max(props.min, current + direction * props.step));
  publish(next);
}
</script>

<template>
  <div class="quantity-controls" role="group" :aria-label="label">
    <button type="button" class="quantity-btn" :aria-label="`${label}: −`"
      :disabled="quantity <= min" @click="adjust(-1)">−</button>
    <input v-model="draft" class="quantity-input" type="number" inputmode="numeric"
      :min="min" :max="max" :step="step" :aria-label="label"
      @change="commit" @blur="commit" @keydown.enter.prevent="commit"
      @keydown.esc.prevent="draft = String(quantity)" />
    <button type="button" class="quantity-btn" :aria-label="`${label}: +`"
      :disabled="quantity >= max" @click="adjust(1)">+</button>
  </div>
</template>

<style scoped>
.quantity-input { width: 5rem; margin: 0 8px; padding: 4px; text-align: center; font: inherit; border: 1px solid #bbb; border-radius: 4px; }
.quantity-btn:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
