import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  User, Settings, BarChart3, ArrowLeft, Camera, 
  Package, TrendingUp, Clock, CheckCircle, AlertTriangle,
  Mail, Phone, MapPin, Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  role: string;
  created_at: string;
  updated_at: string;
}

interface UserStats {
  totalReports: number;
  openReports: number;
  claimedReports: number;
  closedReports: number;
  foundItems: number;
  lostItems: number;
}

interface UserItem {
  id: string;
  title: string;
  report_type: 'HILANG' | 'DITEMUKAN';
  status: 'OPEN' | 'CLAIMED' | 'CLOSED';
  created_at: string;
  category?: string;
  location_campus?: string;
}

const Profile = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats>({
    totalReports: 0,
    openReports: 0,
    claimedReports: 0,
    closedReports: 0,
    foundItems: 0,
    lostItems: 0
  });
  const [recentItems, setRecentItems] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  const [formData, setFormData] = useState({
    full_name: '',
    role: ''
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchUserStats();
      fetchRecentItems();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      
      setProfile(data);
      setFormData({
        full_name: data.full_name || '',
        role: data.role || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async () => {
    try {
      const { data, error } = await supabase
        .from('items')
        .select('report_type, status')
        .eq('user_id', user?.id);

      if (error) throw error;

      const totalReports = data?.length || 0;
      const openReports = data?.filter(item => item.status === 'OPEN').length || 0;
      const claimedReports = data?.filter(item => item.status === 'CLAIMED').length || 0;
      const closedReports = data?.filter(item => item.status === 'CLOSED').length || 0;
      const foundItems = data?.filter(item => item.report_type === 'DITEMUKAN').length || 0;
      const lostItems = data?.filter(item => item.report_type === 'HILANG').length || 0;

      setStats({
        totalReports,
        openReports,
        claimedReports,
        closedReports,
        foundItems,
        lostItems
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const fetchRecentItems = async () => {
    try {
      const { data, error } = await supabase
        .from('items')
        .select('id, title, report_type, status, created_at, category, location_campus')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setRecentItems(data || []);
    } catch (error) {
      console.error('Error fetching recent items:', error);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setUpdating(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          role: formData.role,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user?.id);

      if (error) throw error;

      setProfile(prev => prev ? {
        ...prev,
        full_name: formData.full_name,
        role: formData.role
      } : null);

      toast({
        title: "Berhasil!",
        description: "Profil berhasil diperbarui",
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Gagal memperbarui profil",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Berhasil!",
        description: "Anda telah keluar dari akun",
      });
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        title: "Error",
        description: "Gagal keluar dari akun",
        variant: "destructive",
      });
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'CLAIMED': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'CLOSED': return 'bg-gray-100 text-gray-800 border-gray-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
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
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Profil Saya</h1>
                <p className="text-sm text-muted-foreground">Kelola informasi akun Anda</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Profil
              </TabsTrigger>
              <TabsTrigger value="stats" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Statistik
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Pengaturan
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-3">
                {/* Profile Info */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Informasi Profil</CardTitle>
                      <CardDescription>
                        Perbarui informasi profil Anda
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleUpdateProfile} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="full_name">Nama Lengkap</Label>
                          <Input
                            id="full_name"
                            value={formData.full_name}
                            onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                            placeholder="Masukkan nama lengkap"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="role">Peran</Label>
                          <Input
                            id="role"
                            value={formData.role}
                            onChange={(e) => setFormData({...formData, role: e.target.value})}
                            placeholder="Contoh: Mahasiswa, Dosen, Staff"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input
                            value={user.email || ''}
                            disabled
                            className="bg-muted"
                          />
                          <p className="text-xs text-muted-foreground">
                            Email tidak dapat diubah
                          </p>
                        </div>

                        <Button type="submit" disabled={updating}>
                          {updating ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>

                {/* Profile Summary */}
                <div className="space-y-6">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center space-y-4">
                        <Avatar className="h-20 w-20 mx-auto">
                          <AvatarFallback className="text-xl">
                            {profile?.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">
                            {profile?.full_name || 'Nama tidak diset'}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {profile?.role || 'Peran tidak diset'}
                          </p>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Anggota sejak {new Date(profile?.created_at || '').toLocaleDateString('id-ID', { 
                              month: 'long', 
                              year: 'numeric' 
                            })}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Quick Stats */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Statistik Singkat</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Total Laporan</span>
                        <Badge variant="secondary">{stats.totalReports}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Masih Terbuka</span>
                        <Badge className="bg-emerald-100 text-emerald-800">{stats.openReports}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Terpecahkan</span>
                        <Badge className="bg-blue-100 text-blue-800">{stats.claimedReports + stats.closedReports}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Aktivitas Terbaru</CardTitle>
                  <CardDescription>
                    5 laporan terbaru yang Anda buat
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {recentItems.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                      <p className="text-muted-foreground">Belum ada laporan</p>
                      <Link to="/lapor">
                        <Button className="mt-4">Buat Laporan Pertama</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{item.title}</h4>
                              <Badge className={`text-xs ${getTypeColor(item.report_type)}`}>
                                {item.report_type}
                              </Badge>
                              <Badge className={`text-xs ${getStatusColor(item.status)}`}>
                                {item.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              {item.category && (
                                <div className="flex items-center gap-1">
                                  <Package className="h-3 w-3" />
                                  <span>{item.category}</span>
                                </div>
                              )}
                              {item.location_campus && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  <span>{item.location_campus}</span>
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{new Date(item.created_at).toLocaleDateString('id-ID')}</span>
                              </div>
                            </div>
                          </div>
                          <Link to={`/detail/${item.id}`}>
                            <Button variant="outline" size="sm">
                              Lihat
                            </Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Stats Tab */}
            <TabsContent value="stats" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Laporan</p>
                        <p className="text-2xl font-bold">{stats.totalReports}</p>
                      </div>
                      <Package className="h-8 w-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Barang Ditemukan</p>
                        <p className="text-2xl font-bold text-emerald-600">{stats.foundItems}</p>
                      </div>
                      <CheckCircle className="h-8 w-8 text-emerald-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Barang Hilang</p>
                        <p className="text-2xl font-bold text-red-600">{stats.lostItems}</p>
                      </div>
                      <AlertTriangle className="h-8 w-8 text-red-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Masih Terbuka</p>
                        <p className="text-2xl font-bold text-yellow-600">{stats.openReports}</p>
                      </div>
                      <Clock className="h-8 w-8 text-yellow-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Diklaim</p>
                        <p className="text-2xl font-bold text-blue-600">{stats.claimedReports}</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-blue-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Ditutup</p>
                        <p className="text-2xl font-bold text-gray-600">{stats.closedReports}</p>
                      </div>
                      <Package className="h-8 w-8 text-gray-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pengaturan Akun</CardTitle>
                  <CardDescription>
                    Kelola pengaturan dan keamanan akun Anda
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Informasi Akun</h4>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{user.email}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>ID Pengguna</Label>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-mono">{user.id.substring(0, 8)}...</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-medium text-red-600">Zona Bahaya</h4>
                    <p className="text-sm text-muted-foreground">
                      Tindakan berikut tidak dapat dibatalkan. Harap berhati-hati.
                    </p>
                    <Button 
                      variant="destructive" 
                      onClick={handleSignOut}
                      className="w-full md:w-auto"
                    >
                      Keluar dari Akun
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Profile;