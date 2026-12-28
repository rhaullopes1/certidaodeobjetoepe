import { consultaRestritaReserva, consultarStatusNaReserva, confirmarPagamentoNaReserva } from "./reserva.server";
import { buscarCobrancasRecuperacao, type CobrancaRecuperacao } from "./mercadopago.server";
import { sendTemplateEmail } from "./email-templates/send-email";
import { formatarBRL, emailLink, EMAIL_CONTATO } from "./site";

type Pedido={protocolo:string;email:string;valorCentavos:number;etapa:number};
type Decisao={tipo:"pago";pagamento:CobrancaRecuperacao}|{tipo:"revisao"}|{tipo:"enviar";url:string|null};
export function decidirRecuperacao(p:Pedido,cobrancas:CobrancaRecuperacao[],agora=Date.now()):Decisao {
 const validas=cobrancas.filter(c=>c.referenceId===p.protocolo);
 const aprovadas=validas.filter(c=>c.status==="approved");
 if(aprovadas.length===1 && aprovadas[0].valorCentavos===p.valorCentavos && aprovadas[0].moeda==="BRL") return {tipo:"pago",pagamento:aprovadas[0]};
 if(aprovadas.length || !validas.length || validas.length!==cobrancas.length || validas.some(c=>c.valorCentavos!==p.valorCentavos||c.moeda!=="BRL"||c.metodo!=="pix"||!["pending","cancelled","rejected"].includes(c.status))) return {tipo:"revisao"};
 const pendentes=validas.filter(c=>c.status==="pending");
 if(pendentes.length>1) return {tipo:"revisao"};
 const atual=pendentes[0];let url:string|null=null;
 if(atual?.ticketUrl&&atual.expiraEm&&Date.parse(atual.expiraEm)>agora){
  try { const u=new URL(atual.ticketUrl); if(u.protocol==="https:" && ["www.mercadopago.com.br","mercadopago.com.br","www.mercadopago.com","mercadopago.com"].includes(u.hostname)&&!u.username&&!u.password) url=u.href; } catch { /* suporte */ }
 }
 return {tipo:"enviar",url};
}

export async function processarRecuperacaoReserva(){
 const lease=crypto.randomUUID();
 const rows=await consultaRestritaReserva("select * from public.certidao_recuperacao_reivindicar($1::uuid,$2::integer)",[lease,"5"]);
 const resultado={consultados:0,enviados:0,pagos:0,revisao:0,erros:0};
 async function finalizar(p:Pedido,estado:string){
  const r=await consultaRestritaReserva("select public.certidao_recuperacao_finalizar($1::text,$2::uuid,$3::integer,$4::text) as resultado",[p.protocolo,lease,String(p.etapa),estado]);
  if(r[0]?.resultado!==true && r[0]?.resultado!=="true") throw new Error("lease nao finalizado");
 }
 await Promise.all(rows.map(async r=>{
  resultado.consultados++;
  const p:Pedido={protocolo:String(r.protocolo),email:String(r.email),valorCentavos:Number(r.valor_centavos),etapa:Number(r.etapa)};
  try{
   const estado=await consultarStatusNaReserva(p.protocolo,p.email);
   if(estado?.status==="pago"||estado?.pagoEm){await finalizar(p,"pago");resultado.pagos++;return;}
   if(!estado||estado.status!=="aguardando_pagamento"){await finalizar(p,"revisao");resultado.revisao++;return;}
   const d=decidirRecuperacao(p,await buscarCobrancasRecuperacao(p.protocolo));
   if(d.tipo==="pago"){
    const c=d.pagamento;
    if(!c.pagoEm||!/^\d+$/.test(c.id)){await finalizar(p,"revisao");resultado.revisao++;return;}
    const baixa=await confirmarPagamentoNaReserva(p.protocolo,c.id,p.valorCentavos,c.pagoEm);
    if(!["confirmado","ja_confirmado"].includes(baixa)){await finalizar(p,"revisao");resultado.revisao++;return;}
    await finalizar(p,"pago").catch(()=>{});resultado.pagos++;return;
   }
   if(d.tipo==="revisao"){await finalizar(p,"revisao");resultado.revisao++;return;}
   const atual=await consultarStatusNaReserva(p.protocolo,p.email);
   if(atual?.status==="pago"||atual?.pagoEm){await finalizar(p,"pago");resultado.pagos++;return;}
   if(!atual||atual.status!=="aguardando_pagamento"){await finalizar(p,"revisao");resultado.revisao++;return;}
   const assunto=p.etapa===1?"Seu pedido aguarda pagamento":p.etapa===2?"Precisa de ajuda com seu pedido?":p.etapa===3?"Seu pedido continua aguardando pagamento":p.etapa===4?"Ainda dá tempo de concluir seu pedido":"Último lembrete sobre seu pedido";
   const suporte=emailLink("Pedido "+p.protocolo+" — pagamento","Olá! Gostaria de ajuda com o pagamento do pedido "+p.protocolo+".");
   const corpo="Olá!\n\nSeu pedido de Certidão de Objeto e Pé, protocolo "+p.protocolo+", no valor de "+formatarBRL(p.valorCentavos)+", está aguardando confirmação.\n\n"+(d.url?"Você pode consultar o Pix pelo botão abaixo.":"Caso ainda queira concluir, solicite um link de pagamento atualizado respondendo a este e-mail.")+"\n\nSe já pagou, não faça um novo pagamento. Envie seu comprovante para a equipe verificar.";
   const envio=await sendTemplateEmail("recuperacao-etapa",p.email,{idempotencyKey:"recuperacao-"+p.protocolo+"-etapa-"+p.etapa,replyTo:EMAIL_CONTATO,templateData:{assunto,titulo:assunto,corpo,ctaUrl:d.url??suporte,ctaLabel:d.url?"Consultar pagamento":"Solicitar link atualizado",whatsappUrl:suporte}});
   await finalizar(p,envio.sent?"enviado":"suprimido");
   if(envio.sent)resultado.enviados++;
  }catch{resultado.erros++;}
 }));
 await consultaRestritaReserva("select public.certidao_recuperacao_registrar($1::integer,$2::integer,$3::integer,$4::integer,$5::integer)",[resultado.consultados,resultado.enviados,resultado.pagos,resultado.revisao,resultado.erros].map(String));
 return resultado;
}
