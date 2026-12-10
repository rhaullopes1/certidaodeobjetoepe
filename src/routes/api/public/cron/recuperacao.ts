import { createFileRoute } from "@tanstack/react-router";

async function executar(request: Request) {
  // Rota independente: nenhuma consulta ao Supabase e nenhum envio em GET.
  if (request.headers.get("x-reserva-cron") === "v2") {
    if (request.method !== "POST") return new Response("Method Not Allowed",{status:405});
    const bearer=(request.headers.get("authorization")??"").replace(/^Bearer\s+/i,"").trim();
    const { verificarCronGitHub }=await import("@/lib/recuperacao-oidc.server");
    if(!await verificarCronGitHub(bearer)) return new Response("Unauthorized",{status:401});
    try {
      const { processarRecuperacaoReserva }=await import("@/lib/recuperacao-reserva.server");
      const r=await processarRecuperacaoReserva();
      return Response.json(r,{status:r.erros?503:200,headers:{"cache-control":"no-store"}});
    } catch {return Response.json({erro:"reserva_indisponivel"},{status:503});}
  }
  if(request.method==="GET"&&new URL(request.url).searchParams.get("health")==="neon")
    return new Response("recuperacao-neon-v2",{headers:{"cache-control":"no-store","content-type":"text/plain"}});
  const header = request.headers.get("authorization") ?? "";
  const enviado = header.replace(/^Bearer\s+/i, "").trim();
  if (!enviado) return new Response("Unauthorized", { status: 401 });

  const envSecret = process.env["CRON_SECRET"];
  let autorizado = Boolean(envSecret) && enviado === envSecret;

  if (!autorizado) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("cron_tokens")
      .select("token")
      .eq("nome", "recuperacao")
      .maybeSingle();
    autorizado = Boolean(data?.token) && data!.token === enviado;
  }

  if (!autorizado) return new Response("Unauthorized", { status: 401 });

  try {
    const { conciliarReservaMercadoPago } = await import("@/lib/reserva-conciliacao.server");
    const conciliacao = await conciliarReservaMercadoPago().catch(() => ({ erro: "reserva_indisponivel" }));
    const { processarRecuperacao } = await import("@/lib/recuperacao.server");
    const resultado = await processarRecuperacao();
    return new Response(JSON.stringify({ ...resultado, conciliacao }), {
      status: 200,
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  } catch (e) {
    console.error("Falha na rotina de recuperação", e);
    return new Response(JSON.stringify({ erro: "falha_na_rotina" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
}

export const Route = createFileRoute("/api/public/cron/recuperacao")({
  server: {
    handlers: {
      POST: ({ request }) => executar(request),
      GET: ({ request }) => executar(request),
    },
  },
});
