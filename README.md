# Shopping cart — Vue 3

Aplikasi toko menggunakan Vue 3 Composition API dan Vite: quantity, total barang,
dialog konfirmasi, notifikasi keranjang, dan pencarian produk.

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
- `src/components/CartSummary.vue`: ringkasan total unit barang dan harga, menerima data melalui props.
- `src/components/ProductCard.vue`: kartu produk.
- `src/components/ConfirmDialog.vue`: dialog reusable untuk konfirmasi dan hasil proses.
- `src/components/NotificationToast.vue`: tampilan notifikasi reusable dengan tombol tutup.
- `src/components/SearchInput.vue`: input pencarian reusable dengan `v-model`, label, dan tombol hapus.
- `src/composables/useCart.js`: sumber state keranjang dan validasi perubahan jumlah.
- `src/composables/useNotification.js`: state notifikasi, timer, dan pembersihan saat unmount.
- `src/composables/useDebouncedSearch.js`: menunda penerapan kata kunci dan membatalkan timer pencarian lama.
- `src/data/products.js`: katalog produk asli.
- `src/assets/main.css`: tampilan dari halaman awal.

## Perilaku quantity

Klik `+` / `−` berulang atau ketik jumlah langsung, misalnya 5 atau 12.
Input dikonfirmasi saat Enter, blur, atau change. Isian kosong, negatif,
pecahan, dan angka di luar rentang integer aman dikembalikan ke jumlah sebelumnya.
Quantity 0 meminta konfirmasi penghapusan. Jika dibatalkan, jumlah tetap seperti sebelumnya.
Menambahkan produk yang sama menaikkan jumlah di baris yang sama.

`QuantityInput` mengirim nilai jumlah terbaru, bukan delta. Parent meneruskannya
ke `setQuantity(productId, quantity)`. Komponen presentasi tidak mengubah data
keranjang secara langsung. `step` mengatur besar perubahan tombol; default 1.

Badge jumlah dan total harga yang sudah ada tetap mengikuti state reaktif.
Data keranjang tidak disimpan setelah reload.

## Total quantity keranjang

Badge keranjang dan ringkasan di atas tombol checkout menggunakan `totalQuantity`
dari `useCart`. Nilainya merupakan penjumlahan quantity seluruh produk: produk A
sebanyak 5 unit dan produk B sebanyak 3 unit menghasilkan total 8 barang.

Nilai diperbarui otomatis saat menambah produk, mengubah quantity, mengonfirmasi
penghapusan, atau menyelesaikan checkout. Keranjang kosong menampilkan 0 barang.
Pembatalan penghapusan tidak mengubah total. `CartSummary` hanya menampilkan props;
perhitungan tetap terpusat di `useCart` agar badge dan ringkasan selalu konsisten.

## Dialog hapus dan checkout

- Tombol hapus dan quantity 0 membuka konfirmasi yang menyebut nama produk.
- Barang hanya dihapus setelah konfirmasi; Batal atau Escape mempertahankan isinya.
- Checkout menampilkan total harga dan baru berjalan setelah konfirmasi.
- Selama proses, tombol dialog dinonaktifkan dan perubahan keranjang diblokir.
- Selesai checkout, dialog menampilkan hasil dan keranjang dikosongkan.
- Checkout kosong dinonaktifkan. Checkout masih simulasi 2 detik, belum terhubung ke pembayaran/API.

`ConfirmDialog` hanya menerima props dan mengirim event `confirm` / `cancel`.
Keputusan hapus atau checkout berada di `App.vue`. Komponen menggunakan native
`<dialog>` melalui `showModal()` dan Teleport, dengan judul, deskripsi, fokus awal
di tombol Batal, serta pengembalian fokus setelah ditutup.

Pengujian memakai jsdom dengan stub API dialog. Alur konfirmasi, pembatalan,
quantity, dan checkout diuji otomatis; focus trap dan backdrop native perlu
diverifikasi di browser.

## Notifikasi tambah barang

Notifikasi muncul di kanan bawah setelah produk berhasil ditambahkan, termasuk
saat menambahkan kembali produk yang sama. Pesan menyebut nama produk dan tidak
memindahkan fokus dari tombol tambah. Live region tersedia untuk pembaca layar.

Notifikasi hilang otomatis setelah 4 detik atau bisa ditutup lewat tombol ×.
Penambahan berikutnya mengganti pesan dengan produk terbaru dan mengulang timer,
sehingga klik cepat tidak menumpuk notifikasi. Menutup notifikasi tidak menutup
sidebar keranjang. Timer dibersihkan saat aplikasi dilepas.

`useNotification(duration)` mengatur durasi dalam milidetik. `NotificationToast`
hanya menerima `notification` / `closeLabel` dan mengirim event `dismiss`;
logika tambah barang tetap berada di `App.vue` dan `useCart`.

## Pencarian produk

Kotak pencarian memfilter nama produk 300 ms setelah pengguna berhenti mengetik,
termasuk sebagian nama. Teks input tetap berubah langsung saat diketik.
Huruf besar/kecil dan spasi di awal/akhir diabaikan; misalnya ` usb ` menemukan
`USB隨身碟`. Kata kunci kosong atau hanya spasi menampilkan seluruh katalog.
Jumlah hasil ditampilkan, beserta pesan khusus jika tidak ada produk yang cocok.

Tombol hapus pencarian atau Escape mengosongkan input dan mengembalikan fokus
ke input. Escape saat komposisi IME berlangsung tidak menghapus pencarian.
Pencarian tidak mengubah isi keranjang; tombol tambah pada hasil tetap memakai
ID produk aslinya.

`SearchInput` mengelola input melalui `v-model`, dengan props `label`, `placeholder`,
dan `clearLabel`. Filter produk berada di computed `filteredProducts` di `App.vue`,
menggunakan nilai dari `useDebouncedSearch(searchQuery, 300)`. Durasi dapat diubah
melalui argumen kedua. Timer lama dibatalkan ketika kata kunci berubah dan saat
komponen dilepas. Pencarian kosong, tombol hapus, dan Escape mengembalikan seluruh
hasil tanpa menunggu debounce. Pesan tanpa hasil memakai kata kunci yang sudah
diterapkan agar tetap sesuai dengan hasil yang ditampilkan.
