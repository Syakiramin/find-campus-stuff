import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  if (req.method === 'OPTIONS') { return new Response('ok', { headers: corsHeaders }); }
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const pythonServerUrl = Deno.env.get('PYTHON_SERVER_URL')!;
    const { query } = await req.json();

    if (!query) throw new Error('Query pencarian dibutuhkan');

    const embeddingResponse = await fetch(`${pythonServerUrl}/generate-text-embedding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: query }),
    });
    if (!embeddingResponse.ok) throw new Error('Gagal mendapatkan embedding dari server AI');
    const { embedding } = await embeddingResponse.json();

    const { data: items, error } = await supabase.rpc('match_items', {
      query_embedding: embedding, match_threshold: 0.7, match_count: 15,
    });
    if (error) throw error;

    return new Response(JSON.stringify({ success: true, items: items, totalResults: items.length }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});