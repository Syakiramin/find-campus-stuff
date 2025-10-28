import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
    if (req.method === 'OPTIONS') { return new Response("ok", { headers: corsHeaders }); }
    try {
        const { imageUrl } = await req.json();
        const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
        const pythonServerUrl = Deno.env.get('PYTHON_SERVER_URL')!;

        const embeddingResponse = await fetch(`${pythonServerUrl}/generate-image-embedding`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl }),
        });
        if (!embeddingResponse.ok) throw new Error(`Server AI merespons dengan error: ${await embeddingResponse.text()}`);

        const { embedding } = await embeddingResponse.json();

        const { data: items, error } = await supabase.rpc('match_items_by_image', {
            query_embedding: embedding,
            match_threshold: 0.8,
            match_count: 10,
        });
        if (error) throw error;

        return new Response(JSON.stringify({ success: true, items }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    } catch (error: any) {
        return new Response(JSON.stringify({ success: false, error: error.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
});