import { useMemo } from "react";
import { Users, PackageCheck, Truck, Film, ArrowUpRight, Plus } from "lucide-react";
import { ClienteFollowUp } from "../types/followup";
import { Topbar } from "../components/Topbar";

interface DashboardPageProps {
  clientes: ClienteFollowUp[];
  onAbrirImpressaoProcesso: (clienteId: string, processoId: string) => void;
  onIrParaClientes: () => void;
}

export function DashboardPage({
  clientes,
  onAbrirImpressaoProcesso,
  onIrParaClientes,
}: DashboardPageProps) {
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

  return (
    <div>
      <Topbar
        titulo="Dashboard Operacional"
        subtitulo="Visão geral dos clientes, processos de carga e follow-ups."
        acaoDireita={
          <button
            type="button"
            onClick={onIrParaClientes}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Gerenciar Clientes & Processos</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Clientes</p>
            <p className="text-2xl font-extrabold text-slate-900">{resumo.totalClientes}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Em Andamento</p>
            <p className="text-2xl font-extrabold text-slate-900">{resumo.emAndamento}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Entregues</p>
            <p className="text-2xl font-extrabold text-slate-900">{resumo.concluidos}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Fotos & Vídeos</p>
            <p className="text-2xl font-extrabold text-slate-900">{resumo.totalMidias}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Processos Recentes</h2>
          <span className="text-xs text-slate-500">
            Total: {resumo.totalProcessos} processo(s)
          </span>
        </div>

        {resumo.listaProcessos.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nenhum processo cadastrado ainda. Vá em <strong>Clientes & Processos</strong> para começar.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-100">
                  <th className="py-3 px-6">Código</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Processo</th>
                  <th className="py-3 px-4">Rota</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Follow-up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {resumo.listaProcessos.map(({ cliente, processo }) => (
                  <tr key={processo.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-6 font-mono text-xs font-semibold text-slate-700">
                      {processo.codigo}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">{cliente.nome}</td>
                    <td className="py-3.5 px-4 text-slate-700">{processo.titulo}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {processo.origem} → {processo.destino}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                        {processo.statusAtual}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onAbrirImpressaoProcesso(cliente.id, processo.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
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