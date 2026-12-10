import React, { useState } from "react";
import { PlusCircle } from "lucide-react";
import { ProcessoCarga } from "../types/followup";

interface ProcessFormProps {
  onAdicionarProcesso: (processo: ProcessoCarga) => void;
}

const STATUS_PADRAO = [
  "Coletado",
  "Em trânsito",
  "Aguardando liberação",
  "Em conferência",
  "Entregue",
];

function formatarAgora() {
  const agora = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-${pad(
    agora.getDate()
  )} ${pad(agora.getHours())}:${pad(agora.getMinutes())}`;
}

export function ProcessForm({ onAdicionarProcesso }: ProcessFormProps) {
  const [codigo, setCodigo] = useState("");
  const [titulo, setTitulo] = useState("");
  const [origem, setOrigem] = useState("");
  const [destino, setDestino] = useState("");
  const [previsaoEntrega, setPrevisaoEntrega] = useState("");
  const [statusInicial, setStatusInicial] = useState("Coletado");
  const [observacaoInicial, setObservacaoInicial] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!titulo.trim() || !origem.trim() || !destino.trim()) return;

    const novoProcesso: ProcessoCarga = {
      id: `proc-${Date.now()}`,
      codigo: codigo.trim() || `PROC-${Math.floor(100 + Math.random() * 900)}`,
      titulo: titulo.trim(),
      origem: origem.trim(),
      destino: destino.trim(),
      previsaoEntrega: previsaoEntrega || undefined,
      statusAtual: statusInicial,
      historicoStatus: [
        {
          id: `ev-${Date.now()}`,
          dataHora: formatarAgora(),
          status: statusInicial,
          observacao:
            observacaoInicial.trim() || "Processo iniciado e registrado no sistema.",
        },
      ],
      midias: [],
    };

    onAdicionarProcesso(novoProcesso);

    setCodigo("");
    setTitulo("");
    setOrigem("");
    setDestino("");
    setPrevisaoEntrega("");
    setStatusInicial("Coletado");
    setObservacaoInicial("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
        <PlusCircle className="w-4 h-4 text-blue-600" />
        <span>Adicionar Novo Processo para este Cliente</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
            Código
          </label>
          <input
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ex.: PROC-103"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
            Identificação / Título do Processo *
          </label>
          <input
            type="text"
            required
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Processo Z — Carga Refrigerada"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
            Origem *
          </label>
          <input
            type="text"
            required
            value={origem}
            onChange={(e) => setOrigem(e.target.value)}
            placeholder="Ex.: Serra, ES"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
            Destino *
          </label>
          <input
            type="text"
            required
            value={destino}
            onChange={(e) => setDestino(e.target.value)}
            placeholder="Ex.: Belo Horizonte, MG"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
            Previsão de Entrega
          </label>
          <input
            type="date"
            value={previsaoEntrega}
            onChange={(e) => setPrevisaoEntrega(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
            Status Inicial
          </label>
          <select
            value={statusInicial}
            onChange={(e) => setStatusInicial(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {STATUS_PADRAO.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
            Observação Inicial
          </label>
          <input
            type="text"
            value={observacaoInicial}
            onChange={(e) => setObservacaoInicial(e.target.value)}
            placeholder="Detalhes da coleta, lacre, nota fiscal..."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
        >
          Criar Processo
        </button>
      </div>
    </form>
  );
}