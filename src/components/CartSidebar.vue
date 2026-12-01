<script setup>
import CartItem from './CartItem.vue';
import CartSummary from './CartSummary.vue';

defineProps({
  open: Boolean,
  items: { type: Array, required: true },
  totalQuantity: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
});
defineEmits(['close', 'checkout', 'update-quantity', 'remove']);
</script>

<template>
  <aside id="cartSidebar" class="cart-sidebar" :class="{ open }" :inert="!open" aria-labelledby="cartHeading">
    <div class="cart-header">
      <h2 id="cartHeading">購物車</h2>
      <button type="button" class="close-cart" aria-label="關閉購物車" @click="$emit('close')">×</button>
    </div>
    <div id="cartItems">
      <p v-if="!items.length" class="empty-cart">購物車是空的</p>
      <CartItem v-for="item in items" :key="item.product.id" :item="item"
        @remove="$emit('remove', $event)"
        @update-quantity="(id, quantity) => $emit('update-quantity', id, quantity)" />
    </div>
    <div class="cart-total">
      <CartSummary :total-quantity="totalQuantity" :total-price="totalPrice" />
      <button type="button" class="checkout-btn" :disabled="!items.length" @click="$emit('checkout')">結帳</button>
    </div>
  </aside>
</template>

<style scoped>
.empty-cart { text-align: center; color: #999; margin-top: 50px; }
.checkout-btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
