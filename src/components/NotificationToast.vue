<script setup>
defineProps({
  notification: { type: Object, default: null },
  closeLabel: { type: String, default: '關閉通知' },
});
defineEmits(['dismiss']);
</script>

<template>
  <Teleport to="body">
    <div class="notification-region" role="status" aria-live="polite" aria-atomic="true">
      <div v-if="notification" :key="notification.id" class="notification-toast">
        <span class="notification-icon" aria-hidden="true">✓</span>
        <p class="notification-message">{{ notification.message }}</p>
        <button type="button" class="notification-close" :aria-label="closeLabel"
          @click="$emit('dismiss')">×</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.notification-region {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 1100;
  width: min(420px, calc(100% - 40px));
  pointer-events: none;
}
.notification-toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid #287c32;
  border-radius: 8px;
  background: #f0faf1;
  color: #205c28;
  box-shadow: 0 4px 16px #0002;
  pointer-events: auto;
}
.notification-icon { font-size: 22px; }
.notification-message { flex: 1; min-width: 0; line-height: 1.5; overflow-wrap: anywhere; }
.notification-close {
  flex: 0 0 44px;
  height: 44px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font-size: 24px;
  cursor: pointer;
}
.notification-close:hover { background: #dceddf; }
.notification-close:focus-visible { outline: 3px solid #2864b4; outline-offset: 2px; }
</style>
