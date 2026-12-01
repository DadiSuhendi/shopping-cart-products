import { computed, readonly, ref } from 'vue';

export function useCart() {
  const items = ref([]);
  const totalQuantity = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0));
  const totalPrice = computed(() => items.value.reduce((sum, item) => sum + item.product.price * item.quantity, 0));

  function setQuantity(productId, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 0) return false;
    const item = items.value.find((entry) => entry.product.id === productId);
    if (!item) return false;
    if (quantity === 0) {
      items.value = items.value.filter((entry) => entry.product.id !== productId);
    } else {
      item.quantity = quantity;
    }
    return true;
  }

  function addItem(product) {
    const existing = items.value.find((entry) => entry.product.id === product.id);
    if (existing) return setQuantity(product.id, existing.quantity + 1);
    items.value.push({ product, quantity: 1 });
    return true;
  }

  function clearCart() {
    items.value = [];
  }

  return { items: readonly(items), totalQuantity, totalPrice, addItem, setQuantity, clearCart };
}
