<script setup>
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';

const props = defineProps({
  title: { type: String, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: '確認' },
  cancelLabel: { type: String, default: '取消' },
  busyLabel: { type: String, default: '處理中…' },
  busy: Boolean,
  danger: Boolean,
  showCancel: { type: Boolean, default: true },
});
const emit = defineEmits(['confirm', 'cancel']);
const dialog = ref(null);
const cancelButton = ref(null);
const confirmButton = ref(null);
const id = useId();
let previousFocus;

function focusAction() {
  if (!props.busy) (cancelButton.value ?? confirmButton.value)?.focus();
}

function cancel() {
  if (!props.busy) emit('cancel');
}

onMounted(() => {
  previousFocus = document.activeElement;
  dialog.value.showModal();
  focusAction();
});
watch(() => [props.busy, props.showCancel], focusAction, { flush: 'post' });
onBeforeUnmount(() => {
  dialog.value.close();
  if (previousFocus?.isConnected) previousFocus.focus();
});
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="confirm-dialog" :aria-labelledby="`${id}-title`"
      :aria-describedby="`${id}-message`" :aria-busy="busy" @cancel.prevent="cancel">
      <h2 :id="`${id}-title`">{{ title }}</h2>
      <p :id="`${id}-message`" class="dialog-message">{{ message }}</p>
      <p class="dialog-status" role="status">{{ busy ? busyLabel : '' }}</p>
      <div class="dialog-actions">
        <button v-if="showCancel" ref="cancelButton" type="button" class="dialog-cancel"
          :disabled="busy" autofocus @click="cancel">{{ cancelLabel }}</button>
        <button ref="confirmButton" type="button" class="dialog-confirm" :class="{ danger }"
          :disabled="busy" @click="!busy && emit('confirm')">{{ confirmLabel }}</button>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.confirm-dialog {
  width: min(440px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 24px;
  border: 0;
  border-radius: 12px;
  color: #333;
  box-shadow: 0 16px 48px #0003;
}
.confirm-dialog::backdrop { background: #0008; }
h2 { font-size: 22px; }
.dialog-message { margin-top: 16px; line-height: 1.6; overflow-wrap: anywhere; }
.dialog-status { margin-top: 12px; color: #555; }
.dialog-status:empty { display: none; }
.dialog-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 12px; margin-top: 24px; }
button { min-height: 44px; padding: 10px 18px; border: 1px solid #bbb; border-radius: 6px; font: inherit; cursor: pointer; }
.dialog-cancel { background: #fff; color: #333; }
.dialog-confirm { border-color: #287c32; background: #287c32; color: #fff; }
.dialog-confirm.danger { border-color: #bd3030; background: #bd3030; }
button:disabled { opacity: 0.6; cursor: wait; }
button:focus-visible { outline: 3px solid #2864b4; outline-offset: 3px; }
</style>
