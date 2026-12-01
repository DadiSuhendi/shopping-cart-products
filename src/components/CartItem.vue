<script setup>
import QuantityInput from './QuantityInput.vue';

defineProps({ item: { type: Object, required: true } });
defineEmits(['update-quantity', 'remove']);
</script>

<template>
  <div class="cart-item">
    <div class="cart-item-image">圖片</div>
    <div class="cart-item-details">
      <div class="cart-item-title">{{ item.product.name }}</div>
      <div class="cart-item-price">NT$ {{ item.product.price }}</div>
      <QuantityInput :model-value="item.quantity" :label="`${item.product.name} 數量`"
        @update:model-value="$emit('update-quantity', item.product.id, $event)" />
      <button type="button" class="remove-item" :aria-label="`移除 ${item.product.name}`"
        @click="$emit('remove', item.product.id)">移除</button>
    </div>
  </div>
</template>

<style scoped>
.remove-item { margin-top: 8px; padding: 6px 10px; border: 1px solid #bd3030; border-radius: 4px; background: #fff; color: #bd3030; font-size: 14px; cursor: pointer; }
</style>
