<script setup>
defineProps({ product: { type: Object, required: true } });
defineEmits(['add']);
</script>

<template>
  <article class="product-card">
    <div class="product-image">圖片載入中...</div>
    <div class="product-title">{{ product.name }}</div>
    <div class="product-price">NT$ {{ product.price }}</div>
    <button type="button" class="add-to-cart-btn" @click="$emit('add', product)">加入購物車</button>
  </article>
</template>
