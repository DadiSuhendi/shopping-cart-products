<script setup>
import QuantityInput from './QuantityInput.vue';

defineProps({ item: { type: Object, required: true } });
defineEmits(['update-quantity']);
</script>

<template>
  <div class="cart-item">
    <div class="cart-item-image">圖片</div>
    <div class="cart-item-details">
      <div class="cart-item-title">{{ item.product.name }}</div>
      <div class="cart-item-price">NT$ {{ item.product.price }}</div>
      <QuantityInput :model-value="item.quantity" :label="`${item.product.name} 數量`"
        @update:model-value="$emit('update-quantity', item.product.id, $event)" />
    </div>
  </div>
</template>
