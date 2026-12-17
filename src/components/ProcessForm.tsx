import React, { useEffect, useState } from "react";
import { PlusCircle, Save, RotateCcw, X } from "lucide-react";
import { ProcessoCarga } from "../types/followup";

interface ProcessFormProps {
  processoInicial?: ProcessoCarga;
  onAdicionarProcesso?: (novoProcesso: ProcessoCarga) => void;
  onSalvarProcesso?: (processoAtualizado: ProcessoCarga) => void;
  onCancelar?: () => void;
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

export function ProcessForm({
  processoInicial,
  onAdicionarProcesso,
  onSalvarProcesso,
  onCancelar,
}: ProcessFormProps) {
  const isEdicao = Boolean(processoInicial);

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

  const [processoPendenteSalvar, setProcessoPendenteSalvar] =
    useState<ProcessoCarga | null>(null);

  function carregarValoresIniciais() {
    if (processoInicial) {
      setCodigo(processoInicial.codigo || "");
      setTitulo(processoInicial.titulo || "");
      setClassificacao(processoInicial.classificacao || "");
      setInvoice(processoInicial.invoice || "");
      setExportador(processoInicial.exportador || "");
      setIncoterm(processoInicial.incoterm || "");
      setModal(processoInicial.modal || "");
      setOrigem(processoInicial.origem || "");
      setDestino(processoInicial.destino || "");
      setDataEmbarque(processoInicial.dataEmbarque || "");
      setDataChegada(processoInicial.dataChegada || "");
      setVideoUrl(processoInicial.videoUrl || "");
      setPrevisaoEntrega(processoInicial.previsaoEntrega || "");
      setStatusInicial(processoInicial.statusAtual || "Abertura de Processo");
      setObservacaoInicial("");
    } else {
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
      setStatusInicial("Abertura de Processo");
      setObservacaoInicial("");
    }
    setProcessoPendenteSalvar(null);
  }

  useEffect(() => {
    carregarValoresIniciais();
  }, [processoInicial]);

  function montarProcessoEditado(): ProcessoCarga | null {
    if (!processoInicial) return null;

    const ultimoEvento =
      processoInicial.historicoStatus[
        processoInicial.historicoStatus.length - 1
      ];
    const novoStatusAtual =
      statusInicial !== processoInicial.statusAtual
        ? statusInicial
        : ultimoEvento?.status || statusInicial;

    const historicoAtualizado =
      observacaoInicial.trim() || statusInicial !== processoInicial.statusAtual
        ? [
            ...processoInicial.historicoStatus,
            {
              id: `ev-${Date.now()}`,
              dataHora: formatarDataHoraAtual(),
              status: statusInicial,
              observacao:
                observacaoInicial.trim() ||
                `Dados do processo atualizados (status: "${statusInicial}").`,
            },
          ]
        : processoInicial.historicoStatus;

    return {
      ...processoInicial,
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
      statusAtual: novoStatusAtual,
      historicoStatus: historicoAtualizado,
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!codigo.trim() || !titulo.trim() || !origem.trim() || !destino.trim()) {
      return;
    }

    if (processoInicial && onSalvarProcesso) {
      const candidato = montarProcessoEditado();
      if (candidato) {
        setProcessoPendenteSalvar(candidato);
      }
      return;
    }

    if (!onAdicionarProcesso) return;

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
    carregarValoresIniciais();
  }

  function confirmarSalvamento() {
    if (!processoPendenteSalvar || !onSalvarProcesso) return;
    onSalvarProcesso(processoPendenteSalvar);
    setProcessoPendenteSalvar(null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-slate-800">
          {isEdicao
            ? `Editar Processo — ${processoInicial?.codigo}`
            : "Novo Processo de Importação / Carga"}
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
            {isEdicao ? "Status Atual" : "Status Inicial"}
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
            {isEdicao ? "Nota da Alteração (Opcional)" : "Observação Inicial"}
          </label>
          <input
            type="text"
            value={observacaoInicial}
            onChange={(e) => setObservacaoInicial(e.target.value)}
            placeholder={
              isEdicao
                ? "Ex: Invoice e previsão de chegada ajustadas."
                : "Ex: Carga coletada e inspecionada na origem."
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>
      </div>

      {processoPendenteSalvar && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs font-semibold text-amber-900">
            Você tem certeza dessas alterações no processo{" "}
            <span className="font-mono">{processoPendenteSalvar.codigo}</span>?
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={confirmarSalvamento}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
            >
              Sim
            </button>
            <button
              type="button"
              onClick={() => setProcessoPendenteSalvar(null)}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100 transition"
            >
              Não
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        {isEdicao && (
          <button
            type="button"
            onClick={carregarValoresIniciais}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Desfazer</span>
          </button>
        )}

        {isEdicao && onCancelar && (
          <button
            type="button"
            onClick={onCancelar}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
            <span>Cancelar</span>
          </button>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F0000C] text-white text-sm font-semibold hover:opacity-95 transition"
        >
          {isEdicao ? (
            <>
              <Save className="w-4 h-4" />
              <span>Salvar</span>
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              <span>Adicionar Processo</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}