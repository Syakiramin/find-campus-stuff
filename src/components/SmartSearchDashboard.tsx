// src/components/SmartSearchDashboard.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Search, Package, MapPin, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

// Kamus sinonim yang lebih lengkap untuk Bahasa Indonesia
const synonymDict = {
  // Dokumen
  'ktp': ['kartu tanda penduduk', 'identitas', 'id card', 'kartu identitas'],
  'sim': ['surat izin mengemudi', 'kartu sim', 'surat jalan'],
  'dokumen': ['surat', 'berkas', 'file', 'dokument'],
  
  // Kendaraan
  'kunci': ['anak kunci', 'key', 'kunci kontak', 'kunci remote', 'remot', 'remote'],
  'mobil': ['car', 'kendaraan', 'otomotif', 'motor roda empat'],
  'motor': ['sepeda motor', 'kendaraan roda dua', 'motorcycle'],
  
  // Elektronik
  'hp': ['handphone', 'ponsel', 'smartphone', 'telepon', 'gadget', 'hape', 'phone'],
  'laptop': ['notebook', 'komputer jinjing', 'pc', 'computer'],
  'tablet': ['ipad', 'tab'],
  'charger': ['cas', 'casan', 'pengisi daya', 'adapter'],
  'powerbank': ['power bank', 'batere cadangan', 'batrai portable'],
  
  // Pakaian & Aksesoris
  'topi': ['cap', 'hat', 'tudung kepala'],
  'jaket': ['jacket', 'outer', 'blazer'],
  'tas': ['ransel', 'backpack', 'kantong', 'bag'],
  'dompet': ['kantong uang', 'wallet', 'pundi', 'tempat uang'],
  'kacamata': ['glasses', 'spectacles', 'sunglasses'],
  'jam': ['arloji', 'watch', 'jam tangan'],
  'sepatu': ['shoes', 'sandal', 'alas kaki'],
  
  // Warna
  'hitam': ['black', 'gelap', 'kelam'],
  'putih': ['white', 'terang'],
  'merah': ['red', 'merah muda', 'pink'],
  'biru': ['blue', 'biru muda', 'navy', 'biru tua'],
  'hijau': ['green', 'hijau muda', 'hijau tua'],
  'kuning': ['yellow', 'kuning keemasan'],
  'coklat': ['brown', 'cokelat', 'tan'],
  
  // Tempat
  'parkiran': ['parkir', 'parking', 'tempat parkir', 'area parkir'],
  'gedung': ['building', 'bangunan'],
  'kampus': ['universitas', 'kampus', 'sekolah'],
  'kelas': ['ruang kelas', 'classroom'],
  'kantin': ['cafeteria', 'tempat makan'],
  'perpustakaan': ['library', 'perpus'],
  
  // Status
  'hilang': ['lost', 'kehilangan', 'missing'],
  'ditemukan': ['found', 'ketemu', 'terfound'],
  
  // Material
  'kulit': ['leather', 'kulite'],
  'plastik': ['plastic'],
  'logam': ['metal', 'besi', 'baja']
};

// Fungsi untuk mendapatkan semua sinonim dari kata
const getSynonyms = (word: string): string[] => {
  word = word.toLowerCase().trim();
  for (const [key, synonyms] of Object.entries(synonymDict)) {
    if (key === word || synonyms.includes(word)) {
      return [key, ...synonyms];
    }
  }
  return [word];
};

// Fungsi koreksi typo sederhana (Levenshtein distance)
const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix: number[][] = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
};

// Fungsi koreksi typo
const correctTypo = (word: string, vocabulary: string[]): string => {
  let minDistance = Infinity;
  let correction = word;
  
  vocabulary.forEach(vocabWord => {
    const distance = levenshteinDistance(word.toLowerCase(), vocabWord.toLowerCase());
    if (distance < minDistance && distance <= 2) {
      minDistance = distance;
      correction = vocabWord;
    }
  });
  
  return correction;
};

// Fungsi TF-IDF dengan bobot berbeda untuk field
const calculateTFIDF = (query: string, documents: any[]): any[] => {
  const queryTokens = query.toLowerCase().split(/\s+/).filter(t => t.length > 0);
  const expandedTokens = new Set<string>();
  
  // Ekspansi dengan sinonim
  queryTokens.forEach(token => {
    getSynonyms(token).forEach(syn => expandedTokens.add(syn));
  });
  
  return documents.map(doc => {
    const titleText = doc.title?.toLowerCase() || '';
    const descText = doc.description?.toLowerCase() || '';
    const categoryText = doc.category?.toLowerCase() || '';
    const locationText = doc.location_campus?.toLowerCase() || '';
    
    let score = 0;
    
    // Pencarian dengan sinonim (bobot lebih rendah)
    expandedTokens.forEach(token => {
      if (titleText.includes(token)) score += 3;
      if (descText.includes(token)) score += 2;
      if (categoryText.includes(token)) score += 2.5;
      if (locationText.includes(token)) score += 1.5;
    });
    
    // Bonus untuk kecocokan exact (bobot lebih tinggi)
    queryTokens.forEach(token => {
      if (titleText.includes(token)) score += 2;
      if (descText.includes(token)) score += 1.5;
      if (categoryText.includes(token)) score += 1.5;
      if (locationText.includes(token)) score += 1;
    });
    
    return { ...doc, score };
  });
};

interface SmartSearchDashboardProps {
  onClose?: () => void;
}

const SmartSearchDashboard: React.FC<SmartSearchDashboardProps> = ({ onClose }) => {
  const { toast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [correctedQuery, setCorrectedQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  
  // Vocabulary untuk koreksi typo
  const vocabulary = useMemo(() => {
    const words = new Set<string>();
    items.forEach(item => {
      const text = `${item.title} ${item.description} ${item.category} ${item.location_campus}`;
      text.toLowerCase().split(/\s+/).forEach(word => words.add(word));
    });
    Object.keys(synonymDict).forEach(key => {
      words.add(key);
      synonymDict[key as keyof typeof synonymDict].forEach(syn => words.add(syn));
    });
    return Array.from(words);
  }, [items]);
  
  // Dapatkan kategori unik
  const categories = useMemo(() => {
    const cats = new Set(items.map(item => item.category));
    return ['all', ...Array.from(cats)];
  }, [items]);

  // Fetch items dari Supabase
  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('items')
        .select(`*, profiles!items_user_id_fkey(full_name)`)
        .eq('moderation_status', 'APPROVED')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setItems(data || []);
    } catch (error: any) {
      toast({ 
        title: "Error", 
        description: error.message, 
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);
  
  // Auto-suggestion
  useEffect(() => {
    if (searchQuery.length > 2) {
      const keywords = new Set<string>();
      
      items.forEach(item => {
        const text = `${item.title} ${item.description} ${item.category}`.toLowerCase();
        if (text.includes(searchQuery.toLowerCase())) {
          text.split(/\s+/).forEach(word => {
            if (word.includes(searchQuery.toLowerCase()) && word.length > 2) {
              keywords.add(word);
            }
          });
        }
      });
      
      // Tambahkan sinonim ke suggestion
      const queryTokens = searchQuery.toLowerCase().split(/\s+/);
      queryTokens.forEach(token => {
        if (token.length > 2) {
          const syns = getSynonyms(token);
          syns.forEach(syn => {
            if (syn !== token) keywords.add(syn);
          });
        }
      });
      
      setSuggestions(Array.from(keywords).slice(0, 6));
    } else {
      setSuggestions([]);
    }
  }, [searchQuery, items]);
  
  // Smart Search dengan koreksi typo
  useEffect(() => {
    if (searchQuery.length > 0) {
      // Koreksi typo
      const tokens = searchQuery.split(/\s+/).filter(t => t.length > 0);
      const corrected = tokens.map(token => correctTypo(token, vocabulary)).join(' ');
      
      if (corrected !== searchQuery && corrected.toLowerCase() !== searchQuery.toLowerCase()) {
        setCorrectedQuery(corrected);
      } else {
        setCorrectedQuery('');
      }
      
      // Pencarian dengan TF-IDF
      const scored = calculateTFIDF(corrected || searchQuery, items);
      
      // Filter berdasarkan tipe
      let filtered = scored;
      if (filterType !== 'all') {
        filtered = scored.filter(item => 
          item.report_type === filterType
        );
      }
      
      // Filter berdasarkan kategori
      if (selectedCategory !== 'all') {
        filtered = filtered.filter(item => item.category === selectedCategory);
      }
      
      // Urutkan berdasarkan score dan filter yang memiliki score > 0
      const results = filtered
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score);
      
      setSearchResults(results);
    } else {
      // Tampilkan semua data jika tidak ada query
      let allItems = [...items];
      
      if (filterType !== 'all') {
        allItems = allItems.filter(item => item.report_type === filterType);
      }
      
      if (selectedCategory !== 'all') {
        allItems = allItems.filter(item => item.category === selectedCategory);
      }
      
      setSearchResults(allItems.map(item => ({ ...item, score: 0 })));
      setCorrectedQuery('');
    }
  }, [searchQuery, filterType, selectedCategory, vocabulary, items]);

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'HILANG':
        return <Badge variant="destructive" className="bg-red-100 text-red-800">HILANG</Badge>;
      case 'DITEMUKAN':
        return <Badge className="bg-green-100 text-green-800">DITEMUKAN</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-lg mb-4">
            <Search className="text-blue-600" size={32} />
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Smart Search AI
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Temukan barang hilang dengan kecerdasan buatan & pencarian semantik
          </p>
          {onClose && (
            <Button onClick={onClose} variant="outline" className="mt-4">
              Kembali ke Dashboard Normal
            </Button>
          )}
        </div>
        
        {/* Search Box */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-4 text-gray-400" size={24} />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari barang... (misal: kunci mobil, hape samsung, topi hitam)"
              className="w-full pl-14 pr-4 py-6 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 transition-colors"
            />
          </div>
          
          {/* Auto-suggestion */}
          {suggestions.length > 0 && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-sm font-medium text-blue-700">💡 Saran:</span>
                {suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSearchQuery(sug)}
                    className="px-3 py-1 bg-white text-blue-700 rounded-full text-sm hover:bg-blue-100 border border-blue-200 transition-colors"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Koreksi Typo */}
          {correctedQuery && (
            <div className="mt-3 p-3 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={18} />
                <span className="text-sm text-gray-700">
                  Mungkin maksud Anda: <button 
                    onClick={() => setSearchQuery(correctedQuery)}
                    className="font-bold text-blue-600 hover:underline"
                  >
                    "{correctedQuery}"
                  </button>
                </span>
              </div>
            </div>
          )}
          
          {/* Filter Tipe */}
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Tipe Laporan:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => setFilterType('all')}
                variant={filterType === 'all' ? 'default' : 'outline'}
                size="sm"
              >
                Semua
              </Button>
              <Button
                onClick={() => setFilterType('HILANG')}
                variant={filterType === 'HILANG' ? 'default' : 'outline'}
                size="sm"
                className={filterType === 'HILANG' ? 'bg-red-600 hover:bg-red-700' : ''}
              >
                Hilang
              </Button>
              <Button
                onClick={() => setFilterType('DITEMUKAN')}
                variant={filterType === 'DITEMUKAN' ? 'default' : 'outline'}
                size="sm"
                className={filterType === 'DITEMUKAN' ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                Ditemukan
              </Button>
            </div>
          </div>
          
          {/* Filter Kategori */}
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Kategori:</p>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <Button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  size="sm"
                  className={selectedCategory === cat ? 'bg-purple-600 hover:bg-purple-700' : ''}
                >
                  {cat === 'all' ? 'Semua' : cat}
                </Button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-lg border-l-4 border-blue-500">
            <p className="text-sm text-gray-600">Total Data</p>
            <p className="text-2xl font-bold text-gray-800">{items.length}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg border-l-4 border-red-500">
            <p className="text-sm text-gray-600">Barang Hilang</p>
            <p className="text-2xl font-bold text-gray-800">
              {items.filter(i => i.report_type === 'HILANG').length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg border-l-4 border-green-500">
            <p className="text-sm text-gray-600">Barang Ditemukan</p>
            <p className="text-2xl font-bold text-gray-800">
              {items.filter(i => i.report_type === 'DITEMUKAN').length}
            </p>
          </div>
        </div>
        
        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">
            Hasil Pencarian {searchQuery && `"${searchQuery}"`}
            <span className="ml-2 text-sm font-normal text-gray-500">
              ({searchResults.length} item)
            </span>
          </h2>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {searchResults.length === 0 && searchQuery && (
              <div className="col-span-full bg-white rounded-xl p-8 text-center shadow-lg">
                <AlertCircle className="mx-auto mb-4 text-gray-400" size={48} />
                <p className="text-gray-600 text-lg font-medium">
                  Tidak ada hasil yang cocok dengan "{searchQuery}"
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  Coba kata kunci lain atau gunakan saran pencarian
                </p>
              </div>
            )}
            
            {searchResults.length === 0 && !searchQuery && (
              <div className="col-span-full bg-white rounded-xl p-8 text-center shadow-lg">
                <Package className="mx-auto mb-4 text-gray-400" size={48} />
                <p className="text-gray-600 text-lg">
                  Belum ada data barang yang disetujui
                </p>
              </div>
            )}
            
            {searchResults.map((item) => (
              <Card key={item.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                {item.image_url && (
                  <div className="aspect-video overflow-hidden bg-gray-100">
                    <img 
                      src={item.image_url} 
                      alt={item.title}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                    {searchQuery && item.score > 0 && (
                      <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-bold">
                        Score: {item.score.toFixed(1)}
                      </div>
                    )}
                  </div>
                )}
                
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <CardTitle className="text-lg font-semibold line-clamp-2">
                      {item.title}
                    </CardTitle>
                    {getTypeBadge(item.report_type)}
                  </div>
                  {item.description && (
                    <CardDescription className="line-clamp-2">
                      {item.description}
                    </CardDescription>
                  )}
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {item.category && (
                        <Badge variant="outline" className="text-xs">
                          {item.category}
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs bg-purple-50">
                        ✓ Approved
                      </Badge>
                    </div>
                    
                    <div className="space-y-2 text-sm text-gray-500">
                      {item.location_campus && (
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="flex-shrink-0" />
                          <span className="line-clamp-1">{item.location_campus}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="flex-shrink-0" />
                        <span>
                          {new Date(item.report_date || item.created_at).toLocaleDateString('id-ID', { 
                            day: 'numeric', 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </span>
                      </div>
                    </div>
                    
                    <Link to={`/detail/${item.id}`}>
                      <Button variant="outline" className="w-full">
                        Lihat Detail
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {/* Info Box */}
        {!searchQuery && searchResults.length > 0 && (
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border-2 border-blue-200">
            <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
              <CheckCircle className="text-green-600" />
              Fitur Smart Search AI:
            </h3>
            <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-700">
              <div className="flex gap-2">
                <span className="text-blue-600">✨</span>
                <div>
                  <strong>Pencarian Semantik:</strong> Sistem memahami makna kata, bukan hanya teks persis
                </div>
              </div>
              <div className="flex gap-2">
                <span className="text-purple-600">🔍</span>
                <div>
                  <strong>Sinonim Cerdas:</strong> "kantong uang" = "dompet", "hape" = "hp"
                </div>
              </div>
              <div className="flex gap-2">
                <span className="text-green-600">✅</span>
                <div>
                  <strong>Koreksi Typo:</strong> Otomatis perbaiki salah ketik
                </div>
              </div>
              <div className="flex gap-2">
                <span className="text-orange-600">💡</span>
                <div>
                  <strong>Auto-Suggestion:</strong> Saran kata kunci relevan
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartSearchDashboard;