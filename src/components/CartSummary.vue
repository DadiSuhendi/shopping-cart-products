<script setup>
defineProps({
  totalQuantity: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
});
</script>

<template>
  <dl class="cart-summary">
    <div class="summary-row">
      <dt>商品總數</dt>
      <dd><span id="totalQuantity">{{ totalQuantity }}</span> 件</dd>
    </div>
    <div class="summary-row total-price">
      <dt>總計</dt>
      <dd>NT$ <span id="totalPrice">{{ totalPrice }}</span></dd>
    </div>
  </dl>
</template>

<style scoped>
.cart-summary { display: grid; gap: 12px; }
.summary-row { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; }
dt { flex-shrink: 0; }
dd { margin: 0; text-align: right; overflow-wrap: anywhere; min-width: 0; }
</style>
