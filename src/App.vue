<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import ProductCard from './components/ProductCard.vue';
import CartSidebar from './components/CartSidebar.vue';
import { products } from './data/products';
import { useCart } from './composables/useCart';

const { items, totalQuantity, totalPrice, addItem, setQuantity, clearCart } = useCart();
const cartOpen = ref(false);
const isLoading = ref(true);
let loadingTimer;
let checkoutTimer;

function closeOutside(event) {
  if (!event.target.closest('.cart-sidebar, .cart-icon')) cartOpen.value = false;
}

// Preserve the demo checkout until the checkout-dialog feature is requested.
function checkout() {
  if (!items.value.length) return window.alert('購物車是空的！');
  if (checkoutTimer) return;
  checkoutTimer = setTimeout(() => {
    window.alert('結帳成功！感謝您的購買。');
    clearCart();
    cartOpen.value = false;
    checkoutTimer = undefined;
  }, 2000);
}

onMounted(() => {
  loadingTimer = setTimeout(() => { isLoading.value = false; }, 1500);
  document.addEventListener('click', closeOutside);
});
onUnmounted(() => {
  clearTimeout(loadingTimer);
  clearTimeout(checkoutTimer);
  document.removeEventListener('click', closeOutside);
});
</script>

<template>
  <main class="container">
    <header class="header">
      <h1>精品商店</h1>
      <button type="button" class="cart-icon" :aria-expanded="cartOpen" aria-controls="cartSidebar"
        @click="cartOpen = !cartOpen">
        🛒 購物車
        <span id="cartCount" class="cart-count">{{ totalQuantity }}</span>
      </button>
    </header>
    <div v-if="isLoading" class="loading" style="display: block">載入中...</div>
    <div v-else id="productsGrid" class="products-grid">
      <ProductCard v-for="product in products" :key="product.id" :product="product" @add="addItem" />
    </div>
  </main>
  <CartSidebar :open="cartOpen" :items="items" :total-price="totalPrice"
    @close="cartOpen = false" @update-quantity="setQuantity" @checkout="checkout" />
</template>

<style scoped>
.cart-icon { font: inherit; color: inherit; border: 0; }
</style>
