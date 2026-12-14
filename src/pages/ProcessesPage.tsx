import React, { useState } from "react";
import {
  MapPin,
  ArrowRight,
  Printer,
  Trash2,
  Clock,
  Send,
  UserPlus,
} from "lucide-react";
import {
  ClienteFollowUp,
  MidiaItem,
  ProcessoCarga,
} from "../types/followup";
import { Topbar } from "../components/Topbar";
import { ProcessForm } from "../components/ProcessForm";
import { MediaManager } from "../components/MediaManager";
import { ClientModal } from "../components/ClientModal";

interface ProcessesPageProps {
  clientes: ClienteFollowUp[];
  onAtualizarClientes: (novosClientes: ClienteFollowUp[]) => void;
  onAbrirImpressaoProcesso: (clienteId: string, processoId: string) => void;
}

const OPCOES_STATUS = [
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

function formatarAgora() {
  const agora = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-${pad(
    agora.getDate()
  )} ${pad(agora.getHours())}:${pad(agora.getMinutes())}`;
}

export function ProcessesPage({
  clientes,
  onAtualizarClientes,
  onAbrirImpressaoProcesso,
}: ProcessesPageProps) {
  const [clienteDestinoId, setClienteDestinoId] = useState<string>(
    clientes[0]?.id || ""
  );
  const [filtroClienteId, setFiltroClienteId] = useState<string>("TODOS");
  const [modalClienteAberto, setModalClienteAberto] = useState(false);

  const [novoStatusPorProcesso, setNovoStatusPorProcesso] = useState<
    Record<string, string>
  >({});
  const [obsStatusPorProcesso, setObsStatusPorProcesso] = useState<
    Record<string, string>
  >({});

  const clienteParaNovoProcesso =
    clientes.find((c) => c.id === clienteDestinoId) || clientes[0] || null;

  function handleCriarClienteRapido(clienteSalvo: ClienteFollowUp) {
    onAtualizarClientes([...clientes, clienteSalvo]);
    setClienteDestinoId(clienteSalvo.id);
  }

  function handleAdicionarProcesso(novoProcesso: ProcessoCarga) {
    if (!clienteParaNovoProcesso) return;
    onAtualizarClientes(
      clientes.map((c) =>
        c.id === clienteParaNovoProcesso.id
          ? { ...c, processos: [novoProcesso, ...c.processos] }
          : c
      )
    );
  }

  function handleRegistrarMudancaStatus(
    e: React.FormEvent,
    clienteId: string,
    processo: ProcessoCarga
  ) {
    e.preventDefault();
    const statusEscolhido =
      novoStatusPorProcesso[processo.id] || processo.statusAtual;
    const observacaoDigitada = (obsStatusPorProcesso[processo.id] || "").trim();

    if (!observacaoDigitada && statusEscolhido === processo.statusAtual) {
      return;
    }

    const novoEvento = {
      id: `ev-${Date.now()}`,
      dataHora: formatarAgora(),
      status: statusEscolhido,
      observacao:
        observacaoDigitada || `Status atualizado para "${statusEscolhido}".`,
    };

    onAtualizarClientes(
      clientes.map((c) =>
        c.id === clienteId
          ? {
              ...c,
              processos: c.processos.map((p) =>
                p.id === processo.id
                  ? {
                      ...p,
                      statusAtual: statusEscolhido,
                      historicoStatus: [...p.historicoStatus, novoEvento],
                    }
                  : p
              ),
            }
          : c
      )
    );

    setObsStatusPorProcesso((prev) => ({ ...prev, [processo.id]: "" }));
  }

  function handleAtualizarMidiasProcesso(
    clienteId: string,
    processoId: string,
    novasMidias: MidiaItem[]
  ) {
    onAtualizarClientes(
      clientes.map((c) =>
        c.id === clienteId
          ? {
              ...c,
              processos: c.processos.map((p) =>
                p.id === processoId ? { ...p, midias: novasMidias } : p
              ),
            }
          : c
      )
    );
  }

  function handleExcluirProcesso(clienteId: string, processoId: string) {
    if (!window.confirm("Deseja excluir este processo?")) return;
    onAtualizarClientes(
      clientes.map((c) =>
        c.id === clienteId
          ? {
              ...c,
              processos: c.processos.filter((p) => p.id !== processoId),
            }
          : c
      )
    );
  }

  const processosExibidos = clientes
    .filter((c) => filtroClienteId === "TODOS" || c.id === filtroClienteId)
    .flatMap((c) =>
      c.processos.map((p) => ({ cliente: c, processo: p }))
    );

  return (
    <div className="space-y-6">
      <Topbar
        titulo="Processos"
        subtitulo="Vincule um novo processo ao nome do cliente, acompanhe status e gerencie fotos ou vídeos."
        acaoDireita={
          <button
            type="button"
            onClick={() => setModalClienteAberto(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Cadastrar Cliente</span>
          </button>
        }
      />

      {/* Seletor do cliente que receberá o novo processo */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="max-w-md">
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
            Cliente do Novo Processo *
          </label>
          <select
            value={clienteParaNovoProcesso?.id || ""}
            onChange={(e) => setClienteDestinoId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome} — {c.empresaOuDocumento}
              </option>
            ))}
          </select>
        </div>

        {clienteParaNovoProcesso ? (
          <ProcessForm onAdicionarProcesso={handleAdicionarProcesso} />
        ) : (
          <p className="text-xs text-slate-500">
            Cadastre um cliente primeiro para criar processos.
          </p>
        )}
      </div>

      {/* Filtro e listagem dos processos */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Processos Cadastrados ({processosExibidos.length})
          </h2>

          <select
            value={filtroClienteId}
            onChange={(e) => setFiltroClienteId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700"
          >
            <option value="TODOS">Todos os clientes</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        {processosExibidos.map(({ cliente, processo }) => (
          <div
            key={processo.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-bold text-[#4D4F50] mb-0.5">
                  Cliente: {cliente.nome}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {processo.codigo}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {processo.titulo}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-600 text-white">
                    {processo.statusAtual}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold">{processo.origem}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold">{processo.destino}</span>
                  {processo.previsaoEntrega && (
                    <span className="text-slate-400">
                      • Previsão: {processo.previsaoEntrega}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onAbrirImpressaoProcesso(cliente.id, processo.id)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>PDF / Imagem</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExcluirProcesso(cliente.id, processo.id)}
                  className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50"
                  title="Excluir processo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Atualizar Status & Histórico</span>
              </p>

              <form
                onSubmit={(e) =>
                  handleRegistrarMudancaStatus(e, cliente.id, processo)
                }
                className="flex flex-col sm:flex-row gap-2"
              >
                <select
                  value={
                    novoStatusPorProcesso[processo.id] || processo.statusAtual
                  }
                  onChange={(e) =>
                    setNovoStatusPorProcesso((prev) => ({
                      ...prev,
                      [processo.id]: e.target.value,
                    }))
                  }
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-white"
                >
                  {OPCOES_STATUS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={obsStatusPorProcesso[processo.id] || ""}
                  onChange={(e) =>
                    setObsStatusPorProcesso((prev) => ({
                      ...prev,
                      [processo.id]: e.target.value,
                    }))
                  }
                  placeholder="Descreva a ocorrência ou nova etapa do processo..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Registrar</span>
                </button>
              </form>

              <div className="bg-slate-50 rounded-xl border border-slate-200 divide-y divide-slate-200/70">
                {processo.historicoStatus.map((ev) => (
                  <div
                    key={ev.id}
                    className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800 mr-2">
                        [{ev.status}]
                      </span>
                      <span className="text-slate-600">{ev.observacao}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0">
                      {ev.dataHora}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold uppercase text-slate-500">
                Fotos & Vídeos do Processo
              </p>
              <MediaManager
                midias={processo.midias}
                onAtualizarMidias={(novasMidias) =>
                  handleAtualizarMidiasProcesso(
                    cliente.id,
                    processo.id,
                    novasMidias
                  )
                }
              />
            </div>
          </div>
        ))}
      </div>

      <ClientModal
        aberto={modalClienteAberto}
        onFechar={() => setModalClienteAberto(false)}
        onSalvar={handleCriarClienteRapido}
      />
    </div>
  );
}