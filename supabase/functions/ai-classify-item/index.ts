import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  if (req.method === 'OPTIONS') { return new Response("ok", { headers: corsHeaders }); }
  try {
    const { imageUrl } = await req.json();
    const pythonServerUrl = Deno.env.get('PYTHON_SERVER_URL');
    if (!pythonServerUrl || !imageUrl) throw new Error('Variabel lingkungan atau imageUrl tidak ditemukan');

    const response = await fetch(`${pythonServerUrl}/classify-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl }),
    });
    if (!response.ok) throw new Error(`Server AI merespons dengan error: ${await response.text()}`);

    const data = await response.json();
    return new Response(JSON.stringify(data), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});