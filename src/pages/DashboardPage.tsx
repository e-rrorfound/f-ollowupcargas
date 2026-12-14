import { useMemo } from "react";
import { Users, PackageCheck, Truck, Film, ArrowUpRight, Plus } from "lucide-react";
import { ClienteFollowUp } from "../types/followup";
import { Topbar } from "../components/Topbar";
import { TemaApp } from "../App";

interface DashboardPageProps {
  clientes: ClienteFollowUp[];
  tema: TemaApp;
  onAbrirImpressaoProcesso: (clienteId: string, processoId: string) => void;
  onIrParaClientes: () => void;
}

export function DashboardPage({
  clientes,
  tema,
  onAbrirImpressaoProcesso,
  onIrParaClientes,
}: DashboardPageProps) {
  const isEscuro = tema === "escuro";

  const resumo = useMemo(() => {
    const todosProcessos = clientes.flatMap((c) =>
      c.processos.map((p) => ({ cliente: c, processo: p }))
    );
    const concluidos = todosProcessos.filter(
      (item) => item.processo.statusAtual.toLowerCase() === "entregue"
    ).length;
    const totalMidias = todosProcessos.reduce(
      (acc, item) => acc + item.processo.midias.length,
      0
    );

    return {
      totalClientes: clientes.length,
      totalProcessos: todosProcessos.length,
      emAndamento: todosProcessos.length - concluidos,
      concluidos,
      totalMidias,
      listaProcessos: todosProcessos,
    };
  }, [clientes]);

  const cardClasse = isEscuro
    ? "bg-[#242627] border-[#4D4F50]/40"
    : "bg-white border-[#C4C9CC]/70";

  const tituloCardClasse = isEscuro ? "text-[#F5F7F9]" : "text-[#1B1C1C]";
  const subtituloCardClasse = isEscuro ? "text-[#C4C9CC]" : "text-[#4D4F50]";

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
            <span>Gerenciar Clientes & Processos</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className={`rounded-2xl border p-5 flex items-center gap-4 ${cardClasse}`}>
          <div className="w-11 h-11 rounded-xl bg-[#F0000C]/15 text-[#F0000C] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className={`text-xs font-semibold uppercase ${subtituloCardClasse}`}>Clientes</p>
            <p className={`text-2xl font-extrabold ${tituloCardClasse}`}>{resumo.totalClientes}</p>
          </div>
        </div>

        <div className={`rounded-2xl border p-5 flex items-center gap-4 ${cardClasse}`}>
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <p className={`text-xs font-semibold uppercase ${subtituloCardClasse}`}>Em Andamento</p>
            <p className={`text-2xl font-extrabold ${tituloCardClasse}`}>{resumo.emAndamento}</p>
          </div>
        </div>

        <div className={`rounded-2xl border p-5 flex items-center gap-4 ${cardClasse}`}>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <p className={`text-xs font-semibold uppercase ${subtituloCardClasse}`}>Entregues</p>
            <p className={`text-2xl font-extrabold ${tituloCardClasse}`}>{resumo.concluidos}</p>
          </div>
        </div>

        <div className={`rounded-2xl border p-5 flex items-center gap-4 ${cardClasse}`}>
          <div className="w-11 h-11 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <p className={`text-xs font-semibold uppercase ${subtituloCardClasse}`}>Fotos & Vídeos</p>
            <p className={`text-2xl font-extrabold ${tituloCardClasse}`}>{resumo.totalMidias}</p>
          </div>
        </div>
      </div>

      <div className={`rounded-2xl border overflow-hidden ${cardClasse}`}>
        <div
          className={`px-6 py-4 border-b flex items-center justify-between ${
            isEscuro ? "border-[#4D4F50]" : "border-[#C4C9CC]/60"
          }`}
        >
          <h2 className={`text-base font-bold ${tituloCardClasse}`}>Processos Recentes</h2>
          <span className={`text-xs ${subtituloCardClasse}`}>
            Total: {resumo.totalProcessos} processo(s)
          </span>
        </div>

        {resumo.listaProcessos.length === 0 ? (
          <div className={`p-8 text-center text-sm ${subtituloCardClasse}`}>
            Nenhum processo cadastrado ainda. Vá em <strong>Clientes & Processos</strong> para começar.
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
                  <th className="py-3 px-6">Código</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Processo</th>
                  <th className="py-3 px-4">Rota</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Follow-up</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y text-sm ${
                  isEscuro ? "divide-[#4D4F50]/60" : "divide-[#C4C9CC]/50"
                }`}
              >
                {resumo.listaProcessos.map(({ cliente, processo }) => (
                  <tr
                    key={processo.id}
                    className={isEscuro ? "hover:bg-[#252728]/70" : "hover:bg-[#F5F7F9]"}
                  >
                    <td
                      className={`py-3.5 px-6 font-mono text-xs font-semibold ${subtituloCardClasse}`}
                    >
                      {processo.codigo}
                    </td>
                    <td className={`py-3.5 px-4 font-medium ${tituloCardClasse}`}>
                      {cliente.nome}
                    </td>
                    <td className={`py-3.5 px-4 ${subtituloCardClasse}`}>{processo.titulo}</td>
                    <td className={`py-3.5 px-4 text-xs ${subtituloCardClasse}`}>
                      {processo.origem} → {processo.destino}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isEscuro
                            ? "bg-[#2B2D2E] text-[#F5F7F9] border border-[#4D4F50]"
                            : "bg-[#F5F7F9] text-[#1B1C1C] border border-[#C4C9CC]"
                        }`}
                      >
                        {processo.statusAtual}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onAbrirImpressaoProcesso(cliente.id, processo.id)}
                        className={`inline-flex items-center gap-1 text-xs font-semibold transition ${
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}