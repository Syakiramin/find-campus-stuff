import { useState, useEffect } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Camera, Package, ArrowLeft, Lightbulb, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const LaporPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any>({});

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    report_type: 'HILANG' as 'HILANG' | 'DITEMUKAN',
    category: '',
    location_campus: ''
  });

  const categories = ['Elektronik', 'Aksesoris', 'Pakaian', 'Tas & Dompet', 'Buku & Alat Tulis', 'Kendaraan', 'Dokumen', 'Perhiasan', 'Alat Olahraga', 'Lainnya'];
  const locations = ['Gedung A', 'Gedung B', 'Gedung C', 'Perpustakaan', 'Kantin', 'Lapangan', 'Parkiran', 'Masjid', 'Auditorium', 'Lab Komputer'];

  if (authLoading) {
    return <div className="flex justify-center items-center min-h-screen">Memuat...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setAiSuggestions({}); // Reset previous suggestions
    
    // Auto-analyze image
    analyzeImageAuto(file);
  };

  const analyzeImageAuto = async (file: File) => {
    setAiAnalyzing(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('https://python-server-lostnfound-production.up.railway.app/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data) {
        setAiSuggestions(data);
        
        // Auto-fill kategori
        if (data.super_category) {
          setFormData(prev => ({ ...prev, category: data.super_category }));
        }
        
        toast({
          title: "Analisis SC Selesai",
          description: data.probabilities_description || `Prediksi: ${data.top1?.class}`,
        });
      }
    } catch (error: any) {
      console.error('Error during AI analysis:', error);
      toast({ 
        title: "Analisis SC Gagal", 
        description: "Tidak dapat menganalisis gambar", 
        variant: "destructive" 
      });
    } finally {
      setAiAnalyzing(false);
    }
  };

  const analyzeImage = async () => {
    if (!imageFile) return;

    setAiAnalyzing(true);
    toast({ title: "Menganalisis gambar dengan AI..." });
    
    try {
        // Panggil Python Server dengan FormData
        const formData = new FormData();
        formData.append('file', imageFile);

        const response = await fetch('https://python-server-lostnfound-production.up.railway.app/predict', {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            if (response.status === 400) {
                throw new Error('Upload gambar valid!');
            } else if (response.status === 500) {
                throw new Error('Server error, coba lagi');
            }
            throw new Error(`Server AI merespons dengan error: ${response.status}`);
        }

        const data = await response.json();

        if (data) {
            setAiSuggestions(data);
            
            // Auto-fill kategori berdasarkan super_category
            if (data.super_category && data.super_category !== 'Kendaraan') {
                setFormData(prev => ({ ...prev, category: data.super_category }));
            }
            
            toast({
                title: "Analisis AI Selesai",
                description: `Prediksi: ${data.top1?.class} (${Math.round((data.top1?.confidence || 0) * 100)}%)`,
            });
        } else {
            throw new Error("Analisis AI gagal.");
        }

    } catch (error: any) {
        console.error('Error during AI analysis:', error);
        toast({ title: "Error Analisis AI", description: error.message, variant: "destructive" });
    } finally {
        setAiAnalyzing(false);
    }
  };

  const generateEmbeddingsForItem = async (item: any) => {
    try {
      // Generate text embedding
      const textForEmbedding = `${item.title} ${item.description || ''} ${item.category || ''} ${item.location_campus || ''}`.trim();
      
      const textResponse = await fetch('https://python-server-lostnfound-production.up.railway.app/generate-text-embedding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: textForEmbedding }),
      });

      if (textResponse.ok) {
        const textData = await textResponse.json();
        if (textData.success) {
          await supabase
            .from('items')
            .update({ embedding: textData.embedding } as any)
            .eq('id', item.id);
        }
      }

      // Generate image embedding if image exists
      if (item.image_url) {
        const imageResponse = await fetch('https://python-server-lostnfound-production.up.railway.app/generate-image-embedding', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ imageUrl: item.image_url }),
        });

        if (imageResponse.ok) {
          const imageData = await imageResponse.json();
          if (imageData.success) {
            await supabase
              .from('items')
              .update({ image_embedding: imageData.embedding } as any)
              .eq('id', item.id);
          }
        }
      }

      console.log("Embeddings untuk item baru berhasil dibuat.");
    } catch (error) {
      console.error("Gagal men-generate embeddings:", error);
    }
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    if (!user) return null;
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;

      const { error } = await supabase.storage.from('item-images').upload(filePath, file);
      if (error) throw error;

      const { data } = supabase.storage.from('item-images').getPublicUrl(filePath);
      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({ title: "Upload Gagal", description: (error as Error).message, variant: "destructive" });
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.title.trim()) {
      toast({ description: "Judul laporan tidak boleh kosong.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      let imageUrl = null;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
        if (!imageUrl) throw new Error("Gagal mengunggah gambar.");
      }

      const { data, error } = await supabase
        .from('items')
        .insert({
          title: formData.title,
          description: formData.description,
          report_type: formData.report_type,
          category: formData.category || null,
          location_campus: formData.location_campus || null,
          image_url: imageUrl,
          user_id: user.id,
          status: 'OPEN',
          moderation_status: 'PENDING' // Item menunggu review admin
        })
        .select()
        .single();

      if (error) throw error;

      // Panggil Python server untuk generate embeddings di latar belakang
      if (data) {
        generateEmbeddingsForItem(data);
      }

      toast({ 
        title: "Laporan Berhasil Dibuat",
        description: "Laporan Anda sedang ditinjau oleh admin dan akan muncul di dashboard setelah disetujui." 
      });
      navigate('/dashboard');

    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:gap-4 min-w-0">
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />
                  <span className="hidden sm:inline">Kembali</span>
                </Button>
              </Link>
              <div className="min-w-0">
                <h1 className="text-base md:text-2xl font-bold truncate">Buat Laporan</h1>
                <p className="text-xs md:text-sm text-muted-foreground hidden sm:block">Laporkan barang hilang atau yang ditemukan</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-4 md:py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid gap-4 md:gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                    <Package className="h-4 w-4 md:h-5 md:w-5" />
                    Informasi Laporan
                  </CardTitle>
                  <CardDescription className="text-xs md:text-sm">Isi detail barang dengan lengkap agar mudah ditemukan</CardDescription>
                </CardHeader>
                <CardContent className="p-4 md:p-6">
                  <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
                    <div className="space-y-2 md:space-y-3">
                      <Label className="text-xs md:text-sm font-medium">Jenis Laporan</Label>
                      <div className="grid grid-cols-2 gap-2 md:gap-4">
                        <div 
                          onClick={() => setFormData({...formData, report_type: 'HILANG'})} 
                          className={`p-3 md:p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            formData.report_type === 'HILANG' 
                              ? 'border-red-300 bg-red-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className={`text-center ${
                            formData.report_type === 'HILANG' ? 'text-red-800' : 'text-gray-600'
                          }`}>
                            <AlertCircle className="h-6 w-6 md:h-8 md:w-8 mx-auto mb-1 md:mb-2" />
                            <div className="text-sm md:text-base font-medium">Barang Hilang</div>
                            <div className="text-xs hidden sm:block">Saya kehilangan barang</div>
                          </div>
                        </div>
                        <div 
                          onClick={() => setFormData({...formData, report_type: 'DITEMUKAN'})} 
                          className={`p-3 md:p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            formData.report_type === 'DITEMUKAN' 
                              ? 'border-emerald-300 bg-emerald-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className={`text-center ${
                            formData.report_type === 'DITEMUKAN' ? 'text-emerald-800' : 'text-gray-600'
                          }`}>
                            <Search className="h-6 w-6 md:h-8 md:w-8 mx-auto mb-1 md:mb-2" />
                            <div className="text-sm md:text-base font-medium">Barang Ditemukan</div>
                            <div className="text-xs hidden sm:block">Saya menemukan barang</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-xs md:text-sm">Nama Barang *</Label>
                      <Input 
                        id="title" 
                        placeholder="Contoh: iPhone 13 warna biru" 
                        value={formData.title} 
                        onChange={(e) => setFormData({...formData, title: e.target.value})} 
                        required 
                        className="text-sm md:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-xs md:text-sm">Deskripsi Detail</Label>
                      <Textarea 
                        id="description" 
                        placeholder="Jelaskan ciri-ciri barang, warna, ukuran, kondisi, dll..." 
                        value={formData.description} 
                        onChange={(e) => setFormData({...formData, description: e.target.value})} 
                        rows={4} 
                        className="text-sm md:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs md:text-sm">Kategori</Label>
                      <Select 
                        value={formData.category} 
                        onValueChange={(value) => setFormData({...formData, category: value})}
                      >
                        <SelectTrigger className="text-sm md:text-base">
                          <SelectValue placeholder="Pilih kategori" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs md:text-sm">Lokasi Kampus</Label>
                      <Select 
                        value={formData.location_campus} 
                        onValueChange={(value) => setFormData({...formData, location_campus: value})}
                      >
                        <SelectTrigger className="text-sm md:text-base">
                          <SelectValue placeholder="Pilih lokasi" />
                        </SelectTrigger>
                        <SelectContent>
                          {locations.map((location) => (
                            <SelectItem key={location} value={location}>
                              {location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs md:text-sm">Foto Barang</Label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 md:p-6 text-center">
                        {imagePreview ? (
                          <div className="space-y-3 md:space-y-4">
                            <div className="relative">
                              <img src={imagePreview} alt="Preview" className="max-h-32 md:max-h-40 mx-auto rounded-lg" />
                              {aiAnalyzing && (
                                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                                  <div className="text-white text-xs md:text-sm text-center">
                                    <div className="animate-spin w-5 h-5 md:w-6 md:h-6 border-2 border-white border-t-transparent rounded-full mx-auto mb-2"></div>
                                    Menganalisis...
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="flex gap-2 justify-center">
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="sm"
                                onClick={() => { 
                                  setImageFile(null); 
                                  setImagePreview(''); 
                                  setAiSuggestions({}); 
                                }}
                              >
                                Hapus Foto
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <Camera className="h-10 w-10 md:h-12 md:w-12 mx-auto text-gray-400" />
                            <div className="text-xs md:text-sm text-gray-600">Unggah foto - Klasifikasi SC otomatis</div>
                            <Label htmlFor="image" className="cursor-pointer">
                              <Button type="button" variant="outline" size="sm" asChild>
                                <span>Pilih Foto</span>
                              </Button>
                            </Label>
                            <Input
                              id="image" 
                              type="file" 
                              accept="image/*" 
                              onChange={handleImageChange} 
                              className="hidden" 
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {Object.keys(aiSuggestions).length > 0 && (
                      <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
                        <CardHeader className="pb-3 p-3 md:p-6">
                          <CardTitle className="flex items-center gap-2 text-base md:text-lg text-blue-800 dark:text-blue-200">
                            <Lightbulb className="h-4 w-4 md:h-5 md:w-5" />
                            Hasil Analisis SC
                          </CardTitle>
                          <CardDescription className="text-xs md:text-sm text-blue-700 dark:text-blue-300">
                            {aiSuggestions.probabilities_description || 'AI telah menganalisis gambar Anda'}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2 md:space-y-3 p-3 md:p-6">
                          {aiSuggestions.top1 && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs md:text-sm font-medium">Prediksi Utama:</span>
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs">
                                {aiSuggestions.top1.class} ({Math.round(aiSuggestions.top1.confidence * 100)}%)
                              </Badge>
                            </div>
                          )}
                          {aiSuggestions.super_category && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs md:text-sm font-medium">Super Kategori:</span>
                              <Badge variant="outline" className="border-blue-300 text-blue-700 dark:border-blue-700 dark:text-blue-300 text-xs">
                                {aiSuggestions.super_category}
                              </Badge>
                            </div>
                          )}
                          {aiSuggestions.top3 && aiSuggestions.top3.length > 1 && (
                            <div className="space-y-2">
                              <span className="text-xs md:text-sm font-medium">Top 3 Prediksi:</span>
                              <div className="space-y-1">
                                {aiSuggestions.top3.slice(0, 3).map((item: any, index: number) => (
                                  <div key={index} className="flex justify-between text-xs">
                                    <span>{item[1]}</span>
                                    <span className="text-muted-foreground">{Math.round(item[2] * 100)}%</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {aiSuggestions.warning && (
                            <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-md p-2">
                              <div className="text-xs text-yellow-800 dark:text-yellow-200">
                                ⚠️ {aiSuggestions.warning}
                              </div>
                            </div>
                          )}
                          {aiSuggestions.top1 && !aiSuggestions.top1.reliable && (
                            <div className="bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-md p-2">
                              <div className="text-xs text-orange-800 dark:text-orange-200">
                                ℹ️ Prediksi ini memiliki tingkat kepercayaan rendah. Silakan periksa kategori manual.
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    <Button type="submit" size="sm" className="w-full" disabled={loading}>
                      {loading ? 'Membuat Laporan...' : 'Buat Laporan'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4 md:space-y-6">
              <Card>
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-base md:text-lg">Tips Membuat Laporan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 md:space-y-3 text-xs md:text-sm p-4 md:p-6">
                  <div className="flex gap-2 md:gap-3">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-primary mt-1.5 md:mt-2 flex-shrink-0" />
                    <p>Gunakan nama yang spesifik dan mudah dipahami</p>
                  </div>
                  <div className="flex gap-2 md:gap-3">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-primary mt-1.5 md:mt-2 flex-shrink-0" />
                    <p>Sertakan foto yang jelas untuk mempermudah identifikasi</p>
                  </div>
                  <div className="flex gap-2 md:gap-3">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-primary mt-1.5 md:mt-2 flex-shrink-0" />
                    <p>Deskripsikan ciri khas atau kerusakan pada barang</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaporPage;