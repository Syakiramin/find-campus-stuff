import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Shield, Users, Package, Download, Check, X, Trash2, Edit, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function Admin() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [pendingItems, setPendingItems] = useState<any[]>([]);
  const [allItems, setAllItems] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [moderatorNotes, setModeratorNotes] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate("/admin/login");
        return;
      }
      // Wait for profile to load before checking role
      if (profile) {
        if (profile.role !== "ADMIN") {
          navigate("/dashboard");
          return;
        }
        loadData();
      }
    }
  }, [authLoading, profile, user, navigate]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load pending items
      const { data: pending } = await supabase.from("items").select("*, profiles(full_name, role)").eq("moderation_status", "PENDING").order("created_at", { ascending: false });
      setPendingItems(pending || []);

      // Load all items
      const { data: items } = await supabase.from("items").select("*, profiles(full_name, role)").order("created_at", { ascending: false });
      setAllItems(items || []);

      // Load users
      const { data: profiles } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      setUsers(profiles || []);
    } catch (error) {
      console.error("Error loading data:", error);
      toast({ title: "Error", description: "Gagal memuat data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const moderateItem = async (itemId: string, status: "APPROVED" | "REJECTED") => {
    try {
      const { error } = await supabase
        .from("items")
        .update({
          moderation_status: status,
          moderated_by: user?.id,
          moderated_at: new Date().toISOString(),
          moderator_notes: moderatorNotes[itemId] || null,
        })
        .eq("id", itemId);

      if (error) throw error;

      toast({
        title: status === "APPROVED" ? "Item Disetujui" : "Item Ditolak",
        description: `Item berhasil ${status === "APPROVED" ? "disetujui" : "ditolak"}`,
      });

      loadData();
    } catch (error) {
      console.error("Error moderating item:", error);
      toast({ title: "Error", description: "Gagal memproses item", variant: "destructive" });
    }
  };

  const deleteItem = async (itemId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus item ini?")) return;

    try {
      const { error } = await supabase.from("items").delete().eq("id", itemId);
      if (error) throw error;

      toast({ title: "Berhasil", description: "Item berhasil dihapus" });
      loadData();
    } catch (error) {
      console.error("Error deleting item:", error);
      toast({ title: "Error", description: "Gagal menghapus item", variant: "destructive" });
    }
  };

  const updateUserRole = async (userId: string, newRole: string) => {
    try {
      const { error } = await supabase.from("profiles").update({ role: newRole }).eq("user_id", userId);

      if (error) throw error;

      toast({ title: "Berhasil", description: "Role pengguna berhasil diubah" });
      loadData();
    } catch (error) {
      console.error("Error updating user role:", error);
      toast({ title: "Error", description: "Gagal mengubah role", variant: "destructive" });
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus pengguna ini?")) return;

    try {
      const { error } = await supabase.from("profiles").delete().eq("user_id", userId);
      if (error) throw error;

      toast({ title: "Berhasil", description: "Pengguna berhasil dihapus" });
      loadData();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast({ title: "Error", description: "Gagal menghapus pengguna", variant: "destructive" });
    }
  };

  const downloadCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      toast({ title: "Error", description: "Tidak ada data untuk diunduh", variant: "destructive" });
      return;
    }

    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((item) =>
      Object.values(item)
        .map((val) => (typeof val === "object" ? JSON.stringify(val) : val))
        .join(",")
    );

    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}-${new Date().toISOString()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (authLoading || loading || !profile) {
    return <div className="flex justify-center items-center min-h-screen">Memuat...</div>;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (profile.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Kembali
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Shield className="h-6 w-6 text-primary" />
                  Admin Panel
                </h1>
                <p className="text-sm text-muted-foreground">Kelola pengguna dan laporan</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{profile?.full_name}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                  <h3 className="text-3xl font-bold mt-2">{pendingItems.length}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <Package className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Items</p>
                  <h3 className="text-3xl font-bold mt-2">{allItems.length}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Package className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                  <h3 className="text-3xl font-bold mt-2">{users.length}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 h-12">
            <TabsTrigger value="pending" className="gap-2">
              <Package className="h-4 w-4" />
              Pending ({pendingItems.length})
            </TabsTrigger>
            <TabsTrigger value="items" className="gap-2">
              <Package className="h-4 w-4" />
              Items ({allItems.length})
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users className="h-4 w-4" />
              Users ({users.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">Laporan Menunggu Moderasi</h2>
                <p className="text-sm text-muted-foreground mt-1">Tinjau dan moderasi laporan yang masuk</p>
              </div>
              <Button onClick={() => downloadCSV(pendingItems, "pending-items")} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download CSV
              </Button>
            </div>

            {pendingItems.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-16 text-center">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">Tidak ada item yang menunggu moderasi</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {pendingItems.map((item) => (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    {item.image_url && (
                      <div className="relative h-48 w-full overflow-hidden bg-muted">
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                        <Badge className="absolute top-4 right-4" variant={item.report_type === "HILANG" ? "destructive" : "default"}>
                          {item.report_type}
                        </Badge>
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle className="flex items-start justify-between gap-2">
                        <span className="line-clamp-2">{item.title}</span>
                        {!item.image_url && <Badge variant={item.report_type === "HILANG" ? "destructive" : "default"}>{item.report_type}</Badge>}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Users className="h-3 w-3" />
                        {item.profiles?.full_name} • {new Date(item.created_at).toLocaleDateString("id-ID")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-3 text-sm bg-muted/50 p-3 rounded-lg">
                        <div>
                          <p className="text-muted-foreground text-xs mb-1">Kategori</p>
                          <p className="font-medium">{item.category || "-"}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs mb-1">Lokasi</p>
                          <p className="font-medium">{item.location_campus || "-"}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-3">{item.description}</p>

                      <Textarea placeholder="Catatan moderator (opsional)" value={moderatorNotes[item.id] || ""} onChange={(e) => setModeratorNotes({ ...moderatorNotes, [item.id]: e.target.value })} rows={2} className="resize-none" />

                      <div className="flex gap-2">
                        <Button onClick={() => moderateItem(item.id, "APPROVED")} className="flex-1" size="sm">
                          <Check className="h-4 w-4 mr-2" />
                          Setujui
                        </Button>
                        <Button onClick={() => moderateItem(item.id, "REJECTED")} variant="destructive" className="flex-1" size="sm">
                          <X className="h-4 w-4 mr-2" />
                          Tolak
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="items" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">Semua Laporan</h2>
                <p className="text-sm text-muted-foreground mt-1">Lihat dan kelola semua laporan yang ada</p>
              </div>
              <Button onClick={() => downloadCSV(allItems, "all-items")} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download CSV
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allItems.map((item) => (
                <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
                  {item.image_url && (
                    <div className="relative h-40 w-full overflow-hidden bg-muted">
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <Badge className="absolute top-3 right-3" variant={item.moderation_status === "APPROVED" ? "default" : item.moderation_status === "REJECTED" ? "destructive" : "secondary"}>
                        {item.moderation_status}
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base line-clamp-2 mb-2">{item.title}</CardTitle>
                        {!item.image_url && (
                          <Badge className="mb-2" variant={item.moderation_status === "APPROVED" ? "default" : item.moderation_status === "REJECTED" ? "destructive" : "secondary"}>
                            {item.moderation_status}
                          </Badge>
                        )}
                        <CardDescription className="text-xs flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {item.profiles?.full_name}
                        </CardDescription>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => deleteItem(item.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(item.created_at).toLocaleDateString("id-ID")}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">Kelola Pengguna</h2>
                <p className="text-sm text-muted-foreground mt-1">Atur role dan kelola pengguna</p>
              </div>
              <Button onClick={() => downloadCSV(users, "users")} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download CSV
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {users.map((user) => (
                <Card key={user.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <Users className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base line-clamp-1">{user.full_name || "Nama tidak tersedia"}</CardTitle>
                            <Badge variant={user.role === "ADMIN" ? "default" : "secondary"} className="text-xs mt-1">
                              {user.role}
                            </Badge>
                          </div>
                        </div>
                        <CardDescription className="text-xs mt-2">
                          <div className="flex items-center gap-1">
                            <span className="font-medium">Last seen:</span>
                            <span>{user.last_seen ? new Date(user.last_seen).toLocaleDateString("id-ID") : "Belum pernah"}</span>
                          </div>
                        </CardDescription>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => deleteUser(user.user_id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Ubah Role</label>
                      <select value={user.role} onChange={(e) => updateUserRole(user.user_id, e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm bg-background hover:bg-muted/50 transition-colors">
                        <option value="PENGGUNA">PENGGUNA</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
