import { useState } from "react";
import { ClienteFollowUp, ProcessoCarga } from "../types/followup";

interface ListaProcessosProps {
  itens: { cliente: ClienteFollowUp; processo: ProcessoCarga }[];
  onAbrir: (processoId: string) => void;
}

const POR_PAGINA = 20;
const botao =
  "px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold disabled:opacity-40";

export function ListaProcessos({ itens, onAbrir }: ListaProcessosProps) {
  const [pagina, setPagina] = useState(1);
  const total = Math.max(1, Math.ceil(itens.length / POR_PAGINA));
  const atual = Math.min(pagina, total);
  const visiveis = itens.slice((atual - 1) * POR_PAGINA, atual * POR_PAGINA);

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Processo</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Rota</th>
              <th className="px-4 py-3">Previsão</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {visiveis.map(({ cliente, processo }) => (
              <tr
                key={processo.id}
                onClick={() => onAbrir(processo.id)}
                className="cursor-pointer hover:bg-slate-50"
              >
                <td className="px-4 py-3">
                  <button
                    type="button"
                    className="text-left font-bold text-slate-900 hover:underline"
                  >
                    {processo.titulo}
                  </button>
                  <p className="font-mono">{processo.codigo}</p>
                </td>
                <td className="px-4 py-3">{cliente.nome}</td>
                <td className="px-4 py-3">
                  {processo.origem} → {processo.destino}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {processo.previsaoEntrega || "Sem data"}
                </td>
                <td className="px-4 py-3 font-semibold">
                  {processo.statusAtual}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {itens.length === 0 && (
          <p className="p-8 text-center text-sm">Nenhum processo encontrado.</p>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>
          Página {atual} de {total}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className={botao}
            disabled={atual === 1}
            onClick={() => setPagina(atual - 1)}
          >
            Anterior
          </button>
          <button
            type="button"
            className={botao}
            disabled={atual === total}
            onClick={() => setPagina(atual + 1)}
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}
