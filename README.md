# Pondok Kata — CMS Ready

Website HTML, CSS, JavaScript tanpa build. Desain, gambar, audio dan lima konten asli dipertahankan.

## Menjalankan
Buka folder ini melalui VS Code + Live Server, atau jalankan `python -m http.server 8000` dari folder ini apabila Python sudah terinstal. Buka `http://localhost:8000/`. Jangan membuka `index.html` langsung dengan `file://` karena data JSON diambil menggunakan fetch.

## Integrasi
1. Simpan semua file ini pada root repository GitHub (termasuk `.pages.yml`).
2. Hubungkan repository dan branch melalui https://app.pagescms.org/.
3. Cloudflare Pages: Git integration, framework None, build command `exit 0`, output directory `.`, root default. Branch produksi harus cocok dengan branch publikasi CMS.
4. Edit konten di CMS, klik Save, dan periksa deployment.

Folder `content/` memiliki empat rubrik, pengaturan beranda, redaksi dan mitra. Gunakan ID unik di seluruh rubrik; jangan ubah ID lama. Pengaturan beranda menunjuk ID tersebut. Konten lain tampil pada Konten Terbaru. Isi artikel berupa teks biasa. Semua data dalam branch produksi bisa dipublikasikan; jangan simpan draft privat, rahasia, atau data sensitif. Tanggal bukan jadwal terbit.

Dokumentasi: https://pagescms.org/docs/quick-start/ dan https://developers.cloudflare.com/pages/framework-guides/deploy-anything/.
