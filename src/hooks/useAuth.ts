import { useState, useEffect } from "react";
import { User, Session, AuthError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  role: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        // Perbarui waktu terakhir aktif
        setTimeout(async () => {
          try {
            await supabase.from("profiles").update({ last_seen: new Date().toISOString() }).eq("user_id", session.user.id);
          } catch (error) {
            console.error("Error updating last_seen:", error);
          }
        }, 0);

        // Ambil data profil pengguna
        setTimeout(async () => {
          try {
            const { data, error } = await supabase.from("profiles").select("*").eq("user_id", session.user.id).single();

            if (error && error.code !== "PGRST116") {
              console.error("Error fetching profile:", error);
            } else {
              setProfile(data);
            }
          } catch (error) {
            console.error("Profile fetch error:", error);
          }
        }, 0);
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // === SIGN UP ===
  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      if (!email.endsWith("@mahasiswa.ith.ac.id")) {
        toast({
          title: "Email tidak valid",
          description: "Hanya email kampus (@mahasiswa.ith.ac.id) yang diperbolehkan.",
          variant: "destructive",
        });
        return { data: null, error: new Error("Invalid email domain") as AuthError };
      }

      const redirectUrl = `${window.location.origin}/`;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        if (error.message.includes("User already registered")) {
          toast({
            title: "Akun sudah terdaftar",
            description: "Email ini sudah digunakan. Silakan login dengan akun tersebut.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Gagal mendaftar",
            description: error.message,
            variant: "destructive",
          });
        }
        return { data: null, error };
      }

      toast({
        title: "Pendaftaran berhasil!",
        description: "Akun Anda telah dibuat, silakan login menggunakan email dan password Anda.",
      });

      return { data, error: null };
    } catch (error) {
      const authError = error as AuthError;
      toast({
        title: "Gagal mendaftar",
        description: authError.message,
        variant: "destructive",
      });
      return { data: null, error: authError };
    }
  };

  // === SIGN IN ===
  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast({
        title: "Login berhasil!",
        description: "Selamat datang di Found-It Kampus.",
      });

      return { data, error: null };
    } catch (error) {
      const authError = error as AuthError;
      let message = authError.message;

      if (message.includes("Invalid login credentials")) {
        message = "Email atau kata sandi salah. Silakan periksa kembali.";
      }

      toast({
        title: "Gagal login",
        description: message,
        variant: "destructive",
      });

      return { data: null, error: authError };
    }
  };

  // === SIGN OUT ===
  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error && !error.message.includes("session_not_found")) {
        throw error;
      }

      toast({
        title: "Logout berhasil",
        description: "Terima kasih telah menggunakan Found-It Kampus.",
      });
    } catch (error: any) {
      console.error("Logout error:", error);
      toast({
        title: "Gagal logout",
        description: error?.message || "Terjadi kesalahan saat logout.",
        variant: "destructive",
      });
    }
  };

  return {
    user,
    session,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
  };
}
