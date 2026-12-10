import { describe,it,expect,vi,beforeEach } from "vitest";
const m=vi.hoisted(()=>({claim:vi.fn(),finish:vi.fn(),status:vi.fn(),search:vi.fn(),send:vi.fn(),baixa:vi.fn()}));
vi.mock("./reserva.server",()=>({consultaRestritaReserva:m.claim,consultarStatusNaReserva:m.status,confirmarPagamentoNaReserva:m.baixa}));
vi.mock("./mercadopago.server",()=>({buscarCobrancasRecuperacao:m.search}));
vi.mock("./email-templates/send-email",()=>({sendTemplateEmail:m.send}));
import { processarRecuperacaoReserva, decidirRecuperacao } from "./recuperacao-reserva.server";
const pedido={protocolo:"COP-TESTE",email:"teste@example.invalid",valorCentavos:14780,etapa:1};
const pagamento={id:"123",status:"pending",referenceId:"COP-TESTE",valorCentavos:14780,moeda:"BRL",metodo:"pix",expiraEm:"2099-01-01T00:00:00Z",ticketUrl:"https://www.mercadopago.com.br/payments/123/ticket",pagoEm:null};
beforeEach(()=>{vi.resetAllMocks();m.status.mockResolvedValue({status:"aguardando_pagamento",pagoEm:null});m.search.mockResolvedValue([pagamento]);m.send.mockResolvedValue({sent:true});m.claim.mockImplementation(async(q:string)=>q.includes("reivindicar")?[{protocolo:pedido.protocolo,email:pedido.email,valor_centavos:14780,etapa:1}]:[{resultado:true}]);});
describe("recuperacao Neon",()=>{
 it("nao envia quando pagamento aprovado existe",()=>expect(decidirRecuperacao(pedido,[{...pagamento,status:"approved"}]).tipo).toBe("pago"));
 it("nao cobra quando nao existe Pix verificavel",()=>expect(decidirRecuperacao(pedido,[]).tipo).toBe("revisao"));
 it("nao usa link vencido",()=>expect(decidirRecuperacao(pedido,[{...pagamento,expiraEm:"2020-01-01T00:00:00Z"}])).toMatchObject({tipo:"enviar",url:null}));
 it("nao usa link externo arbitrario",()=>expect(decidirRecuperacao(pedido,[{...pagamento,ticketUrl:"https://example.com/pix"}])).toMatchObject({tipo:"enviar",url:null}));
 it("envia lembrete idempotente e conta apenas aceite",async()=>{expect(await processarRecuperacaoReserva()).toMatchObject({enviados:1});expect(m.send.mock.calls[0][2].idempotencyKey).toBe("recuperacao-COP-TESTE-etapa-1");});
 it("nao envia quando Neon informa pago",async()=>{m.status.mockResolvedValue({status:"pago",pagoEm:"2026-12-10"});expect(await processarRecuperacaoReserva()).toMatchObject({enviados:0});expect(m.send).not.toHaveBeenCalled();});
 it("falha fechada quando gateway indisponivel",async()=>{m.search.mockRejectedValue(new Error("offline"));expect(await processarRecuperacaoReserva()).toMatchObject({erros:1});expect(m.send).not.toHaveBeenCalled();});
});