import { useMemo, useState } from "react";
import {
  Users,
  PackageCheck,
  Truck,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  Search,
  CalendarClock,
} from "lucide-react";
import { ClienteFollowUp } from "../types/followup";
import { Topbar } from "../components/Topbar";
import { TemaApp } from "../App";

interface DashboardPageProps {
  clientes: ClienteFollowUp[];
  tema: TemaApp;
  onAbrirImpressaoProcesso: (clienteId: string, processoId: string) => void;
  onIrParaClientes: () => void;
}

type FiltroRapidoCard =
  | "TODOS"
  | "EM_ANDAMENTO"
  | "ENTREGUES"
  | "ATRASADOS";
type FiltroUrgencia = "TODAS" | "PROXIMOS_7_DIAS" | "ATRASADOS";

const DIA_MS = 1000 * 60 * 60 * 24;

function formatarDataISO(data: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(
    data.getDate()
  )}`;
}

function adicionarDiasISO(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return formatarDataISO(data);
}

function extrairDataISO(valor?: string): string | null {
  if (!valor) return null;

  const isoMatch = valor.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  const brMatch = valor.match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/);
  if (brMatch) {
    return `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}`;
  }

  return null;
}

function formatarDataBR(valor?: string): string {
  const iso = extrairDataISO(valor);
  if (!iso) return valor || "—";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function calcularDiasAtraso(isoData: string | null, hojeISO: string): number {
  if (!isoData || isoData >= hojeISO) return 0;
  const [anoA, mesA, diaA] = isoData.split("-").map(Number);
  const [anoH, mesH, diaH] = hojeISO.split("-").map(Number);
  const utcAlvo = Date.UTC(anoA, mesA - 1, diaA);
  const utcHoje = Date.UTC(anoH, mesH - 1, diaH);
  return Math.max(1, Math.round((utcHoje - utcAlvo) / DIA_MS));
}

function classeStatusBadge(status: string, isEscuro: boolean): string {
  const s = (status || "").trim().toLowerCase();

  if (s === "entregue") {
    return isEscuro
      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
      : "bg-emerald-50 text-emerald-700 border border-emerald-200";
  }

  if (s.includes("chegada") || s.includes("libera") || s.includes("entrega")) {
    return isEscuro
      ? "bg-blue-500/20 text-blue-300 border border-blue-500/40"
      : "bg-blue-50 text-blue-700 border border-blue-200";
  }

  if (s.includes("trânsito") || s.includes("transito") || s.includes("embarque")) {
    return isEscuro
      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
      : "bg-amber-50 text-amber-700 border border-amber-200";
  }

  if (s.includes("nacionaliza")) {
    return isEscuro
      ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
      : "bg-purple-50 text-purple-700 border border-purple-200";
  }

  return isEscuro
    ? "bg-slate-700/60 text-slate-200 border border-slate-600"
    : "bg-slate-100 text-slate-700 border border-slate-200";
}

export function DashboardPage({
  clientes,
  tema,
  onAbrirImpressaoProcesso,
  onIrParaClientes,
}: DashboardPageProps) {
  const isEscuro = tema === "escuro";

  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("TODOS");
  const [filtroCard, setFiltroCard] = useState<FiltroRapidoCard>("TODOS");
  const [filtroUrgencia, setFiltroUrgencia] = useState<FiltroUrgencia>("TODAS");

  const hojeStr = formatarDataISO(new Date());
  const limite7DiasStr = adicionarDiasISO(7);

  const resumo = useMemo(() => {
    const todosProcessos = clientes.flatMap((c) =>
      c.processos.map((p) => {
        const entregue =
          (p.statusAtual || "").trim().toLowerCase() === "entregue";
        const isoChegada = extrairDataISO(p.previsaoEntrega || p.dataChegada);
        const diasAtraso = !entregue
          ? calcularDiasAtraso(isoChegada, hojeStr)
          : 0;

        return {
          cliente: c,
          processo: p,
          entregue,
          isoChegada,
          diasAtraso,
        };
      })
    );

    const concluidos = todosProcessos.filter((item) => item.entregue).length;

    const proximos7Dias = todosProcessos.filter(
      (item) =>
        !item.entregue &&
        Boolean(
          item.isoChegada &&
            item.isoChegada >= hojeStr &&
            item.isoChegada <= limite7DiasStr
        )
    ).length;

    const atrasados = todosProcessos.filter(
      (item) => item.diasAtraso > 0
    ).length;

    const statusUnicos = Array.from(
      new Set(
        todosProcessos.map((item) => item.processo.statusAtual).filter(Boolean)
      )
    );

    return {
      totalClientes: clientes.length,
      totalProcessos: todosProcessos.length,
      emAndamento: todosProcessos.length - concluidos,
      concluidos,
      proximos7Dias,
      atrasados,
      statusUnicos,
      listaProcessos: todosProcessos,
    };
  }, [clientes, hojeStr, limite7DiasStr]);

  const processosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const exigirAtraso =
      filtroCard === "ATRASADOS" || filtroUrgencia === "ATRASADOS";

    const filtrados = resumo.listaProcessos.filter(
      ({ cliente, processo, entregue, isoChegada, diasAtraso }) => {
        if (filtroCard === "EM_ANDAMENTO" && entregue) return false;
        if (filtroCard === "ENTREGUES" && !entregue) return false;
        if (exigirAtraso && diasAtraso <= 0) return false;

        if (filtroStatus !== "TODOS" && processo.statusAtual !== filtroStatus) {
          return false;
        }

        if (filtroUrgencia === "PROXIMOS_7_DIAS") {
          if (
            entregue ||
            !isoChegada ||
            isoChegada < hojeStr ||
            isoChegada > limite7DiasStr
          ) {
            return false;
          }
        }

        if (!termo) return true;

        const campos = [
          processo.codigo,
          processo.titulo,
          processo.origem,
          processo.destino,
          processo.modal,
          processo.statusAtual,
          cliente.nome,
          cliente.empresaOuDocumento,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return campos.includes(termo);
      }
    );

    if (!exigirAtraso) {
      return filtrados;
    }

    return [...filtrados].sort((a, b) => b.diasAtraso - a.diasAtraso);
  }, [
    resumo.listaProcessos,
    busca,
    filtroStatus,
    filtroCard,
    filtroUrgencia,
    hojeStr,
    limite7DiasStr,
  ]);

  const mostrarAtrasadosAtivo =
    filtroCard === "ATRASADOS" || filtroUrgencia === "ATRASADOS";

  const temFiltroAtivo =
    busca.trim().length > 0 ||
    filtroStatus !== "TODOS" ||
    filtroCard !== "TODOS" ||
    filtroUrgencia !== "TODAS";

  function alternarCard(card: Exclude<FiltroRapidoCard, "TODOS">) {
    setFiltroCard((prev) => {
      const proximo = prev === card ? "TODOS" : card;
      if (card === "ATRASADOS") {
        setFiltroUrgencia(proximo === "ATRASADOS" ? "ATRASADOS" : "TODAS");
      } else if (filtroUrgencia === "ATRASADOS") {
        setFiltroUrgencia("TODAS");
      }
      return proximo;
    });
  }

  function limparFiltrosDashboard() {
    setBusca("");
    setFiltroStatus("TODOS");
    setFiltroCard("TODOS");
    setFiltroUrgencia("TODAS");
  }

  const cardClasse = isEscuro
    ? "bg-[#242627] border-[#4D4F50]/40"
    : "bg-white border-[#C4C9CC]/70";

  const tituloCardClasse = isEscuro ? "text-[#F5F7F9]" : "text-[#1B1C1C]";
  const subtituloCardClasse = isEscuro ? "text-[#C4C9CC]" : "text-[#4D4F50]";

  const inputClasse = isEscuro
    ? "bg-[#1B1C1C] border-[#4D4F50] text-[#F5F7F9] placeholder:text-[#C4C9CC]/50"
    : "bg-white border-[#C4C9CC] text-[#1B1C1C] placeholder:text-[#4D4F50]/60";

  return (
    <div>
      <Topbar
        titulo="Dashboard Operacional"
        subtitulo="Visão geral dos clientes, processos de carga e follow-ups."
        tema={tema}
        acaoDireita={
          <button
            type="button"
            onClick={onIrParaClientes}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B1C1C] text-[#F5F7F9] text-sm font-semibold hover:bg-[#d1000a] transition"
          >
            <Plus className="w-4 h-4" />
            <span>Novo processo</span>
          </button>
        }
      />

      {/* Cartões de resumo clicáveis */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        <button
          type="button"
          onClick={onIrParaClientes}
          className={`text-left rounded-2xl border p-5 flex items-center gap-4 transition hover:border-[#F0000C]/60 ${cardClasse}`}
          title="Ir para Clientes"
        >
          <div className="w-11 h-11 rounded-xl bg-[#F0000C]/15 text-[#F0000C] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p
              className={`text-xs font-semibold uppercase ${subtituloCardClasse}`}
            >
              Clientes
            </p>
            <p className={`text-2xl font-extrabold ${tituloCardClasse}`}>
              {resumo.totalClientes}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => alternarCard("EM_ANDAMENTO")}
          className={`text-left rounded-2xl border p-5 flex items-center gap-4 transition ${cardClasse} ${
            filtroCard === "EM_ANDAMENTO" ? "ring-2 ring-amber-500" : ""
          }`}
          title="Filtrar processos em andamento"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <p
              className={`text-xs font-semibold uppercase ${subtituloCardClasse}`}
            >
              Em Andamento
            </p>
            <p className={`text-2xl font-extrabold ${tituloCardClasse}`}>
              {resumo.emAndamento}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => alternarCard("ENTREGUES")}
          className={`text-left rounded-2xl border p-5 flex items-center gap-4 transition ${cardClasse} ${
            filtroCard === "ENTREGUES" ? "ring-2 ring-emerald-500" : ""
          }`}
          title="Filtrar processos entregues"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <p
              className={`text-xs font-semibold uppercase ${subtituloCardClasse}`}
            >
              Entregues
            </p>
            <p className={`text-2xl font-extrabold ${tituloCardClasse}`}>
              {resumo.concluidos}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => alternarCard("ATRASADOS")}
          className={`text-left rounded-2xl border p-5 flex items-center gap-4 transition ${cardClasse} ${
            mostrarAtrasadosAtivo ? "ring-2 ring-[#F0000C]" : ""
          }`}
          title="Filtrar processos atrasados"
        >
          <div className="w-11 h-11 rounded-xl bg-[#F0000C]/15 text-[#F0000C] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p
              className={`text-xs font-semibold uppercase ${subtituloCardClasse}`}
            >
              Atrasados
            </p>
            <p className={`text-2xl font-extrabold ${tituloCardClasse}`}>
              {resumo.atrasados}
            </p>
          </div>
        </button>
      </div>

      {/* Radar rápido de chegada */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (filtroCard === "ATRASADOS") setFiltroCard("TODOS");
              setFiltroUrgencia((prev) =>
                prev === "PROXIMOS_7_DIAS" ? "TODAS" : "PROXIMOS_7_DIAS"
              );
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
              filtroUrgencia === "PROXIMOS_7_DIAS"
                ? "bg-amber-500/15 border-amber-500 text-amber-600"
                : `${cardClasse} ${subtituloCardClasse} hover:opacity-90`
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>Chegam em 7 dias ({resumo.proximos7Dias})</span>
          </button>

          <button
            type="button"
            onClick={() => alternarCard("ATRASADOS")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
              mostrarAtrasadosAtivo
                ? "bg-red-500/15 border-[#F0000C] text-[#F0000C]"
                : `${cardClasse} ${subtituloCardClasse} hover:opacity-90`
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Atrasados ({resumo.atrasados})</span>
          </button>
        </div>

        {temFiltroAtivo && (
          <button
            type="button"
            onClick={limparFiltrosDashboard}
            className="text-xs font-semibold text-[#F0000C] hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Tabela de processos */}
      <div className={`rounded-2xl border overflow-hidden ${cardClasse}`}>
        <div
          className={`px-6 py-4 border-b flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 ${
            isEscuro ? "border-[#4D4F50]" : "border-[#C4C9CC]/60"
          }`}
        >
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className={`text-base font-bold ${tituloCardClasse}`}>
              {mostrarAtrasadosAtivo
                ? "Processos atrasados"
                : "Processos Recentes"}
            </h2>
            <span className={`text-xs ${subtituloCardClasse}`}>
              Exibindo {processosFiltrados.length} de {resumo.totalProcessos}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative min-w-[220px]">
              <Search
                className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${subtituloCardClasse}`}
              />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar código, cliente ou rota..."
                className={`w-full pl-8 pr-3 py-1.5 rounded-xl border text-xs outline-none focus:ring-2 focus:ring-[#F0000C] ${inputClasse}`}
              />
            </div>

            <select
              aria-label="Filtrar por status"
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold outline-none focus:ring-2 focus:ring-[#F0000C] ${inputClasse}`}
            >
              <option value="TODOS">Status: Todos</option>
              {resumo.statusUnicos.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {processosFiltrados.length === 0 ? (
          <div className={`p-8 text-center text-sm ${subtituloCardClasse}`}>
            {resumo.listaProcessos.length === 0 ? (
              <>
                Nenhum processo cadastrado ainda. Vá em{" "}
                <strong>Clientes & Processos</strong> para começar.
              </>
            ) : (
              "Nenhum processo corresponde aos filtros selecionados."
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className={`text-[11px] font-bold uppercase border-b ${
                    isEscuro
                      ? "bg-[#252728] text-[#C4C9CC] border-[#4D4F50]"
                      : "bg-[#F5F7F9] text-[#4D4F50] border-[#C4C9CC]/60"
                  }`}
                >
                  <th className="py-3 px-6 whitespace-nowrap">Código</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Processo</th>
                  <th className="py-3 px-4">Rota</th>
                  <th className="py-3 px-4 whitespace-nowrap">Previsão</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">
                    Follow-up
                  </th>
                </tr>
              </thead>
              <tbody
                className={`divide-y text-sm ${
                  isEscuro ? "divide-[#4D4F50]/60" : "divide-[#C4C9CC]/50"
                }`}
              >
                {processosFiltrados.map(
                  ({ cliente, processo, diasAtraso }) => {
                    const dataBruta =
                      processo.previsaoEntrega || processo.dataChegada;
                    const previsaoFormatada = formatarDataBR(dataBruta);
                    const labelAtraso =
                      diasAtraso === 1
                        ? "1 dia de atraso"
                        : `${diasAtraso} dias de atraso`;

                    return (
                      <tr
                        key={processo.id}
                        className={
                          isEscuro
                            ? "hover:bg-[#252728]/70"
                            : "hover:bg-[#F5F7F9]"
                        }
                      >
                        <td
                          className={`py-3.5 px-6 font-mono text-xs font-semibold whitespace-nowrap ${subtituloCardClasse}`}
                        >
                          {processo.codigo}
                        </td>
                        <td
                          className={`py-3.5 px-4 font-medium ${tituloCardClasse}`}
                        >
                          {cliente.nome}
                        </td>
                        <td className={`py-3.5 px-4 ${subtituloCardClasse}`}>
                          <div>{processo.titulo}</div>
                          {processo.modal && (
                            <div className="text-[11px] opacity-75">
                              {processo.modal}
                            </div>
                          )}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-xs ${subtituloCardClasse}`}
                        >
                          {processo.origem} → {processo.destino}
                        </td>
                        <td
                          className={`py-3.5 px-4 font-mono text-xs whitespace-nowrap ${subtituloCardClasse}`}
                        >
                          <div>{previsaoFormatada}</div>
                          {diasAtraso > 0 && (
                            <div className="font-sans text-[11px] font-bold text-[#F0000C] mt-0.5">
                              {labelAtraso}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${classeStatusBadge(
                              processo.statusAtual,
                              isEscuro
                            )}`}
                          >
                            {processo.statusAtual}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              onAbrirImpressaoProcesso(cliente.id, processo.id)
                            }
                            className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap transition ${
                              isEscuro
                                ? "text-[#F5F7F9] hover:text-[#C4C9CC]"
                                : "text-[#1B1C1C] hover:text-[#4D4F50]"
                            }`}
                          >
                            <span>Imprimir / PDF</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}