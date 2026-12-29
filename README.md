# KostKita

KostKita adalah aplikasi web direktori dan pencarian hunian kost berbasis React dan Vite. Pencari kost dapat menelusuri kamar yang masih tersedia berdasarkan lokasi, kota, tipe penghuni, serta urutan harga, lalu menghubungi pemilik kost secara langsung melalui WhatsApp atau telepon tanpa perantara.

## Fitur Utama

### Pencari Kost (Publik)
- **Beranda (`/`):** Gambaran cara mencari kost dan pintasan langsung menuju kategori kost Putri, Putra, maupun Campur.
- **Daftar & Filter Kost (`/kost`):**
  - Hanya menampilkan kost yang masih memiliki kamar kosong (`availableRooms > 0`).
  - Pencarian instan berdasarkan nama kost atau area (`?q=`), filter kota (`?kota=`), filter tipe penghuni (`?tipe=`), dan pengurutan (`?urut=baru`, `murah`, `mahal`).
  - Seluruh status filter tersimpan di parameter URL sehingga tautan pencarian dapat dibagikan langsung.
  - Pemuatan bertahap (*load more*) sebanyak 12 kost per halaman.
- **Dialog Detail Kost (`/kost?id=<slug>`):**
  - Galeri foto interaktif dengan pemilih thumbnail.
  - Informasi alamat, tipe kost, sisa kamar kosong dari total kamar, deskripsi, daftar fasilitas, dan aturan kost.
  - Tombol kontak langsung ke pemilik melalui WhatsApp (`wa.me`) dan panggilan telepon (`tel:`).

