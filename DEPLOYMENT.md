# Deployment ke Vercel

## Persiapan

1. Pastikan akun Vercel Anda sudah terhubung dengan GitHub
2. Push kode Anda ke repository GitHub

## Langkah Deploy

1. **Login ke Vercel Dashboard**
   - Buka [vercel.com](https://vercel.com)
   - Login dengan akun GitHub Anda

2. **Import Project**
   - Klik "New Project"
   - Pilih repository GitHub yang berisi kode ini
   - Klik "Import"

3. **Konfigurasi Project**
   - Vercel akan otomatis mendeteksi bahwa ini adalah project Vite
   - Konfigurasi build sudah diatur di `vercel.json`:
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Install Command: `npm install`

4. **Deploy**
   - Klik "Deploy"
   - Tunggu proses build dan deployment selesai

## Environment Variables (Opsional)

Jika Anda ingin menggunakan environment variables yang berbeda untuk production:

1. Di Vercel Dashboard, buka project settings
2. Pilih tab "Environment Variables"
3. Tambahkan variables berikut jika diperlukan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

## Fitur Vercel yang Tersedia

- **Automatic Deployments**: Setiap push ke branch main akan otomatis deploy
- **Preview Deployments**: Pull request akan mendapat preview URL
- **Custom Domains**: Dapat menambahkan domain custom
- **Analytics**: Built-in analytics untuk monitoring traffic

## Troubleshooting

### Routing Issues
- File `vercel.json` sudah dikonfigurasi untuk menangani client-side routing
- Semua route akan diarahkan ke `index.html`

### Build Errors
- Pastikan semua dependencies sudah terinstall
- Check di Vercel build logs untuk error details

### Supabase Connection
- Konfigurasi Supabase sudah hardcoded dan siap untuk production
- Tidak perlu konfigurasi tambahan untuk connection ke database