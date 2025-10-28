import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Package, ArrowRight, Calendar, MapPin, Users, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Item {
  id: string;
  title: string;
  description: string;
  report_type: 'HILANG' | 'DITEMUKAN';
  image_url?: string;
  category?: string;
  location_campus?: string;
  report_date: string;
  status: 'OPEN' | 'CLAIMED' | 'CLOSED';
  created_at: string;
}

const Index = () => {
  const { user } = useAuth();
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    totalItems: 0,
    foundItems: 0,
    lostItems: 0,
    resolvedItems: 0
  });

  useEffect(() => {
    fetchRecentItems();
    fetchStats();
  }, []);

  const fetchRecentItems = async () => {
    try {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('report_type', 'DITEMUKAN')
        .eq('status', 'OPEN')
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) throw error;
      setRecentItems(data || []);
    } catch (error) {
      console.error('Error fetching recent items:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const { data, error } = await supabase
        .from('items')
        .select('report_type, status');

      if (error) throw error;
      
      const totalItems = data?.length || 0;
      const foundItems = data?.filter(item => item.report_type === 'DITEMUKAN').length || 0;
      const lostItems = data?.filter(item => item.report_type === 'HILANG').length || 0;
      const resolvedItems = data?.filter(item => item.status === 'CLAIMED' || item.status === 'CLOSED').length || 0;

      setStats({
        totalItems,
        foundItems,
        lostItems,
        resolvedItems
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/dashboard?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const getTypeColor = (type: string) => {
    return type === 'HILANG' 
      ? 'bg-red-100 text-red-800 border-red-300' 
      : 'bg-emerald-100 text-emerald-800 border-emerald-300';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
              <div className="p-1.5 md:p-2 rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground flex-shrink-0">
                <Search className="h-4 w-4 md:h-6 md:w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base md:text-2xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent truncate">
                  Lost & Found
                </h1>
                <p className="text-xs md:text-sm text-muted-foreground hidden sm:block">Platform Lost & Found untuk komunitas kampus</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
              {user ? (
                <Link to="/dashboard">
                  <Button size="sm" className="bg-gradient-to-r from-primary to-primary/90 text-xs md:text-sm">
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <Link to="/auth">
                  <Button size="sm" className="bg-gradient-to-r from-primary to-primary/90 text-xs md:text-sm whitespace-nowrap">
                    Login
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-10 md:py-16 lg:py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent leading-tight">
              Temukan Barang Hilang Anda
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-muted-foreground mb-6 md:mb-8 px-2">
              Platform terpercaya untuk melaporkan dan mencari barang hilang di lingkungan kampus. 
              Bergabunglah dengan komunitas yang saling membantu.
            </p>
            
            <form onSubmit={handleSearch} className="max-w-md mx-auto mb-6 md:mb-8 px-2">
              <div className="relative">
                <Search className="absolute left-3 md:left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 md:h-5 md:w-5" />
                <Input
                  type="text"
                  placeholder="Cari barang yang hilang..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 md:pl-12 pr-4 py-4 md:py-6 text-sm md:text-lg rounded-xl border-2 focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </form>

            {!user && (
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center px-4">
                <Link to="/auth" className="w-full sm:w-auto">
                  <Button size="lg" className="bg-gradient-to-r from-primary to-primary/90 px-6 md:px-8 w-full sm:w-auto">
                    Mulai Sekarang
                    <ArrowRight className="h-4 w-4 md:h-5 md:w-5 ml-2" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-10 md:py-16 bg-card/30">
        <div className="container mx-auto px-4">
          <h3 className="text-xl md:text-2xl font-bold text-center mb-8 md:mb-12">Statistik Platform</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
            <Card className="text-center p-4 md:p-6 border-2 hover:border-primary/20 transition-colors">
              <Package className="h-6 w-6 md:h-8 md:w-8 text-primary mx-auto mb-2" />
              <div className="text-xl md:text-2xl font-bold text-foreground">{stats.totalItems}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Total Laporan</div>
            </Card>
            <Card className="text-center p-4 md:p-6 border-2 hover:border-emerald-500/20 transition-colors">
              <Search className="h-6 w-6 md:h-8 md:w-8 text-emerald-600 mx-auto mb-2" />
              <div className="text-xl md:text-2xl font-bold text-foreground">{stats.foundItems}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Barang Ditemukan</div>
            </Card>
            <Card className="text-center p-4 md:p-6 border-2 hover:border-red-500/20 transition-colors">
              <Package className="h-6 w-6 md:h-8 md:w-8 text-red-600 mx-auto mb-2" />
              <div className="text-xl md:text-2xl font-bold text-foreground">{stats.lostItems}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Barang Hilang</div>
            </Card>
            <Card className="text-center p-4 md:p-6 border-2 hover:border-blue-500/20 transition-colors">
              <TrendingUp className="h-6 w-6 md:h-8 md:w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-xl md:text-2xl font-bold text-foreground">{stats.resolvedItems}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Kasus Terpecahkan</div>
            </Card>
          </div>
        </div>
      </section>

      {/* Recent Found Items */}
      <section className="py-10 md:py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
            <div>
              <h3 className="text-xl md:text-2xl font-bold mb-1 md:mb-2">Barang Ditemukan Terbaru</h3>
              <p className="text-sm md:text-base text-muted-foreground">Mungkin ada barang Anda di sini</p>
            </div>
            <Link to={user ? "/dashboard" : "/auth"} className="w-full sm:w-auto">
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                Lihat Semua
                <ArrowRight className="h-3 w-3 md:h-4 md:w-4 ml-2" />
              </Button>
            </Link>
          </div>

          {recentItems.length === 0 ? (
            <div className="text-center py-8 md:py-12">
              <Package className="h-10 w-10 md:h-12 md:w-12 text-muted-foreground mx-auto mb-3 md:mb-4 opacity-50" />
              <p className="text-sm md:text-base text-muted-foreground">Belum ada laporan barang ditemukan</p>
            </div>
          ) : (
            <div className="grid gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentItems.map((item) => (
                <Card key={item.id} className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                  <CardHeader className="pb-3 p-4 md:p-6">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base md:text-lg line-clamp-2">{item.title}</CardTitle>
                      <Badge className={`text-xs flex-shrink-0 ${getTypeColor(item.report_type)}`}>
                        {item.report_type}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2 text-xs md:text-sm">
                      {item.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0 p-4 md:p-6">
                    {item.image_url && (
                      <div className="mb-3 md:mb-4 rounded-md overflow-hidden">
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-32 md:h-40 object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>
                    )}
                    
                    <div className="space-y-1.5 md:space-y-2 text-xs md:text-sm text-muted-foreground mb-3 md:mb-4">
                      {item.category && (
                        <div className="flex items-center gap-2">
                          <Package className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{item.category}</span>
                        </div>
                      )}
                      {item.location_campus && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{item.location_campus}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3 flex-shrink-0" />
                        <span>{new Date(item.report_date).toLocaleDateString('id-ID')}</span>
                      </div>
                    </div>
                    
                    <Link to={user ? `/dashboard` : `/auth`}>
                      <Button variant="outline" size="sm" className="w-full text-xs md:text-sm">
                        {user ? 'Lihat Detail' : 'Login untuk Melihat'}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-10 md:py-16 bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 px-4">Siap Membantu Komunitas Kampus?</h3>
          <p className="text-sm md:text-base text-muted-foreground mb-6 md:mb-8 max-w-2xl mx-auto px-4">
            Bergabunglah dengan ribuan mahasiswa yang sudah saling membantu menemukan barang hilang. 
            Buat laporan atau bantu orang lain menemukan barang mereka.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center px-4">
            <Link to="/auth" className="w-full sm:w-auto">
              <Button size="lg" className="bg-gradient-to-r from-primary to-primary/90 w-full sm:w-auto">
                {user ? 'Buat Laporan' : 'Daftar Sekarang'}
                <ArrowRight className="h-4 w-4 md:h-5 md:w-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card/30 py-6 md:py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="p-1.5 md:p-2 rounded-lg bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                <Search className="h-3 w-3 md:h-4 md:w-4" />
              </div>
              <div>
                <div className="text-sm md:text-base font-semibold">Lost & Found</div>
                <div className="text-xs text-muted-foreground">Platform Lost & Found Kampus</div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 md:gap-6 text-xs md:text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Users className="h-3 w-3 md:h-4 md:w-4" />
                <span>Komunitas Kampus</span>
              </div>
              <Link to="/docs" className="text-xs hover:text-primary transition-colors">
                Dokumentasi
              </Link>
              <div className="text-xs">© 2024 Lost & Found</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
