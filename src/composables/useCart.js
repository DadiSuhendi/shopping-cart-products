import { computed, readonly, ref } from 'vue';

export function useCart() {
  const items = ref([]);
  const totalQuantity = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0));
  const totalPrice = computed(() => items.value.reduce((sum, item) => sum + item.product.price * item.quantity, 0));

  function setQuantity(productId, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 0) return;
    const item = items.value.find((entry) => entry.product.id === productId);
    if (!item) return;
    if (quantity === 0) {
      items.value = items.value.filter((entry) => entry.product.id !== productId);
    } else {
      item.quantity = quantity;
    }
  }

  function addItem(product) {
    const existing = items.value.find((entry) => entry.product.id === product.id);
    if (existing) setQuantity(product.id, existing.quantity + 1);
    else items.value.push({ product, quantity: 1 });
  }

  function clearCart() {
    items.value = [];
  }

  return { items: readonly(items), totalQuantity, totalPrice, addItem, setQuantity, clearCart };
}
