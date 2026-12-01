import { onUnmounted, readonly, ref } from 'vue';

export function useNotification(duration = 4000) {
  const notification = ref(null);
  let timer;
  let nextId = 0;

  function dismiss() {
    clearTimeout(timer);
    timer = undefined;
    notification.value = null;
  }

  function notify(message) {
    clearTimeout(timer);
    notification.value = { id: ++nextId, message };
    timer = setTimeout(dismiss, duration);
  }

  onUnmounted(dismiss);

  return { notification: readonly(notification), notify, dismiss };
}
