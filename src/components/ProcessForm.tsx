import React, { useState } from "react";
import { PlusCircle } from "lucide-react";
import { ProcessoCarga } from "../types/followup";

interface ProcessFormProps {
  onAdicionarProcesso: (novoProcesso: ProcessoCarga) => void;
}

const STATUS_INICIAIS = [
  "Abertura de Processo",
  "Previsão de Embarque",
  "Embarque Confirmado",
  "Trânsito Internacional",
  "Confirmação de Chegada",
  "Nacionalização da Mercadoria",
  "Liberação da Carga",
  "Programação de Entrega",
  "Entregue",
];

function formatarDataHoraAtual() {
  const agora = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(agora.getDate())}/${pad(agora.getMonth() + 1)}/${agora.getFullYear()} ${pad(
    agora.getHours()
  )}:${pad(agora.getMinutes())}`;
}

export function ProcessForm({ onAdicionarProcesso }: ProcessFormProps) {
  const [codigo, setCodigo] = useState("");
  const [titulo, setTitulo] = useState("");
  const [classificacao, setClassificacao] = useState("");
  const [invoice, setInvoice] = useState("");
  const [exportador, setExportador] = useState("");
  const [incoterm, setIncoterm] = useState("");
  const [modal, setModal] = useState("");
  const [origem, setOrigem] = useState("");
  const [destino, setDestino] = useState("");
  const [dataEmbarque, setDataEmbarque] = useState("");
  const [dataChegada, setDataChegada] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [previsaoEntrega, setPrevisaoEntrega] = useState("");
  const [statusInicial, setStatusInicial] = useState("Abertura de Processo");
  const [observacaoInicial, setObservacaoInicial] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!codigo.trim() || !titulo.trim() || !origem.trim() || !destino.trim()) {
      return;
    }

    const agoraStr = formatarDataHoraAtual();
    const novoProcesso: ProcessoCarga = {
      id: `proc-${Date.now()}`,
      codigo: codigo.trim().toUpperCase(),
      titulo: titulo.trim(),
      classificacao: classificacao.trim() || undefined,
      invoice: invoice.trim() || undefined,
      exportador: exportador.trim() || undefined,
      incoterm: incoterm.trim() || undefined,
      modal: modal.trim() || undefined,
      origem: origem.trim(),
      destino: destino.trim(),
      dataEmbarque: dataEmbarque.trim() || undefined,
      dataChegada: dataChegada.trim() || undefined,
      videoUrl: videoUrl.trim() || undefined,
      previsaoEntrega: previsaoEntrega.trim() || undefined,
      statusAtual: statusInicial,
      historicoStatus: [
        {
          id: `ev-${Date.now()}`,
          dataHora: agoraStr,
          status: statusInicial,
          observacao:
            observacaoInicial.trim() ||
            `Processo registrado com status inicial "${statusInicial}".`,
        },
      ],
      midias: [],
    };

    onAdicionarProcesso(novoProcesso);
    setCodigo("");
    setTitulo("");
    setClassificacao("");
    setInvoice("");
    setExportador("");
    setIncoterm("");
    setModal("");
    setOrigem("");
    setDestino("");
    setDataEmbarque("");
    setDataChegada("");
    setVideoUrl("");
    setPrevisaoEntrega("");
    setObservacaoInicial("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-800">
          Novo Processo de Importação / Carga
        </h4>
        <span className="text-[11px] text-slate-500">* Campos obrigatórios</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Código / Processo *
          </label>
          <input
            type="text"
            required
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ex: PROC-2026-084"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Descrição / Carga *
          </label>
          <input
            type="text"
            required
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex: Carga de Máquinas e Insumos"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Classificação
          </label>
          <input
            type="text"
            value={classificacao}
            onChange={(e) => setClassificacao(e.target.value)}
            placeholder="Ex: Importação Direta • NCM 8479.89.99"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Invoice
          </label>
          <input
            type="text"
            value={invoice}
            onChange={(e) => setInvoice(e.target.value)}
            placeholder="Ex: INV-884210-CN"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Exportador
          </label>
          <input
            type="text"
            value={exportador}
            onChange={(e) => setExportador(e.target.value)}
            placeholder="Ex: Zhejiang Heavy Equipment Co., Ltd."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Incoterm
          </label>
          <input
            type="text"
            value={incoterm}
            onChange={(e) => setIncoterm(e.target.value)}
            placeholder="Ex: FOB • Porto de Ningbo"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Modal
          </label>
          <input
            type="text"
            value={modal}
            onChange={(e) => setModal(e.target.value)}
            placeholder="Ex: Marítimo (FCL 40' HC)"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Origem *
          </label>
          <input
            type="text"
            required
            value={origem}
            onChange={(e) => setOrigem(e.target.value)}
            placeholder="Ex: Ningbo-Zhoushan, China"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Destino *
          </label>
          <input
            type="text"
            required
            value={destino}
            onChange={(e) => setDestino(e.target.value)}
            placeholder="Ex: Porto de Vitória, ES"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Embarque
          </label>
          <input
            type="text"
            value={dataEmbarque}
            onChange={(e) => setDataEmbarque(e.target.value)}
            placeholder="Ex: 22/11/2026 • MSC VALERIA"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Chegada (Prev.)
          </label>
          <input
            type="text"
            value={dataChegada}
            onChange={(e) => setDataChegada(e.target.value)}
            placeholder="Ex: 28/12/2026 • Porto de Vitória"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Status Inicial
          </label>
          <select
            value={statusInicial}
            onChange={(e) => setStatusInicial(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            {STATUS_INICIAIS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Previsão Geral
          </label>
          <input
            type="text"
            value={previsaoEntrega}
            onChange={(e) => setPrevisaoEntrega(e.target.value)}
            placeholder="Ex: 28/12/2026"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Link para Vídeo
          </label>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
            Observação Inicial
          </label>
          <input
            type="text"
            value={observacaoInicial}
            onChange={(e) => setObservacaoInicial(e.target.value)}
            placeholder="Ex: Carga coletada e inspecionada na origem."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F0000C] text-white text-sm font-semibold hover:opacity-95 transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Adicionar Processo</span>
        </button>
      </div>
    </form>
  );
}