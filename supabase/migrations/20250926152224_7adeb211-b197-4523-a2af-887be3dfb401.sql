-- supabase/migrations/20250926152224_7adeb211-b197-4523-a2af-887be3dfb401.sql

-- Pastikan ekstensi pgvector sudah aktif
CREATE EXTENSION IF NOT EXISTS vector;

-- TIDAK PERLU MEMBUAT ULANG TIPE DAN TABEL KARENA SUDAH ADA --
-- Perintah CREATE TYPE dan CREATE TABLE dihapus dari sini untuk menghindari error.

-- --- PERBAIKAN: Urutan argumen diubah sesuai abjad ---
-- Function for Smart Search (Teks)
CREATE OR REPLACE FUNCTION match_items (
  match_count int,
  match_threshold float,
  query_embedding vector(384)
)
RETURNS TABLE (
  id uuid, title text, description text, report_type report_type, image_url text, category text,
  location_campus text, report_date date, status item_status, created_at timestamp with time zone,
  profiles json, similarity float
)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT
    i.id, i.title, i.description, i.report_type, i.image_url, i.category,
    i.location_campus, i.report_date, i.status, i.created_at,
    json_build_object('full_name', p.full_name) as profiles,
    1 - (i.embedding <=> query_embedding) as similarity
  FROM items as i
  INNER JOIN profiles as p ON i.user_id = p.user_id
  WHERE 1 - (i.embedding <=> query_embedding) > match_threshold
  ORDER BY similarity DESC
  LIMIT match_count;
END;
$$;

-- --- PERBAIKAN: Urutan argumen diubah sesuai abjad ---
-- Function for Image Search (Visual)
CREATE OR REPLACE FUNCTION match_items_by_image (
  match_count int,
  match_threshold float,
  query_embedding vector(1280)
)
RETURNS TABLE (
  id uuid, title text, description text, report_type report_type, image_url text, category text,
  location_campus text, report_date date, status item_status, created_at timestamp with time zone,
  profiles json, similarity float
)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT
    i.id, i.title, i.description, i.report_type, i.image_url, i.category,
    i.location_campus, i.report_date, i.status, i.created_at,
    json_build_object('full_name', p.full_name) as profiles,
    1 - (i.image_embedding <=> query_embedding) as similarity
  FROM items as i
  INNER JOIN profiles as p ON i.user_id = p.user_id
  WHERE i.image_embedding IS NOT NULL AND (1 - (i.image_embedding <=> query_embedding)) > match_threshold
  ORDER BY similarity DESC
  LIMIT match_count;
END;
$$;