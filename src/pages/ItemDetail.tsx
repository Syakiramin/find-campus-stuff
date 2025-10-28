import { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  ArrowLeft, Calendar, MapPin, Package, User, 
  MessageCircle, Phone, Mail, Clock, CheckCircle, 
  AlertTriangle, Edit, Trash2, Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface ItemDetail {
  id: string;
  title: string;
  description: string;
  report_type: 'HILANG' | 'DITEMUKAN';
  image_url?: string;
  category?: string;
  location_campus?: string;
  report_date: string;
  status: 'OPEN' | 'CLAIMED' | 'CLOSED';
  moderation_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  updated_at: string;
  user_id: string;
  profiles: {
    full_name: string;
    role: string;
  } | null;
}

interface ContactInfo {
  id: string;
  user_id: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
}

const ItemDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [item, setItem] = useState<ItemDetail | null>(null);
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showContact, setShowContact] = useState(false);
  const [viewCount, setViewCount] = useState(0);

  useEffect(() => {
    if (id) {
      fetchItemDetail();
      incrementViewCount();
    }
  }, [id]);

  const fetchItemDetail = async () => {
    try {
      const { data: itemData, error: itemError } = await supabase
        .from('items')
        .select(`
          *,
          profiles!items_user_id_fkey (
            full_name,
            role
          )
        `)
        .eq('id', id)
        .single();

      if (itemError) {
        console.error('Error fetching item:', itemError);
        throw itemError;
      }
      
      setItem(itemData);

      // Fetch contact info if user is logged in
      if (user) {
        const { data: contactData, error: contactError } = await supabase
          .from('profiles')
          .select('id, user_id')
          .eq('user_id', itemData.user_id)
          .single();

        if (!contactError && contactData) {
          setContactInfo({
            id: contactData.id,
            user_id: contactData.user_id,
            email: user.email || '',
            phone: '',
            whatsapp: ''
          });
        }
      }
    } catch (error) {
      console.error('Error fetching item detail:', error);
      toast({
        title: "Error",
        description: "Gagal memuat detail barang",
        variant: "destructive",
      });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const incrementViewCount = async () => {
    try {
      // This would typically be stored in a separate views table
      // For now, we'll just simulate it
      setViewCount(Math.floor(Math.random() * 50) + 1);
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  };

  const handleStatusUpdate = async (newStatus: 'CLAIMED' | 'CLOSED') => {
    if (!item || !user || item.user_id !== user.id) return;

    try {
      const { error } = await supabase
        .from('items')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', item.id);

      if (error) throw error;

      setItem(prev => prev ? { ...prev, status: newStatus } : null);
      
      toast({
        title: "Berhasil!",
        description: `Status berhasil diubah menjadi ${newStatus}`,
      });
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: "Error",
        description: "Gagal mengubah status",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!item || !user) return;
    
    // Only owner or admin can delete
    if (item.user_id !== user.id && profile?.role !== 'ADMIN') return;
    
    if (!confirm('Apakah Anda yakin ingin menghapus laporan ini?')) return;

    try {
      const { error } = await supabase
        .from('items')
        .delete()
        .eq('id', item.id);

      if (error) throw error;

      toast({
        title: "Berhasil!",
        description: "Laporan berhasil dihapus",
      });
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Error deleting item:', error);
      toast({
        title: "Error",
        description: "Gagal menghapus laporan",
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

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Barang tidak ditemukan</h2>
          <p className="text-muted-foreground mb-4">Laporan yang Anda cari tidak ada atau telah dihapus</p>
          <Link to="/dashboard">
            <Button>Kembali ke Dashboard</Button>
          </Link>
        </div>
      </div>
    );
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

  const isOwner = user.id === item.user_id;
  const isAdmin = profile?.role === 'ADMIN';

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
                  Kembali
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Detail Laporan</h1>
                <p className="text-sm text-muted-foreground">Informasi lengkap barang</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Eye className="h-4 w-4" />
                <span>{viewCount} views</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Item Info Card */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <Badge className={`${getTypeColor(item.report_type)}`}>
                          {item.report_type}
                        </Badge>
                        <Badge className={`${getStatusColor(item.status)}`}>
                          {item.status}
                        </Badge>
                        {isAdmin && (
                          <Badge variant={item.moderation_status === 'APPROVED' ? 'default' : item.moderation_status === 'REJECTED' ? 'destructive' : 'secondary'}>
                            {item.moderation_status}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-2xl mb-2">{item.title}</CardTitle>
                      <CardDescription className="text-base">
                        {item.description || 'Tidak ada deskripsi'}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  {/* Image */}
                  {item.image_url && (
                    <div className="rounded-lg overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-80 object-cover"
                      />
                    </div>
                  )}

                  {/* Details */}
                  <div className="grid gap-4 md:grid-cols-2">
                    {item.category && (
                      <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                        <Package className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="text-sm font-medium">Kategori</div>
                          <div className="text-sm text-muted-foreground">{item.category}</div>
                        </div>
                      </div>
                    )}
                    
                    {item.location_campus && (
                      <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                        <MapPin className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="text-sm font-medium">Lokasi</div>
                          <div className="text-sm text-muted-foreground">{item.location_campus}</div>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">Tanggal Laporan</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(item.report_date).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">Terakhir Diperbarui</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(item.updated_at).toLocaleDateString('id-ID')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Owner/Admin Actions */}
                  {(isOwner || isAdmin) && (
                    <>
                      <Separator />
                      <div className="space-y-4">
                        <h4 className="font-medium">
                          {isAdmin && !isOwner ? 'Aksi Admin' : 'Kelola Laporan'}
                        </h4>
                        <div className="flex flex-wrap gap-3">
                          {item.status === 'OPEN' && isOwner && (
                            <>
                              <Button
                                variant="outline"
                                className="text-green-600 border-green-200 hover:bg-green-50"
                                onClick={() => handleStatusUpdate('CLAIMED')}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Tandai Diklaim
                              </Button>
                              <Button
                                variant="outline"
                                className="text-gray-600 border-gray-200 hover:bg-gray-50"
                                onClick={() => handleStatusUpdate('CLOSED')}
                              >
                                <AlertTriangle className="h-4 w-4 mr-2" />
                                Tutup Laporan
                              </Button>
                            </>
                          )}
                          {(isOwner || isAdmin) && (
                            <Button
                              variant="outline"
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={handleDelete}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Hapus Laporan
                            </Button>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Reporter Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Dilaporkan Oleh
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar>
                      <AvatarFallback>
                        {item.profiles?.full_name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">
                        {item.profiles?.full_name || 'User'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {item.profiles?.role || 'Pengguna'}
                      </div>
                    </div>
                  </div>
                  
                  {!isOwner && (
                    <div className="space-y-3">
                      <Separator />
                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Hubungi Pelapor</h5>
                        {showContact && contactInfo ? (
                          <div className="space-y-2">
                            {contactInfo.email && (
                              <div className="flex items-center gap-2 text-sm">
                                <Mail className="h-4 w-4" />
                                <span>{contactInfo.email}</span>
                              </div>
                            )}
                            {contactInfo.phone && (
                              <div className="flex items-center gap-2 text-sm">
                                <Phone className="h-4 w-4" />
                                <span>{contactInfo.phone}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full"
                            onClick={() => setShowContact(true)}
                          >
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Tampilkan Kontak
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Related Items */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Tips Keamanan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <p>Selalu bertemu di tempat yang aman dan ramai</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <p>Verifikasi identitas sebelum bertemu</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <p>Jangan berikan informasi pribadi yang sensitif</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <p>Laporkan aktivitas mencurigakan</p>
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

export default ItemDetail;