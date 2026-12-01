<script setup>
import { ref, useId } from 'vue';

const query = defineModel({ type: String, required: true });
defineProps({
  label: { type: String, default: '搜尋' },
  placeholder: { type: String, default: '' },
  clearLabel: { type: String, default: '清除搜尋' },
});
const input = ref(null);
const inputId = useId();

function clear() {
  query.value = '';
  input.value?.focus();
}

function onEscape(event) {
  // Escape may cancel an IME candidate selection instead of the search.
  if (event.isComposing) return;
  event.preventDefault();
  clear();
}
</script>

<template>
  <div class="search-field" role="search" :aria-label="label">
    <label :for="inputId" class="search-label">{{ label }}</label>
    <div class="search-controls">
      <input :id="inputId" ref="input" v-model="query" type="search" class="search-input"
        :placeholder="placeholder" @keydown.esc="onEscape" />
      <button v-if="query" type="button" class="search-clear" :aria-label="clearLabel"
        @click="clear">{{ clearLabel }}</button>
    </div>
  </div>
</template>

<style scoped>
.search-field { margin-bottom: 16px; }
.search-label { display: block; margin-bottom: 8px; font-weight: bold; color: #333; }
.search-controls { display: flex; flex-wrap: wrap; gap: 8px; }
.search-input {
  flex: 1 1 200px;
  min-width: 0;
  padding: 12px;
  border: 1px solid #aaa;
  border-radius: 6px;
  font: inherit;
}
.search-clear {
  min-height: 44px;
  padding: 10px 14px;
  border: 1px solid #aaa;
  border-radius: 6px;
  background: #fff;
  color: #333;
  font: inherit;
  cursor: pointer;
}
.search-clear:hover { background: #f0f0f0; }
.search-input:focus-visible, .search-clear:focus-visible { outline: 3px solid #2864b4; outline-offset: 2px; }
</style>
