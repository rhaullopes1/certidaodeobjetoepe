import { describe,it,expect,vi,beforeEach } from "vitest";
const mock = vi.hoisted(()=>({listar:vi.fn(),buscar:vi.fn(),consultar:vi.fn(),confirmar:vi.fn()}));
vi.mock("./reserva.server",()=>({listarPendentesReserva:mock.listar,confirmarPagamentoNaReserva:mock.confirmar}));
vi.mock("./mercadopago.server",()=>({buscarPagamentosAprovados:mock.buscar,consultarCobranca:mock.consultar}));
import { conciliarReservaMercadoPago } from "./reserva-conciliacao.server";
beforeEach(()=>{vi.resetAllMocks();mock.listar.mockResolvedValue([{protocolo:"COP-1",valorCentavos:14780}]);mock.buscar.mockResolvedValue(["123"]);mock.consultar.mockResolvedValue({pago:true,status:"approved",referenceId:"COP-1",paymentId:"123",moeda:"BRL",valorCentavos:14780,pagoEm:"2026-12-10T00:00:00Z"});mock.confirmar.mockResolvedValue("confirmado");});
describe("conciliacao da reserva",()=>{
 it("confirma somente cobranca verificada",async()=>{expect(await conciliarReservaMercadoPago()).toMatchObject({consultados:1,confirmados:1});expect(mock.confirmar).toHaveBeenCalledWith("COP-1","123",14780,"2026-12-10T00:00:00Z");});
 it("nao confirma valor divergente",async()=>{mock.consultar.mockResolvedValue({pago:true,status:"approved",referenceId:"COP-1",paymentId:"123",moeda:"BRL",valorCentavos:1});expect(await conciliarReservaMercadoPago()).toMatchObject({confirmados:0,revisao:1});expect(mock.confirmar).not.toHaveBeenCalled();});
 it("nao escolhe entre dois pagamentos aprovados",async()=>{mock.buscar.mockResolvedValue(["123","456"]);expect(await conciliarReservaMercadoPago()).toMatchObject({confirmados:0,revisao:1});expect(mock.confirmar).not.toHaveBeenCalled();});
 it("nao confirma pendente",async()=>{mock.buscar.mockResolvedValue([]);expect(await conciliarReservaMercadoPago()).toMatchObject({confirmados:0});expect(mock.confirmar).not.toHaveBeenCalled();});
 it("contabiliza falha de API sem inventar baixa",async()=>{mock.buscar.mockRejectedValue(new Error("offline"));expect(await conciliarReservaMercadoPago()).toMatchObject({confirmados:0,erros:1});expect(mock.confirmar).not.toHaveBeenCalled();});
});