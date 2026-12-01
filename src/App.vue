<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import ProductCard from './components/ProductCard.vue';
import CartSidebar from './components/CartSidebar.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';
import NotificationToast from './components/NotificationToast.vue';
import SearchInput from './components/SearchInput.vue';
import { products } from './data/products';
import { useCart } from './composables/useCart';
import { useNotification } from './composables/useNotification';
import { useDebouncedSearch } from './composables/useDebouncedSearch';

const { items, totalQuantity, totalPrice, addItem, setQuantity, clearCart } = useCart();
const { notification, notify, dismiss: dismissNotification } = useNotification();
const cartOpen = ref(false);
const isLoading = ref(true);
const pendingDialog = ref(null);
const isCheckingOut = ref(false);
const cartButton = ref(null);
const searchQuery = ref('');
const debouncedSearchQuery = useDebouncedSearch(searchQuery, 300);
const filteredProducts = computed(() => {
  const keyword = debouncedSearchQuery.value.trim().toLowerCase();
  return products.filter((product) => product.name.toLowerCase().includes(keyword));
});
let loadingTimer;
let checkoutTimer;

function closeOutside(event) {
  if (pendingDialog.value || event.target.closest('dialog')) return;
  if (!event.target.closest('.cart-sidebar, .cart-icon, .notification-region')) cartOpen.value = false;
}

const dialogContent = computed(() => {
  const action = pendingDialog.value;
  if (action?.type === 'remove') return {
    title: '移除商品',
    message: `確定要從購物車移除「${action.productName}」嗎？`,
    confirmLabel: '確認移除',
  };
  if (action?.type === 'success') return {
    title: '結帳成功',
    message: '感謝您的購買。',
    confirmLabel: '完成',
  };
  return {
    title: '確認結帳',
    message: `總計 NT$ ${totalPrice.value}，確定要結帳嗎？`,
    confirmLabel: '確認結帳',
  };
});

function requestRemoval(productId) {
  if (pendingDialog.value) return;
  const item = items.value.find((entry) => entry.product.id === productId);
  if (item) pendingDialog.value = { type: 'remove', productId, productName: item.product.name };
}

function updateQuantity(productId, quantity) {
  if (pendingDialog.value) return;
  if (quantity === 0) requestRemoval(productId);
  else setQuantity(productId, quantity);
}

function addProduct(product) {
  if (pendingDialog.value) return;
  if (addItem(product)) notify(`已將「${product.name}」加入購物車。`);
}

function requestCheckout() {
  if (items.value.length && !pendingDialog.value) pendingDialog.value = { type: 'checkout' };
}

async function dismissDialog() {
  if (isCheckingOut.value) return;
  const completed = pendingDialog.value?.type === 'success';
  pendingDialog.value = null;
  if (completed) {
    cartOpen.value = false;
    await nextTick();
    cartButton.value?.focus();
  }
}

async function confirmAction() {
  if (isCheckingOut.value || !pendingDialog.value) return;
  const action = pendingDialog.value;
  if (action.type === 'success') return dismissDialog();
  if (action.type === 'remove') {
    setQuantity(action.productId, 0);
    pendingDialog.value = null;
    await nextTick();
    // The original trigger was removed along with the product row.
    document.querySelector('#cartSidebar .close-cart')?.focus();
    return;
  }
  if (!items.value.length) return dismissDialog();
  isCheckingOut.value = true;
  // Simulated checkout; replace this timer with the API call when available.
  checkoutTimer = setTimeout(() => {
    clearCart();
    isCheckingOut.value = false;
    pendingDialog.value = { type: 'success' };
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
      <button ref="cartButton" type="button" class="cart-icon" :aria-expanded="cartOpen" aria-controls="cartSidebar"
        @click="cartOpen = !cartOpen">
        🛒 購物車
        <span id="cartCount" class="cart-count">{{ totalQuantity }}</span>
      </button>
    </header>
    <SearchInput v-model="searchQuery" label="搜尋商品" placeholder="輸入商品名稱…" />
    <div v-if="isLoading" class="loading" style="display: block">載入中...</div>
    <template v-else>
      <p class="search-results" role="status" aria-live="polite" aria-atomic="true">
        顯示 {{ filteredProducts.length }} / {{ products.length }} 項商品
      </p>
      <div v-if="filteredProducts.length" id="productsGrid" class="products-grid">
        <ProductCard v-for="product in filteredProducts" :key="product.id" :product="product" @add="addProduct" />
      </div>
      <p v-else class="search-empty">找不到符合「{{ debouncedSearchQuery.trim() }}」的商品。請嘗試其他關鍵字或清除搜尋。</p>
    </template>
  </main>
  <CartSidebar :open="cartOpen" :items="items" :total-quantity="totalQuantity" :total-price="totalPrice"
    @close="cartOpen = false" @update-quantity="updateQuantity" @remove="requestRemoval" @checkout="requestCheckout" />
  <ConfirmDialog v-if="pendingDialog" v-bind="dialogContent" :busy="isCheckingOut"
    :danger="pendingDialog.type === 'remove'" :show-cancel="pendingDialog.type !== 'success'"
    @cancel="dismissDialog" @confirm="confirmAction" />
  <NotificationToast :notification="notification" @dismiss="dismissNotification" />
</template>

<style scoped>
.cart-icon { font: inherit; color: inherit; border: 0; }
.search-results { margin-bottom: 16px; color: #555; }
.search-empty { padding: 32px 16px; border: 1px dashed #bbb; border-radius: 8px; text-align: center; line-height: 1.6; color: #555; overflow-wrap: anywhere; }
</style>
