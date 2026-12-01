# Shopping cart — Vue 3

Tahap pertama: perbaikan quantity menggunakan Vue 3 Composition API dan Vite.

## Menjalankan

Gunakan Node.js 22.12+ atau 24 LTS.

```sh
npm install
npm run dev
```

Buka URL lokal yang ditampilkan Vite. `index.html` sekarang merupakan entry Vite;
jalankan melalui dev server, bukan dibuka langsung lewat `file://`.

```sh
npm test
npm run build
```

## Struktur

- `src/App.vue`: menghubungkan produk, state keranjang, dan sidebar.
- `src/components/QuantityInput.vue`: input reusable dengan `v-model`, `min`, `max`, dan `step`.
- `src/components/CartItem.vue`: menampilkan satu item dan meneruskan perubahan quantity.
- `src/components/CartSidebar.vue`: daftar item dan total harga.
- `src/components/ProductCard.vue`: kartu produk.
- `src/composables/useCart.js`: sumber state keranjang dan validasi perubahan jumlah.
- `src/data/products.js`: katalog produk asli.
- `src/assets/main.css`: tampilan dari halaman awal.

## Perilaku quantity

Klik `+` / `−` berulang atau ketik jumlah langsung, misalnya 5 atau 12.
Input dikonfirmasi saat Enter, blur, atau change. Isian kosong, negatif,
pecahan, dan angka di luar rentang integer aman dikembalikan ke jumlah sebelumnya.
Quantity 0 menghapus item, mengikuti perilaku halaman awal.
Menambahkan produk yang sama menaikkan jumlah di baris yang sama.

`QuantityInput` mengirim nilai jumlah terbaru, bukan delta. Parent meneruskannya
ke `setQuantity(productId, quantity)`. Komponen presentasi tidak mengubah data
keranjang secara langsung. `step` mengatur besar perubahan tombol; default 1.

Badge jumlah dan total harga yang sudah ada tetap mengikuti state reaktif.
Tahap ini belum menambahkan dialog konfirmasi, notifikasi, atau kotak pencarian.
Checkout masih simulasi dari halaman awal; data keranjang tidak disimpan setelah reload.
