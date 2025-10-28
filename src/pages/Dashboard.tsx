// src/pages/Dashboard.tsx

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, LogOut, Package, Calendar, MapPin, User, Camera, Shield, AlertCircle, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tables } from '@/integrations/supabase/types';

// Gunakan tipe data yang digenerate dari Supabase
type Item = Tables<'items'> & {
  profiles: { full_name: string } | null;
};

// ========== SMART SEARCH FUNCTIONS ==========

// Kamus sinonim untuk Bahasa Indonesia
const synonymDict: Record<string, string[]> = {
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

// Fungsi Levenshtein Distance untuk deteksi typo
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

// Fungsi TF-IDF untuk scoring
const calculateTFIDF = (query: string, documents: Item[]): (Item & { score: number })[] => {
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
    
    // Pencarian dengan sinonim (bobot berbeda)
    expandedTokens.forEach(token => {
      if (titleText.includes(token)) score += 3;
      if (descText.includes(token)) score += 2;
      if (categoryText.includes(token)) score += 2.5;
      if (locationText.includes(token)) score += 1.5;
    });
    
    // Bonus untuk kecocokan exact
    queryTokens.forEach(token => {
      if (titleText.includes(token)) score += 2;
      if (descText.includes(token)) score += 1.5;
      if (categoryText.includes(token)) score += 1.5;
      if (locationText.includes(token)) score += 1;
    });
    
    return { ...doc, score };
  });
};

// ========== END SMART SEARCH FUNCTIONS ==========

const Dashboard = () => {
  const { user, profile, loading, signOut } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<Item[]>([]);
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [isLoadingItems, setIsLoadingItems] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('semua');
  const [filterCategory, setFilterCategory] = useState<string>('semua');
  const [sortBy, setSortBy] = useState<string>('terbaru');
  const [isSmartSearching, setIsSmartSearching] = useState(false);
  const [useSmartSearch, setUseSmartSearch] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Smart Search specific states
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [correctedQuery, setCorrectedQuery] = useState('');
  const [smartSearchScore, setSmartSearchScore] = useState<Record<string, number>>({});

  // State untuk menyimpan classes dari API
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [superCategories, setSuperCategories] = useState<string[]>([]);

  // Vocabulary untuk koreksi typo (dibangun dari data items)
  const vocabulary = useMemo(() => {
    const words = new Set<string>();
    items.forEach(item => {
      const text = `${item.title} ${item.description} ${item.category} ${item.location_campus}`;
      text.toLowerCase().split(/\s+/).forEach(word => {
        if (word.length > 2) words.add(word);
      });
    });
    Object.keys(synonymDict).forEach(key => {
      words.add(key);
      synonymDict[key].forEach(syn => words.add(syn));
    });
    return Array.from(words);
  }, [items]);

  const fetchItems = async () => {
    setIsLoadingItems(true);
    try {
      const { data, error } = await supabase
        .from('items')
        .select(`*, profiles!items_user_id_fkey(full_name)`)
        .eq('moderation_status', 'APPROVED')
        .order('created_at', { ascending: false });
      if (error) throw error;
      const itemsData = (data as Item[]) || [];
      setItems(itemsData);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setIsLoadingItems(false);
    }
  };

  // Load classes dari API saat component mount
  useEffect(() => {
    const loadClasses = async () => {
      try {
        const response = await fetch('https://python-server-lostnfound-production.up.railway.app/');
        if (response.ok) {
          const data = await response.json();
          if (data.classes) {
            setAvailableClasses(data.classes);
            const superCats = ['Elektronik', 'Aksesoris', 'Pakaian', 'Tas & Dompet', 'Buku & Alat Tulis', 'Kendaraan', 'Dokumen', 'Perhiasan', 'Alat Olahraga', 'Lainnya'];
            setSuperCategories(superCats);
          }
        }
      } catch (error) {
        console.error('Error loading classes:', error);
      }
    };
    loadClasses();
  }, []);

  useEffect(() => {
    fetchItems();
  }, []);

  // Auto-suggestion - hanya aktif ketika Smart Search dicentang
  useEffect(() => {
    if (useSmartSearch && searchQuery.length > 2) {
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
            if (syn !== token && syn.length > 2) keywords.add(syn);
          });
        }
      });
      
      setSuggestions(Array.from(keywords).slice(0, 6));
    } else {
      setSuggestions([]);
    }
  }, [searchQuery, items, useSmartSearch]);

  // Smart Search dengan sinonim dan typo correction
  const performLocalSmartSearch = (query: string) => {
    // 1. Koreksi typo
    const tokens = query.split(/\s+/).filter(t => t.length > 0);
    const corrected = tokens.map(token => correctTypo(token, vocabulary)).join(' ');
    
    if (corrected !== query && corrected.toLowerCase() !== query.toLowerCase()) {
      setCorrectedQuery(corrected);
    } else {
      setCorrectedQuery('');
    }
    
    // 2. Pencarian dengan TF-IDF dan sinonim
    const scored = calculateTFIDF(corrected || query, items);
    
    // 3. Filter yang memiliki score > 0 dan urutkan
    const results = scored
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);
    
    // 4. Simpan score untuk ditampilkan
    const scoreMap: Record<string, number> = {};
    results.forEach(item => {
      scoreMap[item.id] = item.score;
    });
    setSmartSearchScore(scoreMap);
    
    setFilteredItems(results);
    
    toast({ 
      title: "🎯 Smart Search", 
      description: `Ditemukan ${results.length} hasil dengan pencarian cerdas (sinonim & auto-correct).`,
      duration: 3000,
    });
  };
  
  // Image Search menggunakan Python Server
  const handleImageSearch = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoadingItems(true);
    toast({ title: "Mencari dengan gambar..." });

    try {
        const formData = new FormData();
        formData.append('file', file);

        const classifyResponse = await fetch('https://python-server-lostnfound-production.up.railway.app/predict', {
            method: 'POST',
            body: formData,
        });

        if (!classifyResponse.ok) {
            throw new Error('Gagal mengklasifikasi gambar');
        }

        const classifyData = await classifyResponse.json();
        
        const allItems = await supabase
            .from('items')
            .select(`*, profiles!items_user_id_fkey(full_name)`)
            .eq('moderation_status', 'APPROVED')
            .order('created_at', { ascending: false });

        if (allItems.error) throw allItems.error;

        const filtered = (allItems.data as Item[]).filter(item => {
            const matchClass = classifyData.top1?.class && item.title?.toLowerCase().includes(classifyData.top1.class.toLowerCase());
            const matchSuperCategory = classifyData.super_category && item.category?.toLowerCase().includes(classifyData.super_category.toLowerCase());
            const matchDescription = classifyData.top1?.class && item.description?.toLowerCase().includes(classifyData.top1.class.toLowerCase());
            
            return matchClass || matchSuperCategory || matchDescription;
        });
        
        setFilteredItems(filtered);
        setSearchQuery(`image:${classifyData.top1?.class || 'unknown'}`);
        
        if (filtered.length === 0) {
            toast({ 
                title: "Hasil Pencarian Gambar", 
                description: `Tidak ada data "${classifyData.top1?.class || 'unknown'}" ditemukan` 
            });
        } else {
            toast({ 
                title: "Hasil Pencarian Gambar", 
                description: `Ditemukan ${filtered.length} hasil untuk "${classifyData.top1?.class || 'unknown'}"` 
            });
        }

    } catch (error: any) {
        console.error('Error Image Search:', error);
        toast({ title: "Error Image Search", description: error.message, variant: "destructive" });
    } finally {
        setIsLoadingItems(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setFilteredItems([]);
      setCorrectedQuery('');
      setSmartSearchScore({});
      return;
    }

    // CEK: Apakah Smart Search dicentang?
    if (useSmartSearch) {
      // GUNAKAN SMART SEARCH
      performLocalSmartSearch(searchQuery);
    } else {
      // GUNAKAN REGULAR SEARCH (SQL LIKE)
      const filtered = items.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredItems(filtered);
      setCorrectedQuery('');
      setSmartSearchScore({});
      toast({ title: "Pencarian", description: `Ditemukan ${filtered.length} hasil.` });
    }
  };

  const applyFilters = () => {
    let filtered = searchQuery ? filteredItems : items;

    if (filterType !== 'semua') {
      filtered = filtered.filter(item => item.report_type === filterType);
    }

    if (filterCategory !== 'semua') {
      filtered = filtered.filter(item => item.category === filterCategory);
    }

    // Apply sorting (skip jika Smart Search aktif karena sudah sorted by score)
    if (!useSmartSearch || !searchQuery) {
      switch (sortBy) {
        case 'terlama':
          filtered = [...filtered].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
          break;
        case 'judul':
          filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
          break;
        default: // terbaru
          filtered = [...filtered].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
    }

    return filtered;
  };

  const displayedItems = applyFilters();

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Memuat...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <Badge variant="destructive">Terbuka</Badge>;
      case 'RESOLVED':
        return <Badge variant="secondary">Selesai</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'HILANG':
        return <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-200">Hilang</Badge>;
      case 'DITEMUKAN':
        return <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200">Ditemukan</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-base md:text-xl font-bold truncate">Lost & Found</h1>
              <p className="text-xs md:text-sm text-muted-foreground truncate">
                Selamat datang, {profile?.full_name || (() => {
                  const email = user?.email || '';
                  // Check if email matches ITH student format
                  const ithMatch = email.match(/^([a-z]+)\.(\d+)@mahasiswa\.ith\.ac\.id$/i);
                  if (ithMatch) {
                    // Extract name from email and capitalize properly
                    const name = ithMatch[1]
                      .split(/(?=[A-Z])/) // Split at capital letters
                      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                      .join(' ');
                    return name;
                  }
                  return email;
                })()}
              </p>
            </div>  
            <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
              <Link to="/lapor">
                <Button size="sm" className="bg-gradient-to-r from-primary to-primary/90">
                  <Plus className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />
                  <span className="hidden md:inline">Lapor Barang</span>
                </Button>
              </Link>
              <Link to="/profile">
                <Button variant="outline" size="sm">
                  <User className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />
                  <span className="hidden sm:inline">Profil</span>
                </Button>
              </Link>
              {profile?.role === 'ADMIN' && (
                <Link to="/admin">
                  <Button variant="outline" size="sm">
                    <Shield className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />
                    <span className="hidden sm:inline">Admin</span>
                  </Button>
                </Link>
              )}
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-4 md:py-6">
        <div className="mb-4 md:mb-6 space-y-3 md:space-y-4">
          {/* Search Bar */}
          <div className="flex gap-2 items-center">
            <div className="flex-1 relative min-w-0">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3 w-3 md:h-4 md:w-4" />
              <Input
                placeholder={useSmartSearch ? "Smart Search AI..." : "Cari barang..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-8 md:pl-10 text-sm md:text-base"
                disabled={isSmartSearching || isLoadingItems}
              />
              {isSmartSearching && ( 
                <div className="absolute right-8 md:right-10 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin w-3 h-3 md:w-4 md:h-4 border-2 border-primary border-t-transparent rounded-full"></div>
                </div> 
              )}
            </div>
            <Button size="sm" onClick={handleSearch} disabled={isSmartSearching || isLoadingItems} className="flex-shrink-0">
              {useSmartSearch && <Sparkles className="h-3 w-3 md:h-4 md:w-4 md:mr-2" />}
              <span className="hidden sm:inline">Cari</span>
              <Search className="h-3 w-3 md:h-4 md:w-4 sm:hidden" />
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => fileInputRef.current?.click()} 
              title="Cari dengan gambar" 
              disabled={isLoadingItems}
              className="flex-shrink-0"
            >
              <Camera className="h-3 w-3 md:h-4 md:w-4" />
            </Button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageSearch} 
              className="hidden" 
              accept="image/*" 
            />
          </div>

          {/* Auto-Suggestion - Hanya muncul jika Smart Search dicentang */}
          {useSmartSearch && suggestions.length > 0 && (
            <div className="p-2 md:p-3 bg-blue-50 border-2 border-blue-200 rounded-lg animate-in fade-in duration-300">
              <div className="flex flex-wrap gap-1.5 md:gap-2 items-center">
                <span className="text-xs md:text-sm font-medium text-blue-700 flex-shrink-0">💡 Saran:</span>
                {suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSearchQuery(sug)}
                    className="px-2 md:px-3 py-1 bg-white text-blue-700 rounded-full text-xs md:text-sm hover:bg-blue-100 border border-blue-300 transition-all hover:scale-105"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Typo Correction - Hanya muncul jika Smart Search dicentang */}
          {useSmartSearch && correctedQuery && (
            <div className="p-2 md:p-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg animate-in fade-in duration-300">
              <div className="flex items-start gap-2">
                <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={16} />
                <span className="text-xs md:text-sm text-gray-700">
                  Maksud Anda: <button 
                    onClick={() => {
                      setSearchQuery(correctedQuery);
                      handleSearch();
                    }}
                    className="font-bold text-blue-600 hover:underline"
                  >
                    "{correctedQuery}"
                  </button>
                </span>
              </div>
            </div>
          )}

          {/* Checkbox & Filters */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 md:gap-4">
            <div className="flex items-center gap-2 flex-shrink-0">
              <input 
                type="checkbox" 
                id="smartSearch" 
                checked={useSmartSearch}
                onChange={(e) => {
                  setUseSmartSearch(e.target.checked);
                  // Clear Smart Search states when unchecked
                  if (!e.target.checked) {
                    setCorrectedQuery('');
                    setSmartSearchScore({});
                    setSuggestions([]);
                  }
                }}
                className="rounded border-gray-300 cursor-pointer" 
              />
              <label htmlFor="smartSearch" className="text-xs md:text-sm text-muted-foreground cursor-pointer select-none flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-blue-600" />
                <span className="hidden sm:inline">Gunakan Pencarian Cerdas AI</span>
                <span className="sm:hidden">Smart Search AI</span>
              </label>
            </div>
            
            <div className="flex gap-2 flex-wrap w-full sm:w-auto">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[calc(50%-4px)] sm:w-auto md:w-40 text-xs md:text-sm">
                  <SelectValue placeholder="Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="semua">Semua Tipe</SelectItem>
                  <SelectItem value="HILANG">Hilang</SelectItem>
                  <SelectItem value="DITEMUKAN">Ditemukan</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[calc(50%-4px)] sm:w-auto md:w-40 text-xs md:text-sm">
                  <SelectValue placeholder="Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="semua">Semua Kategori</SelectItem>
                  {superCategories.map((category) => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full sm:w-auto md:w-40 text-xs md:text-sm">
                  <SelectValue placeholder="Urutkan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="terbaru">Terbaru</SelectItem>
                  <SelectItem value="terlama">Terlama</SelectItem>
                  <SelectItem value="judul">A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoadingItems ? (
          <div className="flex justify-center items-center py-8 md:py-12">
            <div className="animate-spin w-6 h-6 md:w-8 md:h-8 border-4 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : displayedItems.length === 0 ? (
          <div className="text-center py-8 md:py-12">
            <Package className="h-12 w-12 md:h-16 md:w-16 mx-auto text-muted-foreground mb-3 md:mb-4" />
            <h3 className="text-base md:text-lg font-medium mb-2">
              {searchQuery ? 'Tidak ada hasil ditemukan' : 'Belum ada laporan'}
            </h3>
            <p className="text-sm md:text-base text-muted-foreground mb-3 md:mb-4 px-4">
              {searchQuery ? 'Coba kata kunci berbeda atau aktifkan Smart Search' : 'Mulai laporkan barang hilang atau ditemukan'}
            </p>
            {!searchQuery && (
              <Link to="/lapor">
                <Button size="sm">
                  <Plus className="h-3 w-3 md:h-4 md:w-4 mr-2" />
                  Buat Laporan Pertama
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Results Grid */}
            <div className="grid gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {displayedItems.map((item) => (
                <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {item.image_url && (
                    <div className="aspect-video overflow-hidden relative">
                      <img 
                        src={item.image_url} 
                        alt={item.title} 
                        className="w-full h-full object-cover"
                      />
                      {/* Smart Search Score Badge - Hanya muncul jika Smart Search aktif */}
                      {useSmartSearch && searchQuery && smartSearchScore[item.id] > 0 && (
                        <div className="absolute top-2 right-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-2 md:px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                          <Sparkles className="h-3 w-3" />
                          <span className="hidden sm:inline">Score:</span> {smartSearchScore[item.id].toFixed(1)}
                        </div>
                      )}
                    </div>
                  )}
                  <CardHeader className="pb-3 p-4 md:p-6">
                    <div className="flex justify-between items-start gap-2">
                      <CardTitle className="text-base md:text-lg font-semibold line-clamp-2">
                        {item.title}
                      </CardTitle>
                      <div className="flex flex-col gap-1 flex-shrink-0">
                        {getTypeBadge(item.report_type)}
                        {getStatusBadge(item.status || 'OPEN')}
                      </div>
                    </div>
                    {item.description && (
                      <CardDescription className="line-clamp-3 text-xs md:text-sm">
                        {item.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="pt-0 p-4 md:p-6">
                    <div className="space-y-2 md:space-y-3">
                      <div className="flex flex-wrap gap-1.5 md:gap-2">
                        {item.category && (
                          <Badge variant="outline" className="text-xs">
                            {item.category}
                          </Badge>
                        )}
                        {item.location_campus && (
                          <Badge variant="outline" className="text-xs flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            <span className="truncate max-w-[120px]">{item.location_campus}</span>
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between text-xs md:text-sm text-muted-foreground gap-2">
                        <div className="flex items-center gap-1 min-w-0">
                          <User className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{item.profiles?.full_name || 'Anonim'}</span>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <Calendar className="h-3 w-3" />
                          <span className="text-xs">{new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</span>
                        </div>
                      </div>
                      
                      <Link to={`/detail/${item.id}`}>
                        <Button variant="outline" size="sm" className="w-full text-xs md:text-sm">
                          Lihat Detail
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Info Box Smart Search - Hanya muncul jika Smart Search dicentang */}
            {useSmartSearch && (
              <div className="mt-6 md:mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 md:p-6 border-2 border-blue-200 shadow-lg animate-in fade-in duration-500">
                <h3 className="text-base md:text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Sparkles className="text-blue-600 flex-shrink-0" size={20} />
                  <span>Fitur Smart Search AI Aktif</span>
                </h3>
                <div className="grid sm:grid-cols-2 gap-3 md:gap-4 text-xs md:text-sm text-gray-700">
                  <div className="flex gap-2 md:gap-3 items-start">
                    <span className="text-xl md:text-2xl flex-shrink-0">✨</span>
                    <div className="min-w-0">
                      <strong className="text-blue-700">Pencarian Semantik</strong>
                      <p className="text-gray-600 mt-1">Sistem memahami makna kata</p>
                    </div>
                  </div>
                  <div className="flex gap-2 md:gap-3 items-start">
                    <span className="text-xl md:text-2xl flex-shrink-0">🔍</span>
                    <div className="min-w-0">
                      <strong className="text-purple-700">Sinonim Cerdas</strong>
                      <p className="text-gray-600 mt-1">"hape" = "hp" = "handphone"</p>
                    </div>
                  </div>
                  <div className="flex gap-2 md:gap-3 items-start">
                    <span className="text-xl md:text-2xl flex-shrink-0">✅</span>
                    <div className="min-w-0">
                      <strong className="text-green-700">Koreksi Typo</strong>
                      <p className="text-gray-600 mt-1">Perbaiki salah ketik otomatis</p>
                    </div>
                  </div>
                  <div className="flex gap-2 md:gap-3 items-start">
                    <span className="text-xl md:text-2xl flex-shrink-0">💡</span>
                    <div className="min-w-0">
                      <strong className="text-orange-700">Auto-Suggestion</strong>
                      <p className="text-gray-600 mt-1">Saran kata kunci relevan</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-blue-200">
                  <p className="text-xs text-gray-600">
                    <strong>Tips:</strong> Coba ketik "hape", "kantong uang", atau "kunci mobil" - sistem tetap menemukan hasil yang relevan!
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;