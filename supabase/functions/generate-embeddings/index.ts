import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  if (req.method === 'OPTIONS') { return new Response("ok", { headers: corsHeaders }); }
  try {
    const { item } = await req.json();
    const { id, title, description, image_url } = item;

    const supabaseAdmin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const pythonServerUrl = Deno.env.get('PYTHON_SERVER_URL')!;

    const textResponse = await fetch(`${pythonServerUrl}/generate-text-embedding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `${title} ${description || ''}` }),
    });
    if (!textResponse.ok) throw new Error('Gagal membuat text embedding');
    const { embedding: textEmbedding } = await textResponse.json();

    let imageEmbedding = null;
    if (image_url) {
      const imageResponse = await fetch(`${pythonServerUrl}/generate-image-embedding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: image_url }),
      });
      if (imageResponse.ok) {
        const result = await imageResponse.json();
        if (result.success) imageEmbedding = result.embedding;
      }
    }

    const { error } = await supabaseAdmin.from('items').update({
      embedding: textEmbedding,
      image_embedding: imageEmbedding,
    }).eq('id', id);

    if (error) throw error;
    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});