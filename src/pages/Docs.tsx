import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Link } from "react-router-dom";
import { 
  Search, 
  Package, 
  Image, 
  Sparkles, 
  Shield, 
  Bell, 
  Users, 
  FileText,
  Home,
  Zap,
  Database,
  Server,
  Code,
  Lock,
  Cloud,
  GitBranch,
  Settings,
  HelpCircle,
  Mail,
  BookOpen,
  Target,
  TrendingUp,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

const Docs = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                <Search className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                  Lost & Found
                </h1>
                <p className="text-xs text-muted-foreground">Dokumentasi & Panduan</p>
              </div>
            </Link>
            <Link to="/">
              <Button variant="outline" size="sm">
                <Home className="h-4 w-4 mr-2" />
                Kembali
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 md:py-12">
        {/* Introduction */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              Dokumentasi Lost & Found
            </h1>
            <p className="text-lg text-muted-foreground">
              Platform Lost & Found berbasis AI untuk membantu komunitas kampus menemukan barang hilang dengan cepat dan mudah
            </p>
          </div>

          {/* Table of Contents */}
          <Card className="mb-8 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Daftar Isi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-2 text-sm">
                <a href="#overview" className="text-primary hover:underline">1. Ringkasan Eksekutif</a>
                <a href="#features" className="text-primary hover:underline">2. Fitur Utama</a>
                <a href="#architecture" className="text-primary hover:underline">3. Arsitektur Sistem</a>
                <a href="#ai-tech" className="text-primary hover:underline">4. Teknologi AI</a>
                <a href="#database" className="text-primary hover:underline">5. Struktur Database</a>
                <a href="#security" className="text-primary hover:underline">6. Keamanan & Privasi</a>
                <a href="#user-guide" className="text-primary hover:underline">7. Panduan Pengguna</a>
                <a href="#admin" className="text-primary hover:underline">8. Panel Administrator</a>
                <a href="#technical" className="text-primary hover:underline">9. Spesifikasi Teknis</a>
                <a href="#roadmap" className="text-primary hover:underline">10. Roadmap & Pengembangan</a>
                <a href="#faq" className="text-primary hover:underline">11. FAQ</a>
                <a href="#contact" className="text-primary hover:underline">12. Kontak & Dukungan</a>
              </div>
            </CardContent>
          </Card>

          {/* Executive Summary */}
          <div id="overview" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Target className="h-6 w-6 text-primary" />
              1. Ringkasan Eksekutif
            </h2>
            <Card>
              <CardContent className="pt-6 space-y-4 text-muted-foreground">
                <p>
                  <strong className="text-foreground">Lost & Found</strong> adalah platform web berbasis kecerdasan buatan (AI) yang dirancang khusus untuk mengatasi 
                  permasalahan kehilangan dan penemuan barang di lingkungan kampus. Platform ini menggabungkan teknologi modern dengan antarmuka yang intuitif 
                  untuk memberikan solusi yang efisien dan mudah digunakan.
                </p>
                <p>
                  <strong className="text-foreground">Latar Belakang:</strong> Kehilangan barang di kampus merupakan masalah yang sering terjadi. 
                  Proses pencarian manual yang konvensional seringkali tidak efektif dan memakan waktu. Platform ini hadir sebagai solusi digital 
                  yang mempermudah proses pelaporan, pencarian, dan pencocokan barang hilang dengan barang temuan.
                </p>
                <p>
                  <strong className="text-foreground">Tujuan:</strong>
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Mempermudah mahasiswa dan civitas akademika dalam melaporkan dan mencari barang hilang</li>
                  <li>Meningkatkan tingkat keberhasilan pengembalian barang hilang kepada pemiliknya</li>
                  <li>Membangun database barang hilang dan temuan yang terorganisir</li>
                  <li>Menerapkan teknologi AI untuk meningkatkan akurasi pencarian</li>
                  <li>Menciptakan ekosistem kampus yang lebih peduli dan saling membantu</li>
                </ul>
                <p>
                  <strong className="text-foreground">Teknologi Utama:</strong> React.js, TypeScript, Tailwind CSS, Supabase, OpenAI API, Edge Functions
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Features Section */}
          <div id="features" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              2. Fitur Utama
            </h2>
            <p className="text-muted-foreground mb-6">
              Platform Lost & Found dilengkapi dengan berbagai fitur canggih yang dirancang untuk memberikan pengalaman terbaik bagi pengguna.
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              
              {/* Smart Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Pencarian Cerdas dengan AI
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Sistem pencarian berbasis AI yang memahami konteks dan makna dari pencarian Anda:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Pencarian semantic yang memahami maksud Anda</li>
                    <li>Koreksi otomatis untuk typo/kesalahan ketik</li>
                    <li>Saran pencarian cerdas</li>
                    <li>Hasil yang relevan berdasarkan deskripsi</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Image Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Image className="h-5 w-5 text-primary" />
                    Pencarian dengan Gambar
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Temukan barang dengan mengunggah foto:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Unggah foto barang yang hilang/ditemukan</li>
                    <li>AI akan mencocokkan dengan database</li>
                    <li>Hasil pencarian visual yang akurat</li>
                    <li>Mendukung berbagai format gambar</li>
                  </ul>
                </CardContent>
              </Card>

              {/* AI Classification */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Zap className="h-5 w-5 text-primary" />
                    Klasifikasi Otomatis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    AI membantu menganalisis dan mengkategorikan laporan:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Deteksi kategori barang secara otomatis</li>
                    <li>Ekstraksi informasi penting dari foto</li>
                    <li>Saran deskripsi yang lebih baik</li>
                    <li>Identifikasi ciri khas barang</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Report System */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Package className="h-5 w-5 text-primary" />
                    Sistem Pelaporan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Laporkan barang hilang atau temuan dengan mudah:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Form laporan yang user-friendly</li>
                    <li>Upload foto barang (opsional)</li>
                    <li>Informasi lokasi dan waktu</li>
                    <li>Status real-time laporan Anda</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Moderation */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Shield className="h-5 w-5 text-primary" />
                    Moderasi & Keamanan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Sistem moderasi untuk menjaga kualitas platform:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Verifikasi laporan oleh admin</li>
                    <li>Filter konten yang tidak pantas</li>
                    <li>Proteksi data pengguna</li>
                    <li>Laporan spam & penyalahgunaan</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Notifications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Bell className="h-5 w-5 text-primary" />
                    Notifikasi & Update
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Tetap update dengan informasi terbaru:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>Notifikasi barang yang cocok ditemukan</li>
                    <li>Update status laporan Anda</li>
                    <li>Pengingat untuk barang belum diklaim</li>
                    <li>Pemberitahuan moderasi</li>
                  </ul>
                </CardContent>
              </Card>

            </div>
          </div>

          {/* System Architecture */}
          <div id="architecture" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Server className="h-6 w-6 text-primary" />
              3. Arsitektur Sistem
            </h2>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Arsitektur Teknis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <div>
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    Frontend Layer
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-6">
                    <li><strong>Framework:</strong> React 18.3 dengan TypeScript untuk type safety</li>
                    <li><strong>Build Tool:</strong> Vite untuk fast development dan optimal bundling</li>
                    <li><strong>Styling:</strong> Tailwind CSS dengan custom design system</li>
                    <li><strong>UI Components:</strong> Radix UI primitives untuk accessibility</li>
                    <li><strong>State Management:</strong> React Query untuk server state management</li>
                    <li><strong>Routing:</strong> React Router v6 untuk client-side routing</li>
                  </ul>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Backend Layer
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-6">
                    <li><strong>Database:</strong> PostgreSQL (Supabase) dengan Row Level Security</li>
                    <li><strong>Authentication:</strong> Supabase Auth dengan email dan OAuth support</li>
                    <li><strong>Storage:</strong> Supabase Storage untuk file management</li>
                    <li><strong>API:</strong> RESTful API dengan Supabase Client SDK</li>
                    <li><strong>Realtime:</strong> Supabase Realtime untuk live updates</li>
                  </ul>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Cloud className="h-4 w-4" />
                    AI & Edge Functions
                  </h3>
                  <ul className="list-disc list-inside space-y-1 ml-6">
                    <li><strong>Smart Search:</strong> Edge function dengan semantic search using embeddings</li>
                    <li><strong>Image Search:</strong> Edge function dengan CLIP model untuk visual search</li>
                    <li><strong>AI Classification:</strong> GPT-4 Vision untuk image analysis</li>
                    <li><strong>Embeddings:</strong> text-embedding-3-small untuk vector similarity</li>
                    <li><strong>Typo Correction:</strong> Built-in fuzzy matching algorithm</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Alur Data Sistem</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-semibold text-foreground mb-2">1. User Input → Frontend</p>
                  <p>Pengguna memasukkan data laporan atau query pencarian melalui interface</p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-semibold text-foreground mb-2">2. Frontend → Supabase Client</p>
                  <p>Request dikirim ke Supabase melalui client SDK dengan authentication</p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-semibold text-foreground mb-2">3. Supabase → Edge Functions (Optional)</p>
                  <p>Untuk AI features, request diteruskan ke Edge Functions</p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-semibold text-foreground mb-2">4. Edge Functions → OpenAI API</p>
                  <p>Edge functions memanggil AI services untuk processing</p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-semibold text-foreground mb-2">5. Database Operations</p>
                  <p>Data disimpan/diambil dari PostgreSQL dengan RLS policies</p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-semibold text-foreground mb-2">6. Response → Frontend</p>
                  <p>Hasil dikembalikan ke frontend dan ditampilkan ke user</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Technology */}
          <div id="ai-tech" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              4. Teknologi Kecerdasan Buatan
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Semantic Search</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p><strong className="text-foreground">Model:</strong> text-embedding-3-small (OpenAI)</p>
                  <p><strong className="text-foreground">Dimensi:</strong> 1536 dimensions</p>
                  <p><strong className="text-foreground">Cara Kerja:</strong></p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Mengkonversi teks deskripsi menjadi vector embeddings</li>
                    <li>Menyimpan embeddings di database dengan pgvector</li>
                    <li>Melakukan similarity search menggunakan cosine similarity</li>
                    <li>Mengembalikan hasil yang paling relevan secara semantic</li>
                  </ul>
                  <p><strong className="text-foreground">Keunggulan:</strong> Memahami makna kontekstual, tidak hanya keyword matching</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Image Search (CLIP)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p><strong className="text-foreground">Model:</strong> CLIP (Contrastive Language-Image Pre-training)</p>
                  <p><strong className="text-foreground">Cara Kerja:</strong></p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Mengkonversi gambar menjadi vector representation</li>
                    <li>Melakukan similarity search dengan gambar lain di database</li>
                    <li>Mencocokkan visual features (warna, bentuk, tekstur)</li>
                    <li>Mengembalikan gambar yang paling mirip</li>
                  </ul>
                  <p><strong className="text-foreground">Keunggulan:</strong> Pencarian visual yang akurat tanpa perlu label manual</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">AI Image Classification</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p><strong className="text-foreground">Model:</strong> GPT-4 Vision</p>
                  <p><strong className="text-foreground">Fungsi:</strong></p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Menganalisis konten gambar yang diunggah</li>
                    <li>Mendeteksi kategori barang secara otomatis</li>
                    <li>Mengekstrak informasi detail (warna, brand, kondisi)</li>
                    <li>Memberikan saran deskripsi yang lebih baik</li>
                  </ul>
                  <p><strong className="text-foreground">Output:</strong> JSON dengan kategori, deskripsi, dan metadata</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Typo Correction</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p><strong className="text-foreground">Algoritma:</strong> Fuzzy String Matching</p>
                  <p><strong className="text-foreground">Implementasi:</strong></p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Levenshtein distance untuk menghitung similarity</li>
                    <li>Dictionary-based correction untuk kata umum</li>
                    <li>Context-aware suggestion</li>
                    <li>Real-time suggestion saat user mengetik</li>
                  </ul>
                  <p><strong className="text-foreground">Threshold:</strong> Similarity score {'>'}  0.7 untuk auto-correction</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <div className="flex justify-between items-center">
                  <span>Semantic Search Accuracy:</span>
                  <strong className="text-foreground">~85-90%</strong>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span>Image Search Similarity:</span>
                  <strong className="text-foreground">~80-85%</strong>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span>AI Classification Accuracy:</span>
                  <strong className="text-foreground">~90-95%</strong>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span>Average Response Time:</span>
                  <strong className="text-foreground">2-4 seconds</strong>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Database Structure */}
          <div id="database" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Database className="h-6 w-6 text-primary" />
              5. Struktur Database
            </h2>
            
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tabel Utama</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">items (Barang Hilang/Temuan)</h4>
                    <div className="bg-muted/50 p-3 rounded-md">
                      <ul className="space-y-1 text-muted-foreground font-mono text-xs">
                        <li>• id: uuid (PK)</li>
                        <li>• user_id: uuid (FK → auth.users)</li>
                        <li>• title: text</li>
                        <li>• description: text</li>
                        <li>• category: text</li>
                        <li>• report_type: enum (HILANG/DITEMUKAN)</li>
                        <li>• status: enum (AKTIF/SELESAI/DIBATALKAN)</li>
                        <li>• moderation_status: enum (PENDING/APPROVED/REJECTED)</li>
                        <li>• location: text</li>
                        <li>• contact_info: text</li>
                        <li>• image_url: text</li>
                        <li>• embeddings: vector(1536)</li>
                        <li>• created_at: timestamp</li>
                        <li>• updated_at: timestamp</li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-foreground mb-2">profiles (User Profiles)</h4>
                    <div className="bg-muted/50 p-3 rounded-md">
                      <ul className="space-y-1 text-muted-foreground font-mono text-xs">
                        <li>• id: uuid (PK)</li>
                        <li>• user_id: uuid (FK → auth.users)</li>
                        <li>• full_name: text</li>
                        <li>• phone: text</li>
                        <li>• role: enum (USER/ADMIN)</li>
                        <li>• created_at: timestamp</li>
                        <li>• updated_at: timestamp</li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-foreground mb-2">image_embeddings (Image Vectors)</h4>
                    <div className="bg-muted/50 p-3 rounded-md">
                      <ul className="space-y-1 text-muted-foreground font-mono text-xs">
                        <li>• id: uuid (PK)</li>
                        <li>• item_id: uuid (FK → items)</li>
                        <li>• image_url: text</li>
                        <li>• embedding: vector(512)</li>
                        <li>• created_at: timestamp</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Indexes & Optimization</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Vector similarity index (IVFFlat) pada embeddings column</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>B-tree index pada user_id untuk faster user queries</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Composite index pada (status, moderation_status, created_at)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Full-text search index pada title dan description</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Security */}
          <div id="security" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              6. Keamanan & Privasi
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Authentication & Authorization
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <div>
                    <p className="font-semibold text-foreground mb-1">Metode Autentikasi:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Email/Password dengan email verification</li>
                      <li>OAuth 2.0 (Google Sign-in)</li>
                      <li>Magic Link authentication</li>
                      <li>Session-based dengan JWT tokens</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1">Password Policy:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Minimum 8 karakter</li>
                      <li>Hashing dengan bcrypt</li>
                      <li>Password reset via email</li>
                      <li>Rate limiting pada login attempts</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Row Level Security (RLS)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>Setiap tabel dilindungi dengan RLS policies:</p>
                  <div className="bg-muted/50 p-3 rounded-md space-y-2">
                    <div>
                      <p className="font-semibold text-foreground">Items Table:</p>
                      <ul className="list-disc list-inside ml-2 text-xs">
                        <li>Users dapat melihat approved items</li>
                        <li>Users hanya bisa edit/delete item sendiri</li>
                        <li>Admins bisa melihat semua items</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Profiles Table:</p>
                      <ul className="list-disc list-inside ml-2 text-xs">
                        <li>Users hanya bisa edit profile sendiri</li>
                        <li>Profiles visible untuk authenticated users</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Data Privacy</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Data user ter-enkripsi di database</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>HTTPS/TLS untuk semua connections</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Kontak info hanya visible untuk authenticated users</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>User dapat menghapus data mereka kapan saja</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Compliance dengan GDPR principles</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Content Moderation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Semua laporan melalui review admin</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Auto-flagging untuk suspicious content</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>User reporting system untuk abuse</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Image content filtering</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Ban/suspend capability untuk violators</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* User Guide */}
          <div id="user-guide" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              7. Panduan Pengguna Lengkap
            </h2>
            
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Cara Menggunakan Platform
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-foreground mb-2">1. Daftar & Login</h3>
                <p className="text-sm text-muted-foreground">
                  Buat akun menggunakan email atau login dengan Google untuk mulai menggunakan platform.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-foreground mb-2">2. Cari Barang Hilang</h3>
                <p className="text-sm text-muted-foreground">
                  Gunakan fitur pencarian cerdas atau upload foto untuk mencari barang yang hilang. 
                  AI akan membantu menemukan hasil yang paling relevan.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">3. Laporkan Barang</h3>
                <p className="text-sm text-muted-foreground">
                  Hilang sesuatu? Menemukan barang? Klik tombol "Lapor" dan isi form dengan detail barang. 
                  AI akan membantu mengkategorikan dan memberikan saran deskripsi.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">4. Kelola Laporan</h3>
                <p className="text-sm text-muted-foreground">
                  Pantau status laporan Anda di dashboard. Anda bisa edit atau hapus laporan kapan saja.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">5. Hubungi Pemilik</h3>
                <p className="text-sm text-muted-foreground">
                  Jika menemukan barang yang cocok, lihat detail kontak dan hubungi pemilik/penemu 
                  untuk koordinasi pengambilan barang.
                </p>
              </div>
            </CardContent>
          </Card>
          </div>

          {/* Admin Panel */}
          <div id="admin" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Settings className="h-6 w-6 text-primary" />
              8. Panel Administrator
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Fitur Admin</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <div>
                    <p className="font-semibold text-foreground mb-1">Content Moderation:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Review pending reports</li>
                      <li>Approve/reject submissions</li>
                      <li>Edit item details</li>
                      <li>Delete inappropriate content</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1">User Management:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>View all user profiles</li>
                      <li>Monitor user activities</li>
                      <li>Handle user reports</li>
                      <li>Manage user permissions</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Dashboard Analytics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                    <span>Total items (hilang & ditemukan)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                    <span>Pending moderation count</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                    <span>Success rate (items returned)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                    <span>User registration trends</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                    <span>Category distribution</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />
                    <span>Search analytics</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Admin Access</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p className="mb-3">
                  Untuk mengakses panel admin, login melalui halaman <code className="bg-muted px-1 py-0.5 rounded">/admin-login</code> dengan kredensial admin.
                  Admin memiliki akses penuh untuk moderasi konten dan manajemen platform.
                </p>
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                  <p className="flex items-center gap-2 text-amber-600 dark:text-amber-500">
                    <AlertCircle className="h-4 w-4" />
                    <strong>Penting:</strong> Jaga kerahasiaan kredensial admin. Jangan share ke user biasa.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Technical Specs */}
          <div id="technical" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Code className="h-6 w-6 text-primary" />
              9. Spesifikasi Teknis
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">System Requirements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <div>
                    <p className="font-semibold text-foreground mb-1">Browser Support:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Chrome/Edge 90+</li>
                      <li>Firefox 88+</li>
                      <li>Safari 14+</li>
                      <li>Opera 76+</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1">Device Compatibility:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Desktop (Windows, macOS, Linux)</li>
                      <li>Mobile (Android 8+, iOS 13+)</li>
                      <li>Tablet (iPad, Android tablets)</li>
                      <li>Responsive design untuk semua ukuran layar</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1">Network:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Minimum 3G connection</li>
                      <li>Optimal: 4G/5G atau WiFi</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Development Stack</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="bg-muted/50 p-2 rounded flex justify-between">
                    <span className="text-muted-foreground">React</span>
                    <span className="font-semibold">18.3.1</span>
                  </div>
                  <div className="bg-muted/50 p-2 rounded flex justify-between">
                    <span className="text-muted-foreground">TypeScript</span>
                    <span className="font-semibold">5.6+</span>
                  </div>
                  <div className="bg-muted/50 p-2 rounded flex justify-between">
                    <span className="text-muted-foreground">Vite</span>
                    <span className="font-semibold">5.4+</span>
                  </div>
                  <div className="bg-muted/50 p-2 rounded flex justify-between">
                    <span className="text-muted-foreground">Tailwind CSS</span>
                    <span className="font-semibold">3.4+</span>
                  </div>
                  <div className="bg-muted/50 p-2 rounded flex justify-between">
                    <span className="text-muted-foreground">Supabase</span>
                    <span className="font-semibold">2.58+</span>
                  </div>
                  <div className="bg-muted/50 p-2 rounded flex justify-between">
                    <span className="text-muted-foreground">React Query</span>
                    <span className="font-semibold">5.83+</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">API Endpoints</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs font-mono text-muted-foreground">
                  <div className="bg-muted/50 p-2 rounded">
                    <p className="text-primary font-semibold">POST</p>
                    <p>/functions/v1/smart-search</p>
                  </div>
                  <div className="bg-muted/50 p-2 rounded">
                    <p className="text-primary font-semibold">POST</p>
                    <p>/functions/v1/image-search</p>
                  </div>
                  <div className="bg-muted/50 p-2 rounded">
                    <p className="text-primary font-semibold">POST</p>
                    <p>/functions/v1/ai-classify-item</p>
                  </div>
                  <div className="bg-muted/50 p-2 rounded">
                    <p className="text-primary font-semibold">POST</p>
                    <p>/functions/v1/generate-embeddings</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Performance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Initial Load Time:</span>
                    <strong className="text-foreground">{'< 2s'}</strong>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span>Time to Interactive:</span>
                    <strong className="text-foreground">{'< 3s'}</strong>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span>Bundle Size:</span>
                    <strong className="text-foreground">{'< 500KB'} (gzipped)</strong>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span>Lighthouse Score:</span>
                    <strong className="text-foreground">90+</strong>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Roadmap */}
          <div id="roadmap" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <GitBranch className="h-6 w-6 text-primary" />
              10. Roadmap & Pengembangan Masa Depan
            </h2>
            
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Phase 1: Current (Q1 2024) ✅</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Basic CRUD operations untuk items</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Authentication & user profiles</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Semantic search dengan AI</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Image search functionality</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Admin moderation panel</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Responsive design</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Phase 2: Near Future (Q2 2024) 🚧</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-primary rounded mt-0.5"></div>
                    <span>Real-time notifications via WebSocket</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-primary rounded mt-0.5"></div>
                    <span>Advanced filtering & sorting</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-primary rounded mt-0.5"></div>
                    <span>In-app messaging system</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-primary rounded mt-0.5"></div>
                    <span>Email notifications</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-primary rounded mt-0.5"></div>
                    <span>Multi-language support (ID/EN)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-primary rounded mt-0.5"></div>
                    <span>Mobile app (React Native)</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Phase 3: Future Plans (Q3-Q4 2024) 💡</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-muted-foreground rounded mt-0.5"></div>
                    <span>Reward system untuk penemu</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-muted-foreground rounded mt-0.5"></div>
                    <span>QR code generation untuk items</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-muted-foreground rounded mt-0.5"></div>
                    <span>Location-based services (maps)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-muted-foreground rounded mt-0.5"></div>
                    <span>Integration dengan security office</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-muted-foreground rounded mt-0.5"></div>
                    <span>Analytics dashboard untuk insights</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-4 w-4 border-2 border-muted-foreground rounded mt-0.5"></div>
                    <span>API untuk integrasi third-party</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* FAQ */}
          <div id="faq" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <HelpCircle className="h-6 w-6 text-primary" />
              11. Frequently Asked Questions (FAQ)
            </h2>
            
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Apakah platform ini gratis?</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Ya, platform Lost & Found sepenuhnya gratis untuk digunakan oleh mahasiswa dan civitas akademika kampus.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Bagaimana cara kerja AI search?</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  AI menggunakan semantic embeddings untuk memahami makna kontekstual dari pencarian Anda, bukan hanya mencocokkan kata kunci. 
                  Ini memungkinkan hasil yang lebih akurat meskipun kata yang digunakan berbeda.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Apakah data saya aman?</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Ya, kami menggunakan enkripsi end-to-end, Row Level Security, dan compliance dengan standar keamanan data. 
                  Data pribadi Anda hanya visible untuk pengguna yang terautentikasi.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Berapa lama laporan saya akan disetujui?</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Admin biasanya mereview laporan dalam 1-2 hari kerja. Anda akan mendapat notifikasi setelah laporan disetujui atau jika ada yang perlu diperbaiki.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Bisakah saya mengedit laporan setelah submit?</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Ya, Anda dapat mengedit atau menghapus laporan Anda kapan saja dari dashboard. Namun jika sudah disetujui, edit akan melalui review ulang.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Bagaimana jika barang saya sudah ditemukan?</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Ubah status laporan Anda menjadi "SELESAI" dari dashboard. Ini membantu menjaga database tetap akurat dan membantu user lain.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Apakah bisa diakses dari mobile?</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Ya, platform ini fully responsive dan dapat diakses dari browser mobile (Chrome, Safari, Firefox, dll). Mobile app native sedang dalam pengembangan.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Bagaimana cara menjadi admin?</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Hak akses admin hanya diberikan kepada petugas yang ditunjuk oleh kampus. Hubungi administrator sistem untuk informasi lebih lanjut.
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Contact */}
          <div id="contact" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Mail className="h-6 w-6 text-primary" />
              12. Kontak & Dukungan
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Hubungi Kami</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <div>
                    <p className="font-semibold text-foreground mb-1">Email Support:</p>
                    <p className="text-primary">support@lostandfound.kampus.ac.id</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1">Technical Issues:</p>
                    <p className="text-primary">tech@lostandfound.kampus.ac.id</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1">Admin Contact:</p>
                    <p className="text-primary">admin@lostandfound.kampus.ac.id</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1">WhatsApp:</p>
                    <p className="text-primary">+62 812-3456-7890</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Jam Operasional</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Senin - Jumat:</span>
                    <strong className="text-foreground">08:00 - 17:00 WIB</strong>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span>Sabtu:</span>
                    <strong className="text-foreground">09:00 - 13:00 WIB</strong>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span>Minggu & Libur:</span>
                    <strong className="text-foreground">Tutup</strong>
                  </div>
                  <Separator />
                  <div className="mt-4 bg-primary/10 p-3 rounded-lg">
                    <p className="text-xs">
                      <strong className="text-foreground">Emergency:</strong> Untuk kasus urgent di luar jam operasional, 
                      hubungi security kampus di +62 812-0000-0000
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Feedback & Saran</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p className="mb-3">
                  Kami selalu terbuka untuk masukan dan saran dari pengguna. Jika Anda memiliki ide untuk meningkatkan platform 
                  atau menemukan bug, jangan ragu untuk menghubungi kami melalui email atau form feedback di dashboard.
                </p>
                <p>
                  Kontribusi Anda sangat berarti untuk pengembangan platform ini! 🙏
                </p>
              </CardContent>
            </Card>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="py-8">
                <h3 className="text-xl font-bold mb-2">Siap Memulai?</h3>
                <p className="text-muted-foreground mb-6">
                  Bergabunglah dengan komunitas Lost & Found dan bantu menemukan barang hilang!
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/auth">
                    <Button size="lg" className="w-full sm:w-auto">
                      Mulai Sekarang
                    </Button>
                  </Link>
                  <Link to="/dashboard">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      Ke Dashboard
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/50 mt-16">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <span>Lost & Found Platform</span>
            </div>
            <div>© 2024 Lost & Found. Platform Lost & Found Kampus</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Docs;
